import { arrow, C, circle, comp, def, derive, dim, dot, fig, figs, key, law, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

// ---------- symbols drawn exactly as in section 6 of the syllabus ----------

const galv = (x1, y1, x2, y2) => {
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2;
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = ((x2 - x1) / len) * 14;
	const uy = ((y2 - y1) / len) * 14;
	return line(x1, y1, mx - ux, my - uy) + line(mx + ux, my + uy, x2, y2) + circle(mx, my, 14, { fill: "#fff" }) + arrow(mx, my + 9, mx, my - 9, { w: 1.6, head: 7 });
};
/** Light-dependent resistor, vertical or horizontal, light arrows from the upper left. */
const ldr = (x1, y1, x2, y2, o = {}) => {
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2;
	const v = x1 === x2;
	const [ax, ay] = v ? [mx - 12, my - 6] : [mx - 6, my - 12];
	return comp("resistor", x1, y1, x2, y2, o) + arrow(ax - 15, ay - 15, ax, ay, { w: 1.4, head: 7 }) + arrow(ax - 15, ay + (v ? 1 : -15), ax + (v ? 0 : 12), ay + (v ? 16 : 0), { w: 1.4, head: 7 });
};
const heater = (x1, y, x2) => comp("resistor", x1, y, x2, y) + [-11, 0, 11].map((d) => line((x1 + x2) / 2 + d, y - 8, (x1 + x2) / 2 + d, y + 8)).join("");

// ---------- figures ----------

const cover = svg(
	620, 196,
	line(40, 160, 590, 160, { c: C.light, w: 1.2, dash: true }), line(100, 34, 590, 34, { c: C.light, w: 1.2, dash: true }),
	poly([[50, 160], [90, 160], [90, 34], [160, 34], [200, 56], [270, 56], [350, 104], [420, 104], [500, 160], [580, 160]], { c: C.blue, w: 3 }),
	dot(90, 34, 5, C.blue), dot(90, 160, 5, C.blue),
	T(82, 100, "e.m.f.", { a: "end", c: C.orange, b: true }), arrow(102, 154, 102, 42, { c: C.orange, w: 2 }),
	T(212, 27, "lost in internal resistance", { a: "start" }), T(326, 74, "p.d. across first resistor", { a: "start" }), T(476, 126, "p.d. across second", { a: "start" }),
	T(330, 184, "Follow one coulomb round a circuit: lifted once, lowered in stages, back to where it began."),
);

const symbols = (() => {
	const items = [
		["cell", (x, y) => comp("cell", x - 32, y, x + 32, y)],
		["battery", (x, y) => comp("battery", x - 34, y, x + 34, y)],
		["power supply", (x, y) => comp("terminals", x - 34, y, x + 34, y)],
		["a.c. supply", (x, y) => comp("terminals", x - 34, y, x + 34, y) + T(x, y + 5, "~", { size: 17 })],
		["switch", (x, y) => line(x - 34, y, x - 15, y) + line(x - 15, y, x + 13, y - 12) + line(x + 15, y, x + 34, y)],
		["fixed resistor", (x, y) => comp("resistor", x - 34, y, x + 34, y)],
		["variable resistor", (x, y) => comp("variable", x - 34, y, x + 34, y)],
		["thermistor", (x, y) => comp("thermistor", x - 34, y, x + 34, y)],
		["light-dependent resistor", (x, y) => ldr(x - 34, y, x + 34, y)],
		["heater", (x, y) => heater(x - 34, y, x + 34)],
		["potentiometer", (x, y) => comp("resistor", x - 34, y, x + 34, y) + line(x - 30, y - 24, x, y - 24) + arrow(x, y - 24, x, y - 9, { w: 1.6, head: 7 })],
		["lamp", (x, y) => comp("lamp", x - 34, y, x + 34, y)],
		["ammeter", (x, y) => comp("ammeter", x - 34, y, x + 34, y)],
		["voltmeter", (x, y) => comp("voltmeter", x - 34, y, x + 34, y)],
		["galvanometer", (x, y) => galv(x - 34, y, x + 34, y)],
		["diode", (x, y) => comp("diode", x - 34, y, x + 34, y)],
		["light-emitting diode", (x, y) => comp("led", x - 34, y, x + 34, y)],
		["capacitor", (x, y) => comp("capacitor", x - 34, y, x + 34, y)],
		["earth", (x, y) => line(x, y - 20, x, y + 2) + line(x - 14, y + 2, x + 14, y + 2) + line(x - 9, y + 8, x + 9, y + 8) + line(x - 4, y + 14, x + 4, y + 14)],
		["junction", (x, y) => line(x - 28, y + 6, x + 28, y + 6) + line(x, y + 6, x, y - 20) + dot(x, y + 6, 4)],
	];
	return svg(640, 336, items.map(([name, f], i) => {
		const x = 64 + (i % 5) * 128;
		const y = 36 + Math.floor(i / 5) * 84;
		return f(x, y) + T(x, y + 36, name, { size: 12 });
	}));
})();

const emfFig = svg(
	400, 214,
	rect(70, 20, 236, 72, { dash: true, c: C.orange, r: 8, w: 1.5 }), T(188, 13, "inside the cell", { c: C.orange }),
	line(40, 60, 40, 170), comp("cell", 40, 60, 190, 60, { label: "E", off: 23, size: 15 }), comp("resistor", 170, 60, 300, 60, { label: "r" , off: 20, size: 15 }), line(300, 60, 360, 60), line(360, 60, 360, 170),
	line(40, 170, 120, 170), comp("resistor", 120, 170, 280, 170, { label: "R", off: -22 }), line(280, 170, 360, 170),
	arrow(40, 92, 40, 122, { c: C.blue }), M(56, 108, "I", { c: C.blue }),
	dot(40, 60, 3.4), dot(360, 60, 3.4),
	dim(48, 136, 352, 136, R`\text{terminal p.d. } V`, { dy: 13 }),
);
const vIgraph = plot({
	w: 340, h: 230, x: [0, 4], y: [0, 1.8], xl: R`I`, yl: "V", yt: [[1.5, "E"]],
	curves: [{ f: (i) => 1.5 - 0.3 * i, from: 0, to: 3.8 }],
	lines: [{ from: [0, 1.5], to: [3.8, 1.5] }, { from: [2.4, 1.5], to: [2.4, 0.78], c: C.orange, dash: false }],
	texts: [{ at: [2.5, 1.18], m: R`Ir\ \text{(lost volts)}`, a: "start", c: C.orange }, { at: [1.3, 0.72], m: R`\text{gradient} = -r`, c: C.blue }],
});

const k1Fig = svg(
	230, 176,
	dot(110, 88, 5), line(20, 88, 110, 88), line(110, 88, 190, 30), line(110, 88, 190, 146),
	arrow(30, 88, 74, 88, { c: C.blue }), M(54, 70, R`I`, { c: C.blue }),
	arrow(122, 79, 160, 52, { c: C.orange }), M(130, 48, R`I_1`, { c: C.orange }),
	arrow(122, 97, 160, 124, { c: C.orange }), M(130, 128, R`I_2`, { c: C.orange }),
	M(198, 88, R`I = I_1 + I_2`),
);
const k2Fig = svg(
	260, 176,
	comp("cell", 40, 30, 220, 30, { label: "E", off: 23 }), line(40, 30, 40, 140), line(220, 30, 220, 140),
	comp("resistor", 40, 140, 130, 140, { label: "IR_1", off: -20 }), comp("resistor", 130, 140, 220, 140, { label: "IR_2", off: -20 }),
	path("M150 66A26 26 0 1 0 156 94", { c: C.orange, w: 2 }), arrow(155, 97, 157, 92, { c: C.orange, head: 9 }), T(130, 87, "loop", { c: C.orange, size: 12 }),
);

const seriesFig = svg(
	300, 176,
	comp("cell", 30, 36, 270, 36, { label: "V", off: 23 }), line(30, 36, 30, 120), line(270, 36, 270, 120),
	comp("resistor", 30, 120, 150, 120, { label: "R_1", off: 20 }), comp("resistor", 150, 120, 270, 120, { label: "R_2", off: 20 }),
	dim(36, 144, 146, 144, "V_1", { dy: 14 }), dim(154, 144, 264, 144, "V_2", { dy: 14 }),
	arrow(30, 60, 30, 88, { c: C.blue }), M(44, 76, "I", { c: C.blue }),
);
const parallelFig = svg(
	300, 176,
	comp("cell", 30, 36, 270, 36, { label: "V", off: 23 }), line(30, 36, 30, 122), line(270, 36, 270, 122),
	line(30, 122, 70, 122), line(230, 122, 270, 122), dot(70, 122, 3.4), dot(230, 122, 3.4),
	line(70, 96, 70, 150), line(230, 96, 230, 150),
	comp("resistor", 70, 96, 230, 96, { label: "R_1", off: 20 }), comp("resistor", 70, 150, 230, 150, { label: "R_2", off: 20 }),
	arrow(30, 58, 30, 86, { c: C.blue }), M(44, 74, "I", { c: C.blue }),
	arrow(84, 96, 110, 96, { c: C.orange }), M(98, 80, "I_1", { c: C.orange }), arrow(84, 150, 110, 150, { c: C.orange }), M(98, 134, "I_2", { c: C.orange }),
);

const dividerFig = svg(
	260, 220,
	line(50, 26, 150, 26), line(50, 194, 150, 194), comp("battery", 50, 26, 50, 194, { label: "V", off: -24 }),
	comp("resistor", 150, 26, 150, 110, { label: "R_1", off: 24 }), comp("resistor", 150, 110, 150, 194, { label: "R_2", off: -24 }),
	dot(150, 110, 3.6), dot(150, 194, 3.6), line(150, 110, 206, 110), line(150, 194, 206, 194), circle(209, 110, 3, { fill: "#fff" }), circle(209, 194, 3, { fill: "#fff" }),
	dim(222, 114, 222, 190, R`V_\text{out}`, { dx: 22, dy: 0 }),
);
const sliderFig = svg(
	260, 220,
	line(50, 26, 140, 26), line(50, 194, 140, 194), comp("battery", 50, 26, 50, 194, { label: "V", off: -24 }),
	line(140, 26, 140, 66), rect(131, 66, 18, 88, { fill: "#fff", r: 0 }), line(140, 154, 140, 194),
	line(206, 96, 176, 96), arrow(176, 96, 150, 96, { w: 1.8 }), dot(140, 194, 3.6), line(140, 194, 206, 194), circle(209, 96, 3, { fill: "#fff" }), circle(209, 194, 3, { fill: "#fff" }),
	T(176, 82, "slider", { size: 12.5 }), dim(222, 100, 222, 190, R`V_\text{out}`, { dx: 22, dy: 0 }),
);

const sensorFig = (kind) =>
	svg(
		270, 214,
		line(50, 22, 150, 22), line(50, 190, 150, 190), comp("battery", 50, 22, 50, 190),
		kind === "thermistor" ? comp("thermistor", 150, 22, 150, 106) : ldr(150, 22, 150, 106), comp("resistor", 150, 106, 150, 190, { label: "R", off: -22 }),
		T(178, 62, kind === "thermistor" ? "thermistor" : "LDR", { a: "start" }),
		dot(150, 106, 3.6), dot(150, 190, 3.6), line(150, 106, 214, 106), line(150, 190, 214, 190), comp("voltmeter", 214, 106, 214, 190),
	);

const potFig = svg(
	470, 232,
	line(50, 34, 50, 120), comp("cell", 50, 34, 420, 34), line(420, 34, 420, 120), T(235, 14, "driver cell"),
	line(50, 120, 420, 120, { w: 3.6, c: C.orange }), T(36, 125, "A", { b: true }), T(434, 125, "B", { b: true }), T(360, 108, "uniform resistance wire", { c: C.orange, size: 12.5 }),
	line(50, 120, 50, 196), comp("cell", 50, 196, 170, 196), galv(150, 196, 250, 196), line(250, 196, 280, 196), arrow(280, 196, 280, 124, { w: 1.8 }),
	T(110, 224, "cell being tested"), T(292, 160, "J, sliding contact", { a: "start" }), dot(50, 120, 3.6),
	dim(58, 142, 276, 142, "L", { dy: 13 }),
);

const ex1Fig = svg(
	330, 176,
	comp("battery", 30, 30, 300, 30, { label: R`18\,\text{V}`, off: 23 }), line(30, 30, 30, 120), line(300, 30, 300, 120),
	comp("resistor", 30, 120, 130, 120, { label: R`5.0\,\Omega`, off: 20 }), line(130, 92, 130, 148), line(270, 92, 270, 148), line(270, 120, 300, 120), dot(130, 120, 3.4), dot(270, 120, 3.4),
	comp("resistor", 130, 92, 270, 92, { label: R`12\,\Omega`, off: 20 }), comp("resistor", 130, 148, 270, 148, { label: R`6.0\,\Omega`, off: 20 }),
);
const ex3Graph = plot({
	w: 380, h: 230, x: [0, 2.5], y: [0, 1.6], xl: R`I\,/\,\text{A}`, yl: R`V\,/\,\text{V}`, xt: [0.5, 1, 1.5, 2, 2.5], yt: [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4], grid: true,
	curves: [{ f: (i) => 1.5 - 0.4 * i }],
});
const ex4Fig = svg(
	300, 214,
	line(50, 22, 150, 22), line(50, 190, 150, 190), comp("battery", 50, 22, 50, 190), M(20, 106, R`9.0\,\text{V}`, { size: 13 }),
	comp("resistor", 150, 22, 150, 106, { label: R`2.2\,\text{k}\Omega`, off: -34 }), ldr(150, 106, 150, 190),
	dot(150, 106, 3.6), dot(150, 190, 3.6), line(150, 106, 230, 106), line(150, 190, 230, 190), circle(233, 106, 3, { fill: "#fff" }), circle(233, 190, 3, { fill: "#fff" }), dim(246, 110, 246, 186, R`V_\text{out}`, { dx: 22, dy: 0 }),
);
const ex6Fig = svg(
	420, 196,
	rect(120, 8, 180, 60, { dash: true, c: C.grey, r: 6, w: 1.2 }),
	line(30, 44, 130, 44), comp("battery", 130, 44, 210, 44, { label: R`12.0\,\text{V}`, off: 20, size: 13 }), comp("resistor", 210, 44, 296, 44, { label: R`0.80\,\Omega`, off: 18, size: 13 }), line(296, 44, 390, 44), line(30, 44, 30, 134), line(390, 44, 390, 134),
	comp("resistor", 30, 134, 170, 134, { label: R`4.0\,\Omega`, off: 20 }), line(170, 106, 170, 166), line(350, 106, 350, 166), line(350, 134, 390, 134), dot(170, 134, 3.4), dot(350, 134, 3.4),
	comp("resistor", 170, 106, 350, 106, { label: R`6.0\,\Omega`, off: 20 }), comp("resistor", 170, 166, 350, 166, { label: "R", off: 20 }),
	arrow(30, 70, 30, 98, { c: C.blue }), M(40, 86, R`1.5\,\text{A}`, { c: C.blue, a: "start" }),
);
const ex7Fig = svg(
	380, 224,
	line(50, 24, 300, 24), line(50, 200, 300, 200), comp("battery", 50, 24, 50, 200), M(20, 112, R`9.0\,\text{V}`, { size: 13 }),
	comp("resistor", 150, 24, 150, 112, { label: R`2.0\,\text{k}\Omega`, off: 34 }), comp("resistor", 150, 112, 150, 200, { label: R`4.0\,\text{k}\Omega`, off: 34 }),
	comp("resistor", 300, 24, 300, 112, { label: R`3.0\,\text{k}\Omega`, off: -34 }), comp("resistor", 300, 112, 300, 200, { label: R`1.5\,\text{k}\Omega`, off: -34 }),
	comp("voltmeter", 150, 112, 300, 112), dot(150, 112, 3.6), dot(300, 112, 3.6), dot(150, 24, 3.6), dot(150, 200, 3.6), T(164, 104, "X", { b: true }), T(286, 104, "Y", { b: true }),
);
const ex8Fig = svg(
	420, 232,
	line(60, 30, 350, 30), line(60, 200, 350, 200),
	comp("cell", 60, 30, 60, 115, { label: R`6.0\,\text{V}`, off: 30, size: 13 }), comp("resistor", 60, 115, 60, 200, { label: R`1.0\,\Omega`, off: 30, size: 13 }),
	comp("cell", 200, 30, 200, 115, { label: R`4.0\,\text{V}`, off: 30, size: 13 }), comp("resistor", 200, 115, 200, 200, { label: R`1.0\,\Omega`, off: 30, size: 13 }),
	comp("resistor", 350, 30, 350, 200, { label: R`4.5\,\Omega`, off: 32 }),
	dot(200, 30, 3.6), dot(200, 200, 3.6),
	arrow(100, 30, 136, 30, { c: C.blue }), M(118, 14, "I_1", { c: C.blue }), arrow(200, 60, 200, 36, { c: C.orange }), M(214, 46, "I_2", { c: C.orange }), arrow(256, 30, 292, 30, { c: C.purple }), M(274, 14, "I", { c: C.purple }),
);
const powerGraph = plot({
	w: 360, h: 230, x: [0, 10], y: [0, 5], xl: R`R\,/\,\Omega`, yl: R`P\,/\,\text{W}`, xt: [2, 4, 6, 8, 10], yt: [1, 2, 3, 4, 5], grid: true,
	curves: [{ f: (x) => (36 * x) / (x + 2) ** 2 }],
	points: [{ at: [1, 4] }, { at: [2, 4.5], label: R`R = r`, dx: 10, dy: -9 }, { at: [4, 4] }],
});
const ex10Fig = svg(
	320, 220,
	line(50, 26, 160, 26), line(50, 194, 160, 194), comp("battery", 50, 26, 50, 194), M(18, 110, R`12\,\text{V}`, { size: 13 }),
	comp("resistor", 160, 26, 160, 110, { label: R`100\,\text{k}\Omega`, off: 38 }), comp("resistor", 160, 110, 160, 194, { label: R`100\,\text{k}\Omega`, off: 38 }),
	dot(160, 110, 3.6), dot(160, 194, 3.6), line(160, 110, 250, 110), line(160, 194, 250, 194), comp("voltmeter", 250, 110, 250, 194), T(272, 157, "100 kΩ", { a: "start", size: 12.5 }),
);

const examples = [
	{
		level: "easy", title: "Collapse the network", marks: 5,
		q: `<p>The battery has negligible internal resistance.</p>${fig(ex1Fig, "", 48)}<p>Calculate (a) the total resistance, (b) the current in the battery and (c) the current in the 12 Ω resistor.</p>`,
		steps: [
			R`${mk("C1")}(a) Parallel pair first: \(\dfrac{1}{R} = \dfrac{1}{12} + \dfrac{1}{6.0} = \dfrac{3}{12}\), so \(R = 4.0\ \Omega\).`,
			R`${mk("A1")}Then series: \(4.0 + 5.0 = 9.0\ \Omega\).`,
			R`${mk("A1")}(b) \(I = \dfrac{18}{9.0} = 2.0\ \text{A}\).`,
			R`${mk("C1")}(c) P.d. across the parallel pair \(= 2.0 \times 4.0 = 8.0\ \text{V}\).`,
			R`${mk("A1")}Current in the 12 Ω resistor \(= \dfrac{8.0}{12} = 0.67\ \text{A}\).`,
		],
		answer: "(a) 9.0 Ω (b) 2.0 A (c) 0.67 A",
		note: "Check: the 6.0 Ω branch carries 8.0 ÷ 6.0 = 1.33 A, and 0.67 + 1.33 = 2.0 A.",
	},
	{
		level: "easy", title: "Lost volts", marks: 4,
		q: "<p>A cell of e.m.f. 1.52 V and internal resistance 0.45 Ω is connected to a 3.35 Ω resistor. Calculate (a) the current and (b) the terminal p.d. of the cell.</p>",
		steps: [
			R`${mk("C1")}(a) \(E = I(R + r)\), so \(I = \dfrac{1.52}{3.35 + 0.45}\).`,
			R`${mk("A1")}\(I = 0.40\ \text{A}\).`,
			R`${mk("C1")}(b) \(V = E - Ir = 1.52 - (0.40 \times 0.45)\).`,
			R`${mk("A1")}\(V = 1.34\ \text{V}\).`,
		],
		answer: "(a) 0.40 A (b) 1.34 V",
		note: "Check with the external resistor: 0.40 × 3.35 = 1.34 V.",
	},
	{
		level: "standard", title: "E.m.f. and internal resistance from a graph", marks: 5,
		q: `<p>The graph shows how the terminal p.d. <i>V</i> of a cell varies with the current <i>I</i> in it.</p>${fig(ex3Graph, "", 52)}<p>(a) Determine the e.m.f. and the internal resistance. (b) Calculate the external resistance when the current is 1.5 A.</p>`,
		steps: [
			R`${mk("B1")}(a) \(V = E - Ir\). When \(I = 0\), \(V = E\), so the intercept gives \(E = 1.50\ \text{V}\).`,
			R`${mk("C1")}The gradient is \(-r\): \(\dfrac{0.50 - 1.50}{2.5 - 0} = -0.40\).`,
			R`${mk("A1")}\(r = 0.40\ \Omega\).`,
			R`${mk("C1")}(b) At 1.5 A, \(V = 1.50 - (1.5 \times 0.40) = 0.90\ \text{V}\).`,
			R`${mk("A1")}\(R = \dfrac{0.90}{1.5} = 0.60\ \Omega\).`,
		],
		answer: "(a) 1.50 V, 0.40 Ω (b) 0.60 Ω",
	},
	{
		level: "standard", title: "A light sensor", marks: 6,
		q: `<p>A potential divider uses a 9.0 V supply of negligible internal resistance, a 2.2 kΩ resistor and an LDR.</p>${fig(ex4Fig, "", 40)}<p>The resistance of the LDR is 6.8 kΩ in the dark and 0.40 kΩ in bright light. (a) Calculate \\(V_\\text{out}\\) in each case. (b) Explain, without calculation, the change in \\(V_\\text{out}\\) as the light gets brighter.</p>`,
		steps: [
			R`${mk("C1")}(a) \(V_\text{out} = \dfrac{R_\text{LDR}}{R_\text{LDR} + 2.2} \times 9.0\), with both resistances in kΩ.`,
			R`${mk("A1")}Dark: \(V_\text{out} = \dfrac{6.8}{9.0} \times 9.0 = 6.8\ \text{V}\).`,
			R`${mk("A1")}Bright: \(V_\text{out} = \dfrac{0.40}{2.60} \times 9.0 = 1.4\ \text{V}\).`,
			`${mk("B1")}(b) The resistance of the LDR decreases, so the total resistance decreases.`,
			`${mk("B1")}The current increases, so the p.d. across the fixed resistor increases.`,
			`${mk("B1")}The two p.d.s add up to a constant 9.0 V, so \\(V_\\text{out}\\) decreases.`,
		],
		answer: "(a) 6.8 V and 1.4 V (b) it decreases",
		note: "This output could switch on a lamp when it gets dark. Swap the two components and the circuit responds to brightness instead.",
	},
	{
		level: "standard", title: "Comparing two cells", marks: 5,
		q: "<p>In a potentiometer experiment, cell P of e.m.f. 1.08 V gives a null point 55.0 cm along the wire. When P is replaced by cell Q, the null point is at 72.4 cm. (a) Calculate the e.m.f. of Q. (b) Explain why the internal resistance of Q does not affect the result. (c) State what would be seen if the p.d. across the whole wire were smaller than the e.m.f. of Q.</p>",
		steps: [
			R`${mk("C1")}(a) At balance the e.m.f. is proportional to the length: \(\dfrac{E_Q}{E_P} = \dfrac{72.4}{55.0}\).`,
			R`${mk("A1")}\(E_Q = 1.08 \times \dfrac{72.4}{55.0} = 1.42\ \text{V}\).`,
			`${mk("B1")}(b) At the null point there is no current in cell Q.`,
			`${mk("B1")}So there is no p.d. across its internal resistance, and its terminal p.d. equals its e.m.f.`,
			`${mk("B1")}(c) No null point could be found: the galvanometer would deflect the same way all along the wire.`,
		],
		answer: "(a) 1.42 V (b) no current in Q at balance (c) no null point",
	},
	{
		level: "hard", title: "Working inwards from the battery", marks: 6,
		q: `<p>A battery of e.m.f. 12.0 V and internal resistance 0.80 Ω supplies a current of 1.5 A to the network shown.</p>${fig(ex6Fig, "", 58)}<p>Calculate (a) the terminal p.d., (b) the resistance <i>R</i> and (c) the power dissipated in <i>R</i>.</p>`,
		steps: [
			R`${mk("A1")}(a) \(V = 12.0 - (1.5 \times 0.80) = 10.8\ \text{V}\).`,
			R`${mk("C1")}(b) P.d. across the 4.0 Ω resistor \(= 1.5 \times 4.0 = 6.0\ \text{V}\), leaving \(10.8 - 6.0 = 4.8\ \text{V}\) across the parallel pair.`,
			R`${mk("C1")}Current in the 6.0 Ω resistor \(= \dfrac{4.8}{6.0} = 0.80\ \text{A}\), so the current in \(R\) is \(1.5 - 0.80 = 0.70\ \text{A}\).`,
			R`${mk("A1")}\(R = \dfrac{4.8}{0.70} = 6.9\ \Omega\).`,
			R`${mk("C1 A1")}(c) \(P = VI = 4.8 \times 0.70 = 3.4\ \text{W}\).`,
		],
		answer: "(a) 10.8 V (b) 6.9 Ω (c) 3.4 W",
		note: "Use the p.d. across <i>R</i> with the current in <i>R</i>. Mixing the battery's p.d. with a branch current is a mistake examiners reported in March 2026.",
	},
	{
		level: "hard", title: "A voltmeter across the middle", marks: 6,
		q: `<p>The supply has negligible internal resistance and the voltmeter has a very high resistance.</p>${fig(ex7Fig, "", 52)}<p>(a) Calculate the voltmeter reading. (b) State which of X and Y is at the higher potential. (c) The 1.5 kΩ resistor is replaced so that the reading becomes zero. Calculate the new resistance.</p>`,
		steps: [
			R`${mk("C1")}(a) Take the negative terminal as 0 V. The potential at X is the p.d. across 4.0 kΩ: \(\dfrac{4.0}{6.0} \times 9.0 = 6.0\ \text{V}\).`,
			R`${mk("C1")}The potential at Y is the p.d. across 1.5 kΩ: \(\dfrac{1.5}{4.5} \times 9.0 = 3.0\ \text{V}\).`,
			R`${mk("A1")}Reading \(= 6.0 - 3.0 = 3.0\ \text{V}\).`,
			`${mk("B1")}(b) X is at the higher potential.`,
			R`${mk("C1")}(c) For zero, X and Y must be at the same potential, so the ratios are equal: \(\dfrac{R}{3.0} = \dfrac{4.0}{2.0}\).`,
			R`${mk("A1")}\(R = 6.0\ \text{k}\Omega\).`,
		],
		answer: "(a) 3.0 V (b) X (c) 6.0 kΩ",
		note: "Replace the voltmeter with a galvanometer and part (c) becomes a null method for finding an unknown resistance.",
	},
	{
		level: "critical", title: "Two cells, one resistor", marks: 7,
		q: `<p>Two cells, each with an internal resistance of 1.0 Ω, are connected to a 4.5 Ω resistor.</p>${fig(ex8Fig, "", 54)}<p>(a) Use Kirchhoff's laws to find the currents \\(I_1\\), \\(I_2\\) and \\(I\\). (b) Explain what the sign of \\(I_2\\) tells you.</p>`,
		steps: [
			R`${mk("B1")}(a) First law at the top junction: \(I = I_1 + I_2\).`,
			R`${mk("C1")}Second law, loop with the 6.0 V cell and the resistor: \(6.0 = 1.0 I_1 + 4.5 I\).`,
			R`${mk("C1")}Second law, loop with the 4.0 V cell and the resistor: \(4.0 = 1.0 I_2 + 4.5 I\).`,
			R`${mk("C1")}Add the two loop equations and use \(I_1 + I_2 = I\): \(10.0 = I + 9.0 I\).`,
			R`${mk("A1")}\(I = 1.0\ \text{A}\).`,
			R`${mk("A1")}Substitute back: \(I_1 = 6.0 - 4.5 = 1.5\ \text{A}\) and \(I_2 = 4.0 - 4.5 = -0.50\ \text{A}\).`,
			`${mk("B1")}(b) The current in the 4.0 V cell is opposite to the arrow. It enters the positive terminal, so this cell is being charged by the other one.`,
		],
		answer: "(a) 1.5 A, −0.50 A, 1.0 A (b) the 4.0 V cell is being charged",
		note: "You do not need to guess current directions correctly. Pick one, stay consistent, and let a negative answer correct you.",
	},
	{
		level: "critical", title: "Getting the most power out", marks: 7,
		q: "<p>A battery has e.m.f. 6.0 V and internal resistance 2.0 Ω. It is connected to a variable resistor of resistance <i>R</i>. (a) Calculate the power dissipated in the variable resistor when <i>R</i> is 1.0 Ω, 2.0 Ω and 4.0 Ω. (b) Describe how this power varies with <i>R</i>. (c) Calculate the efficiency of the circuit when <i>R</i> = 2.0 Ω and when <i>R</i> = 4.0 Ω, and comment.</p>",
		steps: [
			R`${mk("C1")}(a) \(I = \dfrac{E}{R + r}\) and \(P = I^2R\).`,
			R`${mk("A1")}\(R = 1.0\ \Omega\): \(I = 2.0\ \text{A}\), \(P = 4.0\ \text{W}\). \(R = 2.0\ \Omega\): \(I = 1.5\ \text{A}\), \(P = 4.5\ \text{W}\).`,
			R`${mk("A1")}\(R = 4.0\ \Omega\): \(I = 1.0\ \text{A}\), \(P = 4.0\ \text{W}\).`,
			R`${mk("B1")}(b) The power rises to a maximum when \(R = r = 2.0\ \Omega\), then falls.`,
			R`${mk("C1")}(c) Efficiency \(= \dfrac{I^2R}{I^2(R + r)} = \dfrac{R}{R + r}\).`,
			R`${mk("A1")}At 2.0 Ω: 50%. At 4.0 Ω: 67%.`,
			`${mk("B1")}The setting that gives the greatest power is not the most efficient one: half the energy is dissipated inside the battery.`,
		],
		answer: R`(a) 4.0 W, 4.5 W, 4.0 W (b) maximum at \(R = r\) (c) 50% and 67%`,
		note: fig(powerGraph, "Power in the external resistor. The peak is where the external and internal resistances match.", 50),
	},
	{
		level: "critical", title: "When the meter spoils the measurement", marks: 5,
		q: `<p>Two 100 kΩ resistors are connected in series to a 12 V supply of negligible internal resistance. A student connects a voltmeter that has a resistance of 100 kΩ.</p>${fig(ex10Fig, "", 42)}<p>(a) Calculate the p.d. across the lower resistor before the voltmeter is connected, and the voltmeter reading. (b) Explain why a potentiometer would give a better measurement.</p>`,
		steps: [
			`${mk("B1")}(a) Before: equal resistors share the p.d. equally, so 6.0 V.`,
			R`${mk("C1")}With the voltmeter, the lower part becomes 100 kΩ in parallel with 100 kΩ, which is 50&nbsp;kΩ.`,
			R`${mk("A1")}Reading \(= \dfrac{50}{100 + 50} \times 12 = 4.0\ \text{V}\).`,
			`${mk("B1")}(b) At its null point a potentiometer takes no current from the circuit being tested.`,
			`${mk("B1")}So connecting it does not change the p.d. that is being measured.`,
		],
		answer: "(a) 6.0 V, then 4.0 V (b) no current is drawn at balance",
		note: "“Ideal voltmeter” means infinite resistance. Unless told otherwise, treat a voltmeter as taking no current.",
	},
];

export default {
	num: 10,
	code: "AS",
	name: "D.C. circuits",
	papers: "Papers 1 and 2",
	hook: "Two conservation laws are enough to solve any circuit. Learn to follow the charge and the energy, and the diagrams stop looking frightening.",
	cover,
	learn: [
		"recognise and draw the circuit symbols in the syllabus",
		"explain e.m.f., terminal p.d. and internal resistance in terms of energy",
		"state Kirchhoff's two laws and the conservation law behind each",
		"derive and use the series and parallel resistance formulas",
		"analyse potential dividers, including those with thermistors and LDRs",
		"explain how a potentiometer and a galvanometer compare e.m.f.s by a null method",
	],
	need: ["Current, p.d., resistance and power (topic 9)", "Adding fractions and taking reciprocals", "Simple simultaneous equations"],

	body: R`
<h2>Circuit symbols</h2>
<p>These are the symbols used most in this course, drawn as in the syllabus, which also lists a few others such as the motor, generator, microphone and loudspeaker. You may be asked to draw any of them, so practise with a ruler.</p>
${fig(symbols, "In the cell symbol, the long thin line is the positive terminal.", 100)}
${trap("Thermistor or variable resistor?", "<p>A variable resistor has a straight arrow through it. A thermistor has a line with a flat foot and no arrowhead. An LDR has two arrows pointing towards it; an LED has two pointing away.</p>")}
<p>Ammeters go in series and are assumed to have negligible resistance. Voltmeters go in parallel and are assumed to have infinite resistance, unless you are told otherwise.</p>

<h2>E.m.f. and internal resistance</h2>
${story("A ski resort", "<p>A chairlift raises skiers to the top. They then lose that height bit by bit, on one slope after another, until they are back at the lift. A cell is the chairlift: it raises the energy of the charge. The resistors are the slopes. However you ski down, the total drop equals the lift.</p>")}
${def("Electromotive force (e.m.f.)", "<p>The energy transferred <b>per unit charge</b> by the source in driving charge around a <b>complete circuit</b>.</p>")}
${table(
	["", "E.m.f.", "Potential difference"],
	[
		["Energy per unit charge transferred…", "from other forms (such as chemical) <b>to</b> electrical", "<b>from</b> electrical to other forms (such as thermal)"],
		["Belongs to", "a source: cell, battery, solar cell, generator", "any component, or any two points"],
		["Unit", "V", "V"],
	],
)}
${trap("E.m.f. is not a force", "<p>The name is historical. It is energy per unit charge, measured in volts.</p>")}
<h3>Real cells waste some energy</h3>
<p>A cell is made of materials that have resistance of their own. This <b>internal resistance</b> \(r\) is inside the cell and cannot be removed. When there is a current, some energy is dissipated there and the cell gets warm.</p>
${figs([
	[emfFig, "Draw a real cell as an ideal cell in series with <i>r</i>."],
	[vIgraph, R`Terminal p.d. falls in a straight line as current increases.`],
])}
<p>By conservation of energy, for each coulomb:</p>
\[ E = IR + Ir \qquad\qquad V = E - Ir \]
<p>\(V\) is the <b>terminal p.d.</b>, the p.d. actually available to the rest of the circuit. The term \(Ir\) is often called the lost volts.</p>
${key("Bigger current, smaller terminal p.d.", R`<p>\(E\) and \(r\) stay the same. If the external resistance falls, \(I\) rises, \(Ir\) rises, and so \(V\) falls. This is why car headlights dim when the starter motor turns. The terminal p.d. equals the e.m.f. only when there is no current.</p>`)}
${tip("Sketching V against I", R`<p>It is a straight line with a <b>negative</b> gradient, starting at \((0, E)\). In March 2026 many candidates drew a line up through the origin instead. That is the graph for a resistor, not a cell. Use a ruler.</p>`)}
${quick("A battery has e.m.f. 9.0 V and internal resistance 0.50 Ω. What is its terminal p.d. when the current is 2.0 A?", R`\(9.0 - (2.0 \times 0.50) = 8.0\ \text{V}\)`)}

<h2>Kirchhoff's laws</h2>
${law("Kirchhoff's first law", "<p>The sum of the currents entering a junction equals the sum of the currents leaving that junction.</p><p>It is a consequence of the <b>conservation of charge</b>.</p>")}
${law("Kirchhoff's second law", "<p>The sum of the e.m.f.s around a closed loop equals the sum of the p.d.s around that loop.</p><p>It is a consequence of the <b>conservation of energy</b>.</p>")}
${figs([
	[k1Fig, "First law. Charge does not pile up at a junction or vanish."],
	[k2Fig, R`Second law. Here \(E = IR_1 + IR_2\).`],
])}
${trap("Don't drop the words", "<p>“Current in equals current out” needs the word <b>sum</b> and the word <b>junction</b>. The second law needs <b>sum</b> and <b>closed loop</b>.</p>")}

<h2>Combining resistors</h2>
${figs([
	[seriesFig, "Series: same current, p.d.s add."],
	[parallelFig, "Parallel: same p.d., currents add."],
])}
${derive("Resistors in series", [
	R`By Kirchhoff's first law, the current \(I\) is the same in each resistor.`,
	R`By Kirchhoff's second law, \(V = V_1 + V_2\).`,
	R`Use \(V = IR\) for each: \(IR = IR_1 + IR_2\).`,
	R`Divide by \(I\): \(R = R_1 + R_2\).`,
])}
${derive("Resistors in parallel", [
	R`By Kirchhoff's second law, the p.d. \(V\) is the same across each resistor.`,
	R`By Kirchhoff's first law, \(I = I_1 + I_2\).`,
	R`Use \(I = V/R\) for each: \(\dfrac{V}{R} = \dfrac{V}{R_1} + \dfrac{V}{R_2}\).`,
	R`Divide by \(V\): \(\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2}\).`,
])}
<p>For more resistors, just add more terms. Three facts give you a quick check:</p>
<ul>
<li>A parallel combination is always <b>smaller</b> than its smallest resistor.</li>
<li>\(N\) equal resistors \(R\) in parallel give \(R/N\).</li>
<li>For two resistors only, \(R = \dfrac{R_1R_2}{R_1 + R_2}\).</li>
</ul>
${trap("Stopping one step early", R`<p>\(\dfrac{1}{4.0} + \dfrac{1}{4.0} = 0.50\) is not the answer. It is \(1/R\). Take the reciprocal: \(R = 2.0\ \Omega\). Examiners picked this out in March 2026.</p>`)}
${key("A routine for any circuit question", R`<ol><li>Mark the current in every branch, splitting at each junction.</li><li>Find the total resistance and the battery current, including \(r\) if there is one.</li><li>Work inwards: subtract p.d.s you know, and find the p.d. across each parallel section.</li><li>Use \(I = V/R\) for each branch, then check that the branch currents add up.</li><li>If there is more than one source, write one junction equation and one equation per loop.</li></ol>`)}
<h3>“State and explain the effect of…”</h3>
<p>These questions want a chain of short steps in the right order. Suppose another resistor is added in <b>parallel</b> with a cell that has internal resistance:</p>
<ol>
<li>The total resistance of the circuit decreases.</li>
<li>So the current in the cell increases.</li>
<li>So the p.d. across the internal resistance increases.</li>
<li>So the terminal p.d. decreases.</li>
</ol>

