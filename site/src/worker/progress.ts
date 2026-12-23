// Progress sync. One record holds every entry as { key: { v, t } } where t is the
// client timestamp of the last change. Merging keeps the newer entry per key, so
// two devices editing different things never overwrite each other.

/** Progress from before multi-user accounts; the tutor can import it into one student. */
export const LEGACY_PROGRESS_KEY = "progress:v1";
export const progressKey = (username: string): string => `progress:v1:u:${username}`;
const MAX_BODY_BYTES = 512 * 1024;
const MAX_ENTRIES = 20_000;
const MAX_KEY_LEN = 80;
const MAX_STRING_LEN = 4000;

export type EntryValue = string | number | boolean | null;
export interface Entry {
	v: EntryValue;
	t: number;
}
export type Entries = Record<string, Entry>;

export class ValidationError extends Error {}

export function validateEntries(input: unknown): Entries {
	if (!input || typeof input !== "object" || Array.isArray(input)) {
		throw new ValidationError("entries must be an object");
	}
	const out: Entries = {};
	const pairs: Array<[string, unknown]> = Object.entries(input);
	if (pairs.length > MAX_ENTRIES) {
		throw new ValidationError("too many entries");
	}
	for (const [key, raw] of pairs) {
		if (key.length === 0 || key.length > MAX_KEY_LEN || !/^[\w:.-]+$/.test(key)) {
			throw new ValidationError(`bad key: ${key.slice(0, 20)}`);
		}
		if (!raw || typeof raw !== "object") {
			throw new ValidationError(`bad entry: ${key}`);
		}
		const v: unknown = "v" in raw ? raw.v : undefined;
		const t: unknown = "t" in raw ? raw.t : undefined;
		if (typeof t !== "number" || !Number.isFinite(t) || t < 0) {
			throw new ValidationError(`bad timestamp: ${key}`);
		}
		const ok =
			v === null ||
			typeof v === "boolean" ||
			(typeof v === "number" && Number.isFinite(v)) ||
			(typeof v === "string" && v.length <= MAX_STRING_LEN);
		if (!ok) {
			throw new ValidationError(`bad value: ${key}`);
		}
		out[key] = { v, t };
	}
	return out;
}

export function mergeEntries(base: Entries, incoming: Entries): Entries {
	const merged: Entries = { ...base };
	for (const [k, e] of Object.entries(incoming)) {
		const cur = merged[k];
		if (!cur || e.t >= cur.t) {
			merged[k] = e;
		}
	}
	return merged;
}

export async function readProgress(kv: KVNamespace, key: string): Promise<Entries> {
	const stored = await kv.get<unknown>(key, "json");
	if (typeof stored !== "object" || stored === null || !("entries" in stored)) {
		return {};
	}
	try {
		return validateEntries(stored.entries);
	} catch {
		return {};
	}
}

export async function writeProgress(kv: KVNamespace, key: string, entries: Entries): Promise<void> {
	await kv.put(key, JSON.stringify({ entries, savedAt: Date.now() }));
}

/** GET or PUT the signed-in user's own progress. */
export async function handleProgress(request: Request, kv: KVNamespace, username: string): Promise<Response> {
	const key = progressKey(username);
	if (request.method === "GET") {
		return Response.json({ entries: await readProgress(kv, key) }, { headers: { "Cache-Control": "no-store" } });
	}
	if (request.method !== "PUT") {
		return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, PUT" } });
	}
	if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
		return Response.json({ error: "expected application/json" }, { status: 415 });
	}
	const text = await request.text();
	if (text.length > MAX_BODY_BYTES) {
		return Response.json({ error: "payload too large" }, { status: 413 });
	}
	let incoming: Entries;
	try {
		const body: unknown = JSON.parse(text);
		incoming = validateEntries(typeof body === "object" && body !== null && "entries" in body ? body.entries : null);
	} catch (error) {
		const msg = error instanceof ValidationError ? error.message : "invalid JSON";
		return Response.json({ error: msg }, { status: 400 });
	}
	const merged = mergeEntries(await readProgress(kv, key), incoming);
	if (Object.keys(merged).length > MAX_ENTRIES) {
		return Response.json({ error: "too many entries" }, { status: 413 });
	}
	await writeProgress(kv, key, merged);
	return Response.json({ entries: merged }, { headers: { "Cache-Control": "no-store" } });
}
