// Tutor view: the list of students, each student's progress, and account management.
// Every call here is checked again on the server; the tutor role in the page is only for layout.

import {
	allTopics,
	findQuestion,
	getCatalogue,
	keys,
	pct,
	readerFor,
	STATUS_LABEL,
	tallyTopic,
	tallyTopics,
	topicFraction,
	topicStatus,
} from "./data.ts";
import type { ProgressValue, Reader } from "./data.ts";
import { icons } from "./icons.ts";
import { $, $opt, activityDays, activityStrip, bar, esc, isElement, pad, relativeDay, toast } from "./ui.ts";

type Entries = Record<string, { v: ProgressValue; t: number }>;

interface StudentRow {
	username: string;
	name: string;
	disabled: boolean;
	createdAt: number;
	entries: Entries;
}

interface Roster {
	students: Array<StudentRow>;
	legacy: { count: number };
}

// ---------- API ----------

class ApiError extends Error {}

/** Calls the tutor API and parses the response with `parse`, so callers get a typed result. */
async function call<T>(path: string, parse: (data: unknown) => T, method = "GET", body?: object): Promise<T> {
	const res = await fetch(path, {
		method,
		credentials: "same-origin",
		headers: body ? { "Content-Type": "application/json" } : {},
		body: body ? JSON.stringify(body) : undefined,
	});
	if (res.status === 401) {
		location.href = `/login?next=${encodeURIComponent(location.pathname + location.hash)}`;
		throw new ApiError("Signed out");
	}
	const data: unknown = await res.json().catch(() => null);
	if (!res.ok) {
		const msg =
			typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
				? data.error
				: `Request failed (${res.status})`;
		throw new ApiError(msg);
	}
	return parse(data);
}

const ignore = (): null => null;

function isValue(v: unknown): v is ProgressValue {
	return v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean";
}

function toEntries(x: unknown): Entries {
	const out: Entries = {};
	if (typeof x !== "object" || x === null) {
		return out;
	}
	const pairs: Array<[string, unknown]> = Object.entries(x);
	for (const [k, e] of pairs) {
		if (typeof e === "object" && e !== null && "v" in e && "t" in e && isValue(e.v) && typeof e.t === "number") {
			out[k] = { v: e.v, t: e.t };
		}
	}
	return out;
}

function toRoster(x: unknown): Roster {
	const roster: Roster = { students: [], legacy: { count: 0 } };
	if (typeof x !== "object" || x === null) {
		return roster;
	}
	if ("legacy" in x && typeof x.legacy === "object" && x.legacy !== null && "count" in x.legacy && typeof x.legacy.count === "number") {
		roster.legacy.count = x.legacy.count;
	}
	if ("students" in x && Array.isArray(x.students)) {
		const list: Array<unknown> = x.students;
		for (const s of list) {
			if (
				typeof s === "object" &&
				s !== null &&
				"username" in s &&
				typeof s.username === "string" &&
				"name" in s &&
				typeof s.name === "string" &&
				"disabled" in s &&
				typeof s.disabled === "boolean" &&
				"createdAt" in s &&
				typeof s.createdAt === "number"
			) {
				roster.students.push({
					username: s.username,
					name: s.name,
					disabled: s.disabled,
					createdAt: s.createdAt,
					entries: toEntries("entries" in s ? s.entries : null),
				});
			}
		}
	}
	return roster;
}

function passwordFrom(x: unknown): string {
	return typeof x === "object" && x !== null && "password" in x && typeof x.password === "string" ? x.password : "";
}

const loadRoster = async (): Promise<Roster> => call("/api/admin/students", toRoster);

// ---------- shared bits ----------

function lastActive(entries: Entries): number | null {
	let max = 0;
	for (const e of Object.values(entries)) {
		max = Math.max(max, e.t);
	}
	return max || null;
}

function summary(get: Reader) {
	return tallyTopics(allTopics(), get);
}

/** Credentials shown once after creating a student or resetting a password. */
function credentialsCard(name: string, username: string, password: string): string {
	return `
	<div class="card cred" role="status">
		<div class="cred-head">
			<div>
				<div class="eyebrow">Give these to ${esc(name)}</div>
				<div class="muted" style="font-size:13px">Shown only once. If they are lost, reset the password.</div>
			</div>
			<button class="btn btn-sm" type="button" data-copy="${esc(`Username: ${username}\nPassword: ${password}`)}">Copy both</button>
		</div>
		<dl class="cred-grid">
			<dt>Username</dt><dd><code>${esc(username)}</code></dd>
			<dt>Password</dt><dd><code>${esc(password)}</code></dd>
		</dl>
	</div>`;
}

