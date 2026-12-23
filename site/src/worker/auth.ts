// Password check and signed session cookies.
// The session signing key is derived from SESSION_SECRET and SITE_PASSWORD together,
// so changing either secret signs everyone out.

export const COOKIE_NAME = "__Host-session";
const SESSION_DAYS = 30;
const encoder = new TextEncoder();

export interface AuthEnv {
	SITE_PASSWORD: string;
	SESSION_SECRET: string;
}

function b64url(bytes: ArrayBuffer): string {
	let s = "";
	for (const b of new Uint8Array(bytes)) {
		s += String.fromCharCode(b);
	}
	return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array<ArrayBuffer> | null {
	try {
		const bin = atob(s.replaceAll("-", "+").replaceAll("_", "/"));
		const out = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) {
			out[i] = bin.charCodeAt(i);
		}
		return out;
	} catch {
		return null;
	}
}

function assertConfigured(env: AuthEnv): void {
	if (!env.SITE_PASSWORD || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
		throw new Error("SITE_PASSWORD and SESSION_SECRET (32+ characters) must be set as secrets.");
	}
}

async function hmacKey(env: AuthEnv): Promise<CryptoKey> {
	return crypto.subtle.importKey(
		"raw",
		encoder.encode(`${env.SESSION_SECRET}\u0000${env.SITE_PASSWORD}`),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign", "verify"],
	);
}

/** Constant-time comparison: hash both sides to equal length, then compare. */
export async function passwordMatches(env: AuthEnv, attempt: string): Promise<boolean> {
	assertConfigured(env);
	const [a, b] = await Promise.all([
		crypto.subtle.digest("SHA-256", encoder.encode(attempt)),
		crypto.subtle.digest("SHA-256", encoder.encode(env.SITE_PASSWORD)),
	]);
	return crypto.subtle.timingSafeEqual(a, b);
}

export async function createSessionCookie(env: AuthEnv): Promise<string> {
	assertConfigured(env);
	const maxAge = SESSION_DAYS * 86_400;
	const exp = String(Math.floor(Date.now() / 1000) + maxAge);
	const sig = await crypto.subtle.sign("HMAC", await hmacKey(env), encoder.encode(exp));
	return `${COOKIE_NAME}=${exp}.${b64url(sig)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

export function clearSessionCookie(): string {
	return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function readCookie(request: Request, name: string): string | null {
	const header = request.headers.get("Cookie");
	if (!header) {
		return null;
	}
	for (const part of header.split(";")) {
		const [k, ...v] = part.trim().split("=");
		if (k === name) {
			return v.join("=");
		}
	}
	return null;
}

export async function isAuthenticated(request: Request, env: AuthEnv): Promise<boolean> {
	assertConfigured(env);
	const value = readCookie(request, COOKIE_NAME);
	if (!value) {
		return false;
	}
	const [exp, sig] = value.split(".");
	if (!exp || !sig || !/^\d+$/.test(exp)) {
		return false;
	}
	if (Number(exp) < Date.now() / 1000) {
		return false;
	}
	const sigBytes = fromB64url(sig);
	if (!sigBytes) {
		return false;
	}
	return crypto.subtle.verify("HMAC", await hmacKey(env), sigBytes, encoder.encode(exp));
}

// Best-effort throttle for failed logins. State lives in one Worker isolate only,
// so it slows down guessing but is not a global rate limit. A long passphrase is
// the real defence.
const failures = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export function isThrottled(ip: string): boolean {
	const f = failures.get(ip);
	if (!f) {
		return false;
	}
	if (Date.now() - f.first > WINDOW_MS) {
		failures.delete(ip);
		return false;
	}
	return f.count >= MAX_FAILURES;
}

export function recordFailure(ip: string): void {
	const f = failures.get(ip);
	if (!f || Date.now() - f.first > WINDOW_MS) {
		failures.set(ip, { count: 1, first: Date.now() });
	} else {
		f.count++;
	}
	if (failures.size > 5000) {
		failures.clear();
	}
}

export function clearFailures(ip: string): void {
	failures.delete(ip);
}
