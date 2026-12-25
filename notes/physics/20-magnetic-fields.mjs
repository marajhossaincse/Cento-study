import { arc, arrow, C, circle, def, derive, dim, dot, ellipse, experiment, field, fig, figs, key, law, line, M, midArrow, mk, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const e = 1.6e-19;
const me = 9.11e-31;
const mp = 1.67e-27;
const pi = Math.PI;

// ---------- drawing helpers ----------

// Conductors seen end-on: current out of the page (dot) or into it (cross).
const out = (x, y, r = 9, c = C.orange) => circle(x, y, r, { fill: C.fillOrange, c }) + dot(x, y, r * 0.33, c);
const into = (x, y, r = 9, c = C.orange) => {
	const k = r * 0.62;
	return circle(x, y, r, { fill: C.fillOrange, c }) + line(x - k, y - k, x + k, y + k, { c }) + line(x - k, y + k, x + k, y - k, { c });
};
// White patch so a label can sit on a field pattern.
const patch = (x, y, w, h = 20) => rect(x - w / 2, y - h / 2, w, h, { fill: "#fff", c: "none", w: 0 });
// A field line with its arrowhead at fraction `at`.
const flow = (pts, at, c, w = 1.5) => {
	if (pts.length < 12) {
		return "";
	}
	const j = Math.max(3, Math.min(pts.length - 1, Math.floor(pts.length * at)));
	const [p, q] = [pts[j - 3], pts[j]];
	const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
	return poly(pts, { c, w }) + arrow(p[0], p[1], q[0] + (4 * (q[0] - p[0])) / m, q[1] + (4 * (q[1] - p[1])) / m, { c, w, head: 8 });
};
// Lines of B for long straight currents perpendicular to the page. wires: [{x, y, i}], i = +1 out, -1 in (SVG y runs down).
const loop = (wires, x0, y0, box, sign = 1) => {
	const B = (x, y) => {
		let bx = 0;
		let by = 0;
		for (const w of wires) {
			const r2 = (x - w.x) ** 2 + (y - w.y) ** 2;
			bx += (w.i * (y - w.y)) / r2;
			by -= (w.i * (x - w.x)) / r2;
		}
		const m = Math.hypot(bx, by);
		return [(sign * bx) / m, (sign * by) / m];
	};
	const pts = [[x0, y0]];
	let [x, y] = [x0, y0];
	for (let n = 0; n < 4000; n++) {
		const [a, b] = B(x, y);
		const [c, d] = B(x + a * 0.75, y + b * 0.75);
		x += 1.5 * c;
		y += 1.5 * d;
		if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) {
			return { pts, closed: false };
		}
		pts.push([x, y]);
		if (n > 20 && Math.hypot(x - x0, y - y0) < 1.6) {
			return { pts: [...pts, [x0, y0]], closed: true };
		}
	}
	return { pts, closed: false };
};
const bLines = (wires, seeds, box, c = C.blue) =>
	seeds.map(([x, y]) => {
		const f = loop(wires, x, y, box);
		if (f.closed) {
			return flow(f.pts, 0.04, c);
		}
		const b = loop(wires, x, y, box, -1);
		const all = [...b.pts.reverse(), ...f.pts];
		return flow(all, (b.pts.length + 8) / all.length, c);
	}).join("");

// Outside a bar magnet the pattern is that of two opposite poles.
const poleLines = (n, s, count, box, c, [mx, my, mw, mh]) =>
	Array.from({ length: count }, (_, i) => {
		const trace = (px, py, sign) => {
			const a = pi / count + (i * 2 * pi) / count;
			let x = px + 6 * Math.cos(a);
			let y = py + 6 * Math.sin(a);
			const pts = [[x, y]];
			for (let q = 0; q < 3000; q++) {
				const r1 = Math.hypot(x - n[0], y - n[1]) ** 3;
				const r2 = Math.hypot(x - s[0], y - s[1]) ** 3;
				const bx = (x - n[0]) / r1 - (x - s[0]) / r2;
				const by = (y - n[1]) / r1 - (y - s[1]) / r2;
				const m = Math.hypot(bx, by);
				x += (sign * 1.5 * bx) / m;
				y += (sign * 1.5 * by) / m;
				if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return { pts, open: true };
				pts.push([x, y]);
				const end = sign > 0 ? s : n;
				if (Math.hypot(x - end[0], y - end[1]) < 5) return { pts, open: false };
			}
			return { pts, open: true };
		};
		// Only the part outside the magnet is drawn.
		const outside = (pts) => pts.filter(([x, y]) => x < mx || x > mx + mw || y < my || y > my + mh);
		const a = trace(n[0], n[1], 1);
		const b = trace(s[0], s[1], -1);
		return flow(outside(a.pts), a.open ? 0.6 : 0.5, c) + (b.open ? flow(outside(b.pts).reverse(), 0.4, c) : "");
	}).join("");
const bar = (x, y, w, h) => rect(x, y, w / 2, h, { fill: C.fillBlue, c: C.blue }) + rect(x + w / 2, y, w / 2, h, { fill: C.fillOrange, c: C.orange }) + T(x + w * 0.2, y + h / 2 + 5, "S", { b: true, c: C.blue }) + T(x + w * 0.8, y + h / 2 + 5, "N", { b: true, c: C.orange });

// ---------- figures ----------

const cover = svg(620, 200, poleLines([385, 100], [235, 100], 18, [16, 6, 604, 194], C.teal, [215, 80, 190, 40]), bar(215, 80, 190, 40));

const magnet = svg(360, 200, poleLines([225, 100], [135, 100], 14, [8, 6, 352, 194], C.ink, [120, 84, 120, 32]), bar(120, 84, 120, 32));

const motor = svg(
	400, 190,
	rect(20, 50, 80, 90, { fill: C.fillOrange, c: C.orange }), rect(300, 50, 80, 90, { fill: C.fillBlue, c: C.blue }), T(60, 101, "N", { b: true, size: 18, c: C.orange }), T(340, 101, "S", { b: true, size: 18, c: C.blue }),
	[62, 128].map((y) => midArrow(102, y, 298, y, { c: C.grey, w: 1.4 })), line(102, 95, 186, 95, { c: C.grey, w: 1.4 }), line(214, 95, 298, 95, { c: C.grey, w: 1.4 }),
	into(200, 95, 12), arrow(200, 110, 200, 164, { c: C.purple, w: 3 }), M(218, 158, "F", { c: C.purple }), T(200, 28, "current into the page"), line(200, 34, 200, 82, { c: C.grey, w: 1, dash: true }), M(126, 48, "B"),
);

// B to the right, I towards the reader, F up: I x B = z x x = +y.
const lhr = svg(
	330, 210,
	arrow(140, 130, 140, 30, { c: C.purple, w: 3.4 }), arrow(140, 130, 262, 130, { c: C.blue, w: 3.4 }), arrow(140, 130, 72, 186, { c: C.orange, w: 3.4 }),
	T(152, 38, "thumb: force F", { a: "start", c: C.purple }), T(162, 154, "first finger: field B", { a: "start", c: C.blue }), T(92, 196, "second finger: current I (towards you)", { a: "start", c: C.orange }),
	poly([[140, 116], [154, 116], [154, 130]], { c: C.grey, w: 1.2 }),
);

