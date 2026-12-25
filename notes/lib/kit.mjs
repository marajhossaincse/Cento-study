// Content and diagram helpers for the study notes.
// Topic files import what they need from here; build.mjs handles layout, maths and PDF output.
// Maths: write \( inline \) and \[ display \] anywhere (body text, tables, SVG labels via M()).

export const R = String.raw;

/** Figure palette (checked for contrast and colour-blind separation on white). Always pair colour with a label. */
export const C = {
	blue: "#1f5fbf",
	orange: "#c2410c",
	teal: "#0f8a6d",
	purple: "#8b3fb0",
	ink: "#1f2a2e",
	grey: "#66757c",
	light: "#c9d3d6",
	fillBlue: "#dfe9f8",
	fillOrange: "#fbe6db",
	fillTeal: "#d9f0e9",
	fillPurple: "#efe2f5",
	fillGrey: "#eef2f3",
};

const r1 = (n) => Math.round(n * 100) / 100;

// ---------- text blocks ----------

const box = (cls, label, title, body) =>
	`<div class="box ${cls}"><div class="box-label">${label}${title ? `<span>${title}</span>` : ""}</div><div class="box-body">${body}</div></div>`;

/** Exact definition wording worth learning by heart. */
export const def = (term, body) => box("def", "Definition", term, body);
/** A law or principle to state in words. */
export const law = (name, body) => box("def", "Law", name, body);
/** The one idea that makes the section click. */
export const key = (title, body) => box("key", "Key idea", title, body);
/** Exam technique tip. */
export const tip = (title, body) => box("tip", "Exam tip", title, body);
/** Common mistake and its fix. */
export const trap = (title, body) => box("trap", "Common mistake", title, body);
/** Everyday picture or analogy. */
export const story = (title, body) => box("story", "Picture this", title, body);
/** Step-by-step derivation; steps are HTML strings. */
export const derive = (title, steps) =>
	box("derive", "Derivation", title, `<ol class="steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`);
/** Required experiment: { aim, kit, method:[...], analysis, accuracy } */
export const experiment = (title, { setup, method, analysis, accuracy }) =>
	box(
		"lab",
		"Experiment",
		title,
		`${setup ? `<p><b>Set-up.</b> ${setup}</p>` : ""}<ol class="steps">${method.map((s) => `<li>${s}</li>`).join("")}</ol>${analysis ? `<p><b>Analysis.</b> ${analysis}</p>` : ""}${accuracy ? `<p><b>Making it better.</b> ${accuracy}</p>` : ""}`,
	);
/** Quick self-check with the answer printed small underneath. */
export const quick = (q, a) => `<div class="quick"><b>Quick check.</b> ${q}<div class="quick-a"><b>Answer:</b> ${a}</div></div>`;

export const table = (head, rows, cls = "") =>
	`<table class="t ${rows.length < 8 ? "keep " : ""}${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
		.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
		.join("")}</tbody></table>`;

/** Figure with caption. width is a percentage of the text column. */
export const fig = (svgStr, caption, width = 70) =>
	`<figure style="--w:${width}%">${svgStr}<figcaption>${caption}</figcaption></figure>`;
/** Two (or three) figures side by side: figs([[svg, caption], ...]) */
export const figs = (items) =>
	`<div class="figs">${items.map(([s, c]) => `<figure style="--w:100%">${s}<figcaption>${c}</figcaption></figure>`).join("")}</div>`;

// ---------- SVG primitives (coordinates in px; y goes down) ----------

export const svg = (w, h, ...parts) =>
	`<svg class="fig" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${parts.flat(9).join("")}</svg>`;

const st = ({ c = C.ink, w = 1.8, dash = "", fill = "none", op = 1 } = {}) =>
	`stroke="${c}" stroke-width="${w}" fill="${fill}"${dash ? ` stroke-dasharray="${dash === true ? "5 4" : dash}"` : ""}${op === 1 ? "" : ` opacity="${op}"`} stroke-linecap="round" stroke-linejoin="round"`;

export const line = (x1, y1, x2, y2, o) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" ${st(o)}/>`;
export const circle = (x, y, r, o) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" ${st(o)}/>`;
export const ellipse = (x, y, rx, ry, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${st(o)}/>`;
export const dot = (x, y, r = 3.5, c = C.ink) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${c}"/>`;
export const rect = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 2}" ${st(o)}/>`;
export const path = (d, o) => `<path d="${d}" ${st(o)}/>`;
export const poly = (pts, o = {}) =>
	`<path d="M${pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}${o.close ? "Z" : ""}" ${st(o)}/>`;
