// Builds public/data/catalogue.json from the source folders and Topic Index CSVs,
// and hard-links every PDF into public/files/ under URL-safe names.
// Source folders are read only; nothing in them is modified.
//
// Usage: node scripts/build-catalogue.mjs [--source <dir>]
// Default source is the parent folder of site/ (the folder holding mathematics/ and physics/).

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const siteDir = path.resolve(here, "..");
const argIdx = process.argv.indexOf("--source");
const sourceDir = argIdx > -1 ? path.resolve(process.argv[argIdx + 1]) : path.resolve(siteDir, "..");
const publicDir = path.join(siteDir, "public");
const filesOut = path.join(publicDir, "files");
const dataOut = path.join(publicDir, "data");

const MAX_ASSET_BYTES = 25 * 1024 * 1024; // Workers Static Assets per-file limit

// ---------- helpers ----------

function slugify(s) {
	return s
		.toLowerCase()
		.replaceAll(/['’]/g, "")
		.replaceAll(/[^a-z0-9]+/g, "-")
		.replaceAll(/^-+|-+$/g, "");
}

// Minimal RFC 4180 CSV parser (handles quoted fields, commas and doubled quotes).
function parseCsv(text) {
	const rows = [];
	let row = [];
	let field = "";
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quoted) {
			if (c === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else {
					quoted = false;
				}
			} else {
				field += c;
			}
		} else if (c === '"') {
			quoted = true;
		} else if (c === ",") {
			row.push(field);
			field = "";
		} else if (c === "\n" || c === "\r") {
			if (c === "\r" && text[i + 1] === "\n") {
				i++;
			}
			row.push(field);
			field = "";
			if (row.some((f) => f !== "")) {
				rows.push(row);
			}
			row = [];
		} else {
			field += c;
		}
	}
	if (field !== "" || row.length) {
		row.push(field);
		if (row.some((f) => f !== "")) {
			rows.push(row);
		}
	}
	const [header, ...body] = rows;
	return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

function linkFile(src, dest) {
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	if (fs.existsSync(dest)) {
		fs.rmSync(dest);
	}
	try {
		fs.linkSync(src, dest); // hard link: no extra disk space
	} catch {
		fs.copyFileSync(src, dest);
	}
}

function listPdfs(dir) {
	if (!fs.existsSync(dir)) {
		return [];
	}
	return fs
		.readdirSync(dir)
		.filter((f) => f.toLowerCase().endsWith(".pdf"))
		.sort();
}

// "P1 01 Quadratics - Questions.pdf" -> { code: "P1", num: 1, name: "Quadratics" }
// "AS 01 Physical quantities and units - Questions.pdf" -> { code: "AS", num: 1, ... }
// Study notes use the same pattern: "AS 01 Physical quantities and units - Notes.pdf"
function parseFileName(file) {
	const m = file.match(/^(\S+)\s+(\d+)\s+(.+?)\s+-\s+(Questions|Mark Scheme|Notes)\.pdf$/i);
	if (!m) {
		return null;
	}
	return { code: m[1], num: Number(m[2]), name: m[3], kind: { q: "qp", m: "ms", n: "guide" }[m[4][0].toLowerCase()] };
}

const SERIES_ORDER = { "Feb/Mar": 1, "May/Jun": 2, "Oct/Nov": 3 };

// Matches the order inside the PDFs: physics multiple choice (paper 1x) before
// structured papers, then newest year first, Oct/Nov > May/Jun > Feb/Mar, then paper and question.
const section = (q) => (q.mcq ? 0 : 1);

function questionSort(a, b) {
	return (
		section(a) - section(b) ||
		b.year - a.year ||
		(SERIES_ORDER[b.series] ?? 0) - (SERIES_ORDER[a.series] ?? 0) ||
		a.paper.localeCompare(b.paper) ||
		a.q - b.q
	);
}

const SERIES_CODE = { "Feb/Mar": "F/M", "May/Jun": "M/J", "Oct/Nov": "O/N" };

/** The label printed next to each question in the PDFs, e.g. "9702/42/M/J/23 Q5". */
function pdfLabel(component, series, year, q) {
	return `${component}/${SERIES_CODE[series] ?? series}/${String(year).slice(-2)} Q${q}`;
}

// ---------- subjects ----------

const warnings = [];
let totalBytes = 0;
let fileCount = 0;

function addFile(subjectId, srcPath, niceName) {
	const stat = fs.statSync(srcPath);
	if (stat.size > MAX_ASSET_BYTES) {
		warnings.push(
			`${path.basename(srcPath)} is ${(stat.size / 1_048_576).toFixed(1)} MiB, over the 25 MiB asset limit; it will fail to deploy.`,
		);
	}
	const rel = `files/${subjectId}/${slugify(niceName)}.pdf`;
	linkFile(srcPath, path.join(publicDir, rel));
	totalBytes += stat.size;
	fileCount++;
	return { url: `/${rel}`, bytes: stat.size, name: path.basename(srcPath) };
}

function buildTopic({ subjectId, paperId, code, num, name, qpPath, msPath, guidePath = null, questions }) {
	const id = `${subjectId}-${slugify(paperId)}-${String(num).padStart(2, "0")}`;
	const qp = qpPath ? addFile(subjectId, qpPath, `${code} ${String(num).padStart(2, "0")} ${name} questions`) : null;
	const ms = msPath ? addFile(subjectId, msPath, `${code} ${String(num).padStart(2, "0")} ${name} mark scheme`) : null;
	const guide = guidePath ? addFile(subjectId, guidePath, `${code} ${String(num).padStart(2, "0")} ${name} notes`) : null;
	if (!qp) {
		warnings.push(`No question paper for ${code} ${num} ${name}`);
	}
	if (!ms) {
		warnings.push(`No mark scheme for ${code} ${num} ${name}`);
	}
	questions.sort(questionSort);
	const years = questions.map((q) => q.year);
	const syllabusNote = name.match(/\(([^)]*only)\)/)?.[1] ?? null;
	return {
		id,
		code,
		num,
		name: name.replace(/\s*\([^)]*only\)\s*/, "").trim(),
		note: syllabusNote,
		qp,
		ms,
		guide,
		years: years.length ? [Math.min(...years), Math.max(...years)] : null,
		questions,
	};
}