const angle = svg(
	330, 190,
	[35, 75, 115, 155].map((y) => midArrow(20, y, 300, y, { c: C.grey, w: 1.3, at: 0.93 })), line(70, 160, 230, 40, { c: C.orange, w: 5 }), arrow(146, 103, 186, 73, { c: C.ink, w: 2 }), M(240, 28, "I", { c: C.orange }), arc(130, 115, 40, 0, 37, R`\theta`, { gap: 13 }), M(312, 58, "B"),
);

const balance = svg(
	420, 230,
	rect(110, 180, 200, 34, { fill: C.fillGrey }), rect(180, 188, 60, 18, { fill: "#fff" }), T(210, 202, "+1.20 g", { size: 12 }), rect(130, 168, 160, 8, { fill: C.fillGrey }),
	rect(150, 92, 34, 62, { fill: C.fillOrange, c: C.orange }), rect(236, 92, 34, 62, { fill: C.fillBlue, c: C.blue }), rect(150, 154, 120, 14, { fill: C.fillGrey }), T(167, 128, "N", { b: true, c: C.orange }), T(253, 128, "S", { b: true, c: C.blue }),
	out(210, 116, 9), arrow(210, 102, 210, 46, { c: C.purple, w: 2.6 }), T(210, 32, "force on wire", { c: C.purple }), arrow(290, 104, 290, 150, { c: C.teal, w: 2.6 }), T(302, 124, "equal and opposite", { a: "start", c: C.teal }), T(302, 141, "force on magnet", { a: "start", c: C.teal }), T(66, 100, "fixed wire,"), T(66, 117, "current towards"), T(66, 134, "you"),
	T(210, 226, "top-pan balance", { size: 12 }),
);

const orbit = svg(
	280, 230,
	field(20, 5, 240, 220, "in", { step: 30, c: C.light }), circle(140, 112, 74, { c: C.purple, w: 2.2 }), dot(140, 186, 7, C.orange), arrow(140, 186, 206, 186, { w: 2.4 }), M(216, 186, "v"), arrow(140, 180, 140, 132, { c: C.purple, w: 2.6 }), patch(154, 142, 16), M(154, 142, "F", { c: C.purple }), dot(140, 112, 3), line(140, 112, 88, 60, { c: C.grey, dash: true }), patch(122, 80, 14), M(122, 80, "r"), T(118, 206, "+", { c: C.orange, b: true, size: 18 }), M(256, 24, "B"),
);
const split = svg(
	280, 290,
	rect(80, 8, 180, 274, { c: C.light, w: 1.4 }), field(80, 10, 180, 270, "in", { step: 30, c: C.light }), arrow(14, 145, 80, 145, { w: 2.2 }), M(38, 130, "v"),
	poly(Array.from({ length: 61 }, (_, i) => [80 + 60 * Math.sin((i * pi) / 60), 85 + 60 * Math.cos((i * pi) / 60)]), { c: C.orange, w: 2.4 }), arrow(80, 25, 24, 25, { c: C.orange, w: 2.4 }),
	poly(Array.from({ length: 61 }, (_, i) => [80 + 60 * Math.sin((i * pi) / 60), 205 - 60 * Math.cos((i * pi) / 60)]), { c: C.blue, w: 2.4 }), arrow(80, 265, 24, 265, { c: C.blue, w: 2.4 }), patch(183, 75, 58), T(156, 80, "positive", { a: "start", c: C.orange }), patch(185, 211, 62), T(156, 216, "negative", { a: "start", c: C.blue }),
);

const selector = svg(
	460, 210,
	rect(90, 28, 240, 10, { fill: C.fillOrange, c: C.orange }), rect(90, 168, 240, 10, { fill: C.fillBlue, c: C.blue }), T(210, 20, "+ + + + + +", { c: C.orange }), T(210, 196, "− − − − − −", { c: C.blue }),
	field(90, 42, 240, 124, "in", { step: 31, c: C.light }), arrow(20, 104, 380, 104, { c: C.ink, w: 1.8 }), dot(200, 104, 8, C.orange), arrow(200, 95, 200, 56, { c: C.purple, w: 2.8 }), patch(224, 64, 36), M(224, 64, "BQv", { c: C.purple }), arrow(200, 113, 200, 152, { c: C.teal, w: 2.8 }), patch(222, 144, 30), M(222, 144, "QE", { c: C.teal }), line(390, 40, 390, 95, { w: 4 }), line(390, 113, 390, 168, { w: 4 }), arrow(384, 104, 440, 104, { w: 1.8 }), T(424, 88, "straight on"), M(38, 88, "v"),
);

// Front face d high, thickness t into the page. Conventional current to the right, B into the page, carriers pushed to the top.
const hall = svg(
	460, 230,
	poly([[110, 70], [146, 40], [356, 40], [320, 70]], { close: true, fill: C.fillGrey }), poly([[320, 70], [356, 40], [356, 130], [320, 160]], { close: true, fill: C.fillGrey }), rect(110, 70, 210, 90, { fill: C.fillBlue }), field(112, 84, 206, 66, "in", { step: 33, c: C.grey }),
	arrow(40, 115, 106, 115, { c: C.orange, w: 2.8 }), M(66, 100, "I", { c: C.orange }), arrow(358, 100, 412, 100, { c: C.orange, w: 2.8 }),
	T(250, 62, "− − − − −", { c: C.blue }), T(215, 177, "+ + + + +", { c: C.orange }), dim(96, 70, 96, 160, "d", { dx: -14, dy: 28 }), dim(326, 166, 362, 136, "t", { dx: 13, dy: 8 }), dot(214, 115, 6, C.blue), arrow(214, 110, 214, 78, { c: C.purple, w: 2.6 }), rect(223, 84, 14, 20, { fill: C.fillBlue, c: "none", w: 0 }), M(230, 94, "F", { c: C.purple }), T(215, 212, "electrons are pushed to the top face, leaving the bottom face positive"),
);

const wireField = (() => {
	const c = [130, 110];
	return svg(260, 220, [18, 32, 56, 96].map((r) => circle(c[0], c[1], r, { c: C.blue, w: 1.6 }) + [20, 200].map((d) => { const a = (d * pi) / 180; const x = c[0] + r * Math.cos(a); const y = c[1] - r * Math.sin(a); return arrow(x + 2 * Math.sin(a), y + 2 * Math.cos(a), x - 5 * Math.sin(a), y - 5 * Math.cos(a), { c: C.blue, head: 8, w: 1.6 }); }).join("")), out(c[0], c[1], 8));
})();
const coilField = (() => {
	const w = [{ x: 130, y: 60, i: 1 }, { x: 130, y: 160, i: -1 }];
	return svg(260, 220, bLines(w, [78, 92, 110, 128, 142].map((y) => [130, y]), [6, 6, 254, 214]), out(130, 60, 8), into(130, 160, 8));
})();
const solenoid = (() => {
	const xs = Array.from({ length: 11 }, (_, i) => 130 + i * 20);
	const w = xs.flatMap((x) => [{ x, y: 80, i: 1 }, { x, y: 170, i: -1 }]);
	return svg(460, 250, bLines(w, [95, 110, 125, 140, 155].map((y) => [230, y]), [6, 4, 454, 246]), xs.map((x) => out(x, 80, 7) + into(x, 170, 7)), T(76, 90, "S", { b: true, c: C.blue, size: 16 }), T(386, 90, "N", { b: true, c: C.orange, size: 16 }));
})();

