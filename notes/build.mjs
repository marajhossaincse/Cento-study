// Builds the study-note PDFs from notes/physics/*.mjs into physics/Notes/.
//
// Usage: node build.mjs [topic numbers...] [--html <dir>] [--no-pdf]
//   node build.mjs            every topic
//   node build.mjs 2 17       only topics 2 and 17
//
// Each topic is checked before its PDF is written: maths must typeset, every figure in `checks`
// must agree with its calculation, and labels in diagrams must not overlap or spill out.

import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

import katex from "katex";

import { renderTopic } from "./lib/layout.mjs";

const run = promisify(execFile);
const here = import.meta.dirname;
const root = path.resolve(here, "..");
const CHROME =
	process.env.CHROME_PATH ??
	["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => fs.existsSync(p));
if (!CHROME) {
	throw new Error("Google Chrome not found. Set CHROME_PATH to its location.");
}

const args = process.argv.slice(2);
const htmlAt = args.indexOf("--html");
const htmlDir = htmlAt > -1 ? path.resolve(args[htmlAt + 1]) : fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
const only = args.filter((a) => /^\d+$/.test(a)).map(Number);
const wantPdf = !args.includes("--no-pdf");

// ---------- styles: fonts are inlined so the HTML stands alone ----------

const mod = (p) => path.join(here, "node_modules", p);
const dataUri = (file) => `data:font/woff2;base64,${fs.readFileSync(file).toString("base64")}`;
function fontFaces() {
	const faces = [
		["Source Serif 4", "source-serif-4", [400, 600, 700], ["normal", "italic"]],
		["Source Sans 3", "source-sans-3", [400, 600, 700], ["normal", "italic"]],
		["Bricolage Grotesque", "bricolage-grotesque", [600, 700], ["normal"]],
	];
	let css = "";
	for (const [family, pkg, weights, styles] of faces) {
		for (const weight of weights) {
			for (const style of styles) {
				for (const [subset, range] of [
					["greek", "U+0370-03FF"],
					["latin-ext", "U+0100-02BA,U+1E00-1E9F,U+20A0-20C0"],
					["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215"],
				]) {
					const file = mod(`@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-${style}.woff2`);
					if (fs.existsSync(file)) {
						css += `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};src:url(${dataUri(file)}) format("woff2");unicode-range:${range}}`;
					}
				}
			}
		}
	}
	return css;
}
const katexCss = fs
	.readFileSync(mod("katex/dist/katex.min.css"), "utf8")
	.replaceAll(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]*/g, (_, f) => `src:url(${dataUri(mod(`katex/dist/${f}`))}) format("woff2")`);
const css = fontFaces() + katexCss + fs.readFileSync(path.join(here, "lib/notes.css"), "utf8");

// ---------- checks ----------

