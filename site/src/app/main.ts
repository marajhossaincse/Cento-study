import "./styles.css";

import {
	allTopics,
	findQuestion,
	findSubject,
	findTopic,
	formatBytes,
	getCatalogue,
	keys,
	loadCatalogue,
	pct,
	questionState,
	STATUS_LABEL,
	tallyTopic,
	tallyTopics,
	topicFraction,
	topicStatus,
} from "./data.ts";
import type { Question, Subject, Topic, TopicRef, TopicStatus } from "./data.ts";
import { icons } from "./icons.ts";
import { store } from "./store.ts";
import type { SyncState } from "./store.ts";
import { initTheme, cycleTheme, currentThemeChoice } from "./theme.ts";
import { renderTutorHome, renderTutorStudent } from "./tutor.ts";
import { $, $opt, activityDays, activityStrip, bar, download, esc, isElement, isHTMLElement, pad, toast } from "./ui.ts";

const app = $<HTMLElement>("#app");

interface Me {
	username: string;
	name: string;
	role: "tutor" | "student";
}
let me: Me = { username: "", name: "", role: "student" };

async function loadMe(): Promise<Me> {
	const res = await fetch("/api/me", { credentials: "same-origin", cache: "no-store" });
	if (res.status === 401) {
		location.href = `/login?next=${encodeURIComponent(location.pathname + location.hash)}`;
		throw new Error("signed out");
	}
	const data: unknown = await res.json();
	if (
		typeof data !== "object" ||
		data === null ||
		!("username" in data) ||
		typeof data.username !== "string" ||
		!("name" in data) ||
		typeof data.name !== "string" ||
		!("role" in data) ||
		(data.role !== "tutor" && data.role !== "student")
	) {
		throw new Error("Could not read your account");
	}
	return { username: data.username, name: data.name, role: data.role };
}
const subjectIcon = (s: Subject): string => (s.id === "maths" ? icons.sigma : icons.atom);

// ---------- header ----------

function renderHeader(): void {
	const header = $<HTMLElement>("#header");
	header.innerHTML = `
	<div class="header-inner">
		<a class="brand" href="#/" aria-label="Past Papers home">
			<span class="brand-mark" aria-hidden="true">PP</span>
			<span class="brand-name">Past Papers</span>
		</a>
		<nav class="nav" aria-label="Subjects">
			${getCatalogue()
				.subjects.map(
					(s) =>
						`<a href="#/s/${s.id}" data-nav="${s.id}">${s.id === "maths" ? `<span class="nav-long">${esc(s.title)}</span><span class="nav-short" aria-hidden="true">Maths</span>` : esc(s.title)}</a>`,
				)
				.join("")}
			${me.role === "tutor" ? `<a href="#/tutor" data-nav="tutor">Students</a>` : ""}
		</nav>
		<div class="header-actions">
			<div class="sync" role="status" aria-live="polite"><span class="sync-dot"></span><span class="sync-label">Saved</span></div>
			<span class="who" title="Signed in as ${esc(me.username)}">${esc(me.name)}</span>
			<button class="icon-btn" id="theme-btn" type="button"></button>
			<form method="post" action="/logout">
				<button class="icon-btn" type="submit" title="Sign out" aria-label="Sign out">${icons.logout}</button>
			</form>
		</div>
	</div>`;
	updateThemeButton();
	$("#theme-btn")?.addEventListener("click", () => {
		cycleTheme();
		updateThemeButton();
		toast(`Theme: ${{ system: "match device", light: "light", dark: "dark" }[currentThemeChoice()]}`);
	});
	store.onSync(updateSync);
}

function updateThemeButton(): void {
	const btn = $<HTMLButtonElement>("#theme-btn");
	const choice = currentThemeChoice();
	btn.innerHTML = choice === "light" ? icons.sun : choice === "dark" ? icons.moon : icons.monitor;
	const label = `Theme: ${choice === "system" ? "match device" : choice}. Click to change.`;
	btn.title = label;
	btn.setAttribute("aria-label", label);
}

function updateSync(state: SyncState): void {
	const el = $opt(".sync");
	if (!el) {
		return;
	}
	el.dataset.state = state;
	const label = { saved: "Saved", saving: "Saving…", offline: "Offline, will retry" }[state];
	$<HTMLElement>(".sync-label", el).textContent = label;
	el.title = label;
}