const wires = (same) => svg(
	240, 200,
	line(80, 20, 80, 180, { c: C.orange, w: 4 }), line(160, 20, 160, 180, { c: C.orange, w: 4 }), arrow(80, 60, 80, 34, { c: C.ink, head: 12 }), same ? arrow(160, 60, 160, 34, { c: C.ink, head: 12 }) : arrow(160, 34, 160, 60, { c: C.ink, head: 12 }),
	same ? arrow(86, 110, 112, 110, { c: C.purple, w: 3 }) + arrow(154, 110, 128, 110, { c: C.purple, w: 3 }) : arrow(74, 110, 34, 110, { c: C.purple, w: 3 }) + arrow(166, 110, 206, 110, { c: C.purple, w: 3 }), M(same ? 98 : 46, 92, "F", { c: C.purple }), M(same ? 142 : 194, 92, "F", { c: C.purple }), M(66, 46, "I_1"), M(177, 46, "I_2"),
);
const wiresEnd = svg(
	400, 230,
	circle(150, 115, 48, { c: C.light }), circle(150, 115, 104, { c: C.blue, w: 1.4, dash: "6 5" }), out(150, 115, 10), out(254, 115, 10), arrow(254, 103, 254, 50, { c: C.blue, w: 2.6 }), T(266, 54, "field of X at Y", { a: "start", c: C.blue }), arrow(242, 115, 204, 115, { c: C.purple, w: 3 }), T(276, 142, "force on Y is towards X", { a: "start", c: C.purple, size: 12 }), T(150, 145, "X", { b: true }), T(276, 120, "Y", { b: true }),
);

const flux = svg(
	400, 190,
	[30, 62, 94, 126, 158].map((y) => midArrow(20, y, 370, y, { c: C.blue, w: 1.3, at: 0.93 })), line(155, 160, 225, 28, { c: C.orange, w: 6 }), arrow(190, 94, 260, 131, { w: 2.2 }), T(268, 146, "normal to coil", { a: "start" }), arc(190, 94, 42, -28, 0, R`\theta`, { gap: 13 }), M(386, 94, "B", { c: C.blue }), T(130, 178, "coil, seen edge-on", { c: C.orange }),
);

const lenz = svg(
	460, 190,
	bar(24, 66, 120, 32), arrow(60, 48, 122, 48, { w: 2.6 }), T(88, 34, "pushed in"), ...Array.from({ length: 8 }, (_, i) => ellipse(230 + i * 16, 82, 9, 34, { c: C.orange, w: 2.4 })), T(206, 40, "N", { b: true, c: C.orange, size: 16 }), T(366, 40, "S", { b: true, c: C.blue, size: 16 }),
	line(230, 116, 230, 156), line(342, 116, 342, 156), line(230, 156, 272, 156), line(300, 156, 342, 156), circle(286, 156, 14), arrow(278, 164, 294, 148, { w: 1.6, head: 7 }), T(286, 186, "galvanometer", { size: 12 }), arrow(206, 128, 160, 128, { c: C.purple, w: 2.6 }), T(116, 132, "repulsion", { c: C.purple }),
);

const fall = plot({
	w: 400, h: 220, x: [0, 4.4], y: [-1.2, 1], xl: "t", yl: R`\text{e.m.f.}`, xt: [], yt: [],
	curves: [{ f: (t) => 0.7 * Math.exp(-(((t - 1.4) / 0.4) ** 2)) - Math.exp(-(((t - 2.8) / 0.28) ** 2)), from: 0, to: 4.2, c: C.purple }],
	texts: [{ at: [1.95, 0.72], s: "entering", a: "start" }, { at: [3.2, -0.72], s: "leaving, faster", a: "start" }],
});

const linkG = plot({ w: 330, h: 190, x: [0, 6], y: [0, 3], xl: "t", yl: R`N\Phi`, xt: [], yt: [], curves: [{ pts: [[0, 0], [2, 2], [4, 2], [5, 0], [5.6, 0]], c: C.blue }] });
const emfG = plot({ w: 330, h: 190, x: [0, 6], y: [-1.4, 2.6], xl: "t", yl: "E", xt: [], yt: [], curves: [{ pts: [[0, -1], [2, -1], [2, 0], [4, 0], [4, 2], [5, 2], [5, 0], [5.6, 0]], c: C.orange }] });

const rail = svg(
	440, 210,
	field(60, 34, 340, 136, "in", { step: 34, c: C.light }), line(70, 40, 390, 40, { w: 3 }), line(70, 160, 390, 160, { w: 3 }), line(70, 40, 70, 78), line(70, 122, 70, 160), rect(61, 78, 18, 44, { fill: "#fff" }), M(44, 100, "R"), line(260, 32, 260, 168, { c: C.orange, w: 6 }),
	arrow(268, 100, 330, 100, { w: 2.8 }), M(342, 100, "v"), arrow(252, 100, 200, 100, { c: C.purple, w: 2.8 }), patch(172, 94, 60, 36), T(172, 90, "magnetic", { c: C.purple }), T(172, 107, "force", { c: C.purple }), arrow(276, 150, 276, 116, { c: C.teal, w: 2.4 }), patch(290, 138, 14), M(290, 138, "I", { c: C.teal }), arrow(190, 28, 150, 28, { c: C.teal, w: 2.4 }), M(136, 28, "I", { c: C.teal }), dim(414, 40, 414, 160, "L", { dx: 14, dy: 0 }),
);

const spinFlux = plot({ w: 400, h: 230, x: [0, 2.2], y: [-1.4, 1.5], xl: "t", yl: R`\text{}`, xt: [], yt: [], curves: [{ f: (t) => Math.cos(2 * pi * t), from: 0, to: 2, c: C.blue }, { f: (t) => Math.sin(2 * pi * t), from: 0, to: 2, c: C.orange, dash: "7 4" }], texts: [{ at: [0.12, 1.25], s: "flux linkage", c: C.blue, a: "start" }, { at: [1.32, 1.25], s: "e.m.f.", c: C.orange, a: "middle" }] });

const spin = svg(
	340, 180,
	rect(14, 40, 60, 100, { fill: C.fillOrange, c: C.orange }), rect(266, 40, 60, 100, { fill: C.fillBlue, c: C.blue }), T(44, 96, "N", { b: true, size: 17, c: C.orange }), T(296, 96, "S", { b: true, size: 17, c: C.blue }), [55, 125].map((y) => midArrow(76, y, 264, y, { c: C.light, w: 1.4 })),
	line(130, 90, 210, 90, { c: C.ink, w: 4 }), dot(170, 90, 4), dot(130, 90, 7, C.orange), dot(210, 90, 7, C.orange), arrow(130, 98, 130, 138, { w: 2.4 }), arrow(210, 82, 210, 42, { w: 2.4 }), M(118, 144, "v"), M(224, 42, "v"), T(170, 168, "flux linkage zero, e.m.f. greatest"),
);

const falling = svg(
	260, 230,
	field(70, 50, 120, 170, "in", { step: 30, c: C.light }), line(70, 30, 70, 220, { w: 3 }), line(190, 30, 190, 220, { w: 3 }), line(70, 30, 108, 30), line(152, 30, 190, 30), rect(108, 21, 44, 18, { fill: "#fff" }), T(130, 12, "0.50 Ω", { size: 12 }), line(64, 130, 196, 130, { c: C.orange, w: 6 }), arrow(130, 138, 130, 182, { c: C.blue, w: 2.8 }), patch(150, 176, 26), M(150, 176, "mg", { c: C.blue }), arrow(130, 122, 130, 78, { c: C.purple, w: 2.8 }), patch(152, 84, 30), M(152, 84, "BIL", { c: C.purple }), arrow(208, 110, 208, 160), M(220, 136, "v"),
);