<h2>Potential dividers</h2>
<p>Two resistors in series share the supply p.d. in the ratio of their resistances. Tap off the p.d. across one of them and you can get any value you want between zero and the full supply.</p>
${figs([
	[dividerFig, "Two fixed resistors give a fixed output."],
	[sliderFig, "A sliding contact gives an output from 0 to <i>V</i>."],
])}
<p>The current is the same in both, so \(I = \dfrac{V}{R_1 + R_2}\) and \(V_\text{out} = IR_2\):</p>
\[ V_\text{out} = \frac{R_2}{R_1 + R_2}\,V \qquad\qquad \frac{V_1}{V_2} = \frac{R_1}{R_2} \]
<p>The resistance on top of the fraction is the one the output is measured <b>across</b>.</p>
<h3>Making a divider respond to the world</h3>
${figs([
	[sensorFig("thermistor"), "Hotter: the voltmeter reading rises."],
	[sensorFig("ldr"), "Brighter: the voltmeter reading rises."],
])}
<p>To explain the first circuit: as the temperature increases, the resistance of the thermistor decreases. It therefore takes a <b>smaller share</b> of the supply p.d. The p.d.s add up to a constant total, so the p.d. across the fixed resistor increases.</p>
<p>Move the voltmeter to the thermistor and the reading falls instead. Always check which component the output is across.</p>
${quick("A 6.0 V supply is connected across a 1.0 kΩ and a 2.0 kΩ resistor in series. What is the p.d. across the 2.0 kΩ resistor?", R`\(\dfrac{2.0}{3.0} \times 6.0 = 4.0\ \text{V}\)`)}