export const group = (transform, ...parts) => `<g transform="${transform}">${parts.flat(9).join("")}</g>`;

/** Arrow with a filled head at (x2,y2). o.both adds a head at the start too; o.head sets head length. */
export const arrow = (x1, y1, x2, y2, o = {}) => {
	const { c = C.ink, w = 2, head = 9 } = o;
	const a = Math.atan2(y2 - y1, x2 - x1);
	const tri = (x, y, ang) =>
		`<path d="M${r1(x)} ${r1(y)}L${r1(x - head * Math.cos(ang - 0.4))} ${r1(y - head * Math.sin(ang - 0.4))}L${r1(x - head * Math.cos(ang + 0.4))} ${r1(y - head * Math.sin(ang + 0.4))}Z" fill="${c}"/>`;
	const k = head * 0.7;
	return (
		line(x1 + (o.both ? k * Math.cos(a) : 0), y1 + (o.both ? k * Math.sin(a) : 0), x2 - k * Math.cos(a), y2 - k * Math.sin(a), { ...o, c, w }) +
		tri(x2, y2, a) +
		(o.both ? tri(x1, y1, a + Math.PI) : "")
	);
};
/** Arrowhead placed mid-way along a line (field lines, rays, currents). */
export const midArrow = (x1, y1, x2, y2, o = {}) => {
	const t = o.at ?? 0.55;
	const a = Math.atan2(y2 - y1, x2 - x1);
	const x = x1 + (x2 - x1) * t;
	const y = y1 + (y2 - y1) * t;
	return line(x1, y1, x2, y2, o) + arrow(x - 1 * Math.cos(a), y - 1 * Math.sin(a), x + 5 * Math.cos(a), y + 5 * Math.sin(a), { ...o, dash: "", head: o.head ?? 9 });
};
/** Dimension line with a maths label: dim(x1,y1,x2,y2,"d",{dx,dy}) */
export const dim = (x1, y1, x2, y2, tex, o = {}) =>
	arrow(x1, y1, x2, y2, { c: C.grey, w: 1.2, head: 7, both: true }) +
	M((x1 + x2) / 2 + (o.dx ?? 0), (y1 + y2) / 2 + (o.dy ?? -11), tex, { c: o.c ?? C.ink, size: o.size });

/** Plain text label. a: start|middle|end */
export const T = (x, y, s, { a = "middle", c = C.ink, size = 13, b = false, i = false } = {}) =>
	`<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" fill="${c}" font-size="${size}"${b ? ' font-weight="600"' : ""}${i ? ' font-style="italic"' : ""}>${s}</text>`;
/** Maths label centred on (x,y). a: start|middle|end moves the anchor. */
export const M = (x, y, tex, { a = "middle", c = C.ink, size = 14 } = {}) => {
	const w = 240;
	const h = 60;
	const left = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
	const j = a === "middle" ? "center" : a === "start" ? "flex-start" : "flex-end";
	return `<foreignObject x="${r1(left)}" y="${r1(y - h / 2)}" width="${w}" height="${h}" style="overflow:visible"><div xmlns="http://www.w3.org/1999/xhtml" class="m" style="justify-content:${j};color:${c};font-size:${size}px"><span>\\(${tex}\\)</span></div></foreignObject>`;
};

/** Arc from angle a1 to a2 (degrees, anticlockwise from +x, as in maths). Label optional. */
export const arc = (x, y, r, a1, a2, tex, o = {}) => {
	const p = (d, rr = r) => [x + rr * Math.cos((d * Math.PI) / 180), y - rr * Math.sin((d * Math.PI) / 180)];
	const [sx, sy] = p(a1);
	const [ex, ey] = p(a2);
	const mid = p((a1 + a2) / 2, r + (o.gap ?? 13));
	return (
		path(`M${r1(sx)} ${r1(sy)}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 > a1 ? 0 : 1} ${r1(ex)} ${r1(ey)}`, { w: 1.4, ...o }) +
		(tex ? M(mid[0], mid[1], tex, { c: o.c, size: o.size }) : "")
	);
};

/** Hatched surface. side: which side of the line the hatching is on, "below" | "above" | "left" | "right" */
export const ground = (x1, y1, x2, y2, side = "below") => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / len;
	const uy = (y2 - y1) / len;
	const s = side === "below" || side === "left" ? 1 : -1;
	const out = [line(x1, y1, x2, y2, { w: 2 })];
	for (let d = 5; d < len; d += 9) {
		const x = x1 + ux * d;
		const y = y1 + uy * d;
		out.push(line(x, y, x - ux * 6 - uy * 7 * s, y - uy * 6 + ux * 7 * s, { w: 1, c: C.grey }));
	}
	return out.join("");
};