const v6 = Math.sqrt((2 * e * 1200) / me);

export default {
	num: 20,
	code: "A2",
	name: "Magnetic fields",
	papers: "Paper 4",
	hook: "Motors, loudspeakers, mass spectrometers and every power station rest on two facts: a magnetic field pushes moving charge, and a changing field makes a voltage.",
	cover,
	learn: [
		R`define magnetic flux density and use \(F = BIL\sin\theta\) with the left-hand rule`,
		"explain circular motion of charges, velocity selection and the Hall voltage",
		"derive the Hall voltage equation",
		"sketch the fields of a wire, a coil and a solenoid",
		"explain the forces between parallel wires",
		"use flux, flux linkage, Faraday's law and Lenz's law",
	],
	need: ["Circular motion (topic 12)", "Electric fields between plates (topic 18)", R`Current as moving charge: \(I = nAvq\) (topic 9)`],

	body: R`
<h2>Magnetic fields</h2>
${def("Magnetic field", "<p>A <b>field of force</b>: a region in which a force acts on a <b>current-carrying conductor</b>, a <b>moving charge</b> or a <b>magnetic material</b>. It is produced by moving charges (currents) or by permanent magnets.</p>")}
${fig(magnet, "Field lines outside a bar magnet run from north to south. Closer lines mean a stronger field.", 52)}
<p>A stationary charge feels nothing in a steady magnetic field. That is the big difference from an electric field. Since the page is flat but the fields are not, we use two symbols for the third direction:</p>
${table(["Symbol", "Meaning", "Memory aid"], [["dot", "out of the page, towards you", "the tip of an arrow coming at you"], ["cross", "into the page, away from you", "the tail feathers of an arrow leaving"]])}

<h2>Force on a current</h2>
<p>Put a wire across a magnetic field, switch on the current and the wire jumps sideways. The force is at right angles to <b>both</b> the current and the field.</p>
${figs([[motor, "Field to the right, current into the page: force downwards."], [lhr, "Fleming's left-hand rule: three directions at right angles."]])}
\[ F = BIL\sin\theta \]
<p>\(\theta\) is the angle between the wire and the field. The force is greatest when they are at right angles and <b>zero when they are parallel</b>. \(L\) is only the length that is inside the field.</p>
${fig(angle, "Only the part of the field at right angles to the wire matters. Here the force is into the page.", 40)}
${def("Magnetic flux density, B", "<p>The <b>force per unit current per unit length</b> on a wire placed at <b>right angles</b> to the magnetic field. Unit: tesla, T.</p>")}
<p>One tesla gives a force of one newton on each metre of wire carrying one ampere at right angles to the field.</p>
${experiment("Measuring flux density with a balance", {
	setup: "Stand a U-shaped magnet on a top-pan balance. Clamp a stiff wire so that it passes between the poles at right angles to the field, without touching the magnet.",
	method: [
		"With no current, set the balance to zero.",
		R`Switch on a current \(I\), read from an ammeter, and record the change in reading \(m\) in kg.`,
		R`Repeat for a range of currents. Measure the length \(L\) of wire between the poles.`,
	],
	analysis: R`By Newton's third law, the force on the magnet is equal and opposite to the force on the wire, so \(mg = BIL\). Plot \(mg\) against \(I\): the gradient is \(BL\).`,
	accuracy: "Reverse the current and average the two sizes of reading. Keep currents brief so that the wire does not heat and sag.",
})}
${fig(balance, "Field to the right and current towards you: the wire is pushed up, so the magnet is pushed down and the reading increases.", 56)}

<h2>Force on a moving charge</h2>
<p>A current is a stream of moving charges, so each charge must feel its own share of the force:</p>
\[ F = BQv\sin\theta \]
<p>Use the left-hand rule with the second finger along the <b>conventional current</b>. For a positive charge that is its direction of motion. For an <b>electron</b> it is the <b>opposite</b> direction.</p>
<h3>Why the path is a circle</h3>
<p>If a charge moves at right angles to a uniform field, the force is always at right angles to its velocity. So the force does no work, the speed stays constant, and the force is constant in size. That is exactly the recipe for circular motion.</p>
${figs([[orbit, "Field into the page: a positive charge circles anticlockwise."], [split, "Same speed and field, opposite signs: opposite curves. Equal radii here mean equal momentum per unit charge."]])}
${derive("Radius and period of the circle", [
	R`The magnetic force provides the centripetal force: \(BQv = \dfrac{mv^2}{r}\).`,
	R`So \(r = \dfrac{mv}{BQ}\). Faster or heavier particles make larger circles. A stronger field makes smaller ones.`,
	R`Period \(T = \dfrac{2\pi r}{v} = \dfrac{2\pi m}{BQ}\). The speed has cancelled: fast particles go round bigger circles in the same time.`,
])}
${trap("Magnetic fields do not speed charges up", "<p>The force changes the direction, never the speed. If a particle gains kinetic energy, an electric field did it.</p>")}
${quick(R`A proton moves at \(1.0\times10^6\ \text{m s}^{-1}\) at right angles to a 0.10 T field. What is the radius of its path?`, R`\(r = \dfrac{1.67\times10^{-27}\times1.0\times10^6}{0.10\times1.60\times10^{-19}} = 0.10\ \text{m}\)`)}

<h2>Velocity selection</h2>
<p>Cross an electric field with a magnetic field and you can pick out particles of one speed only.</p>
${fig(selector, "Field into the page, top plate positive. The two forces on a positive charge oppose each other.", 66)}
\[ QE = BQv \qquad\Rightarrow\qquad v = \frac{E}{B} \]
<ul>
<li>At exactly this speed the forces balance and the particle goes straight through the slit.</li>
<li><b>Faster</b>: the magnetic force is larger, so it bends that way.</li>
<li><b>Slower</b>: the electric force wins, so it bends the other way.</li>
<li>Charge and mass do not appear, so the same speed is selected for <b>every</b> charged particle, positive or negative.</li>
</ul>