function wireCopy(root: HTMLElement): void {
	root.addEventListener("click", (e) => {
		const btn = isElement(e.target) ? e.target.closest<HTMLButtonElement>("[data-copy]") : null;
		if (btn?.dataset.copy) {
			void navigator.clipboard.writeText(btn.dataset.copy).then(
				() => toast("Copied"),
				() => toast("Could not copy. Select the text instead."),
			);
		}
	});
}

const suggestUsername = (name: string): string =>
	name
		.toLowerCase()
		.normalize("NFKD")
		.replaceAll(/[^a-z0-9]+/g, "-")
		.replaceAll(/^-+|-+$/g, "")
		.slice(0, 32);

// ---------- students list ----------

export async function renderTutorHome(app: HTMLElement): Promise<void> {
	app.innerHTML = `<div class="page"><div class="skeleton" style="height:36px;width:200px"></div><div class="skeleton" style="height:240px;margin-top:32px"></div></div>`;
	let roster: Roster;
	try {
		roster = await loadRoster();
	} catch (error) {
		app.innerHTML = `<div class="page"><div class="card empty">Could not load students. ${esc(error instanceof ApiError ? error.message : "Check your connection and refresh.")}</div></div>`;
		return;
	}
	const weekAgo = Date.now() - 7 * 86_400_000;
	const activeThisWeek = roster.students.filter((s) => (lastActive(s.entries) ?? 0) > weekAgo).length;

	app.innerHTML = `
	<div class="page view-enter">
		<div class="page-head">
			<div>
				<h1>Students</h1>
				<p class="lede num">${roster.students.length} student${roster.students.length === 1 ? "" : "s"} · ${activeThisWeek} active in the last 7 days</p>
			</div>
			<button class="btn btn-primary" type="button" id="add-toggle" aria-expanded="false" aria-controls="add-form">${icons.plus} Add student</button>
		</div>

		<div id="cred-slot"></div>

		<form class="card add-form" id="add-form" hidden>
			<h2>New student</h2>
			<div class="fields">
				<label class="field"><span>Name</span><input name="name" required maxlength="60" autocomplete="off" placeholder="e.g. Sam Lee"></label>
				<label class="field"><span>Username</span><input name="username" required pattern="[a-z0-9][a-z0-9-]{1,30}[a-z0-9]" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="e.g. sam-lee"><small class="muted">Lowercase letters, numbers and dashes</small></label>
			</div>
			${
				roster.legacy.count
					? `<label class="check"><input type="checkbox" name="importLegacy"> <span>Give this student the progress saved before accounts were added <span class="muted num">(${roster.legacy.count} items)</span></span></label>`
					: ""
			}
			<p class="form-error" role="alert" hidden></p>
			<div class="form-actions">
				<button class="btn btn-primary" type="submit">Create and show password</button>
				<button class="btn" type="button" id="add-cancel">Cancel</button>
			</div>
		</form>

		${
			roster.students.length
				? `<ul class="card topic-list student-list">${roster.students
						.map((s) => {
							const get = readerFor(s.entries);
							const t = summary(get);
							const last = lastActive(s.entries);
							return `
					<li><a class="student-row" href="#/tutor/${esc(s.username)}">
						<span class="avatar" aria-hidden="true">${esc(s.name.slice(0, 1).toUpperCase())}</span>
						<span style="min-width:0">
							<span class="topic-name">${esc(s.name)}</span>${s.disabled ? `<span class="badge">Disabled</span>` : ""}
							<div class="topic-sub">@${esc(s.username)} · ${last ? `active ${relativeDay(last)}` : "not started"}</div>
						</span>
						${bar(t.fraction)}
						<span class="topic-count num pct-col">${pct(t.fraction)}</span>
						<span class="topic-count num" title="Questions done">${t.done.toLocaleString()} done</span>
						<span class="topic-count num ${t.review ? "has-review" : ""}" title="Marked for review">${t.review} to review</span>
					</a></li>`;
						})
						.join("")}</ul>`
				: `<div class="card empty">No students yet. Add one to create their sign-in details.</div>`
		}
	</div>`;

	const form = $<HTMLFormElement>("#add-form");
	const toggle = $<HTMLButtonElement>("#add-toggle");
	const nameInput = $<HTMLInputElement>('input[name="name"]', form);
	const userInput = $<HTMLInputElement>('input[name="username"]', form);
	const error = $<HTMLElement>(".form-error", form);
	let userEdited = false;

	const show = (open: boolean) => {
		form.hidden = !open;
		toggle.setAttribute("aria-expanded", String(open));
		if (open) {
			nameInput.focus();
		}
	};
	toggle.addEventListener("click", () => show(toggle.getAttribute("aria-expanded") !== "true"));
	$<HTMLButtonElement>("#add-cancel").addEventListener("click", () => show(false));
	nameInput.addEventListener("input", () => {
		if (!userEdited) {
			userInput.value = suggestUsername(nameInput.value);
		}
	});
	userInput.addEventListener("input", () => {
		userEdited = true;
	});

	form.addEventListener("submit", (e) => {
		e.preventDefault();
		error.hidden = true;
		const submit = $<HTMLButtonElement>('button[type="submit"]', form);
		submit.disabled = true;
		const importLegacy = $opt<HTMLInputElement>('input[name="importLegacy"]', form)?.checked ?? false;
		const name = nameInput.value.trim();
		const username = userInput.value.trim().toLowerCase();
		call("/api/admin/students", passwordFrom, "POST", { name, username, importLegacy })
			.then(async (password) => {
				await renderTutorHome(app);
				const slot = $("#cred-slot");
				slot.innerHTML = credentialsCard(name, username, password);
				wireCopy(slot);
				toast(`${name} added. New sign-ins can take up to a minute to work everywhere.`, 4000);
			})
			.catch((error_: unknown) => {
				error.textContent = error_ instanceof Error ? error_.message : "Could not add the student";
				error.hidden = false;
				submit.disabled = false;
			});
	});
}

