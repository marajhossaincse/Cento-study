// Every request passes through this Worker first (assets.runWorkerFirst = true),
// so the PDFs and the app are only served to a signed-in browser.

import { env } from "cloudflare:workers";

import {
	clearFailures,
	clearSessionCookie,
	createSessionCookie,
	isAuthenticated,
	isThrottled,
	passwordMatches,
	recordFailure,
} from "./auth.ts";
import { loginPage } from "./login-page.ts";
import { handleProgress } from "./progress.ts";

const APP_CSP = [
	"default-src 'self'",
	"script-src 'self'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data:",
	"connect-src 'self'",
	"frame-src 'self'",
	"object-src 'self'",
	"frame-ancestors 'self'",
	"base-uri 'none'",
	"form-action 'self'",
].join("; ");

const LOGIN_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";

function withHeaders(res: Response, extra: Record<string, string> = {}): Response {
	const out = new Response(res.body, res);
	const h = out.headers;
	h.set("X-Content-Type-Options", "nosniff");
	h.set("Referrer-Policy", "same-origin");
	h.set("X-Robots-Tag", "noindex, nofollow");
	h.set("Strict-Transport-Security", "max-age=31536000");
	if (!h.has("Content-Security-Policy")) {
		h.set("Content-Security-Policy", APP_CSP);
	}
	if (!h.has("X-Frame-Options")) {
		h.set("X-Frame-Options", "SAMEORIGIN");
	}
	for (const [k, v] of Object.entries(extra)) {
		h.set(k, v);
	}
	return out;
}

function html(body: string, status = 200, extra: Record<string, string> = {}): Response {
	return withHeaders(new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }), {
		"Content-Security-Policy": LOGIN_CSP,
		"X-Frame-Options": "DENY",
		...extra,
	});
}

/** Only allow same-site relative redirects after sign-in. */
function safeNext(value: string | null | undefined): string {
	if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
		return "/";
	}
	return value.slice(0, 500);
}

/** Reject cross-site form posts and API writes. */
function sameOrigin(request: Request): boolean {
	// Browsers send Sec-Fetch-Site on every request; trust it when present.
	const site = request.headers.get("Sec-Fetch-Site");
	if (site !== null) {
		return site === "same-origin" || site === "none";
	}
	// Fallback for clients without fetch metadata.
	const origin = request.headers.get("Origin");
	return origin === null || origin === new URL(request.url).origin;
}

function redirect(location: string, extra: Record<string, string> = {}): Response {
	return withHeaders(new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store", ...extra } }));
}

async function handleLogin(request: Request): Promise<Response> {
	const url = new URL(request.url);
	if (request.method === "GET") {
		if (await isAuthenticated(request, env)) {
			return redirect(safeNext(url.searchParams.get("next")));
		}
		return html(loginPage({ next: safeNext(url.searchParams.get("next")) }));
	}
	if (request.method !== "POST") {
		return new Response("Method not allowed", { status: 405 });
	}
	if (!sameOrigin(request)) {
		return new Response("Forbidden", { status: 403 });
	}

	const ip = request.headers.get("CF-Connecting-IP") ?? "local";
	const form = await request.formData();
	const next = safeNext(form.get("next")?.toString());
	if (isThrottled(ip)) {
		return html(loginPage({ next, error: "Too many attempts. Wait 15 minutes and try again." }), 429);
	}
	const password = form.get("password")?.toString() ?? "";
	if (password && (await passwordMatches(env, password))) {
		clearFailures(ip);
		return redirect(next, { "Set-Cookie": await createSessionCookie(env) });
	}
	recordFailure(ip);
	await scheduler.wait(600);
	return html(loginPage({ next, error: "That password is not right." }), 401);
}

function cacheControlFor(pathname: string): string {
	if (pathname.startsWith("/assets/")) {
		return "private, max-age=31536000, immutable";
	}
	if (pathname.startsWith("/files/")) {
		return "private, max-age=604800";
	}
	return "private, no-cache";
}

/** "?download=<name>" turns a PDF response into a download with a readable file name. */
function downloadName(url: URL): string | null {
	const raw = url.searchParams.get("download");
	if (raw === null) {
		return null;
	}
	const clean = raw
		.replaceAll(/[^\w\s.,()'&-]/g, "")
		.trim()
		.slice(0, 150);
	return clean.toLowerCase().endsWith(".pdf") ? clean : `${clean || "paper"}.pdf`;
}

export default {
	async fetch(request): Promise<Response> {
		const url = new URL(request.url);
		const path = url.pathname;

		if (path === "/login") {
			return handleLogin(request);
		}

		if (path === "/logout") {
			if (request.method !== "POST" || !sameOrigin(request)) {
				return new Response("Method not allowed", { status: 405 });
			}
			return redirect("/login", { "Set-Cookie": clearSessionCookie() });
		}

		if (!(await isAuthenticated(request, env))) {
			const wantsPage = request.method === "GET" && (request.headers.get("Accept") ?? "").includes("text/html");
			if (wantsPage) {
				return redirect(`/login?next=${encodeURIComponent(path + url.search)}`);
			}
			return withHeaders(Response.json({ error: "Sign in required" }, { status: 401, headers: { "Cache-Control": "no-store" } }));
		}

		if (path === "/api/progress") {
			if (request.method !== "GET" && !sameOrigin(request)) {
				return new Response("Forbidden", { status: 403 });
			}
			return withHeaders(await handleProgress(request, env.PROGRESS));
		}
		if (path.startsWith("/api/")) {
			return withHeaders(Response.json({ error: "Not found" }, { status: 404 }));
		}

		const res = await env.ASSETS.fetch(request);
		const extra: Record<string, string> = { "Cache-Control": cacheControlFor(path) };
		const name = path.startsWith("/files/") ? downloadName(url) : null;
		if (name && res.ok) {
			extra["Content-Disposition"] = `attachment; filename="${name.replaceAll('"', "")}"; filename*=UTF-8''${encodeURIComponent(name)}`;
		}
		return withHeaders(res, extra);
	},
} satisfies ExportedHandler;