<h2>The Hall effect</h2>
${story("A river pushed against one bank", "<p>Imagine a river flowing past a steady side wind. Water piles up against one bank until the slope of the surface pushes back as hard as the wind. Charge carriers in a slice of metal or semiconductor do the same when a magnetic field pushes them sideways. The “slope” is the Hall voltage.</p>")}
${fig(hall, "Current to the right, field into the page. The Hall voltage appears across the top and bottom faces.", 66)}
<p>Notice that carriers of either sign are pushed to the <b>same</b> face, because reversing the charge also reverses its velocity for the same current. So the sign of the Hall voltage tells you the sign of the carriers.</p>
${derive("The Hall voltage", [
	R`Carriers of charge \(q\) and drift speed \(v\) are pushed to one face. The separated charge sets up an electric field \(E = \dfrac{V_H}{d}\) across the slice.`,
	R`Charge stops building up when the electric and magnetic forces are equal and opposite: \(q\dfrac{V_H}{d} = Bqv\), so \(V_H = Bvd\).`,
	R`The current is \(I = nAvq\), with cross-sectional area \(A = dt\). So \(v = \dfrac{I}{ndtq}\).`,
	R`Substitute: \(V_H = \dfrac{BI}{ntq}\). The width \(d\) has cancelled.`,
])}
<p>Here \(n\) is the number of charge carriers per unit volume and \(t\) is the thickness <b>in the direction of the field</b>. A useful \(V_H\) needs small \(t\) and small \(n\), so probes use a <b>thin slice of semiconductor</b>. In a metal \(n\) is so large that \(V_H\) is tiny.</p>
${experiment("Using a Hall probe", {
	method: [
		"Pass a constant current through the probe. The Hall voltage is then proportional to the flux density at right angles to the slice.",
		"Calibrate it: record the voltage in a field of known flux density.",
		"Place it in the unknown field and <b>rotate it until the reading is a maximum</b>. The slice is then at right angles to the field.",
		"Use the ratio of the two voltages to find the unknown flux density.",
	],
	accuracy: "Turn the probe through 180° and average the sizes of the two readings, to remove any zero error or steady background field. The reading is zero when the plane of the slice is parallel to the field.",
})}

<h2>Fields made by currents</h2>
${figs([[wireField, "Long straight wire, current out of the page. Circles, getting further apart."], [coilField, "Flat circular coil, cut through its middle. Straight along the axis, looping round each side."]])}
${fig(solenoid, "Long solenoid, cut through its middle. Inside, the lines are parallel and evenly spaced: the field is uniform. Outside, it looks like a bar magnet.", 66)}
${tip("The right-hand grip", "<p><b>Wire</b>: point your right thumb along the current and your fingers curl the way the field goes. <b>Coil or solenoid</b>: curl your fingers the way the current goes and your thumb points along the field inside, towards the north end.</p>")}
<p>Put a <b>ferrous core</b> (soft iron) inside a solenoid and the field becomes much stronger, because the iron itself becomes magnetised in the same direction.</p>

<h2>Forces between parallel wires</h2>
${fig(wiresEnd, "Two currents out of the page. X makes a field at Y, and that field pushes Y towards X.", 54)}
<ol>
<li>The current in X produces a magnetic field around it.</li>
<li>Y carries a current and sits in that field, at right angles to it, so a force acts on Y.</li>
<li>The left-hand rule gives the direction: towards X.</li>
<li>In the same way Y's field pushes X. The two forces are <b>equal and opposite</b> by Newton's third law, even if the currents are different.</li>
</ol>
${figs([[wires(true), "Currents in the same direction: wires attract."], [wires(false), "Currents in opposite directions: wires repel."]])}

<h2>Magnetic flux</h2>
${def("Magnetic flux", R`<p>The product of the <b>magnetic flux density</b> and the <b>cross-sectional area perpendicular</b> to the direction of the flux density.</p>\[ \Phi = BA \]`)}
<p>The unit is the weber, Wb. One weber is one tesla metre squared. Picture flux as the number of field lines passing through a loop. For a coil of \(N\) turns, the <b>flux linkage</b> is</p>
\[ N\Phi = BAN \]
${fig(flux, R`If the normal to the coil is at angle \(\theta\) to the field, the flux linkage is \(BAN\cos\theta\).`, 54)}
${quick(R`A coil of 50 turns and area \(3.0\times10^{-4}\ \text{m}^2\) is at right angles to a 0.20 T field. What is its flux linkage?`, R`\(N\Phi = 0.20\times3.0\times10^{-4}\times50 = 3.0\times10^{-3}\ \text{Wb}\)`)}