/** Coil spring between two points. */
export const spring = (x1, y1, x2, y2, { n = 9, amp = 8, c = C.ink, w = 1.6 } = {}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / len;
	const uy = (y2 - y1) / len;
	const pts = [[x1, y1]];
	const lead = Math.min(8, len * 0.1);
	for (let i = 0; i <= n * 2; i++) {
		const d = lead + ((len - 2 * lead) * i) / (n * 2);
		const s = i === 0 || i === n * 2 ? 0 : i % 2 ? amp : -amp;
		pts.push([x1 + ux * d - uy * s, y1 + uy * d + ux * s]);
	}
	pts.push([x2, y2]);
	return poly(pts, { c, w });
};

/** Sampled function in raw SVG coordinates: curve(x => y, x1, x2) */
export const curve = (f, x1, x2, o = {}) => {
	const n = o.n ?? 160;
	const pts = [];
	for (let i = 0; i <= n; i++) {
		const x = x1 + ((x2 - x1) * i) / n;
		const y = f(x);
		if (Number.isFinite(y)) {
			pts.push([x, y]);
		}
	}
	return poly(pts, o);
};

/** Uniform magnetic field: "in" draws crosses, "out" draws dots. */
export const field = (x, y, w, h, dir, { step = 28, c = C.grey } = {}) => {
	const out = [];
	for (let py = y + step / 2; py < y + h; py += step) {
		for (let px = x + step / 2; px < x + w; px += step) {
			out.push(dir === "in" ? line(px - 3, py - 3, px + 3, py + 3, { c, w: 1.3 }) + line(px - 3, py + 3, px + 3, py - 3, { c, w: 1.3 }) : dot(px, py, 1.9, c));
		}
	}
	return out.join("");
};

// ---------- circuit symbols ----------

/**
 * Draws a component centred on the segment (x1,y1)-(x2,y2) with wires to each end.
 * kind: wire resistor variable cell battery lamp diode led capacitor switch switchClosed ammeter voltmeter
 *       galvanometer thermistor ldr ac dc terminals inductor fuse earth-free box
 * o.label is a maths label; o.off moves it perpendicular to the wire (default 24, negative = other side).
 * Cell/battery: the long line (positive terminal) is on the side of (x1,y1). Diode conducts from 1 to 2.
 */