function markNav(subjectId: string | null): void {
	for (const a of document.querySelectorAll<HTMLAnchorElement>("[data-nav]")) {
		if (a.dataset.nav === subjectId) {
			a.setAttribute("aria-current", "page");
		} else {
			a.removeAttribute("aria-current");
		}
	}
}

// ---------- dashboard ----------

function greeting(): string {
	const h = new Date().getHours();
	return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function renderDashboard(): void {
	markNav(null);
	const cat = getCatalogue();
	const all = tallyTopics(allTopics());
	const lastId = store.get(keys.last);
	const last = typeof lastId === "string" ? findTopic(lastId) : undefined;
	const days = activityDays(store.all());
	const activeDays = days.filter((n) => n > 0).length;
	const doneThisWeek = days.slice(-7).reduce((a, b) => a + b, 0);

	const review = Object.entries(store.all())
		.filter(([k, e]) => k.startsWith("q:") && e.v === 2)
		.sort((a, b) => b[1].t - a[1].t)
		.slice(0, 8)
		.map(([k]) => findQuestion(k.slice(2)))
		.filter((x) => x !== undefined);

	const continueCard = last
		? (() => {
				const t = tallyTopic(last.topic);
				return `
		<a class="card continue" href="#/t/${last.topic.id}">
			<div class="continue-body">
				<div class="eyebrow">Continue where you left off</div>
				<div class="continue-title">${esc(last.topic.name)}</div>
				<div class="muted num" style="font-size:13px">${esc(last.subject.title)} · ${esc(last.paper.title)} · ${t.done} of ${t.total} questions done</div>
			</div>
			<span class="btn btn-primary">Resume ${icons.arrow}</span>
		</a>`;
			})()
		: `
		<div class="card continue">
			<div class="continue-body">
				<div class="eyebrow">Getting started</div>
				<div class="continue-title">Pick a subject and open a topic</div>
				<div class="muted" style="font-size:13px">Tick questions as you finish them. Progress saves automatically and follows you across devices.</div>
			</div>
		</div>`;

	app.innerHTML = `
	<div class="page view-enter">
		<div class="page-head">
			<div>
				<h1>${greeting()}</h1>
				<p class="lede">A level past papers, organised by topic.</p>
			</div>
		</div>

		<div class="stats">
			<div class="card stat"><div class="stat-label">Overall</div><div class="stat-value num">${pct(all.fraction)}</div></div>
			<div class="card stat"><div class="stat-label">Questions done</div><div class="stat-value num">${all.done.toLocaleString()} <small>/ ${all.total.toLocaleString()}</small></div></div>
			<div class="card stat"><div class="stat-label">Topics complete</div><div class="stat-value num">${all.topicsDone} <small>/ ${all.topics}</small></div></div>
			<div class="card stat"><div class="stat-label">To review</div><div class="stat-value num">${all.review}</div></div>
		</div>

		<div class="section" style="margin-top:var(--space-5)">${continueCard}</div>

		<div class="section">
			<div class="section-head"><h2>Subjects</h2></div>
			<div class="grid-2">
				${cat.subjects
					.map((s) => {
						const st = tallyTopics(allTopics(s));
						return `
				<a class="card subject-card" data-subject="${s.id}" href="#/s/${s.id}">
					<div class="subject-top">
						<div class="subject-icon">${subjectIcon(s)}</div>
						<div>
							<div class="subject-title">${esc(s.title)}</div>
							<div class="subject-meta num">${esc(s.syllabus)} · ${st.topics} topics · ${st.total.toLocaleString()} questions</div>
						</div>
						<div class="subject-pct num">${pct(st.fraction)}</div>
					</div>
					${bar(st.fraction, `var(--${s.id})`)}
					<div class="papers">
						${s.papers
							.map((p) => {
								const pt = tallyTopics(p.topics);
								return `<div class="paper-line"><span>${esc(p.title)}</span><span class="muted num">${pt.topicsDone}/${pt.topics} topics · ${pct(pt.fraction)}</span>${bar(pt.fraction, `var(--${s.id})`)}</div>`;
							})
							.join("")}
					</div>
				</a>`;
					})
					.join("")}
			</div>
		</div>

		<div class="section grid-2">
			<div>
				<div class="section-head"><h2>Activity</h2><span class="muted num" style="font-size:13px">Last 30 days</span></div>
				<div class="card activity">
					<div class="muted num" style="font-size:13px">${doneThisWeek} question${doneThisWeek === 1 ? "" : "s"} this week · active on ${activeDays} day${activeDays === 1 ? "" : "s"}</div>
					${activityStrip(days)}
				</div>
			</div>
			<div>
				<div class="section-head"><h2>Marked for review</h2><span class="muted num" style="font-size:13px">${all.review} total</span></div>
				<div class="card">
					${
						review.length
							? `<ul class="review-list">${review
									.map(
										({ ref, question }) => `
								<li><a href="#/t/${ref.topic.id}">
									<span class="flag">${icons.flag}</span>
									<span class="num">${question.year} ${esc(question.series)} · ${esc(question.paper)} · Q${question.q}</span>
									<span class="where">${esc(ref.topic.name)}</span>
								</a></li>`,
									)
									.join("")}</ul>`
							: `<div class="empty" style="font-size:14px">Flag a question with ${`<span style="display:inline-grid;vertical-align:-3px;width:15px">${icons.flag}</span>`} to come back to it later.</div>`
					}
				</div>
			</div>
		</div>
	</div>`;
}

// ---------- subject ----------

type Filter = "all" | TopicStatus;
const asFilter = (v: string | undefined): Filter => (v === "todo" || v === "doing" || v === "done" ? v : "all");
const subjectUi = { query: "", filter: "all" as Filter };

function topicRow(s: Subject, t: Topic): string {
	const status = topicStatus(t);
	const tally = tallyTopic(t);
	const years = t.years ? `${t.years[0]}–${t.years[1]}` : "";
	return `
	<li><a class="topic-row" href="#/t/${t.id}">
		<span class="topic-num">${pad(t.num)}</span>
		<span style="min-width:0">
			<span class="topic-name">${esc(t.name)}</span>${t.note ? `<span class="badge">${esc(t.note)}</span>` : ""}
			<div class="topic-sub num">${years}${t.guide ? " · Study notes" : ""}${tally.review ? ` · ${tally.review} to review` : ""}</div>
		</span>
		${bar(topicFraction(t), `var(--${s.id})`)}
		<span class="topic-count num">${tally.done}/${tally.total}</span>
		<span class="pill" data-status="${status}">${STATUS_LABEL[status]}</span>
	</a></li>`;
}

function renderSubjectList(s: Subject): void {
	const list = $opt("#topic-groups");
	if (!list) {
		return;
	}
	const q = subjectUi.query.trim().toLowerCase();
	const groups = s.papers
		.map((p) => {
			const topics = p.topics.filter(
				(t) =>
					(!q || `${t.name} ${p.code} ${pad(t.num)}`.toLowerCase().includes(q)) &&
					(subjectUi.filter === "all" || topicStatus(t) === subjectUi.filter),
			);
			if (!topics.length) {
				return "";
			}
			const pt = tallyTopics(p.topics);
			return `
			<section class="group">
				<div class="group-head">
					<h2>${esc(p.title)}</h2>
					<span class="muted num" style="font-size:13px">${pt.topicsDone}/${pt.topics} topics</span>
					${bar(pt.fraction, `var(--${s.id})`)}
				</div>
				<ul class="card topic-list">${topics.map((t) => topicRow(s, t)).join("")}</ul>
			</section>`;
		})
		.join("");
	list.innerHTML = groups || `<div class="card empty">No topics match. Try a different search or filter.</div>`;
}

function renderSubject(id: string): void {
	const s = findSubject(id);
	if (!s) {
		return renderNotFound();
	}
	markNav(s.id);
	const st = tallyTopics(allTopics(s));
	app.innerHTML = `
	<div class="page view-enter">
		<div class="crumbs"><a href="#/">Home</a><span class="sep">/</span><span>${esc(s.title)}</span></div>
		<div class="page-head">
			<div>
				<h1>${esc(s.title)}</h1>
				<p class="lede num">Syllabus ${esc(s.syllabus)} · ${st.done.toLocaleString()} of ${st.total.toLocaleString()} questions done · ${st.topicsDone} of ${st.topics} topics complete</p>
			</div>
			<div style="min-width:200px;flex:0 1 280px">${bar(st.fraction, `var(--${s.id})`)}</div>
		</div>
		<div class="toolbar">
			<label class="search">
				${icons.search}
				<span class="sr-only">Search topics</span>
				<input id="topic-search" type="search" placeholder="Search topics" value="${esc(subjectUi.query)}" autocomplete="off">
				<kbd>/</kbd>
			</label>
			<div class="segmented" role="group" aria-label="Filter by status">
				${(["all", "todo", "doing", "done"] as Array<Filter>)
					.map(
						(f) =>
							`<button type="button" data-filter="${f}" aria-pressed="${subjectUi.filter === f}">${f === "all" ? "All" : STATUS_LABEL[f]}</button>`,
					)
					.join("")}
			</div>
		</div>
		<div id="topic-groups"></div>
	</div>`;
	renderSubjectList(s);
	const input = $<HTMLInputElement>("#topic-search");
	input.addEventListener("input", () => {
		subjectUi.query = input.value;
		renderSubjectList(s);
	});
	for (const b of app.querySelectorAll<HTMLButtonElement>("[data-filter]")) {
		b.addEventListener("click", () => {
			subjectUi.filter = asFilter(b.dataset.filter);
			for (const o of app.querySelectorAll<HTMLButtonElement>("[data-filter]")) {
				o.setAttribute("aria-pressed", String(o === b));
			}
			renderSubjectList(s);
		});
	}
}

// ---------- topic workspace ----------

type QFilter = "all" | "todo" | "review";
const asQFilter = (v: string | undefined): QFilter => (v === "todo" || v === "review" ? v : "all");
type Tab = "guide" | "qp" | "ms";
const asTab = (v: string | undefined): Tab => (v === "guide" || v === "ms" ? v : "qp");
// tab is null until one is picked; after that the choice carries over between topics.
const topicUi = { tab: null as Tab | null, qfilter: "all" as QFilter, revealed: new Set<string>() };

function fileCard(label: string, file: Topic["qp"], niceName: string, icon = icons.file): string {
	if (!file) {
		return "";
	}
	return `
	<div class="card file-card">
		<div class="file-icon">${icon}</div>
		<div class="file-body"><div class="file-title">${label}</div><div class="file-meta num">PDF · ${formatBytes(file.bytes)}</div></div>
		<div class="file-actions">
			<a class="btn btn-sm" href="${file.url}" target="_blank" rel="noopener">${icons.external} Open</a>
			<a class="btn btn-sm" href="${download(file.url, niceName)}">${icons.download} Download</a>
		</div>
	</div>`;
}

function questionRow(s: Subject, q: Question): string {
	const state = questionState(q.id);
	const label = `${q.year} ${q.series}, ${s.id === "physics" ? "paper" : "component"} ${q.paper}, question ${q.q}`;
	return `
	<div class="q" data-q="${q.id}" data-state="${state}">
		<button class="q-check" type="button" data-act="done" aria-pressed="${state === 1}" aria-label="Done: ${esc(label)}">${icons.check}</button>
		<button class="q-label num" type="button" data-act="copy" title="Copy ${esc(q.label)} to find it in the PDF"><b>Q${q.q}</b> <span class="muted">· ${s.id === "physics" ? "Paper" : "Component"} ${esc(q.paper)}</span>${q.also ? `<span class="q-also">Also: ${esc(q.also)}</span>` : ""}</button>
		${q.mcq ? `<button class="q-key" type="button" data-act="key" data-shown="${topicUi.revealed.has(q.id)}" aria-label="Show answer for ${esc(label)}">${topicUi.revealed.has(q.id) ? esc(q.mcq) : "Ans"}</button>` : ""}
		<button class="q-flag" type="button" data-act="review" aria-pressed="${state === 2}" aria-label="Mark for review: ${esc(label)}" title="Mark for review">${icons.flag}</button>
	</div>`;
}

function renderQuestionList(ref: TopicRef): void {
	const list = $opt("#qlist");
	if (!list) {
		return;
	}
	const { subject, topic } = ref;
	const qs = topic.questions.filter((q) => {
		const s = questionState(q.id);
		return topicUi.qfilter === "all" || (topicUi.qfilter === "todo" ? s !== 1 : s === 2);
	});
	if (!qs.length) {
		list.innerHTML = `<div class="empty" style="font-size:14px">${topicUi.qfilter === "review" ? "Nothing marked for review." : "All questions done. Nice work."}</div>`;
		return;
	}
	const hasMcq = topic.questions.some((q) => q.mcq);
	const groups = new Map<string, Array<Question>>();
	for (const q of qs) {
		const section = hasMcq ? (q.mcq ? " · Multiple choice" : " · Structured") : "";
		const k = `${q.year} · ${q.series}${section}`;
		const g = groups.get(k);
		if (g) {
			g.push(q);
		} else {
			groups.set(k, [q]);
		}
	}
	list.innerHTML = [...groups.entries()]
		.map(([k, g]) => {
			const done = g.filter((q) => questionState(q.id) === 1).length;
			return `<div role="group" aria-label="${esc(k)}"><div class="qgroup-head num"><span>${esc(k)}</span><span>${done}/${g.length}</span></div>${g.map((q) => questionRow(subject, q)).join("")}</div>`;
		})
		.join("");
}

function updateTopicSummary(ref: TopicRef): void {
	const t = tallyTopic(ref.topic);
	const status = topicStatus(ref.topic);
	const summary = $opt("#topic-summary");
	if (summary) {
		summary.innerHTML = `
		<div class="panel-summary"><span><strong class="num">${t.done}</strong> <span class="muted num">of ${t.total} done</span></span><span class="muted num">${pct(topicFraction(ref.topic))}</span></div>
		${bar(topicFraction(ref.topic), `var(--${ref.subject.id})`)}
		<div class="legend num"><span><i style="background:var(--done)"></i>${t.done} done</span><span><i style="background:var(--review)"></i>${t.review} to review</span><span><i style="background:var(--track)"></i>${t.total - t.done} left</span></div>`;
	}
	for (const b of document.querySelectorAll<HTMLButtonElement>("[data-status-set]")) {
		b.setAttribute("aria-pressed", String(b.dataset.statusSet === status));
	}
}

function renderTopic(id: string): void {
	const ref = findTopic(id);
	if (!ref) {
		return renderNotFound();
	}
	const { subject, paper, topic } = ref;
	markNav(subject.id);
	if (store.get(keys.last) !== topic.id) {
		store.set(keys.last, topic.id);
	}
	topicUi.revealed.clear();

	const qpName = `${paper.code} ${pad(topic.num)} ${topic.name} - Questions`;
	const msName = `${paper.code} ${pad(topic.num)} ${topic.name} - Mark Scheme`;
	const guideName = `${paper.code} ${pad(topic.num)} ${topic.name} - Notes`;
	const notes = store.get(keys.notes(topic.id));
	const hasMcq = topic.questions.some((q) => q.mcq);
	const tabs: Array<{ id: Tab; label: string; title: string; file: Topic["qp"]; name: string }> = [
		...(topic.guide ? [{ id: "guide" as const, label: "Notes", title: "Study notes", file: topic.guide, name: guideName }] : []),
		{ id: "qp", label: "Questions", title: "Question paper", file: topic.qp, name: qpName },
		{ id: "ms", label: "Mark scheme", title: "Mark scheme", file: topic.ms, name: msName },
	];
	// A topic not yet started opens on its notes; otherwise on the questions.
	const wanted = topicUi.tab ?? (topicStatus(topic) === "todo" ? "guide" : "qp");
	const firstTab: Tab = tabs.some((t) => t.id === wanted) ? wanted : "qp";

	app.innerHTML = `
	<div class="page page-wide view-enter">
		<div class="crumbs"><a href="#/">Home</a><span class="sep">/</span><a href="#/s/${subject.id}">${esc(subject.title)}</a><span class="sep">/</span><span>${esc(paper.title)}</span></div>
		<div class="topic-head">
			<h1>${esc(topic.name)}${topic.note ? `<span class="badge">${esc(topic.note)}</span>` : ""}</h1>
			<div class="segmented" role="group" aria-label="Topic status">
				${(["todo", "doing", "done"] as Array<TopicStatus>)
					.map(
						(st) => `<button type="button" data-status-set="${st}" data-status="${st}" aria-pressed="false">${STATUS_LABEL[st]}</button>`,
					)
					.join("")}
			</div>
		</div>

		<div class="workspace">
			<div>
				<div class="card viewer">
					<div class="viewer-bar">
						<div class="segmented" role="tablist" aria-label="Document">
							${tabs
								.map(
									(t) =>
										`<button type="button" role="tab" data-tab="${t.id}" aria-pressed="${t.id === firstTab}" aria-selected="${t.id === firstTab}">${t.label}</button>`,
								)
								.join("")}
						</div>
						<span class="muted num" id="file-size" style="font-size:12.5px"></span>
						<div class="viewer-actions">
							<a class="btn btn-sm" id="open-btn" target="_blank" rel="noopener">${icons.external}<span>Open</span></a>
							<a class="btn btn-sm" id="dl-btn">${icons.download}<span>Download</span></a>
						</div>
					</div>
					<div class="viewer-body">
						<div class="viewer-loading">Loading PDF…</div>
						${tabs.map((t) => `<iframe id="frame-${t.id}" title="${t.title}" hidden></iframe>`).join("")}
					</div>
				</div>
				<div class="files-mobile">
					${fileCard("Study notes", topic.guide, guideName, icons.book)}
					${fileCard("Question paper", topic.qp, qpName)}
					${fileCard("Mark scheme", topic.ms, msName)}
				</div>
				<div class="hint">${topic.guide ? "<span><kbd>N</kbd> notes</span>" : ""}<span><kbd>Q</kbd> questions</span><span><kbd>M</kbd> mark scheme</span><span><kbd>Esc</kbd> back to ${esc(subject.title)}</span></div>
			</div>

			<aside class="card panel" aria-label="Question tracker">
				<div class="panel-head" id="topic-summary"></div>
				<div class="panel-filter">
					<div class="segmented" role="group" aria-label="Show questions">
						${(["all", "todo", "review"] as Array<QFilter>)
							.map(
								(f) =>
									`<button type="button" data-qfilter="${f}" aria-pressed="${topicUi.qfilter === f}">${{ all: "All", todo: "Not done", review: "Review" }[f]}</button>`,
							)
							.join("")}
					</div>
				</div>
				<div class="qlist" id="qlist"></div>
				<div class="notes">
					<label for="notes"><span>My notes${me.role === "student" ? ` <span class="muted" style="font-weight:500">· visible to your tutor</span>` : ""}</span><span class="muted" id="notes-state"></span></label>
					<textarea id="notes" placeholder="Formulas to remember, mistakes to avoid${hasMcq ? ", MCQ traps" : ""}…">${esc(typeof notes === "string" ? notes : "")}</textarea>
				</div>
			</aside>
		</div>
	</div>`;

	// Viewer: load each PDF once, keep every frame so scroll position survives tab switches.
	const showTab = (tab: Tab) => {
		const current = tabs.find((t) => t.id === tab);
		const file = current?.file;
		for (const b of app.querySelectorAll<HTMLButtonElement>("[data-tab]")) {
			b.setAttribute("aria-pressed", String(b.dataset.tab === tab));
			b.setAttribute("aria-selected", String(b.dataset.tab === tab));
		}
		const open = $<HTMLAnchorElement>("#open-btn");
		const dl = $<HTMLAnchorElement>("#dl-btn");
		const size = $<HTMLElement>("#file-size");
		if (!file) {
			$<HTMLElement>(".viewer-loading").textContent = "File not available.";
			return;
		}
		open.href = file.url;
		dl.href = download(file.url, current.name);
		size.textContent = formatBytes(file.bytes);
		const isWide = window.matchMedia("(min-width: 901px)").matches;
		for (const { id: t } of tabs) {
			const frame = $<HTMLIFrameElement>(`#frame-${t}`);
			if (t === tab && isWide && !frame.src) {
				frame.addEventListener("load", () => ($<HTMLElement>(".viewer-loading").hidden = true), { once: true });
				frame.src = `${file.url}#view=FitH`;
			}
			frame.hidden = t !== tab;
		}
	};
	for (const b of app.querySelectorAll<HTMLButtonElement>("[data-tab]")) {
		b.addEventListener("click", () => {
			topicUi.tab = asTab(b.dataset.tab);
			showTab(topicUi.tab);
		});
	}
	showTab(firstTab);

	// Status
	for (const b of app.querySelectorAll<HTMLButtonElement>("[data-status-set]")) {
		b.addEventListener("click", () => {
			store.set(keys.topic(topic.id), b.dataset.statusSet ?? null);
			updateTopicSummary(ref);
			if (b.dataset.statusSet === "done") {
				toast(`${topic.name} marked as done`);
			}
		});
	}

	// Question list
	renderQuestionList(ref);
	updateTopicSummary(ref);
	for (const b of app.querySelectorAll<HTMLButtonElement>("[data-qfilter]")) {
		b.addEventListener("click", () => {
			topicUi.qfilter = asQFilter(b.dataset.qfilter);
			for (const o of app.querySelectorAll<HTMLButtonElement>("[data-qfilter]")) {
				o.setAttribute("aria-pressed", String(o === b));
			}
			renderQuestionList(ref);
		});
	}
	$<HTMLElement>("#qlist").addEventListener("click", (e) => {
		const btn = isElement(e.target) ? e.target.closest<HTMLButtonElement>("[data-act]") : null;
		const row = btn?.closest<HTMLElement>("[data-q]");
		if (!btn || !row) {
			return;
		}
		const qid = row.dataset.q ?? "";
		const cur = questionState(qid);
		if (btn.dataset.act === "copy") {
			const q = topic.questions.find((x) => x.id === qid);
			if (q) {
				void navigator.clipboard.writeText(q.label).then(
					() => toast(`Copied ${q.label}. Press Ctrl+F (⌘F on Mac) in the PDF to jump to it.`),
					() => toast(q.label),
				);
			}
			return;
		}
		if (btn.dataset.act === "key") {
			const q = topic.questions.find((x) => x.id === qid);
			if (topicUi.revealed.has(qid)) {
				topicUi.revealed.delete(qid);
			} else {
				topicUi.revealed.add(qid);
			}
			btn.dataset.shown = String(topicUi.revealed.has(qid));
			btn.textContent = topicUi.revealed.has(qid) ? (q?.mcq ?? "") : "Ans";
			return;
		}
		const next = btn.dataset.act === "done" ? (cur === 1 ? 0 : 1) : cur === 2 ? 0 : 2;
		store.set(keys.question(qid), next === 0 ? null : next);
		// Moving off "Not started" happens automatically when a question is ticked.
		const explicit = store.get(keys.topic(topic.id));
		if (next !== 0 && (explicit === null || explicit === "todo")) {
			store.set(keys.topic(topic.id), "doing");
		}
		const filtered = topicUi.qfilter !== "all";
		if (filtered) {
			renderQuestionList(ref);
		} else {
			row.dataset.state = String(next);
			for (const b of row.querySelectorAll<HTMLButtonElement>("[data-act]")) {
				if (b.dataset.act === "done") {
					b.setAttribute("aria-pressed", String(next === 1));
				}
				if (b.dataset.act === "review") {
					b.setAttribute("aria-pressed", String(next === 2));
				}
			}
			const group = row.parentElement;
			const head = group?.querySelector(".qgroup-head span:last-child");
			if (group && head) {
				const rows = [...group.querySelectorAll<HTMLElement>("[data-q]")];
				head.textContent = `${rows.filter((r) => r.dataset.state === "1").length}/${rows.length}`;
			}
		}
		updateTopicSummary(ref);
		const t = tallyTopic(topic);
		if (next === 1 && t.done === t.total && topicStatus(topic) !== "done") {
			store.set(keys.topic(topic.id), "done");
			updateTopicSummary(ref);
			toast("Every question done. Topic marked complete.");
		}
	});

	// Notes (debounced)
	const notesEl = $<HTMLTextAreaElement>("#notes");
	const notesState = $<HTMLElement>("#notes-state");
	let notesTimer: ReturnType<typeof setTimeout> | undefined;
	notesEl.addEventListener("input", () => {
		notesState.textContent = "Typing…";
		clearTimeout(notesTimer);
		notesTimer = setTimeout(() => {
			store.set(keys.notes(topic.id), notesEl.value.slice(0, 4000) || null);
			notesState.textContent = "Saved";
		}, 800);
	});
}

function renderNotFound(): void {
	markNav(null);
	app.innerHTML = `<div class="page view-enter"><div class="card empty"><h1 style="margin-bottom:8px">Not found</h1><p>That page does not exist. <a href="#/" style="text-decoration:underline">Go home</a></p></div></div>`;
}

// ---------- router ----------

function route(): void {
	const hash = location.hash.replace(/^#/, "") || "/";
	const [, kind, id] = hash.split("/");
	if (!kind) {
		renderDashboard();
	} else if (kind === "s" && id) {
		renderSubject(id);
	} else if (kind === "t" && id) {
		renderTopic(id);
	} else if (kind === "tutor" && me.role === "tutor") {
		markNav("tutor");
		void (id ? renderTutorStudent(app, decodeURIComponent(id)) : renderTutorHome(app)).then(() => {
			document.title = `${document.querySelector("h1")?.textContent?.trim() ?? "Students"} · Past Papers`;
		});
	} else {
		renderNotFound();
	}
	document.title = `${document.querySelector("h1")?.textContent?.trim() ?? "Past Papers"} · Past Papers`;
}

let lastRoute = "";
function onRoute(): void {
	if (location.hash !== lastRoute) {
		const sameTopic = lastRoute.startsWith("#/t/") && location.hash === lastRoute;
		lastRoute = location.hash;
		if (!sameTopic) {
			route();
			window.scrollTo({ top: 0 });
			$<HTMLElement>("#app").focus({ preventScroll: true });
		}
	}
}

/** Remote changes: re-render list views; on a topic page update the tracker only, never the PDF frames. */
function onRemoteChange(): void {
	const hash = location.hash;
	if (hash.startsWith("#/tutor")) {
		// Tutor pages show students' data, not the tutor's own; re-rendering would also hide a just-shown password.
		return;
	}
	if (hash.startsWith("#/t/")) {
		const ref = findTopic(hash.split("/")[2] ?? "");
		if (ref) {
			renderQuestionList(ref);
			updateTopicSummary(ref);
		}
	} else if (hash.startsWith("#/s/")) {
		const s = findSubject(hash.split("/")[2] ?? "");
		if (s) {
			renderSubjectList(s);
		}
	} else {
		route();
	}
}

// ---------- keyboard ----------

document.addEventListener("keydown", (e) => {
	const target = isHTMLElement(e.target) ? e.target : null;
	const typing = target?.closest("input, textarea, select, [contenteditable]");
	if (e.key === "Escape" && typing) {
		target?.blur();
		return;
	}
	if (typing || e.metaKey || e.ctrlKey || e.altKey) {
		return;
	}
	if (e.key === "/") {
		const search = $opt<HTMLInputElement>("#topic-search");
		if (search) {
			e.preventDefault();
			search.focus();
		}
	} else if (location.hash.startsWith("#/t/")) {
		const tab = { n: "guide", q: "qp", m: "ms" }[e.key];
		if (tab) {
			$opt<HTMLButtonElement>(`[data-tab="${tab}"]`)?.click();
		} else if (e.key === "Escape") {
			const ref = findTopic(location.hash.split("/")[2] ?? "");
			if (ref) {
				location.hash = `#/s/${ref.subject.id}`;
			}
		}
	}
});

// ---------- boot ----------

async function boot(): Promise<void> {
	initTheme();
	app.innerHTML = `<div class="page"><div class="skeleton" style="height:36px;width:240px"></div><div class="stats" style="margin-top:32px">${'<div class="skeleton" style="height:84px"></div>'.repeat(4)}</div></div>`;
	try {
		me = await loadMe();
		store.init(me.username, me.role === "student");
		await loadCatalogue();
	} catch (error) {
		app.innerHTML = `<div class="page"><div class="card empty">Could not load the papers. Check your connection and refresh.<br><span class="muted">${esc(String(error))}</span></div></div>`;
		return;
	}
	renderHeader();
	store.start();
	store.onChange((remote) => {
		if (remote) {
			onRemoteChange();
		}
	});
	lastRoute = location.hash;
	route();
	window.addEventListener("hashchange", onRoute);
	await store.pull();
}

void boot();