function typeset(html, problems) {
	const render = (tex, displayMode) => {
		try {
			return katex.renderToString(tex, { displayMode, throwOnError: true, strict: (code) => (code === "unicodeTextInMathMode" ? "error" : "ignore") });
		} catch (error) {
			problems.push(`maths: ${error.message}`);
			return `<code>${tex}</code>`;
		}
	};
	const units = "m|cm|mm|km|nm|s|ms|h|min|kg|g|N|kN|J|kJ|MJ|W|kW|MW|V|kV|mV|A|mA|C|K|Hz|kHz|MHz|GHz|Pa|kPa|MPa|GPa|T|mT|Wb|F|eV|MeV|keV|mol|rad|u|Ω|°C|dB|marks";
	// Keep numbers with their units, outside maths and tags only (even pieces are text, odd pieces are maths).
	html = html
		.split(/(\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/)
		.map((part, i) =>
			i % 2
				? part
				: part
						// Text only: a changed space inside a tag would break SVG path data.
						.split(/(<[a-zA-Z][^>]*>)/)
						.map((piece, k) => (k % 2 ? piece : piece.replaceAll(new RegExp(`(\\d) (?=(?:${units})(?![\\w-]))`, "g"), "$1\u00a0")))
						.join("")
						.replaceAll(/\b(m|kg|N|J|W|V|C|rad|K|mol|km|A) (?=(?:m|s|kg|K|h|mol|A|C)<sup>)/g, "$1\u00a0"),
		)
		.join("");
	return html.replaceAll(/\\\[([\s\S]+?)\\\]/g, (_, t) => render(t, true)).replaceAll(/\\\(([\s\S]+?)\\\)/g, (_, t) => render(t, false));
}

/** checks: [["what", calculated, stated, tolerance?]]; stated must match to about its printed precision (default 1%). */
function checkNumbers(checks = [], problems) {
	for (const [what, calc, stated, tol = 0.01] of checks) {
		const ok = Number.isFinite(calc) && Math.abs(calc - stated) <= Math.max(Math.abs(calc) * tol, 1e-300);
		if (!ok) {
			problems.push(`number: ${what}: calculated ${calc}, notes say ${stated}`);
		}
	}
}

// Runs inside the page: reports overlapping or clipped diagram labels and content wider than the page.
const LINT = `<script>document.fonts.ready.then(()=>{const out=[];const near=e=>(e.closest("figure")?.querySelector("figcaption")?.textContent||e.closest(".ex")?.querySelector("h3")?.textContent||"cover").slice(0,60);
for(const s of document.querySelectorAll("svg.fig")){const b=s.getBoundingClientRect();const k=b.width/s.viewBox.baseVal.width;const L=[...s.querySelectorAll("text"),...s.querySelectorAll(".m .katex-html")].map(e=>{const r=e.getBoundingClientRect();return{t:e.textContent.slice(0,30),l:r.left,r:r.right,t0:r.top+r.height*.18,b0:r.bottom-r.height*.18}}).filter(q=>q.r>q.l);
L.forEach((q,i)=>{if(q.l<b.left-4*k||q.r>b.right+4*k||q.t0<b.top-4*k||q.b0>b.bottom+4*k)out.push("clipped label '"+q.t+"' in: "+near(s));for(const z of L.slice(i+1)){const ox=Math.min(q.r,z.r)-Math.max(q.l,z.l),oy=Math.min(q.b0,z.b0)-Math.max(q.t0,z.t0);if(ox>1.5*k&&oy>1.5*k)out.push("labels overlap '"+q.t+"' / '"+z.t+"' in: "+near(s))}})}
for(const s of document.querySelectorAll("svg.fig")){const k=s.getBoundingClientRect().width/s.viewBox.baseVal.width;const L=[...s.querySelectorAll("text"),...s.querySelectorAll(".m .katex-html")].filter(e=>!e.closest("g[transform]")).map(e=>{const r=e.getBoundingClientRect();return{t:e.textContent.slice(0,30),l:r.left+2*k,r:r.right-2*k,t0:r.top+r.height*.3,b0:r.bottom-r.height*.3}});
for(const p of s.querySelectorAll("path,line,circle,rect,ellipse")){const c=p.getAttribute("stroke");if(p.closest("foreignObject")||!c||c==="none"||c==="#e3e9eb"||c==="#c9d3d6")continue;const n=p.getTotalLength(),m=p.getScreenCTM();const hit=new Set();for(let d=0;d<=n;d+=2){const q=p.getPointAtLength(d).matrixTransform(m);for(const z of L)if(q.x>z.l&&q.x<z.r&&q.y>z.t0&&q.y<z.b0)hit.add(z.t)}for(const t of hit)out.push("line drawn through label '"+t+"' in: "+near(s))}}
for(const s of document.querySelectorAll("svg.fig")){const b=s.getBoundingClientRect(),k=b.width/s.viewBox.baseVal.width;for(const p of s.querySelectorAll("path,line,circle,rect,ellipse,polygon,polyline")){if(p.closest("foreignObject,defs,clipPath,[clip-path]"))continue;const r=p.getBoundingClientRect(),o=Math.max(b.left-r.left,r.right-b.right,b.top-r.top,r.bottom-b.bottom)/k;if(o>6)out.push("shape spills "+Math.round(o)+" units outside its drawing in: "+near(s))}}
const W=document.querySelector("main").getBoundingClientRect();for(const e of document.querySelectorAll("main .katex-html, main table, main .ex-steps")){const r=e.getBoundingClientRect();if(!e.closest("svg")&&r.right>W.right+2)out.push("too wide by "+Math.round(r.right-W.right)+"px: "+e.textContent.slice(0,60))}
document.body.innerHTML="<pre id=lint>"+out.map(x=>x.replace(/[<&]/g,"")).join("\\n")+"</pre>"})</script>`;

// Headless Chrome occasionally hangs on start, so a stuck run is stopped and tried again.
async function chrome(extra, file, tries = 3) {
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), "notes-chrome-"));
	try {
		return await run(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${profile}`, "--virtual-time-budget=15000", ...extra, pathToFileURL(file).href], {
			maxBuffer: 256 * 1024 * 1024,
			timeout: 45_000,
		});
	} catch (error) {
		if (!error.killed || tries <= 1) {
			throw error;
		}
		return await chrome(extra, file, tries - 1);
	} finally {
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	}
}

async function lintLayout(html, base, problems) {
	const file = path.join(htmlDir, `${base}.lint.html`);
	// Lay out at the A4 text width and page padding so measurements match the PDF.
	fs.writeFileSync(file, html.replace("</head>", "<style>body{width:210mm}</style></head>").replace("</body>", `${LINT}</body>`));
	const { stdout } = await chrome(["--dump-dom"], file);
	fs.rmSync(file);
	const m = stdout.match(/<pre id="lint">([\s\S]*?)<\/pre>/);
	if (!m) {
		problems.push("layout: check did not run");
		return;
	}
	problems.push(...m[1].split("\n").filter(Boolean).map((l) => `layout: ${l}`));
}

// ---------- question bank figures, from Topic Index.csv ----------

function bankStats() {
	const file = path.join(root, "physics/Topic Index.csv");
	const stats = new Map();
	if (!fs.existsSync(file)) {
		return stats;
	}
	for (const row of fs.readFileSync(file, "utf8").split(/\r?\n/).slice(1)) {
		const m = row.match(/^(\d{4}),[^,]+,9702\/(\d)\d,\d+,(\d+),/);
		if (m) {
			const s = stats.get(Number(m[3])) ?? { mcq: 0, structured: 0, since2022: 0 };
			s[m[2] === "1" ? "mcq" : "structured"]++;
			s.since2022 += Number(m[1]) >= 2022 ? 1 : 0;
			stats.set(Number(m[3]), s);
		}
	}
	return stats;
}

// ---------- run ----------

const bank = bankStats();
const outDir = path.join(root, "physics/Notes");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(htmlDir, { recursive: true });
let failed = 0;

async function buildTopic(f) {
	const problems = [];
	const { default: topic } = await import(pathToFileURL(path.join(here, "physics", f)).href);
	const s = bank.get(topic.num);
	const stats = s && [
		...(s.mcq ? [[s.mcq, "multiple-choice questions in your question bank (2016 to 2025)"]] : []),
		[s.structured, "structured questions in your question bank (2016 to 2025)"],
		[s.since2022, "of these are from 2022 onwards, when the current topic list began"],
	];
	const html = typeset(renderTopic(topic, stats, css), problems);
	checkNumbers(topic.checks, problems);
	const base = `${topic.code} ${String(topic.num).padStart(2, "0")} ${topic.name} - Notes`;
	const htmlFile = path.join(htmlDir, `${base}.html`);
	fs.writeFileSync(htmlFile, html);
	await lintLayout(html, base, problems);
	if (wantPdf) {
		await chrome(["--no-pdf-header-footer", "--generate-pdf-document-outline", `--print-to-pdf=${path.join(outDir, `${base}.pdf`)}`], htmlFile);
	}
	console.log(`${problems.length ? "FIX " : "ok  "} ${base} (${topic.examples.length} examples, ${topic.practice.length} practice, ${topic.checks?.length ?? 0} number checks)${problems.map((p) => `\n     - ${p}`).join("")}`);
	failed += problems.length ? 1 : 0;
}

// A few topics at a time: each one starts its own Chrome, so more would not be faster.
const queue = fs
	.readdirSync(path.join(here, "physics"))
	.filter((x) => /^\d+.*\.mjs$/.test(x) && (!only.length || only.includes(Number.parseInt(x, 10))))
	.sort();
const workers = Math.max(1, Math.min(4, Math.floor(os.availableParallelism() / 2)));
await Promise.all(
	Array.from({ length: workers }, async () => {
		for (let f = queue.shift(); f; f = queue.shift()) {
			await buildTopic(f);
		}
	}),
);
if (htmlAt === -1) {
	fs.rmSync(htmlDir, { recursive: true, force: true });
}
process.exitCode = failed ? 1 : 0;