export const comp = (kind, x1, y1, x2, y2, o = {}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	const half = { cell: 4, battery: 16, capacitor: 4, wire: 0, switch: 15, switchClosed: 15, terminals: 15, ac: 15 }[kind] ?? (["lamp", "ammeter", "voltmeter", "galvanometer"].includes(kind) ? 14 : kind === "diode" || kind === "led" ? 10 : 22);
	const m = len / 2;
	const g = [];
	const letter = (s) => `<text x="${r1(m)}" y="5" text-anchor="middle" font-size="14" font-weight="600" fill="${C.ink}" transform="rotate(${r1(-ang)} ${r1(m)} 0)">${s}</text>`;
	const W = { w: 1.8, fill: "#fff" };
	if (kind === "wire") {
		g.push(line(0, 0, len, 0));
	} else {
		g.push(line(0, 0, m - half, 0), line(m + half, 0, len, 0));
	}
	if (["resistor", "variable", "thermistor", "ldr", "fuse", "box"].includes(kind)) {
		g.push(rect(m - 22, -8, 44, 16, { ...W, r: 0 }));
	}
	if (kind === "fuse") {
		g.push(line(m - 22, 0, m + 22, 0));
	}
	if (kind === "variable") {
		g.push(arrow(m - 18, 17, m + 18, -18, { w: 1.6, head: 8 }));
	}
	if (kind === "thermistor") {
		g.push(poly([[m - 24, 16], [m - 14, 16], [m + 16, -16]], { w: 1.6 }));
	}
	if (kind === "ldr") {
		g.push(arrow(m - 26, -26, m - 14, -12, { w: 1.4, head: 7 }), arrow(m - 14, -28, m - 2, -14, { w: 1.4, head: 7 }));
	}
	if (kind === "cell") {
		g.push(line(m - 4, -14, m - 4, 14, { w: 1.8 }), line(m + 4, -7, m + 4, 7, { w: 3.4 }));
	}
	if (kind === "battery") {
		g.push(line(m - 16, -14, m - 16, 14), line(m - 9, -7, m - 9, 7, { w: 3.4 }), line(m - 9, 0, m + 9, 0, { dash: "3 3" }), line(m + 9, -14, m + 9, 14), line(m + 16, -7, m + 16, 7, { w: 3.4 }));
	}
	if (kind === "lamp") {
		g.push(circle(m, 0, 14, W), line(m - 10, -10, m + 10, 10), line(m - 10, 10, m + 10, -10));
	}
	if (kind === "diode" || kind === "led") {
		g.push(line(m - 10, 0, m + 10, 0), poly([[m - 9, -10], [m - 9, 10], [m + 9, 0]], { close: true, fill: "#fff" }), line(m - 9, 0, m + 9, 0), line(m + 9, -10, m + 9, 10, { w: 2.2 }));
	}
	if (kind === "led") {
		g.push(arrow(m - 1, -14, m + 9, -27, { w: 1.3, head: 6 }), arrow(m + 8, -14, m + 18, -27, { w: 1.3, head: 6 }));
	}
	if (kind === "capacitor") {
		g.push(line(m - 4, -14, m - 4, 14, { w: 2.4 }), line(m + 4, -14, m + 4, 14, { w: 2.4 }));
	}
	if (kind === "switch" || kind === "switchClosed") {
		g.push(dot(m - 15, 0, 2.6), dot(m + 15, 0, 2.6), kind === "switch" ? line(m - 15, 0, m + 11, -14) : line(m - 15, 0, m + 15, 0));
	}
	if (kind === "terminals") {
		g.push(circle(m - 13, 0, 3, W), circle(m + 13, 0, 3, W));
	}
	const letters = { ammeter: "A", voltmeter: "V" };
	if (letters[kind]) {
		g.push(circle(m, 0, 14, W), letter(letters[kind]));
	}
	if (kind === "galvanometer") {
		g.push(circle(m, 0, 14, W), group(`rotate(${r1(-ang)} ${r1(m)} 0)`, arrow(m, 9, m, -9, { w: 1.6, head: 7 })));
	}
	if (kind === "ac") {
		g.push(circle(m - 13, 0, 3, W), circle(m + 13, 0, 3, W), group(`rotate(${r1(-ang)} ${r1(m)} 0)`, curve((x) => -5 * Math.sin(((x - m) / 8) * Math.PI), m - 8, m + 8, { w: 1.6 })));
	}
	if (kind === "inductor") {
		g.push(path(`M${m - 22} 0${"a5.5 5.5 0 0 1 11 0".repeat(4)}`, { w: 1.8 }));
	}
	const off = o.off ?? 24;
	const rad = (ang * Math.PI) / 180;
	const lx = x1 + m * Math.cos(rad) + off * Math.sin(rad);
	const ly = y1 + m * Math.sin(rad) - off * Math.cos(rad);
	return group(`translate(${r1(x1)} ${r1(y1)}) rotate(${r1(ang)})`, g) + (o.label ? M(lx, ly, o.label, { size: o.size, c: o.c, a: o.a }) : "");
};

// ---------- graphs ----------

/**
 * Accurate graph. Axis labels are maths (use \text{} for words, e.g. "t\,/\,\text{s}").
 * plot({ w, h, x:[min,max], y:[min,max], xl, yl, xt:[ticks], yt:[ticks], grid:true,
 *   fills:[{ f, from, to, base:0, c }], curves:[{ f, from, to, c, dash, label, at:[x,y], a }],
 *   lines:[{ from:[x,y], to:[x,y], c, dash, label, at }], points:[{ at:[x,y], c, label, dx, dy, a }],
 *   texts:[{ at:[x,y], s | m, c, a, size }], arrows:[{ from, to, c, both }] })
 * Ticks may be numbers or [value, "label"] pairs. A curve may use pts:[[x,y],...] instead of f.
 */