// ---------- one student ----------

export async function renderTutorStudent(app: HTMLElement, username: string): Promise<void> {
	app.innerHTML = `<div class="page"><div class="skeleton" style="height:36px;width:240px"></div><div class="skeleton" style="height:320px;margin-top:32px"></div></div>`;
	let roster: Roster;
	try {
		roster = await loadRoster();
	} catch (error) {
		app.innerHTML = `<div class="page"><div class="card empty">Could not load this student. ${esc(error instanceof ApiError ? error.message : "")}</div></div>`;
		return;
	}
	const s = roster.students.find((x) => x.username === username);
	if (!s) {
		app.innerHTML = `<div class="page view-enter"><div class="crumbs"><a href="#/tutor">Students</a></div><div class="card empty">No student called @${esc(username)}.</div></div>`;
		return;
	}
	const get = readerFor(s.entries);
	const all = summary(get);
	const last = lastActive(s.entries);
	const days = activityDays(s.entries);
	const doneThisWeek = days.slice(-7).reduce((a, b) => a + b, 0);

	const review = Object.entries(s.entries)
		.filter(([k, e]) => k.startsWith("q:") && e.v === 2)
		.sort((a, b) => b[1].t - a[1].t)
		.map(([k]) => findQuestion(k.slice(2)))
		.filter((x) => x !== undefined);

	const notes = allTopics()
		.map((topic) => ({ topic, text: get(keys.notes(topic.id)) }))
		.filter((n): n is { topic: (typeof n)["topic"]; text: string } => typeof n.text === "string" && n.text.trim() !== "");

	app.innerHTML = `
	<div class="page view-enter">
		<div class="crumbs"><a href="#/tutor">Students</a><span class="sep">/</span><span>${esc(s.name)}</span></div>
		<div class="page-head">
			<div>
				<h1>${esc(s.name)}${s.disabled ? `<span class="badge">Disabled</span>` : ""}</h1>
				<p class="lede num">@${esc(s.username)} · ${last ? `last active ${relativeDay(last)}` : "has not started yet"} · added ${new Date(s.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</p>
			</div>
			<div class="head-actions">
				<button class="btn btn-sm" type="button" data-action="reset">Reset password</button>
				<button class="btn btn-sm" type="button" data-action="toggle">${s.disabled ? "Enable" : "Disable"}</button>
				<button class="btn btn-sm btn-danger" type="button" data-action="remove">Remove</button>
			</div>
		</div>

		<div id="cred-slot"></div>

		<div class="stats">
			<div class="card stat"><div class="stat-label">Overall</div><div class="stat-value num">${pct(all.fraction)}</div></div>
			<div class="card stat"><div class="stat-label">Questions done</div><div class="stat-value num">${all.done.toLocaleString()} <small>/ ${all.total.toLocaleString()}</small></div></div>
			<div class="card stat"><div class="stat-label">Topics complete</div><div class="stat-value num">${all.topicsDone} <small>/ ${all.topics}</small></div></div>
			<div class="card stat"><div class="stat-label">To review</div><div class="stat-value num">${all.review}</div></div>
		</div>

		<div class="section grid-2" style="margin-top:var(--space-5)">
			<div>
				<div class="section-head"><h2>Activity</h2><span class="muted num" style="font-size:13px">Last 30 days</span></div>
				<div class="card activity">
					<div class="muted num" style="font-size:13px">${doneThisWeek} question${doneThisWeek === 1 ? "" : "s"} this week · active on ${days.filter((n) => n > 0).length} of the last 30 days</div>
					${activityStrip(days)}
				</div>
			</div>
			<div>
				<div class="section-head"><h2>Marked for review</h2><span class="muted num" style="font-size:13px">${review.length}</span></div>
				<div class="card">
					${
						review.length
							? `<ul class="review-list scroll">${review
									.map(
										({ ref, question }) => `
								<li><a href="#/t/${ref.topic.id}">
									<span class="flag">${icons.flag}</span>
									<span class="num">${esc(question.label)}</span>
									<span class="where">${esc(ref.topic.name)}</span>
								</a></li>`,
									)
									.join("")}</ul>`
							: `<div class="empty" style="font-size:14px">Nothing flagged.</div>`
					}
				</div>
			</div>
		</div>

		${getCatalogue()
			.subjects.map(
				(subject) => `
		<div class="section">
			<div class="section-head"><h2>${esc(subject.title)}</h2><span class="muted num" style="font-size:13px">${pct(tallyTopics(allTopics(subject), get).fraction)}</span></div>
			${subject.papers
				.map((paper) => {
					const pt = tallyTopics(paper.topics, get);
					return `
			<section class="group">
				<div class="group-head"><h2>${esc(paper.title)}</h2><span class="muted num" style="font-size:13px">${pt.topicsDone}/${pt.topics} topics</span>${bar(pt.fraction, `var(--${subject.id})`)}</div>
				<ul class="card topic-list">${paper.topics
					.map((t) => {
						const status = topicStatus(t, get);
						const tally = tallyTopic(t, get);
						return `
					<li><div class="topic-row static">
						<span class="topic-num">${pad(t.num)}</span>
						<span style="min-width:0"><span class="topic-name">${esc(t.name)}</span>${tally.review ? `<div class="topic-sub num has-review">${tally.review} to review</div>` : ""}</span>
						${bar(topicFraction(t, get), `var(--${subject.id})`)}
						<span class="topic-count num">${tally.done}/${tally.total}</span>
						<span class="pill" data-status="${status}">${STATUS_LABEL[status]}</span>
					</div></li>`;
					})
					.join("")}</ul>
			</section>`;
				})
				.join("")}
		</div>`,
			)
			.join("")}

		<div class="section">
			<div class="section-head"><h2>Student's own notes</h2><span class="muted num" style="font-size:13px">${notes.length} topic${notes.length === 1 ? "" : "s"}</span></div>
			${
				notes.length
					? `<div class="notes-grid">${notes
							.map(
								(n) =>
									`<div class="card note-card"><a class="eyebrow" href="#/t/${n.topic.id}">${esc(n.topic.name)}</a><p>${esc(n.text)}</p></div>`,
							)
							.join("")}</div>`
					: `<div class="card empty" style="font-size:14px">No notes yet.</div>`
			}
		</div>
	</div>`;

	const slot = $("#cred-slot");
	wireCopy(slot);
	let confirmTimer: ReturnType<typeof setTimeout> | undefined;

	for (const btn of app.querySelectorAll<HTMLButtonElement>("[data-action]")) {
		btn.addEventListener("click", () => {
			const action = btn.dataset.action;
			if (action === "reset") {
				btn.disabled = true;
				call(`/api/admin/students/${encodeURIComponent(s.username)}/reset`, passwordFrom, "POST")
					.then((password) => {
						slot.innerHTML = credentialsCard(s.name, s.username, password);
						toast(`New password for ${s.name}. They have been signed out on every device.`, 4000);
					})
					.catch((error: unknown) => toast(error instanceof Error ? error.message : "Could not reset"))
					.finally(() => (btn.disabled = false));
			} else if (action === "toggle") {
				btn.disabled = true;
				call(`/api/admin/students/${encodeURIComponent(s.username)}`, ignore, "PATCH", { disabled: !s.disabled })
					.then(async () => {
						toast(s.disabled ? `${s.name} can sign in again` : `${s.name} is disabled and signed out`);
						await renderTutorStudent(app, username);
					})
					.catch((error: unknown) => {
						toast(error instanceof Error ? error.message : "Could not update");
						btn.disabled = false;
					});
			} else if (action === "remove") {
				// Two-step confirmation without a modal: the button asks once more for 5 seconds.
				if (btn.dataset.confirm !== "true") {
					btn.dataset.confirm = "true";
					btn.textContent = `Confirm: remove ${s.name}`;
					clearTimeout(confirmTimer);
					confirmTimer = setTimeout(() => {
						btn.dataset.confirm = "false";
						btn.textContent = "Remove";
					}, 5000);
					return;
				}
				clearTimeout(confirmTimer);
				btn.disabled = true;
				call(`/api/admin/students/${encodeURIComponent(s.username)}`, ignore, "DELETE")
					.then(() => {
						toast(`${s.name} removed. Their progress is archived, not erased.`, 4000);
						location.hash = "#/tutor";
					})
					.catch((error: unknown) => {
						toast(error instanceof Error ? error.message : "Could not remove");
						btn.disabled = false;
					});
			}
		});
	}
}
