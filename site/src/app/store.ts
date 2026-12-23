// Progress store: local first, synced to the server in the background.
// Each entry is { v, t }; the newer t wins when merging, on both client and server.

type Value = string | number | boolean | null;
interface Entry {
	v: Value;
	t: number;
}
type Entries = Record<string, Entry>;
export type SyncState = "saved" | "saving" | "offline";

// Cached per user, so two people sharing a device never see each other's progress.
const localKey = (user: string): string => `pp:progress:v2:${user}`;
const pendingKey = (user: string): string => `pp:pending:v2:${user}`;
// From before accounts existed.
const OLD_LOCAL_KEY = "pp:progress:v1";
const OLD_PENDING_KEY = "pp:pending:v1";
const FLUSH_DELAY_MS = 2500;
const REFRESH_AFTER_MS = 60_000;

function isEntry(x: unknown): x is Entry {
	if (typeof x !== "object" || x === null || !("t" in x) || !("v" in x)) {
		return false;
	}
	const v: unknown = x.v;
	return typeof x.t === "number" && (v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean");
}

/** Keep only well-formed entries from untrusted JSON (localStorage or network). */
function toEntries(x: unknown): Entries {
	const out: Entries = {};
	if (typeof x !== "object" || x === null) {
		return out;
	}
	for (const [k, e] of Object.entries(x)) {
		if (isEntry(e)) {
			out[k] = e;
		}
	}
	return out;
}

async function entriesFrom(res: Response): Promise<Entries> {
	const body: unknown = await res.json();
	return toEntries(typeof body === "object" && body !== null && "entries" in body ? body.entries : null);
}

function readLocal(key: string): Entries {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
		return toEntries(parsed);
	} catch {
		return {};
	}
}

function merge(into: Entries, from: Entries): boolean {
	let changed = false;
	for (const [k, e] of Object.entries(from)) {
		const cur = into[k];
		if (!cur || e.t > cur.t) {
			into[k] = e;
			changed = true;
		}
	}
	return changed;
}

class Store {
	private entries: Entries = {};
	private pending: Entries = {};
	private user = "";
	private timer: ReturnType<typeof setTimeout> | undefined;
	private inflight = false;
	private lastPull = 0;
	private listeners = new Set<(remote: boolean) => void>();
	private syncListeners = new Set<(s: SyncState) => void>();
	state: SyncState = "saved";

	/**
	 * Load this user's cached progress. Call once, before anything else.
	 * `adoptOldChanges`: changes made on this device before accounts existed that never reached
	 * the server. Only a student adopts them (it was their device); the tutor discards them, since
	 * saved progress is moved to the right student from the Students page instead.
	 */
	init(user: string, adoptOldChanges: boolean): void {
		this.user = user;
		this.entries = readLocal(localKey(user));
		this.pending = readLocal(pendingKey(user));
		const oldPending = readLocal(OLD_PENDING_KEY);
		if (adoptOldChanges && Object.keys(oldPending).length) {
			merge(this.entries, oldPending);
			merge(this.pending, oldPending);
			this.persist();
		}
		try {
			localStorage.removeItem(OLD_LOCAL_KEY);
			localStorage.removeItem(OLD_PENDING_KEY);
		} catch {
			// Storage blocked: nothing to clean up.
		}
	}

	get(key: string): Value {
		return this.entries[key]?.v ?? null;
	}

	entry(key: string): Entry | undefined {
		return this.entries[key];
	}

	all(): Readonly<Entries> {
		return this.entries;
	}

	set(key: string, v: Value): void {
		const e = { v, t: Date.now() };
		this.entries[key] = e;
		this.pending[key] = e;
		this.persist();
		this.emit(false);
		this.schedule();
	}

	/** Change listeners. `remote` is true when the change came from another device. */
	onChange(fn: (remote: boolean) => void): () => void {
		this.listeners.add(fn);
		return () => this.listeners.delete(fn);
	}