<h2>Electromagnetic induction</h2>
${experiment("Magnet and coil", {
	setup: "Connect a coil to a sensitive centre-zero galvanometer or voltmeter.",
	method: [
		"Hold the magnet still inside the coil: no reading. A steady flux induces nothing.",
		"Push the magnet in: the needle kicks one way. Pull it out: it kicks the other way. A <b>changing</b> flux induces an e.m.f.",
		"Move the magnet faster, use a stronger magnet, or use a coil with more turns: the kick is larger each time.",
		"Check the direction. The end of the coil facing an approaching north pole becomes a north pole and <b>repels</b> it. When the north pole is pulled away, that end becomes a south pole and <b>attracts</b> it.",
	],
})}
${fig(lenz, "The induced current always acts against the change. Pushing the magnet in, you feel a repulsion.", 62)}
${law("Faraday's law", "<p>The induced e.m.f. is <b>directly proportional to the rate of change of magnetic flux linkage</b>.</p>")}
${law("Lenz's law", "<p>The induced e.m.f. is in such a direction as to <b>oppose the change</b> that produces it.</p>")}
\[ E = -\frac{\Delta(N\Phi)}{\Delta t} \]
<p>The minus sign is Lenz's law. It is really energy conservation: the work you do against the opposing force is the source of the electrical energy. If the induced current helped the motion instead, you would get energy for nothing.</p>
<h3>Reading and drawing the graphs</h3>
<p>The e.m.f. is the negative gradient of the flux linkage graph. Straight slopes give constant e.m.f.; flat parts give zero; steeper slopes give a larger e.m.f.</p>
${figs([[linkG, "Flux linkage: steady rise, constant, faster fall."], [emfG, "Induced e.m.f.: steps, with opposite signs for rise and fall."]])}
${fig(fall, "A magnet dropped through a coil. The second pulse is opposite in sign, taller and shorter in time, because the magnet is moving faster. The two areas are equal, because the flux linkage gained is then lost.", 52)}
<h3>A rod moving through a field</h3>
${fig(rail, "Field into the page, rod pulled to the right. The induced current flows up the rod, and the magnetic force on it opposes the motion.", 50)}
<p>In time \(\Delta t\) the rod sweeps out an area \(Lv\,\Delta t\), so the flux it cuts is \(BLv\,\Delta t\) and the size of the e.m.f. is</p>
\[ E = BLv \]
<p>The same idea explains the small e.m.f. between the wing tips of an aircraft flying through the vertical part of the Earth's field.</p>
<h3>A rotating coil</h3>
${figs([[spin, "Coil seen end-on, parallel to the field. Both sides cut the field lines at the greatest rate."], [spinFlux, "Flux linkage and e.m.f. are both sinusoidal, a quarter of a cycle apart."]])}
<p>When the coil is parallel to the field, the flux linkage is zero but is changing fastest, so the e.m.f. is at its peak. When the coil is perpendicular to the field, the flux linkage is a maximum but for an instant is not changing, so the e.m.f. is zero.</p>
${key("Magnetic braking", "<p>Spin a metal disc with part of it between the poles of a magnet and it slows down quickly. The disc cuts flux, so e.m.f.s are induced and currents flow in the metal. The field pushes on these currents in the direction that opposes the motion. Kinetic energy becomes thermal energy in the disc. Cut slots in the disc and the currents are smaller, so the braking is weaker.</p>")}
`,

	formulas: [
		{ tex: R`F = BIL\sin\theta`, says: "Force on a current-carrying wire", where: R`\(\theta\) between wire and field`, given: false },
		{ tex: R`F = BQv\sin\theta`, says: "Force on a moving charge", where: R`\(\theta\) between velocity and field`, given: false },
		{ tex: R`r = \frac{mv}{BQ}`, says: "Radius of the circular path", where: R`from \(BQv = mv^2/r\); show this step`, given: false },
		{ tex: R`v = \frac{E}{B}`, says: "Speed chosen by a velocity selector", where: R`\(E\) electric field strength`, given: false },
		{ tex: R`V_H = \frac{BI}{ntq}`, says: "Hall voltage", where: R`\(n\) in \(\text{m}^{-3}\), \(t\) thickness in m`, given: true },
		{ tex: R`\Phi = BA`, says: "Magnetic flux", where: R`\(\Phi\) in Wb, \(A\) perpendicular to \(B\)`, given: false },
		{ tex: R`N\Phi = BAN\cos\theta`, says: "Flux linkage of a coil", where: R`\(\theta\) between field and normal to coil`, given: false },
		{ tex: R`E = -\frac{\Delta(N\Phi)}{\Delta t}`, says: "Faraday's and Lenz's laws", where: R`\(E\) here is e.m.f. in V`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Force on a wire", marks: 3,
			q: "<p>A wire carries a current of 3.2 A. A length of 8.0 cm of the wire lies in a uniform magnetic field of flux density 0.15 T. Calculate the force on the wire when it is (a) at right angles to the field and (b) at 30° to the field.</p>",
			steps: [
				R`${mk("C1 A1")}(a) \(F = BIL = 0.15\times3.2\times0.080 = 0.038\ \text{N}\).`,
				R`${mk("A1")}(b) \(F = BIL\sin30^\circ = 0.0384\times0.50 = 0.019\ \text{N}\).`,
			],
			answer: "(a) 0.038 N (b) 0.019 N",
		},
		{
			level: "easy", title: "Force on an electron", marks: 3,
			q: R`<p>An electron moves to the right at 2.5 × 10<sup>7</sup> m s<sup>−1</sup> in a magnetic field of 6.0 mT directed into the page. Calculate the force on it and state its direction.</p>`,
			steps: [
				R`${mk("C1 A1")}\(F = BQv = 6.0\times10^{-3}\times1.60\times10^{-19}\times2.5\times10^7 = 2.4\times10^{-14}\ \text{N}\).`,
				R`${mk("B1")}The electron moves right, so the conventional current is to the <b>left</b>. The left-hand rule gives a force <b>down</b> the page.`,
			],
			answer: R`2.4 × 10<sup>−14</sup> N, down the page`,
		},
		{
			level: "standard", title: "The balance experiment", marks: 4,
			q: "<p>A horizontal wire passes at right angles to the field between the poles of a magnet resting on a balance. The length of wire in the field is 5.0 cm. When the current is 4.0 A, the balance reading increases by 1.86 g. (a) Calculate the flux density. (b) State the direction of the force on the wire, and explain your answer.</p>",
			steps: [
				R`${mk("C1")}(a) Force \(= mg = 1.86\times10^{-3}\times9.81 = 0.0182\ \text{N}\).`,
				R`${mk("A1")}\(B = \dfrac{F}{IL} = \dfrac{0.0182}{4.0\times0.050} = 0.091\ \text{T}\).`,
				R`${mk("B1")}(b) The reading increases, so the force on the magnet is downwards.`,
				R`${mk("B1")}By Newton's third law the force on the wire is equal and opposite, so it is upwards.`,
			],
			answer: "(a) 0.091 T (b) upwards",
		},
		{
			level: "standard", title: "A Hall probe", marks: 5,
			q: R`<p>A Hall probe contains a semiconductor slice 0.50 mm thick, with 1.5 × 10<sup>22</sup> charge carriers per cubic metre, each of charge 1.60 × 10<sup>−19</sup> C. The current is 40 mA. (a) Calculate the maximum Hall voltage in a field of 0.25 T. (b) Explain why a copper slice of the same size would not be suitable. (c) State the reading when the plane of the slice is parallel to the field.</p>`,
			steps: [
				R`${mk("C1")}(a) \(V_H = \dfrac{BI}{ntq} = \dfrac{0.25\times0.040}{1.5\times10^{22}\times0.50\times10^{-3}\times1.60\times10^{-19}}\).`,
				R`${mk("A1")}\(V_H = 8.3\times10^{-3}\ \text{V}\).`,
				R`${mk("B1")}(b) Copper has a much larger number of charge carriers per unit volume.`,
				R`${mk("B1")}\(V_H\) is inversely proportional to \(n\), so the voltage would be too small to measure easily.`,
				R`${mk("B1")}(c) Zero.`,
			],
			answer: "(a) 8.3 mV (c) zero",
		},
		{
			level: "standard", title: "Switching off a field", marks: 4,
			q: "<p>A flat circular coil has 250 turns and radius 3.0 cm. It is at right angles to a uniform field of 0.40 T. The field is reduced to zero at a constant rate in 0.15 s. Calculate (a) the initial flux linkage and (b) the e.m.f. induced.</p>",
			steps: [
				R`${mk("C1")}(a) \(A = \pi(0.030)^2 = 2.83\times10^{-3}\ \text{m}^2\).`,
				R`${mk("A1")}\(N\Phi = BAN = 0.40\times2.83\times10^{-3}\times250 = 0.28\ \text{Wb}\).`,
				R`${mk("C1 A1")}(b) \(E = \dfrac{\Delta(N\Phi)}{\Delta t} = \dfrac{0.283}{0.15} = 1.9\ \text{V}\).`,
			],
			answer: "(a) 0.28 Wb (b) 1.9 V",
			note: "If the field were <b>reversed</b> in the same time, the change would be twice as large, and so would the e.m.f.",
		},
		{
			level: "hard", title: "From electron gun to circle", marks: 6,
			q: "<p>Electrons are accelerated from rest through 1200 V and then enter a uniform magnetic field of 1.5 mT at right angles to their velocity. Calculate (a) their speed and (b) the radius of their path. (c) The accelerating voltage is doubled. Determine the new radius.</p>",
			steps: [
				R`${mk("C1")}(a) \(eV = \tfrac12mv^2\), so \(v = \sqrt{\dfrac{2\times1.60\times10^{-19}\times1200}{9.11\times10^{-31}}}\).`,
				R`${mk("A1")}\(v = 2.05\times10^7\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) Magnetic force provides the centripetal force: \(Bev = \dfrac{mv^2}{r}\).`,
				R`${mk("A1")}\(r = \dfrac{mv}{Be} = \dfrac{9.11\times10^{-31}\times2.05\times10^7}{1.5\times10^{-3}\times1.60\times10^{-19}} = 0.078\ \text{m}\).`,
				R`${mk("C1 A1")}(c) \(r\propto v\propto\sqrt V\), so the radius is \(0.078\times\sqrt2 = 0.11\ \text{m}\).`,
			],
			answer: R`(a) 2.1 × 10<sup>7</sup> m s<sup>−1</sup> (b) 7.8 cm (c) 11 cm`,
		},
		{
			level: "hard", title: "Weighing an ion", marks: 7,
			q: R`<p>Singly charged positive ions pass undeflected through a velocity selector with an electric field of 4.5 × 10<sup>4</sup> V m<sup>−1</sup> and a magnetic field of 0.30 T. They then enter a region with the same magnetic field only and travel in a semicircle, hitting a detector 0.208 m from their entry point. (a) Calculate their speed. (b) Calculate the mass of an ion, in u. (c) State and explain what is seen if the beam also contains a heavier isotope.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) \(QE = BQv\), so \(v = \dfrac{E}{B} = \dfrac{4.5\times10^4}{0.30} = 1.5\times10^5\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) The detector distance is the <b>diameter</b>, so \(r = 0.104\ \text{m}\).`,
				R`${mk("C1")}\(m = \dfrac{BQr}{v} = \dfrac{0.30\times1.60\times10^{-19}\times0.104}{1.5\times10^5} = 3.33\times10^{-26}\ \text{kg}\).`,
				R`${mk("A1")}\(\dfrac{3.33\times10^{-26}}{1.66\times10^{-27}} = 20\ \text{u}\).`,
				R`${mk("B1")}(c) A second point of arrival, further from the entry point.`,
				R`${mk("B1")}Both isotopes leave the selector with the same speed and charge, and \(r\propto m\).`,
			],
			answer: R`(a) 1.5 × 10<sup>5</sup> m s<sup>−1</sup> (b) 20 u (c) a second spot, further away`,
			note: "This is the principle of a mass spectrometer.",
		},
		{
			level: "hard", title: "Two parallel wires", marks: 6,
			q: R`<p>Long parallel wires X and Y carry currents in opposite directions. The current in X produces a flux density of 4.0 × 10<sup>−5</sup> T at Y. The current in Y is 6.0 A. (a) Calculate the force per unit length on Y. (b) Explain why the wires exert forces on each other and state the direction. (c) The current in X is twice the current in Y. Compare the forces per unit length on the two wires.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) \(\dfrac{F}{L} = BI = 4.0\times10^{-5}\times6.0 = 2.4\times10^{-4}\ \text{N m}^{-1}\).`,
				R`${mk("B1")}(b) The current in X creates a magnetic field at Y, at right angles to Y.`,
				R`${mk("B1")}Y carries a current in this field, so a force acts on it. The same argument applies to X in the field of Y.`,
				R`${mk("B1")}The currents are in opposite directions, so the wires repel.`,
				R`${mk("B1")}(c) The forces are equal in size (and opposite in direction), by Newton's third law.`,
			],
			answer: R`(a) 2.4 × 10<sup>−4</sup> N m<sup>−1</sup> (b) repulsion (c) equal in size`,
			note: "The wire with the larger current makes a stronger field but sits in a weaker one. The two effects balance exactly.",
		},
		{
			level: "critical", title: "A generator coil, two ways", marks: 8,
			q: "<p>A rectangular coil of 120 turns measures 6.0 cm by 4.0 cm. It rotates at 25 revolutions per second in a uniform field of 0.050 T, about an axis through its centre parallel to its 6.0 cm sides and at right angles to the field. (a) By considering the speed of the 6.0 cm sides, calculate the peak e.m.f. (b) Show that the expression <i>BANω</i> gives the same value. (c) Timing starts when the coil is parallel to the field. Write an equation for the e.m.f. and sketch its shape.</p>",
			steps: [
				R`${mk("C1")}(a) \(\omega = 2\pi\times25 = 157\ \text{rad s}^{-1}\). Each long side moves in a circle of radius 2.0 cm.`,
				R`${mk("C1")}\(v = r\omega = 0.020\times157 = 3.14\ \text{m s}^{-1}\).`,
				R`${mk("C1")}When the coil is parallel to the field, both sides cut the field at right angles. For each side of one turn, \(E = BLv\).`,
				R`${mk("A1")}Two sides, 120 turns: \(E_0 = 2\times120\times0.050\times0.060\times3.14 = 2.3\ \text{V}\).`,
				R`${mk("C1 A1")}(b) \(BAN\omega = 0.050\times(0.060\times0.040)\times120\times157 = 2.3\ \text{V}\).`,
				R`${mk("B1")}(c) The e.m.f. is a maximum at \(t=0\), so \(E = 2.3\cos(157t)\).`,
				R`${mk("B1")}Sketch: a cosine curve with peak 2.3 V and period 0.040 s.`,
			],
			answer: "(a) 2.3 V (c) <i>E</i> = 2.3 cos(157<i>t</i>)",
			note: "Forgetting that <b>two</b> sides cut the field halves the answer. Check where timing starts before choosing sine or cosine.",
		},
		{
			level: "critical", title: "A rod that stops accelerating", marks: 8,
			q: `<p>A rod of mass 0.012 kg and length 0.25 m slides down two vertical rails without friction, staying horizontal. The rails are joined at the top by a 0.50 Ω resistor. There is a uniform field of 0.80 T at right angles to the plane of the rails. Other resistances are negligible.</p>${fig(falling, "", 32)}<p>(a) Explain why the rod reaches a constant speed. (b) Calculate this speed. (c) Show that energy is conserved at this speed.</p>`,
			steps: [
				R`${mk("B1")}(a) As it falls the rod cuts magnetic flux, so an e.m.f. is induced and there is a current in the circuit.`,
				R`${mk("B1")}The current is in a magnetic field, so a force acts on the rod. By Lenz's law it opposes the motion, so it is upwards.`,
				R`${mk("B1")}As the speed increases, the e.m.f., current and force increase, until the force equals the weight and the acceleration is zero.`,
				R`${mk("C1")}(b) \(E = BLv\) and \(I = \dfrac{BLv}{R}\), so the magnetic force is \(BIL = \dfrac{B^2L^2v}{R}\).`,
				R`${mk("C1 A1")}\(v = \dfrac{mgR}{B^2L^2} = \dfrac{0.012\times9.81\times0.50}{0.80^2\times0.25^2} = 1.5\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(c) Rate of loss of gravitational potential energy \(= mgv = 0.1177\times1.47 = 0.17\ \text{W}\).`,
				R`${mk("A1")}Electrical power: \(I = \dfrac{0.80\times0.25\times1.47}{0.50} = 0.589\ \text{A}\), so \(I^2R = 0.17\ \text{W}\). They are equal.`,
			],
			answer: R`(b) 1.5 m s<sup>−1</sup>`,
			note: "This is terminal velocity from topic 3, with magnetic drag in place of air resistance.",
		},
	],

	exam: {
		intro: "<p>This is one of the widest topics in Paper 4. Many questions are a chain: a definition, a direction, a calculation and an explanation in full sentences. The explanations of the Hall voltage, of forces between wires and of induction are worth learning as short ordered lists.</p>",
		patterns: [
			["Define magnetic flux density, magnetic flux, or state a law", "Learn the wording. Every phrase about right angles carries weight."],
			["State a direction", "Left hand for force. For electrons, reverse the current finger. Say “into the page” or “up the page”, not “inwards”."],
			["Explain circular motion of a charge", "Force always at right angles to velocity; speed constant; magnetic force is the centripetal force."],
			["Velocity selector", "Say which force acts in which direction, then equate them. Explain what happens to faster and slower particles."],
			["Explain or derive the Hall voltage", "Magnetic force, separation of charge, electric field, balance of forces."],
			["Sketch a field pattern", "Wire: at least three concentric circles with increasing spacing and an arrow."],
			["Sketch e.m.f. from a graph of flux density or flux linkage", "Negative gradient. Straight slopes give flat-topped steps; curves must be properly sinusoidal."],
			["Explain magnetic damping or braking", "Flux cut, e.m.f. induced, current flows, force opposes motion, energy becomes thermal."],
		],
		wording: [
			["Define magnetic flux density", "Force per unit current per unit length on a wire placed at right angles to the magnetic field."],
			["Define magnetic flux", "Product of magnetic flux density and the cross-sectional area perpendicular to the direction of the flux density."],
			["State Faraday's law", "The induced e.m.f. is directly proportional to the rate of change of magnetic flux linkage."],
			["State Lenz's law", "The induced e.m.f. is in such a direction as to oppose the change producing it."],
			["Explain the origin of the Hall voltage", "The magnetic force on the moving charge carriers is perpendicular to the current and the field. Carriers collect at one face, which sets up an electric field. The voltage is steady when the electric and magnetic forces on a carrier are equal and opposite."],
			["Explain why the speed does not change", "The magnetic force is always perpendicular to the velocity, so it does no work on the particle."],
		],
		mistakes: [
			"Writing that the e.m.f. is proportional to the change of flux, without “rate of”.",
			"Leaving out the number of turns in flux linkage.",
			"Using the direction an electron moves as the direction of the current.",
			"Using the diameter of a semicircular path as the radius.",
			"Counting only one side of a rotating coil when finding its e.m.f.",
			R`In the Hall equation, using the width of the slice for \(t\) instead of its thickness along the field.`,
			"Drawing equally spaced circles around a wire.",
			"Saying an induced current opposes the field. It opposes the <b>change</b>.",
		],
	},

	practice: [
		{ level: "easy", q: "A wire of length 0.20 m carries 5.0 A at right angles to a field. The force on it is 0.080 N. Calculate the flux density.", a: R`\(B = 0.080/(5.0\times0.20) = 0.080\ \text{T}\)` },
		{ level: "easy", q: "A positive ion moves up the page in a magnetic field directed into the page. State the direction of the force on it.", a: "To the left." },
		{ level: "standard", q: "Calculate the time a proton takes to complete one circle in a uniform field of 0.50 T.", a: R`\(T = 2\pi m/(BQ) = 1.3\times10^{-7}\ \text{s}\)` },
		{ level: "standard", q: "An aircraft with a wingspan of 60 m flies horizontally at 250 m s<sup>−1</sup>. The vertical component of the Earth's flux density is 4.0 × 10<sup>−5</sup> T. Calculate the e.m.f. between its wing tips.", a: R`\(E = BLv = 0.60\ \text{V}\)` },
		{ level: "standard", q: "A Hall probe gives 12 mV in a field of 0.080 T. In another field, with the same current, its maximum reading is 21 mV. Calculate the flux density of the second field.", a: R`\(B = 0.080\times21/12 = 0.14\ \text{T}\)` },
		{ level: "hard", q: "A 400-turn coil of area 5.0 × 10<sup>−4</sup> m<sup>2</sup> at right angles to a field of 0.30 T is turned through 180° in 0.20 s. Calculate the average induced e.m.f.", a: R`The flux linkage reverses: change \(= 2BAN = 0.12\ \text{Wb}\), so \(E = 0.12/0.20 = 0.60\ \text{V}\)` },
		{ level: "hard", q: "Explain why a magnet takes longer to fall through a vertical copper tube than through a plastic tube of the same size.", a: "The falling magnet changes the flux through the copper, so an e.m.f. is induced. Copper conducts, so there are currents in the tube. By Lenz's law their field opposes the motion, giving an upward force on the magnet. Plastic does not conduct, so there is no current and no such force." },
		{ level: "critical", q: "A proton and an α-particle have the same kinetic energy and enter the same field at right angles. Find the ratio of the radius of the α-particle's path to that of the proton. Take the α-particle's mass as four times the proton's.", a: R`\(r = \sqrt{2mE_K}/(BQ)\), so the ratio is \(\sqrt4/2 = 1\)` },
		{ level: "critical", q: "A metal disc of radius 0.10 m spins at 20 revolutions per second about its axis, parallel to a uniform field of 0.30 T. Calculate the e.m.f. between its centre and its rim.", a: R`A radius sweeps area \(\pi r^2\) in each revolution: \(E = B\pi r^2f = 0.30\times\pi\times0.10^2\times20 = 0.19\ \text{V}\)` },
	],

	recap: [
		R`\(F = BIL\sin\theta\) on a wire and \(F = BQv\sin\theta\) on a charge. Left hand for direction; reverse the current for electrons.`,
		R`Charges circle at constant speed with \(BQv = mv^2/r\). The period does not depend on speed.`,
		R`Velocity selector: \(v = E/B\). Hall voltage: \(V_H = BI/(ntq)\), from balancing electric and magnetic forces.`,
		"Wire: circles that spread out. Solenoid: uniform inside, like a bar magnet outside. Like currents attract.",
		R`Flux \(\Phi = BA\). Flux linkage \(N\Phi\). The e.m.f. is the rate of change of flux linkage.`,
		"Lenz's law: the induced e.m.f. opposes the change. That is energy conservation.",
	],

	checks: [
		["quick r", (mp * 1e6) / (0.1 * e), 0.1, 0.05], ["quick linkage", 0.2 * 3e-4 * 50, 3e-3],
		["Ex1 a", 0.15 * 3.2 * 0.08, 0.038, 0.012], ["Ex1 b", 0.15 * 3.2 * 0.08 * Math.sin(pi / 6), 0.019, 0.012],
		["Ex2", 6e-3 * e * 2.5e7, 2.4e-14], ["Ex3", (1.86e-3 * 9.81) / 0.2, 0.091], ["Ex4", (0.25 * 0.04) / (1.5e22 * 0.5e-3 * e), 8.3e-3],
		["Ex5 linkage", 250 * 0.4 * pi * 0.03 ** 2, 0.28, 0.012], ["Ex5 emf", (250 * 0.4 * pi * 0.03 ** 2) / 0.15, 1.9],
		["Ex6 v", v6, 2.05e7], ["Ex6 r", (me * v6) / (1.5e-3 * e), 0.078], ["Ex6 c", (Math.SQRT2 * me * v6) / (1.5e-3 * e), 0.11],
		["Ex7 v", 4.5e4 / 0.3, 1.5e5], ["Ex7 m", (0.3 * e * 0.104) / 1.5e5, 3.33e-26], ["Ex7 u", (0.3 * e * 0.104) / 1.5e5 / 1.66e-27, 20],
		["Ex8", 4e-5 * 6, 2.4e-4],
		["Ex9 sides", 2 * 120 * 0.05 * 0.06 * 0.02 * 2 * pi * 25, 2.3, 0.02], ["Ex9 BANw", 0.05 * 0.0024 * 120 * 2 * pi * 25, 2.3, 0.02],
		["Ex10 v", (0.012 * 9.81 * 0.5) / (0.8 * 0.25) ** 2, 1.47], ["Ex10 mgv", 0.012 * 9.81 * 1.4715, 0.17, 0.02], ["Ex10 I", (0.8 * 0.25 * 1.4715) / 0.5, 0.589], ["Ex10 I2R", 0.5886 ** 2 * 0.5, 0.17, 0.02],
		["P1", 0.08 / (5 * 0.2), 0.08], ["P3", (2 * pi * mp) / (0.5 * e), 1.3e-7, 0.012], ["P4", 4e-5 * 60 * 250, 0.6], ["P5", (0.08 * 21) / 12, 0.14],
		["P6", (2 * 0.3 * 5e-4 * 400) / 0.2, 0.6], ["P8", Math.sqrt(4) / 2, 1], ["P9", 0.3 * pi * 0.01 * 20, 0.19, 0.012],
	],
};
