import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

// Uses the local-only secrets in .dev.vars.
const BASE = "https://example.com";
const PASSWORD = "local-dev-password";

async function signIn(): Promise<string> {
	const res = await exports.default.fetch(`${BASE}/login`, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: BASE },
		body: new URLSearchParams({ password: PASSWORD, next: "/" }),
		redirect: "manual",
	});
	expect(res.status).toBe(303);
	const cookie = res.headers.get("Set-Cookie") ?? "";
	expect(cookie).toContain("HttpOnly");
	return cookie.split(";")[0] ?? "";
}

describe("password gate", () => {
	it("redirects page requests to sign-in", async () => {
		const res = await exports.default.fetch(`${BASE}/`, { headers: { Accept: "text/html" }, redirect: "manual" });
		expect(res.status).toBe(303);
		expect(res.headers.get("Location")).toBe("/login?next=%2F");
	});

	it("refuses files and data without a session", async () => {
		for (const path of ["/data/catalogue.json", "/files/physics/as-07-waves-questions.pdf", "/api/progress"]) {
			const res = await exports.default.fetch(`${BASE}${path}`);
			expect(res.status, path).toBe(401);
		}
	});

	it("shows the sign-in page without loading app assets", async () => {
		const res = await exports.default.fetch(`${BASE}/login`);
		expect(res.status).toBe(200);
		expect(res.headers.get("Content-Security-Policy")).toContain("default-src 'none'");
		expect(await res.text()).toContain('type="password"');
	});

	it("rejects a wrong password", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: BASE },
			body: new URLSearchParams({ password: "wrong", next: "/" }),
		});
		expect(res.status).toBe(401);
		expect(res.headers.get("Set-Cookie")).toBeNull();
	});

	it("rejects cross-site sign-in posts", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: "https://evil.example" },
			body: new URLSearchParams({ password: PASSWORD }),
		});
		expect(res.status).toBe(403);
	});

	it("rejects cross-site posts flagged by fetch metadata", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded", "Sec-Fetch-Site": "cross-site", Origin: "null" },
			body: new URLSearchParams({ password: PASSWORD }),
		});
		expect(res.status).toBe(403);
	});

	it("does not redirect off-site after sign-in", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: BASE },
			body: new URLSearchParams({ password: PASSWORD, next: "//evil.example" }),
			redirect: "manual",
		});
		expect(res.headers.get("Location")).toBe("/");
	});

	it("rejects a tampered session cookie", async () => {
		const cookie = await signIn();
		const tampered = cookie.replace(/=(\d+)\./, (_m, exp: string) => `=${Number(exp) + 999_999}.`);
		const res = await exports.default.fetch(`${BASE}/api/progress`, { headers: { Cookie: tampered } });
		expect(res.status).toBe(401);
	});
	// Asset serving (PDFs, catalogue) needs the client build, so it is checked against `cf dev`, not here.
});

describe("progress API", () => {
	it("merges entries so the newest change wins", async () => {
		const cookie = await signIn();
		const put = (entries: object) =>
			exports.default.fetch(`${BASE}/api/progress`, {
				method: "PUT",
				headers: { Cookie: cookie, "Content-Type": "application/json", Origin: BASE },
				body: JSON.stringify({ entries }),
			});
		expect((await put({ "q:abc": { v: 1, t: 200 }, "t:x": { v: "doing", t: 100 } })).status).toBe(200);
		// Older write for q:abc is ignored; new key is added.
		const res = await put({ "q:abc": { v: null, t: 150 }, "n:x": { v: "remember units", t: 300 } });
		const { entries } = await res.json<{ entries: Record<string, { v: unknown }> }>();
		expect(entries["q:abc"]?.v).toBe(1);
		expect(entries["n:x"]?.v).toBe("remember units");
		expect(entries["t:x"]?.v).toBe("doing");
	});

	it("rejects malformed payloads", async () => {
		const cookie = await signIn();
		const res = await exports.default.fetch(`${BASE}/api/progress`, {
			method: "PUT",
			headers: { Cookie: cookie, "Content-Type": "application/json", Origin: BASE },
			body: JSON.stringify({ entries: { "bad key!": { v: 1, t: 1 } } }),
		});
		expect(res.status).toBe(400);
	});

	it("rejects cross-site writes", async () => {
		const cookie = await signIn();
		const res = await exports.default.fetch(`${BASE}/api/progress`, {
			method: "PUT",
			headers: { Cookie: cookie, "Content-Type": "application/json", Origin: "https://evil.example" },
			body: JSON.stringify({ entries: {} }),
		});
		expect(res.status).toBe(403);
	});
});