	onSync(fn: (s: SyncState) => void): void {
		this.syncListeners.add(fn);
		fn(this.state);
	}

	private emit(remote: boolean): void {
		for (const fn of this.listeners) {
			fn(remote);
		}
	}

	private setState(s: SyncState): void {
		this.state = s;
		for (const fn of this.syncListeners) {
			fn(s);
		}
	}

	private persist(): void {
		try {
			localStorage.setItem(localKey(this.user), JSON.stringify(this.entries));
			localStorage.setItem(pendingKey(this.user), JSON.stringify(this.pending));
		} catch {
			// Storage full or blocked: the server copy is still the source of truth.
		}
	}

	private schedule(): void {
		clearTimeout(this.timer);
		this.setState("saving");
		this.timer = setTimeout(() => void this.flush(), FLUSH_DELAY_MS);
	}

	private handleAuth(res: Response): void {
		if (res.status === 401) {
			location.href = `/login?next=${encodeURIComponent(location.pathname + location.hash)}`;
		} else if (res.status === 409) {
			// Someone else signed in on this browser in another tab: start again as them.
			location.reload();
		}
	}

	async pull(): Promise<void> {
		try {
			const res = await fetch("/api/progress", {
				credentials: "same-origin",
				cache: "no-store",
				headers: { "X-Expected-User": this.user },
			});
			this.handleAuth(res);
			if (!res.ok) {
				throw new Error(String(res.status));
			}
			const entries = await entriesFrom(res);
			this.lastPull = Date.now();
			if (merge(this.entries, entries)) {
				this.persist();
				this.emit(true);
			}
			// Anything local that is newer than the server still needs sending.
			for (const [k, e] of Object.entries(this.entries)) {
				const remote = entries[k];
				if (!remote || e.t > remote.t) {
					this.pending[k] = e;
				}
			}
			if (Object.keys(this.pending).length) {
				this.schedule();
			} else {
				this.setState("saved");
			}
		} catch {
			this.setState("offline");
		}
	}

	async flush(keepalive = false): Promise<void> {
		clearTimeout(this.timer);
		const batch = this.pending;
		if (!Object.keys(batch).length) {
			this.setState("saved");
			return;
		}
		if (this.inflight && !keepalive) {
			this.schedule();
			return;
		}
		this.inflight = true;
		this.setState("saving");
		try {
			const res = await fetch("/api/progress", {
				method: "PUT",
				credentials: "same-origin",
				headers: { "Content-Type": "application/json", "X-Expected-User": this.user },
				body: JSON.stringify({ entries: batch }),
				keepalive,
			});
			this.handleAuth(res);
			if (!res.ok) {
				throw new Error(String(res.status));
			}
			const entries = await entriesFrom(res);
			// Clear only what was sent and has not changed since.
			for (const [k, e] of Object.entries(batch)) {
				if (this.pending[k]?.t === e.t) {
					delete this.pending[k];
				}
			}
			const changed = merge(this.entries, entries);
			this.persist();
			if (changed) {
				this.emit(true);
			}
			this.setState(Object.keys(this.pending).length ? "saving" : "saved");
			if (Object.keys(this.pending).length) {
				this.schedule();
			}
		} catch {
			this.setState("offline");
			clearTimeout(this.timer);
			this.timer = setTimeout(() => void this.flush(), 15_000);
		} finally {
			this.inflight = false;
		}
	}

	/** Wire up page lifecycle: send on hide, refresh on return. */
	start(): void {
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "hidden") {
				void this.flush(true);
			} else if (Date.now() - this.lastPull > REFRESH_AFTER_MS) {
				void this.pull();
			}
		});
		window.addEventListener("online", () => void this.pull());
		window.addEventListener("storage", (e) => {
			if (e.key === localKey(this.user)) {
				this.entries = readLocal(localKey(this.user));
				this.emit(true);
			}
		});
	}
}

export const store = new Store();