function qid(...parts) {
	return createHash("sha1").update(parts.join("|")).digest("base64url").slice(0, 10);
}

// Mathematics: <source>/mathematics/<P1 Pure Mathematics 1>/{Question Papers,Mark Schemes}
function buildMaths() {
	const root = path.join(sourceDir, "mathematics");
	const csv = parseCsv(fs.readFileSync(path.join(root, "Topic Index.csv"), "utf8"));
	const papers = [];
	for (const dir of fs.readdirSync(root).sort()) {
		const full = path.join(root, dir);
		if (!fs.statSync(full).isDirectory()) {
			continue;
		}
		const m = dir.match(/^(\S+)\s+(.+)$/);
		if (!m) {
			continue;
		}
		const [, code, title] = m;
		const qps = listPdfs(path.join(full, "Question Papers"));
		const mss = listPdfs(path.join(full, "Mark Schemes"));
		const topics = [];
		for (const f of qps) {
			const info = parseFileName(f);
			if (!info) {
				warnings.push(`Unrecognised file name: ${f}`);
				continue;
			}
			const msFile = mss.find((x) => {
				const i = parseFileName(x);
				return i && i.code === info.code && i.num === info.num;
			});
			// CSV topic numbers look like "1.3" for P1 topic 3; match on paper code and minor number.
			const questions = csv
				.filter((r) => r.Paper === code && Number(r["Topic no."].split(".")[1]) === info.num)
				.map((r) => ({
					id: qid("maths", r.Component, r.Year, r.Series, r.Question),
					year: Number(r.Year),
					series: r.Series,
					paper: r.Component.split("/")[1] ?? r.Component,
					q: Number(r.Question),
					label: pdfLabel(r.Component, r.Series, r.Year, r.Question),
					also: r["Also involves"] || null,
				}));
			if (!questions.length) {
				warnings.push(`No index rows for maths ${code} ${info.num} ${info.name}`);
			}
			topics.push(
				buildTopic({
					subjectId: "maths",
					paperId: code,
					code,
					num: info.num,
					name: info.name,
					qpPath: path.join(full, "Question Papers", f),
					msPath: msFile ? path.join(full, "Mark Schemes", msFile) : null,
					questions,
				}),
			);
		}
		papers.push({ id: slugify(code), code, title, topics });
	}
	const order = ["P1", "P3", "M1", "S1"];
	papers.sort((a, b) => ((order.indexOf(a.code) + 99) % 99) - ((order.indexOf(b.code) + 99) % 99));
	return { id: "maths", title: "Mathematics", syllabus: "9709", papers };
}

