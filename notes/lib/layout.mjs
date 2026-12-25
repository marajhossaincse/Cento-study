// Turns a topic module into a full HTML document with a fixed, predictable structure.
import { table } from "./kit.mjs";

const LEVELS = { easy: "Easy", standard: "Standard", hard: "Hard", critical: "Critical" };
const levelTag = (l) => {
	if (!LEVELS[l]) {
		throw new Error(`Unknown level "${l}"`);
	}
	const n = Object.keys(LEVELS).indexOf(l) + 1;
	return `<span class="lvl lvl-${l}"><i>${"<b></b>".repeat(n)}${"<u></u>".repeat(4 - n)}</i>${LEVELS[l]}</span>`;
};
const list = (items, cls = "") => `<ul class="${cls}">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

export function renderTopic(t, stats, css) {
	const code = `${t.code} ${String(t.num).padStart(2, "0")}`;
	// Section headings in the body are <h2 id="..">; collect them for the contents list.
	let n = 0;
	const toc = [];
	const body = t.body.replaceAll(/<h2>(.*?)<\/h2>/gs, (_, h) => {
		n++;
		toc.push([`s${n}`, h]);
		return `<h2 id="s${n}"><span class="h-num">${n}</span>${h}</h2>`;
	});
	const tail = (id, h) => {
		n++;
		toc.push([id, h]);
		return `<h2 id="${id}"><span class="h-num">${n}</span>${h}</h2>`;
	};

	const formulas = `${tail("formulas", "Formula sheet")}
	<p class="lead-in">Formulas marked <span class="given yes">Given</span> are printed in the exam paper. Learn the ones marked <span class="given no">Learn</span>.</p>
	<div class="formulas">${table(
		["Formula", "What it says", "Symbols and units", ""],
		t.formulas.map((f) => [`\\(\\displaystyle ${f.tex}\\)`, f.says, f.where, f.given ? '<span class="given yes">Given</span>' : '<span class="given no">Learn</span>']),
	)}</div>`;

	const examples = `${tail("examples", "Worked examples, easy to critical")}
	<p class="lead-in">Cover the solution, try the question, then compare. The marks show where an examiner would give credit.</p>
	${t.examples
		.map(
			(e, i) => `<section class="ex"><div class="ex-head">${levelTag(e.level)}<h3>Example ${i + 1}: ${e.title}</h3><span class="marks">${e.marks} marks</span></div>
		<div class="ex-q">${e.q}</div>
		<ol class="steps ex-steps${e.steps.length < 5 ? " keep" : ""}">${e.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
		<div class="ex-a"><b>Answer:</b> ${e.answer}</div>${e.note ? `<div class="ex-note">${e.note}</div>` : ""}</section>`,
		)
		.join("")}`;

	const exam = `${tail("exam", "What to expect in the exam")}
	${stats ? `<div class="stats">${stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>` : ""}
	${t.exam.intro}
	<h3>Question types that keep coming back</h3>
	${table(["What they ask", "How to handle it"], t.exam.patterns)}
	<h3>Wording that earns the mark</h3>
	${table(["If asked to…", "Write something like this"], t.exam.wording)}
	<h3>Where marks are lost</h3>
	${list(t.exam.mistakes, "crosses")}`;

	const practice = `${tail("practice", "Practice questions")}
	<p class="lead-in">Answers are at the end of these notes. Once these feel comfortable, move on to the past paper questions for this topic.</p>
	<ol class="practice">${t.practice.map((p) => `<li>${levelTag(p.level)} ${p.q}</li>`).join("")}</ol>`;

	const recap = `${tail("recap", "One-minute recap")}${list(t.recap, "ticks")}
	<h2 id="answers" class="plain">Answers to practice questions</h2>
	<ol class="answers">${t.practice.map((p) => `<li>${p.a}</li>`).join("")}</ol>`;

	return `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>${code} ${t.name} - Notes</title><style>${css}
	@page { @bottom-left { content: "Physics 9702  ·  ${code} ${t.name}"; } }</style></head><body>
	<header class="cover">
		<div class="cover-top"><span>Physics 9702</span><span>${t.code === "AS" ? "AS Level" : "A Level"}</span><span>${t.papers}</span></div>
		<div class="cover-main"><div class="cover-num">${String(t.num).padStart(2, "0")}</div><div><h1>${t.name}</h1><p class="hook">${t.hook}</p></div></div>
		${t.cover ? `<div class="cover-art">${t.cover}</div>` : ""}
	</header>
	<div class="intro"><div><h4>By the end you will be able to</h4>${list(t.learn, "ticks")}</div>
	<div><h4>In these notes</h4><ol class="toc">%%TOC%%</ol><h4>Before you start</h4>${list(t.need)}</div></div>
	<main>${body}${formulas}${examples}${exam}${practice}${recap}</main></body></html>`.replace(
		"%%TOC%%",
		toc.map(([id, h]) => `<li><a href="#${id}">${h}</a></li>`).join(""),
	);
}
