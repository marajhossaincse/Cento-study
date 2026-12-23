// Sign-in and signed session cookies.
//
// Cookie value: <username>.<version>.<expiry>.<signature>, HMAC-signed with SESSION_SECRET.
// - Students: version must equal their sessionVersion, which a reset or disable bumps.
// - Tutor: version is derived from ADMIN_PASSWORD, so changing it ends tutor sessions only.
// Changing SESSION_SECRET signs everyone out.

import { b64url, dummyVerify, hmacKey, hmacSign, hmacVerify, safeEqual, sha256, verifyPassword } from "./crypto.ts";
import { loadStudents, USERNAME_RE } from "./users.ts";

export const COOKIE_NAME = "__Host-session";
const SESSION_DAYS = 30;

export interface AuthEnv {
	ADMIN_USERNAME: string;
	ADMIN_PASSWORD: string;
	SESSION_SECRET: string;
	PROGRESS: KVNamespace;
}

export type Role = "tutor" | "student";

export interface Identity {
	username: string;
	name: string;
	role: Role;
}

function assertConfigured(env: AuthEnv): void {
	if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32 || !env.ADMIN_USERNAME) {
		throw new Error("ADMIN_PASSWORD and SESSION_SECRET (32+ characters) must be set as secrets, and ADMIN_USERNAME in config.");
	}
}

async function tutorVersion(env: AuthEnv): Promise<string> {
	return b64url(await sha256(`tutor-session\u0000${env.ADMIN_PASSWORD}`)).slice(0, 12);
}

export async function createSessionCookie(env: AuthEnv, username: string, version: string): Promise<string> {
	assertConfigured(env);
	const maxAge = SESSION_DAYS * 86_400;
	const payload = `${username}.${version}.${Math.floor(Date.now() / 1000) + maxAge}`;
	const sig = await hmacSign(await hmacKey(env.SESSION_SECRET), payload);
	return `${COOKIE_NAME}=${payload}.${sig}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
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

/** Who is signed in, or null. Checks the signature, expiry, and that the account is still active. */
export async function identify(request: Request, env: AuthEnv): Promise<Identity | null> {
	assertConfigured(env);
	const parts = readCookie(request, COOKIE_NAME)?.split(".") ?? [];
	if (parts.length !== 4) {
		return null;
	}
	const [username = "", version = "", exp = "", sig = ""] = parts;
	if (!/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) {
		return null;
	}
	if (!(await hmacVerify(await hmacKey(env.SESSION_SECRET), `${username}.${version}.${exp}`, sig))) {
		return null;
	}
	if (username === env.ADMIN_USERNAME) {
		return version === (await tutorVersion(env)) ? { username, name: "Tutor", role: "tutor" } : null;
	}
	const student = (await loadStudents(env.PROGRESS))[username];
	if (!student || student.disabled || String(student.sessionVersion) !== version) {
		return null;
	}
	return { username, name: student.name, role: "student" };
}

/** Checks a username and password; returns the session cookie on success. */
export async function signIn(env: AuthEnv, usernameRaw: string, password: string): Promise<string | null> {
	assertConfigured(env);
	const username = usernameRaw.trim().toLowerCase();
	if (!password) {
		return null;
	}
	if (username === env.ADMIN_USERNAME) {
		return (await safeEqual(password, env.ADMIN_PASSWORD)) ? createSessionCookie(env, username, await tutorVersion(env)) : null;
	}
	const student = USERNAME_RE.test(username) ? (await loadStudents(env.PROGRESS))[username] : undefined;
	if (!student || student.disabled) {
		await dummyVerify(password);
		return null;
	}
	if (!(await verifyPassword(password, student))) {
		return null;
	}
	return createSessionCookie(env, username, String(student.sessionVersion));
}

// Best-effort throttle for failed sign-ins. State lives in one Worker isolate only,
// so it slows down guessing but is not a global rate limit.
const failures = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export function isThrottled(key: string): boolean {
	const f = failures.get(key);
	if (!f) {
		return false;
	}
	if (Date.now() - f.first > WINDOW_MS) {
		failures.delete(key);
		return false;
	}
	return f.count >= MAX_FAILURES;
}

export function recordFailure(key: string): void {
	const f = failures.get(key);
	if (!f || Date.now() - f.first > WINDOW_MS) {
		failures.set(key, { count: 1, first: Date.now() });
	} else {
		f.count++;
	}
	if (failures.size > 5000) {
		failures.clear();
	}
}

export function clearFailures(key: string): void {
	failures.delete(key);
}
