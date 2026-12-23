// Student accounts, stored as one KV record. The tutor account is not stored here:
// its username comes from config (ADMIN_USERNAME) and its password is a Worker secret,
// so the tutor can never be locked out by a bad write.

import type { PasswordHash } from "./crypto.ts";
import { generatePassword, hashPassword } from "./crypto.ts";

export const USERS_KEY = "users:v1";
export const MAX_STUDENTS = 200;

export interface Student extends PasswordHash {
	name: string;
	/** Bumped on password reset or disable, which ends that student's sessions. */
	sessionVersion: number;
	disabled: boolean;
	createdAt: number;
}

export type StudentMap = Record<string, Student>;

/** The public view of a student: never includes the password hash. */
export interface StudentInfo {
	username: string;
	name: string;
	disabled: boolean;
	createdAt: number;
}

export const USERNAME_RE = /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/;

export function toInfo(username: string, s: Student): StudentInfo {
	return { username, name: s.name, disabled: s.disabled, createdAt: s.createdAt };
}

function isStudent(x: unknown): x is Student {
	if (typeof x !== "object" || x === null) {
		return false;
	}
	return (
		"name" in x &&
		typeof x.name === "string" &&
		"salt" in x &&
		typeof x.salt === "string" &&
		"hash" in x &&
		typeof x.hash === "string" &&
		"iterations" in x &&
		typeof x.iterations === "number" &&
		"sessionVersion" in x &&
		typeof x.sessionVersion === "number" &&
		"disabled" in x &&
		typeof x.disabled === "boolean" &&
		"createdAt" in x &&
		typeof x.createdAt === "number"
	);
}

export async function loadStudents(kv: KVNamespace): Promise<StudentMap> {
	const raw = await kv.get<unknown>(USERS_KEY, "json");
	const out: StudentMap = {};
	if (typeof raw === "object" && raw !== null && "students" in raw && typeof raw.students === "object" && raw.students !== null) {
		const entries: Array<[string, unknown]> = Object.entries(raw.students);
		for (const [username, s] of entries) {
			if (isStudent(s)) {
				out[username] = s;
			}
		}
	}
	return out;
}

export async function saveStudents(kv: KVNamespace, students: StudentMap): Promise<void> {
	await kv.put(USERS_KEY, JSON.stringify({ students }));
}

export function cleanName(name: string): string {
	return name.replaceAll(/\s+/g, " ").trim().slice(0, 60);
}

export async function newStudent(name: string): Promise<{ student: Student; password: string }> {
	const password = generatePassword();
	const student: Student = { name, ...(await hashPassword(password)), sessionVersion: 1, disabled: false, createdAt: Date.now() };
	return { student, password };
}

export async function resetPassword(s: Student): Promise<{ student: Student; password: string }> {
	const password = generatePassword();
	return { student: { ...s, ...(await hashPassword(password)), sessionVersion: s.sessionVersion + 1 }, password };
}