<h2>The potentiometer and null methods</h2>
<p>A potentiometer is a potential divider made from a uniform wire. The p.d. between A and the sliding contact is proportional to the length \(L\), because the resistance is proportional to the length.</p>
${fig(potFig, "Slide J along the wire until the galvanometer reads zero.", 68)}
<ol>
<li>The driver cell keeps a steady current in the wire AB.</li>
<li>The cell being tested is connected so that its e.m.f. <b>opposes</b> the p.d. across the length AJ.</li>
<li>When they are equal, there is no current in the galvanometer. This is the <b>null point</b>.</li>
</ol>
<p>So the e.m.f. of the cell equals the p.d. across \(L\). Repeat with a second cell and compare:</p>
\[ \frac{E_1}{E_2} = \frac{L_1}{L_2} \]
${def("Null method", "<p>A method in which the measurement is made when the reading on the galvanometer is <b>zero</b>.</p>")}
${key("Why bother with zero?", "<p>At the null point the tested cell supplies no current. So there are no lost volts, and you measure its true e.m.f. The galvanometer does not even need an accurate scale: it only has to show zero reliably.</p>")}
<h3>What moves the null point?</h3>
${table(
	["Change", "Effect on the balance length"],
	[
		["The driver cell has internal resistance, or a resistor is added in series with it", "P.d. across AB falls, so there is less p.d. per centimetre and <i>L</i> increases"],
		["A cell with a larger e.m.f. is tested", "<i>L</i> increases"],
		["The tested cell has a larger internal resistance", "No change"],
		["The tested e.m.f. is greater than the p.d. across AB", "No null point exists"],
	],
)}
`,

	formulas: [
		{ tex: R`E = I(R + r)`, says: "E.m.f. shared between the external and internal resistances", where: R`\(E\) in V, \(R\) and \(r\) in \(\Omega\)`, given: false },
		{ tex: R`V = E - Ir`, says: "Terminal p.d. of a source supplying a current", where: R`\(Ir\) is the p.d. across the internal resistance`, given: false },
		{ tex: R`\textstyle\sum I_\text{in} = \sum I_\text{out}`, says: "Kirchhoff's first law", where: "at a junction", given: false },
		{ tex: R`\textstyle\sum E = \sum IR`, says: "Kirchhoff's second law", where: "around a closed loop", given: false },
		{ tex: R`R = R_1 + R_2 + \dots`, says: "Resistors in series", where: "same current in each", given: true },
		{ tex: R`\frac1R = \frac{1}{R_1} + \frac{1}{R_2} + \dots`, says: "Resistors in parallel", where: "same p.d. across each", given: true },
		{ tex: R`V_\text{out} = \frac{R_2}{R_1 + R_2}V`, says: "Potential divider output", where: R`output taken across \(R_2\)`, given: false },
		{ tex: R`\frac{E_1}{E_2} = \frac{L_1}{L_2}`, says: "Comparing e.m.f.s with a potentiometer", where: "balance lengths on a uniform wire", given: false },
	],

	examples,

	exam: {
		intro: "<p>Circuits questions reward method. In Paper 2 a question often starts with stating one of Kirchhoff's laws, moves through a network calculation, then asks for the effect of a change. Definitions and resistivity from topic 9 are commonly mixed in.</p>",
		patterns: [
			["State a Kirchhoff law, or name its conservation law", "First: charge. Second: energy. Include “sum”, “junction” and “closed loop”."],
			["Show that the series or parallel formula is true", "Start by quoting which Kirchhoff law you are using, then substitute <i>V</i> = <i>IR</i>."],
			["Find an internal resistance", R`Current first, then \(r = \dfrac{E - V}{I}\).`],
			["Find an unknown resistor in a branch", "Find the p.d. across it and the current in it, separately."],
			["Thermistor or LDR changes; explain the effect", "Component resistance, total resistance, current, p.d.s, in that order."],
			["Potentiometer: find an e.m.f. or explain a shift in the null point", "Think about the p.d. per unit length of the wire."],
		],
		wording: [
			["Define e.m.f.", "Energy transferred per unit charge by the source in driving charge around a complete circuit."],
			["Distinguish e.m.f. from p.d.", "E.m.f.: energy transferred from other forms to electrical, per unit charge. P.d.: energy transferred from electrical to other forms, per unit charge."],
			["Explain why terminal p.d. is less than e.m.f.", "There is a current in the cell, so there is a p.d. across its internal resistance (energy is dissipated in it)."],
			["Explain what is meant by a null method", "A method in which the galvanometer reading is zero when the measurement is made."],
			["Explain why the current in the cell increases when a resistor is added in parallel", "The total resistance of the circuit decreases, and the e.m.f. is unchanged."],
			["Explain why the terminal p.d. then falls", "The larger current causes a larger p.d. across the internal resistance."],
		],
		mistakes: [
			"Treating every network as if all the resistors were in series.",
			"Forgetting to take the reciprocal at the end of a parallel calculation.",
			"Using the e.m.f. as the p.d. across one resistor. The e.m.f. drives the <b>whole</b> circuit, including the internal resistance.",
			"Confusing lost volts with terminal p.d.",
			"Using the letter <i>R</i> for two different things. Label them \\(R_X\\) and \\(R_\\text{total}\\).",
			"Saying that current is “used up”. It is the same all the way round a series circuit; energy is what gets transferred.",
			"Giving an explanation with a missing link. “Resistance falls so the reading rises” skips the reason.",
		],
	},

	practice: [
		{ level: "easy", q: "Three 6.0 Ω resistors are connected in parallel. Calculate the combined resistance.", a: R`\(6.0/3 = 2.0\ \Omega\)` },
		{ level: "easy", q: "State the conservation law behind each of Kirchhoff's laws.", a: "First law: conservation of charge. Second law: conservation of energy." },
		{ level: "standard", q: "A battery of e.m.f. 9.0 V has a terminal p.d. of 8.4 V when the current is 1.2 A. Calculate its internal resistance.", a: R`\(r = (9.0 - 8.4)/1.2 = 0.50\ \Omega\)` },
		{ level: "standard", q: "A 20 Ω resistor in parallel with a resistor <i>R</i> has a combined resistance of 8.0 Ω. Calculate <i>R</i>.", a: R`\(\dfrac1R = \dfrac18 - \dfrac1{20} = 0.075\), so \(R = 13\ \Omega\)` },
		{ level: "standard", q: "A potentiometer wire is 120 cm long, with a p.d. of 1.80 V across it. A cell gives a null point at 84.0 cm. Calculate the e.m.f. of the cell.", a: R`\(\dfrac{84.0}{120} \times 1.80 = 1.26\ \text{V}\)` },
		{ level: "standard", q: "A thermistor and a fixed resistor are in series across a supply of negligible internal resistance. A voltmeter is connected across the <b>thermistor</b>. Explain what happens to the reading as the temperature rises.", a: "The thermistor's resistance decreases, so it has a smaller share of the constant supply p.d. (the current rises, so the p.d. across the fixed resistor rises). The reading decreases." },
		{ level: "hard", q: "Four cells, each of e.m.f. 1.5 V and internal resistance 0.30 Ω, are connected in series with a 4.8 Ω resistor. Calculate the current and the terminal p.d. of each cell.", a: R`\(I = \dfrac{6.0}{4.8 + 1.2} = 1.0\ \text{A}\); terminal p.d. \(= 1.5 - 0.30 = 1.2\ \text{V}\) each` },
		{ level: "hard", q: "The driver cell of a potentiometer is replaced by one with the same e.m.f. but a larger internal resistance. State and explain what happens to the balance length.", a: "It increases. The driver cell's terminal p.d. is lower, so the p.d. per unit length of the wire is smaller, and a greater length is needed to give the same p.d." },
		{ level: "critical", q: "A cell supplies 1.0 A to a 4.0 Ω resistor, and 0.60 A when the resistor is changed to 7.2 Ω. Calculate its e.m.f. and internal resistance.", a: R`\(E = 4.0 + 1.0r\) and \(E = 4.32 + 0.60r\). Subtract: \(0.40r = 0.32\), so \(r = 0.80\ \Omega\) and \(E = 4.8\ \text{V}\)` },
	],

	recap: [
		"E.m.f. is energy per unit charge given <b>to</b> the circuit; p.d. is energy per unit charge taken <b>from</b> it.",
		R`\(V = E - Ir\). More current means less terminal p.d.`,
		"First law: charge is conserved at a junction. Second law: energy is conserved around a loop.",
		"Series: same current, resistances add. Parallel: same p.d., reciprocals add, then flip.",
		"In a potential divider, the larger resistance takes the larger share of the p.d.",
		"At a potentiometer's null point the tested cell supplies no current, so you compare true e.m.f.s.",
	],

	checks: [
		["Ex1 Rp", 1 / (1 / 12 + 1 / 6), 4.0],
		["Ex1 I", 18 / 9, 2.0],
		["Ex1 I12", 8 / 12, 0.67],
		["Ex2 I", 1.52 / 3.8, 0.4],
		["Ex2 V", 1.52 - 0.4 * 0.45, 1.34],
		["Ex3 r", (1.5 - 0.5) / 2.5, 0.4],
		["Ex3 R", (1.5 - 1.5 * 0.4) / 1.5, 0.6],
		["Ex4 dark", (6.8 / 9.0) * 9, 6.8],
		["Ex4 bright", (0.4 / 2.6) * 9, 1.4, 0.015],
		["Ex5", (1.08 * 72.4) / 55, 1.42],
		["Ex6 V", 12 - 1.2, 10.8],
		["Ex6 R", (10.8 - 6) / (1.5 - 4.8 / 6), 6.9],
		["Ex6 P", 4.8 * 0.7, 3.4, 0.015],
		["Ex7 reading", (9 * 4) / 6 - (9 * 1.5) / 4.5, 3.0],
		["Ex7 R", (3 * 4) / 2, 6.0],
		["Ex8 I", 10 / (1 + 2 * 4.5), 1.0],
		["Ex8 junction", 6 - 4.5 + (4 - 4.5), 1.0],
		["Ex9 P1", (6 / 3) ** 2 * 1, 4.0],
		["Ex9 P2", (6 / 4) ** 2 * 2, 4.5],
		["Ex9 P4", (6 / 6) ** 2 * 4, 4.0],
		["Ex9 eff", (4 / 6) * 100, 67],
		["Ex10", (50 / 150) * 12, 4.0],
		["Quick terminal", 9 - 2 * 0.5, 8.0],
		["Quick divider", (2 / 3) * 6, 4.0],
		["P3", 0.6 / 1.2, 0.5],
		["P4", 1 / (1 / 8 - 1 / 20), 13, 0.03],
		["P5", (84 / 120) * 1.8, 1.26],
		["P7", 6 / (4.8 + 4 * 0.3), 1.0],
		["P9 r", (0.6 * 7.2 - 4) / 0.4, 0.8],
		["P9 E", 4 + 0.8, 4.8],
		["P9 cross", (4 + 0.8) / (7.2 + 0.8), 0.6],
		...examples.map((x) => [`marks: ${x.title}`, (x.steps.join("").match(/class="mk">[^<]*/g) ?? []).join(" ").match(/[ABCM]1/g).length, x.marks]),
	],
};