export const plot = (o) => {
	const { w = 420, h = 260, x: [x0, x1], y: [y0, y1] } = o;
	const L = o.left ?? 52;
	const B = 42;
	const top = 16;
	const right = 20;
	const X = (v) => L + ((v - x0) / (x1 - x0)) * (w - L - right);
	const Y = (v) => h - B - ((v - y0) / (y1 - y0)) * (h - B - top);
	const ax = Math.min(Math.max(0, y0), y1);
	const ay = Math.min(Math.max(0, x0), x1);
	const tick = (t) => (Array.isArray(t) ? t : [t, String(t)]);
	const out = [];
	for (const t of o.xt ?? []) {
		if (o.grid) {
			out.push(line(X(tick(t)[0]), Y(y0), X(tick(t)[0]), Y(y1), { c: "#e3e9eb", w: 1 }));
		}
	}
	for (const t of o.yt ?? []) {
		if (o.grid) {
			out.push(line(X(x0), Y(tick(t)[0]), X(x1), Y(tick(t)[0]), { c: "#e3e9eb", w: 1 }));
		}
	}
	const sample = (c) => {
		if (c.pts) {
			return c.pts;
		}
		const a = c.from ?? x0;
		const b = c.to ?? x1;
		const n = c.n ?? 220;
		return Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, c.f(a + ((b - a) * i) / n)]).filter((p) => Number.isFinite(p[1]) && p[1] >= y0 - 1e-9 && p[1] <= y1 + 1e-9);
	};
	for (const f of o.fills ?? []) {
		const p = sample(f);
		const base = f.base ?? 0;
		out.push(poly([[X(p[0][0]), Y(base)], ...p.map((q) => [X(q[0]), Y(q[1])]), [X(p.at(-1)[0]), Y(base)]], { close: true, fill: f.c ?? C.fillBlue, c: "none", w: 0 }));
	}
	out.push(arrow(X(x0), Y(ax), X(x1) + 14, Y(ax), { w: 1.5, head: 8 }), arrow(X(ay), Y(y0), X(ay), Y(y1) - 12, { w: 1.5, head: 8 }));
	for (const t of o.xt ?? []) {
		const [v, s] = tick(t);
		out.push(line(X(v), Y(ax), X(v), Y(ax) + 4, { w: 1.2 }), isNaN(Number(s)) ? M(X(v), Y(ax) + 16, s, { size: 13 }) : T(X(v), Y(ax) + 17, s.replace("-", "−"), { size: 12 }));
	}
	for (const t of o.yt ?? []) {
		const [v, s] = tick(t);
		out.push(line(X(ay) - 4, Y(v), X(ay), Y(v), { w: 1.2 }), isNaN(Number(s)) ? M(X(ay) - 7, Y(v), s, { size: 13, a: "end" }) : T(X(ay) - 8, Y(v) + 4, s.replace("-", "−"), { size: 12, a: "end" }));
	}
	for (const c of o.curves ?? []) {
		out.push(poly(sample(c).map((q) => [X(q[0]), Y(q[1])]), { c: c.c ?? C.blue, w: c.w ?? 2.4, dash: c.dash }));
		if (c.label) {
			out.push(M(X(c.at[0]), Y(c.at[1]), c.label, { a: c.a ?? "start", c: c.c ?? C.blue }));
		}
	}
	for (const l of o.lines ?? []) {
		out.push(line(X(l.from[0]), Y(l.from[1]), X(l.to[0]), Y(l.to[1]), { c: l.c ?? C.grey, w: l.w ?? 1.4, dash: l.dash === undefined ? true : l.dash }));
		if (l.label) {
			out.push(M(X(l.at[0]), Y(l.at[1]), l.label, { a: l.a ?? "start", c: l.c ?? C.ink }));
		}
	}
	for (const a of o.arrows ?? []) {
		out.push(arrow(X(a.from[0]), Y(a.from[1]), X(a.to[0]), Y(a.to[1]), { c: a.c ?? C.grey, w: a.w ?? 1.6, head: 7, both: a.both }));
	}
	for (const p of o.points ?? []) {
		out.push(p.cross ? line(X(p.at[0]) - 4, Y(p.at[1]) - 4, X(p.at[0]) + 4, Y(p.at[1]) + 4, { c: p.c }) + line(X(p.at[0]) - 4, Y(p.at[1]) + 4, X(p.at[0]) + 4, Y(p.at[1]) - 4, { c: p.c }) : dot(X(p.at[0]), Y(p.at[1]), 4, p.c ?? C.orange));
		if (p.label) {
			out.push(M(X(p.at[0]) + (p.dx ?? 8), Y(p.at[1]) + (p.dy ?? -12), p.label, { a: p.a ?? "start" }));
		}
	}
	for (const t of o.texts ?? []) {
		out.push(t.m ? M(X(t.at[0]), Y(t.at[1]), t.m, { a: t.a, c: t.c, size: t.size }) : T(X(t.at[0]), Y(t.at[1]), t.s, { a: t.a, c: t.c, size: t.size, b: t.b }));
	}
	out.push(M(X(x1) + 14, ax > y0 ? Y(ax) - 14 : Y(y0) + 32, o.xl, { a: "end", size: 13.5 }), M(X(ay) + (o.ylDx ?? 9), top - 6, o.yl, { a: "start", size: 13.5 }));
	return svg(w, h, out);
};

/** Mark tag at the right of a worked step: C1 = method, A1 = answer, B1 = independent mark. Put it first in the step. */
export const mk = (s) => `<span class="mk">${s}</span>`;