// Physics: <source>/physics/{Question Papers,Mark Schemes,Notes}/<AS 01 ...>
// Notes are built from ../notes (see notes/README.md) and are optional for each topic.
function buildPhysics() {
	const root = path.join(sourceDir, "physics");
	const csv = parseCsv(fs.readFileSync(path.join(root, "Topic Index.csv"), "utf8"));
	const qps = listPdfs(path.join(root, "Question Papers"));
	const mss = listPdfs(path.join(root, "Mark Schemes"));
	const guides = listPdfs(path.join(root, "Notes"));
	const groups = { AS: [], A2: [] };
	for (const f of qps) {
		const info = parseFileName(f);
		if (!info) {
			warnings.push(`Unrecognised file name: ${f}`);
			continue;
		}
		const msFile = mss.find((x) => {
			const i = parseFileName(x);
			return i && i.num === info.num;
		});
		const guideFile = guides.find((x) => parseFileName(x)?.num === info.num);
		// Topics that left the syllabus have no notes on purpose, so only current ones warn.
		if (!guideFile && !/\(.*only\)/.test(info.name)) {
			warnings.push(`No study notes for ${info.code} ${info.num} ${info.name}. Run "npm run build" in notes/.`);
		}
		const questions = csv
			.filter((r) => Number(r["Topic no."]) === info.num)
			.map((r) => ({
				id: qid("physics", r.Paper, r.Year, r.Series, r.Question),
				year: Number(r.Year),
				series: r.Series,
				paper: r.Paper.split("/")[1] ?? r.Paper,
				q: Number(r.Question),
				label: pdfLabel(r.Paper, r.Series, r.Year, r.Question),
				also: r["Also involves"] || null,
				mcq: r["MCQ key"] || null,
			}));
		if (!questions.length) {
			warnings.push(`No index rows for physics ${info.num} ${info.name}`);
		}
		(groups[info.code] ??= []).push(
			buildTopic({
				subjectId: "physics",
				paperId: info.code,
				code: info.code,
				num: info.num,
				name: info.name,
				qpPath: path.join(root, "Question Papers", f),
				msPath: msFile ? path.join(root, "Mark Schemes", msFile) : null,
				guidePath: guideFile ? path.join(root, "Notes", guideFile) : null,
				questions,
			}),
		);
	}
	const titles = { AS: "AS Level", A2: "A Level (A2)" };
	const papers = Object.entries(groups)
		.filter(([, t]) => t.length)
		.map(([code, topics]) => ({ id: slugify(code), code, title: titles[code] ?? code, topics }));
	return { id: "physics", title: "Physics", syllabus: "9702", papers };
}

// ---------- run ----------

fs.rmSync(filesOut, { recursive: true, force: true });
fs.mkdirSync(dataOut, { recursive: true });

const subjects = [buildMaths(), buildPhysics()];
const catalogue = { generatedAt: new Date().toISOString(), subjects };
fs.writeFileSync(path.join(dataOut, "catalogue.json"), JSON.stringify(catalogue));

const topicCount = subjects.reduce((n, s) => n + s.papers.reduce((m, p) => m + p.topics.length, 0), 0);
const questionCount = subjects.reduce(
	(n, s) => n + s.papers.reduce((m, p) => m + p.topics.reduce((k, t) => k + t.questions.length, 0), 0),
	0,
);
console.log(`Catalogue: ${topicCount} topics, ${questionCount} indexed questions`);
console.log(`Files: ${fileCount} PDFs, ${(totalBytes / 1_048_576).toFixed(0)} MiB linked into public/files`);
if (warnings.length) {
	console.warn(`\n${warnings.length} warning(s):`);
	for (const w of warnings) {
		console.warn(`  - ${w}`);
	}
	if (warnings.some((w) => w.includes("asset limit"))) {
		process.exitCode = 1;
	}
}
