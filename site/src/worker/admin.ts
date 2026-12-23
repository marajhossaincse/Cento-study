// Tutor-only API. The caller has already been identified as the tutor.
//
// GET    /api/admin/students              students + their progress, and any legacy progress
// POST   /api/admin/students              { name, username, importLegacy? } -> { student, password }
// POST   /api/admin/students/:u/reset     -> { password }   (ends that student's sessions)
// PATCH  /api/admin/students/:u           { name?, disabled? }
// DELETE /api/admin/students/:u           removes the account; progress is archived, not erased

import { LEGACY_PROGRESS_KEY, progressKey, readProgress, writeProgress } from "./progress.ts";
import { cleanName, loadStudents, MAX_STUDENTS, newStudent, resetPassword, saveStudents, toInfo, USERNAME_RE } from "./users.ts";

const json = (body: unknown, status = 200): Response => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400): Response => json({ error }, status);

interface AdminBody {
	name?: string;
	username?: string;
	importLegacy?: boolean;
	disabled?: boolean;
}

/** Parse a JSON request body into the known fields; anything else is ignored. */
async function readBody(request: Request): Promise<AdminBody | null> {
	if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
		return null;
	}
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return null;
	}
	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return null;
	}
	const out: AdminBody = {};
	if ("name" in body && typeof body.name === "string") {
		out.name = body.name;
	}
	if ("username" in body && typeof body.username === "string") {
		out.username = body.username;
	}
	if ("importLegacy" in body && typeof body.importLegacy === "boolean") {
		out.importLegacy = body.importLegacy;
	}
	if ("disabled" in body && typeof body.disabled === "boolean") {
		out.disabled = body.disabled;
	}
	return out;
}

export async function handleAdmin(request: Request, kv: KVNamespace, path: string, adminUsername: string): Promise<Response> {
	const rest = path.replace(/^\/api\/admin\/students\/?/, "");
	const [username = "", action = ""] = rest.split("/");
	const method = request.method;

	// List
	if (!username && method === "GET") {
		const students = await loadStudents(kv);
		const usernames = Object.keys(students).sort();
		const [progress, legacy] = await Promise.all([
			Promise.all(usernames.map((u) => readProgress(kv, progressKey(u)))),
			readProgress(kv, LEGACY_PROGRESS_KEY),
		]);
		return json({
			students: usernames.map((u, i) => ({ ...toInfo(u, students[u] ?? never()), entries: progress[i] ?? {} })),
			legacy: { count: Object.keys(legacy).length },
		});
	}

	// Create
	if (!username && method === "POST") {
		const body = await readBody(request);
		if (!body) {
			return fail("Expected a JSON body");
		}
		const name = cleanName(body.name ?? "");
		const newUsername = (body.username ?? "").trim().toLowerCase();
		if (!name) {
			return fail("Enter the student's name");
		}
		if (!USERNAME_RE.test(newUsername)) {
			return fail("Username must be 3 to 32 characters: lowercase letters, numbers and dashes");
		}
		if (newUsername === adminUsername) {
			return fail("That username is reserved for the tutor");
		}
		const students = await loadStudents(kv);
		if (students[newUsername]) {
			return fail("That username is already taken", 409);
		}
		if (Object.keys(students).length >= MAX_STUDENTS) {
			return fail("Student limit reached", 409);
		}
		const { student, password } = await newStudent(name);
		students[newUsername] = student;
		await saveStudents(kv, students);

		let imported = 0;
		if (body.importLegacy === true) {
			const legacy = await readProgress(kv, LEGACY_PROGRESS_KEY);
			imported = Object.keys(legacy).length;
			if (imported) {
				await writeProgress(kv, progressKey(newUsername), legacy);
				// Keep a copy rather than erasing it, then clear the slot so it cannot be imported twice.
				await writeProgress(kv, `progress:legacy-backup:${Date.now()}`, legacy);
				await kv.delete(LEGACY_PROGRESS_KEY);
			}
		}
		return json({ student: toInfo(newUsername, student), password, imported }, 201);
	}

	if (!username) {
		return fail("Method not allowed", 405);
	}

	const students = await loadStudents(kv);
	const current = students[username];
	if (!current) {
		return fail("No student with that username", 404);
	}

	// Reset password
	if (action === "reset" && method === "POST") {
		const { student, password } = await resetPassword(current);
		students[username] = student;
		await saveStudents(kv, students);
		return json({ student: toInfo(username, student), password });
	}

	if (action) {
		return fail("Not found", 404);
	}

	// Rename or enable / disable
	if (method === "PATCH") {
		const body = await readBody(request);
		if (!body) {
			return fail("Expected a JSON body");
		}
		const next = { ...current };
		if (body.name !== undefined) {
			const name = cleanName(body.name);
			if (!name) {
				return fail("Enter the student's name");
			}
			next.name = name;
		}
		if (body.disabled !== undefined && body.disabled !== current.disabled) {
			next.disabled = body.disabled;
			next.sessionVersion = current.sessionVersion + 1; // signs them out everywhere
		}
		students[username] = next;
		await saveStudents(kv, students);
		return json({ student: toInfo(username, next) });
	}

	// Remove
	if (method === "DELETE") {
		const progress = await readProgress(kv, progressKey(username));
		if (Object.keys(progress).length) {
			await writeProgress(kv, `progress:removed:${username}:${Date.now()}`, progress);
		}
		await kv.delete(progressKey(username));
		delete students[username];
		await saveStudents(kv, students);
		return json({ removed: username });
	}

	return fail("Method not allowed", 405);
}

function never(): never {
	throw new Error("unreachable");
}
