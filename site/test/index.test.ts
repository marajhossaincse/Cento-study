import { env, exports } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";

// Uses the local-only secrets in .dev.vars.
const BASE = "https://example.com";
const TUTOR = "tutor";
const TUTOR_PASSWORD = "local-dev-tutor-password";

const form = (fields: Record<string, string>) => ({
	method: "POST",
	headers: { "Content-Type": "application/x-www-form-urlencoded", "Sec-Fetch-Site": "same-origin" },
	body: new URLSearchParams(fields),
	redirect: "manual" as const,
});

async function signIn(username: string, password: string): Promise<string> {
	const res = await exports.default.fetch(`${BASE}/login`, form({ username, password, next: "/" }));
	expect(res.status, `sign in as ${username}`).toBe(303);
	return (res.headers.get("Set-Cookie") ?? "").split(";")[0] ?? "";
}

function api(cookie: string, path: string, method = "GET", body?: unknown) {
	return exports.default.fetch(`${BASE}${path}`, {
		method,
		headers: { Cookie: cookie, "Content-Type": "application/json", "Sec-Fetch-Site": "same-origin" },
		body: body === undefined ? undefined : JSON.stringify(body),
	});
}

async function createStudent(tutor: string, name: string, username: string, importLegacy = false): Promise<string> {
	const res = await api(tutor, "/api/admin/students", "POST", { name, username, importLegacy });
	expect(res.status).toBe(201);
	const { password } = await res.json<{ password: string }>();
	expect(password).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
	return password;
}

beforeEach(async () => {
	// Each test starts with no students and no progress.
	const { keys } = await env.PROGRESS.list();
	await Promise.all(keys.map((k) => env.PROGRESS.delete(k.name)));
});

describe("password gate", () => {
	it("redirects page requests to sign-in", async () => {
		const res = await exports.default.fetch(`${BASE}/`, { headers: { Accept: "text/html" }, redirect: "manual" });
		expect(res.status).toBe(303);
		expect(res.headers.get("Location")).toBe("/login?next=%2F");
	});

	it("refuses files and data without a session", async () => {
		for (const path of ["/data/catalogue.json", "/files/physics/as-07-waves-questions.pdf", "/api/progress", "/api/me"]) {
			const res = await exports.default.fetch(`${BASE}${path}`);
			expect(res.status, path).toBe(401);
		}
	});

	it("shows a sign-in page with username and password fields", async () => {
		const res = await exports.default.fetch(`${BASE}/login`);
		expect(res.status).toBe(200);
		expect(res.headers.get("Content-Security-Policy")).toContain("default-src 'none'");
		const body = await res.text();
		expect(body).toContain('name="username"');
		expect(body).toContain('type="password"');
	});

	it("rejects a wrong password and an unknown user", async () => {
		for (const [username, password] of [
			[TUTOR, "wrong"],
			["nobody", "abcd-efgh-jkmn"],
		] as const) {
			const res = await exports.default.fetch(`${BASE}/login`, form({ username, password }));
			expect(res.status).toBe(401);
			expect(res.headers.get("Set-Cookie")).toBeNull();
		}
	});

	it("rejects cross-site sign-in posts", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, {
			...form({ username: TUTOR, password: TUTOR_PASSWORD }),
			headers: { "Content-Type": "application/x-www-form-urlencoded", "Sec-Fetch-Site": "cross-site", Origin: "null" },
		});
		expect(res.status).toBe(403);
	});

	it("does not redirect off-site after sign-in", async () => {
		const res = await exports.default.fetch(`${BASE}/login`, form({ username: TUTOR, password: TUTOR_PASSWORD, next: "//evil.example" }));
		expect(res.headers.get("Location")).toBe("/");
	});

	it("rejects a tampered session cookie", async () => {
		const cookie = await signIn(TUTOR, TUTOR_PASSWORD);
		const tampered = cookie.replace(/\.(\d+)\./, (_m, exp: string) => `.${Number(exp) + 999_999}.`);
		expect((await api(tampered, "/api/me")).status).toBe(401);
		// Swapping the username in a valid cookie must not work either.
		expect((await api(cookie.replace("=tutor.", "=someone."), "/api/me")).status).toBe(401);
	});
});

describe("students", () => {
	it("lets the tutor create a student who can then sign in", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const password = await createStudent(tutor, "Sam Example", "sam");
		// Typed without dashes and in capitals still works.
		const student = await signIn("SAM", password.replaceAll("-", "").toUpperCase());
		const me = await (await api(student, "/api/me")).json<{ username: string; role: string; name: string }>();
		expect(me).toEqual({ username: "sam", role: "student", name: "Sam Example" });
	});

	it("keeps the tutor API away from students", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const student = await signIn("sam", await createStudent(tutor, "Sam", "sam"));
		expect((await api(student, "/api/admin/students")).status).toBe(403);
		expect((await api(student, "/api/admin/students", "POST", { name: "X", username: "xx1" })).status).toBe(403);
	});

	it("never returns password hashes", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		await createStudent(tutor, "Sam", "sam");
		const text = await (await api(tutor, "/api/admin/students")).text();
		expect(text).not.toMatch(/"(hash|salt)"/);
	});

	it("rejects bad and reserved usernames, and duplicates", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		for (const username of ["a", "Has Space", "tutor", "-dash"]) {
			expect((await api(tutor, "/api/admin/students", "POST", { name: "X", username })).status, username).not.toBe(201);
		}
		await createStudent(tutor, "Sam", "sam");
		expect((await api(tutor, "/api/admin/students", "POST", { name: "Sam 2", username: "sam" })).status).toBe(409);
	});

	it("keeps each student's progress separate, and shows it to the tutor", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const sam = await signIn("sam", await createStudent(tutor, "Sam", "sam"));
		const ana = await signIn("ana", await createStudent(tutor, "Ana", "ana"));
		await api(sam, "/api/progress", "PUT", { entries: { "q:abc": { v: 1, t: 10 } } });
		const anaEntries = (await (await api(ana, "/api/progress")).json<{ entries: object }>()).entries;
		expect(anaEntries).toEqual({});
		const list = await (await api(tutor, "/api/admin/students")).json<{ students: Array<{ username: string; entries: object }> }>();
		expect(list.students.find((s) => s.username === "sam")?.entries).toEqual({ "q:abc": { v: 1, t: 10 } });
	});

	it("signs a student out when the password is reset or the account is disabled", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const oldPassword = await createStudent(tutor, "Sam", "sam");
		const sam = await signIn("sam", oldPassword);

		const reset = await (await api(tutor, "/api/admin/students/sam/reset", "POST")).json<{ password: string }>();
		expect((await api(sam, "/api/me")).status).toBe(401);
		const login = await exports.default.fetch(`${BASE}/login`, form({ username: "sam", password: oldPassword }));
		expect(login.status).toBe(401);

		const sam2 = await signIn("sam", reset.password);
		await api(tutor, "/api/admin/students/sam", "PATCH", { disabled: true });
		expect((await api(sam2, "/api/me")).status).toBe(401);
		expect((await exports.default.fetch(`${BASE}/login`, form({ username: "sam", password: reset.password }))).status).toBe(401);
	});

	it("archives progress when a student is removed", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const sam = await signIn("sam", await createStudent(tutor, "Sam", "sam"));
		await api(sam, "/api/progress", "PUT", { entries: { "q:abc": { v: 1, t: 10 } } });
		expect((await api(tutor, "/api/admin/students/sam", "DELETE")).status).toBe(200);
		expect((await api(sam, "/api/me")).status).toBe(401);
		const { keys } = await env.PROGRESS.list({ prefix: "progress:removed:sam:" });
		expect(keys).toHaveLength(1);
	});

	it("imports pre-accounts progress into one student, once", async () => {
		await env.PROGRESS.put("progress:v1", JSON.stringify({ entries: { "q:old": { v: 1, t: 5 } } }));
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const before = await (await api(tutor, "/api/admin/students")).json<{ legacy: { count: number } }>();
		expect(before.legacy.count).toBe(1);
		const sam = await signIn("sam", await createStudent(tutor, "Sam", "sam", true));
		expect((await (await api(sam, "/api/progress")).json<{ entries: object }>()).entries).toEqual({ "q:old": { v: 1, t: 5 } });
		const after = await (await api(tutor, "/api/admin/students")).json<{ legacy: { count: number } }>();
		expect(after.legacy.count).toBe(0);
		expect((await env.PROGRESS.list({ prefix: "progress:legacy-backup:" })).keys).toHaveLength(1);
	});
});

describe("progress API", () => {
	it("merges entries so the newest change wins", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		expect(
			(await api(tutor, "/api/progress", "PUT", { entries: { "q:abc": { v: 1, t: 200 }, "t:x": { v: "doing", t: 100 } } })).status,
		).toBe(200);
		const res = await api(tutor, "/api/progress", "PUT", {
			entries: { "q:abc": { v: null, t: 150 }, "n:x": { v: "remember units", t: 300 } },
		});
		const { entries } = await res.json<{ entries: Record<string, { v: unknown }> }>();
		expect(entries["q:abc"]?.v).toBe(1);
		expect(entries["n:x"]?.v).toBe("remember units");
		expect(entries["t:x"]?.v).toBe("doing");
	});

	it("rejects malformed payloads", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		expect((await api(tutor, "/api/progress", "PUT", { entries: { "bad key!": { v: 1, t: 1 } } })).status).toBe(400);
	});

	it("refuses saves from a page that was opened as a different account", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const res = await exports.default.fetch(`${BASE}/api/progress`, {
			method: "PUT",
			headers: { Cookie: tutor, "Content-Type": "application/json", "Sec-Fetch-Site": "same-origin", "X-Expected-User": "sam" },
			body: JSON.stringify({ entries: { "q:abc": { v: 1, t: 1 } } }),
		});
		expect(res.status).toBe(409);
		expect((await (await api(tutor, "/api/progress")).json<{ entries: object }>()).entries).toEqual({});
	});

	it("rejects cross-site writes", async () => {
		const tutor = await signIn(TUTOR, TUTOR_PASSWORD);
		const res = await exports.default.fetch(`${BASE}/api/progress`, {
			method: "PUT",
			headers: { Cookie: tutor, "Content-Type": "application/json", "Sec-Fetch-Site": "cross-site" },
			body: JSON.stringify({ entries: {} }),
		});
		expect(res.status).toBe(403);
	});
});
