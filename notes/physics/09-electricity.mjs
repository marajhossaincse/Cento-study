import { arrow, C, circle, comp, def, derive, dim, dot, ellipse, experiment, fig, figs, key, law, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const e = 1.6e-19;
const nCu = 8.5e28;
const areaD = (d) => (Math.PI * d * d) / 4;

// ---------- figures ----------

const electron = (x, y, r = 7) => circle(x, y, r, { fill: C.fillBlue, c: C.blue, w: 1.6 }) + line(x - 3, y, x + 3, y, { c: C.blue, w: 1.6 });

/** A wire drawn as a cylinder lying along x. */
const wire = (x, y, w, h, rx = 13) =>
	path(`M${x} ${y}L${x + w} ${y}A${rx} ${h / 2} 0 0 1 ${x + w} ${y + h}L${x} ${y + h}`, { fill: C.fillGrey, c: C.grey }) + ellipse(x, y + h / 2, rx, h / 2, { fill: "#fff", c: C.grey });

const spots = [[95, 66], [150, 98], [178, 60], [232, 84], [268, 114], [300, 62], [352, 96], [398, 66], [430, 106], [478, 76], [122, 118], [205, 122], [372, 126], [505, 116]];
const cover = svg(
	620, 176,
	wire(60, 44, 490, 92, 18),
	spots.map(([x, y]) => electron(x, y) + arrow(x - 9, y, x - 25, y, { c: C.blue, w: 1.5, head: 6 })),
	arrow(230, 22, 390, 22, { c: C.orange, w: 2.8, head: 11 }),
	T(222, 26, "conventional current", { a: "end", c: C.orange }),
	T(306, 162, "electrons drift the other way, at a fraction of a millimetre per second", { c: C.blue }),
);

const driftFig = svg(
	460, 196,
	wire(70, 50, 300, 74, 15),
	path("M190 50A15 37 0 0 1 190 124", { c: C.orange, dash: true }), path("M190 50A15 37 0 0 0 190 124", { c: C.orange, dash: true }),
	path("M310 50A15 37 0 0 1 310 124", { c: C.orange, dash: true }), path("M310 50A15 37 0 0 0 310 124", { c: C.orange, dash: true }),
	[[222, 72], [252, 104], [282, 74], [230, 106], [262, 82], [292, 100]].map(([x, y]) => electron(x, y, 6)),
	dim(190, 146, 310, 146, R`v\,\Delta t`, { dy: 14 }),
	arrow(110, 87, 150, 87, { c: C.blue }), M(130, 72, "v", { c: C.blue }),
	T(30, 34, "area A", { a: "start" }), line(56, 40, 66, 66, { c: C.grey, w: 1 }),
	T(400, 78, "n carriers", { a: "start" }), T(400, 95, "per unit", { a: "start" }), T(400, 112, "volume", { a: "start" }),
	line(396, 90, 296, 90, { c: C.light, w: 1 }),
);

const pdFig = svg(
	450, 190,
	line(30, 90, 66, 90), line(94, 90, 150, 90), line(300, 90, 356, 90), line(384, 90, 420, 90), rect(150, 68, 150, 44, { fill: C.fillOrange }),
	T(225, 95, "component"),
	circle(80, 90, 14, { fill: C.fillBlue, c: C.blue }), T(80, 95, "1 C", { size: 12, c: C.blue }), arrow(100, 74, 134, 74, { c: C.blue }),
	circle(370, 90, 14, { fill: "#fff", c: C.blue }), T(370, 95, "1 C", { size: 12, c: C.blue }), arrow(390, 74, 424, 74, { c: C.blue }),
	arrow(225, 64, 225, 26, { c: C.orange, w: 2.8 }), T(240, 34, "6 J of heat and light out", { a: "start", c: C.orange }),
	T(80, 132, "arrives with energy"), T(370, 132, "leaves with 6 J less"),
	T(225, 172, "so the p.d. across the component is 6 J per coulomb = 6 V", { b: true }),
);

const ivCircuit = svg(
	330, 236,
	line(40, 40, 40, 200), comp("battery", 40, 40, 170, 40), comp("variable", 170, 40, 290, 40), line(290, 40, 290, 130), line(40, 130, 40, 130),
	comp("ammeter", 40, 130, 130, 130), comp("box", 130, 130, 230, 130), line(230, 130, 290, 130),
	line(130, 130, 130, 200), line(230, 130, 230, 200), comp("voltmeter", 130, 200, 230, 200), dot(130, 130, 3), dot(230, 130, 3),
	rect(36, 131, 8, 72, { c: "none", fill: "#fff", w: 0 }),
	T(180, 108, "component", { size: 12.5 }),
);

const ohmicIV = plot({
	w: 250, h: 220, left: 30, x: [-3, 3], y: [-3, 3], xl: "V", yl: "I",
	curves: [{ f: (v) => 0.85 * v, from: -2.8, to: 2.8 }],
});
const lampIV = plot({
	w: 250, h: 220, left: 30, x: [-3, 3], y: [-3, 3], xl: "V", yl: "I",
	curves: [{ f: (v) => (2.6 * v) / (0.9 + Math.abs(v) * 0.75), from: -2.8, to: 2.8, c: C.orange }],
});
const diodeIV = plot({
	w: 250, h: 220, left: 30, x: [-1.2, 1.2], y: [-3, 3], xl: "V", yl: "I", xt: [[0.6, R`\approx 0.6\,\text{V}`]],
	curves: [{ f: (v) => 0.02 * (Math.exp(v / 0.145) - 1), from: -1.1, to: 0.72, c: C.purple }],
});

const gradFig = plot({
	w: 400, h: 240, x: [0, 12], y: [0, 2.4], xl: R`V\,/\,\text{V}`, yl: R`I\,/\,\text{A}`, xt: [3, 6, 9, 12], yt: [0.5, 1, 1.5, 2], grid: true,
	curves: [{ f: (v) => v / (2 + v / 3), c: C.blue }],
	lines: [{ from: [0, 0], to: [12, 2], c: C.orange }, { from: [2, 2 - 10 / 18], to: [12, 2], c: C.purple }],
	points: [{ at: [12, 2], label: "P", dx: -4, dy: -14 }],
	texts: [{ at: [8.4, 0.7], s: "use the dashed line: R = V ÷ I", a: "middle", c: C.orange }, { at: [3.6, 1.8], s: "not the tangent", a: "middle", c: C.purple }],
});

const rFig = svg(
	440, 150,
	wire(80, 46, 270, 50, 11), dim(80, 118, 350, 118, "L", { dy: 14 }),
	T(38, 34, "area A"), line(48, 40, 74, 62, { c: C.grey, w: 1 }),
	arrow(24, 71, 62, 71, { c: C.orange }), M(34, 90, "I", { c: C.orange }), arrow(366, 71, 408, 71, { c: C.orange }),
	M(215, 71, R`\rho`, { size: 18 }),
);

const resRig = svg(
	440, 232,
	line(40, 34, 40, 150), comp("cell", 40, 34, 150, 34), comp("switchClosed", 150, 34, 240, 34), comp("ammeter", 240, 34, 400, 34), line(400, 34, 400, 150),
	line(40, 150, 300, 150, { w: 3, c: C.orange }), line(300, 150, 372, 150, { w: 3, c: C.orange }), arrow(400, 110, 300, 146, { c: C.ink }),
	rect(40, 158, 332, 12, { fill: C.fillGrey, c: C.grey, w: 1 }), T(206, 188, "metre rule", { c: C.grey, size: 12.5 }),
	line(40, 90, 120, 90), comp("voltmeter", 100, 90, 230, 90), line(230, 90, 340, 90), line(340, 90, 340, 131),
	dot(40, 90, 3), dot(340, 131, 3),
	dim(40, 210, 300, 210, "L", { dy: 13 }), T(385, 165, "test wire", { c: C.orange, a: "start", size: 12.5 }), T(352, 96, "clip", { a: "start", size: 12.5 }),
);
const resGraph = plot({
	w: 300, h: 220, x: [0, 1], y: [0, 6], xl: R`L\,/\,\text{m}`, yl: R`R\,/\,\Omega`, xt: [0.25, 0.5, 0.75, 1], yt: [2, 4, 6], grid: true,
	curves: [{ f: (x) => 5.2 * x }],
	points: [0.2, 0.4, 0.6, 0.8, 0.95].map((x, i) => ({ at: [x, 5.2 * x + [0.08, -0.09, 0.07, 0.05, -0.08][i]], cross: true, c: C.orange })),
	texts: [{ at: [0.36, 4.2], m: R`\text{gradient}=\dfrac{\rho}{A}` }],
});

const thermFig = plot({
	w: 300, h: 210, x: [0, 100], y: [0, 5], xl: R`\text{temperature}\,/\,^\circ\text{C}`, yl: "R", xt: [50, 100],
	curves: [{ f: (t) => 4.5 * Math.exp(-t / 32) + 0.15, c: C.orange }],
});
const ldrFig = plot({
	w: 300, h: 210, x: [0, 10], y: [0, 5], xl: R`\text{light intensity}`, yl: "R",
	curves: [{ f: (x) => 4.4 / (1 + 0.95 * x) + 0.1, c: C.teal }],
});

const stretchFig = svg(
	430, 172,
	wire(60, 22, 180, 40, 9), dim(60, 78, 240, 78, "L", { dy: -8, dx: 0 }),
	wire(60, 98, 270, 27, 7), dim(60, 140, 330, 140, "1.5L", { dy: 13 }),
	T(264, 46, "before", { a: "start" }), T(350, 116, "after", { a: "start" }),
);

const seriesWires = svg(
	440, 120,
	line(20, 60, 60, 60), wire(60, 48, 140, 24, 6), wire(206, 36, 150, 48, 11), line(367, 60, 420, 60),
	arrow(20, 60, 46, 60, { c: C.orange }), M(32, 42, "I", { c: C.orange }),
	T(130, 32, "X, diameter d"), T(286, 26, "Y, diameter 2d"),
);

const blockFig = svg(
	330, 190,
	poly([[70, 80], [230, 80], [230, 150], [70, 150]], { close: true, fill: C.fillBlue }),
	poly([[70, 80], [118, 42], [278, 42], [230, 80]], { close: true, fill: "#eef4fc" }),
	poly([[230, 80], [278, 42], [278, 112], [230, 150]], { close: true, fill: "#c9daf3" }),
	dim(70, 166, 230, 166, R`5.0\,\text{cm}`, { dy: 13 }), dim(56, 80, 56, 150, R`2.0\,\text{cm}`, { dx: -28, dy: 0 }), dim(240, 158, 288, 120, R`3.0\,\text{cm}`, { dx: 34, dy: 6 }),
);

const taperFig = svg(
	440, 120,
	path("M80 24L360 44A6 16 0 0 1 360 76L80 96", { fill: C.fillGrey, c: C.grey }), ellipse(80, 60, 11, 36, { fill: "#fff", c: C.grey }),
	arrow(22, 60, 64, 60, { c: C.orange }), M(36, 42, R`4.0\,\text{A}`, { c: C.orange }), arrow(376, 60, 416, 60, { c: C.orange }),
	T(80, 114, "2.0 mm diameter"), T(360, 98, "1.0 mm diameter"),
);
const taperGraph = plot({
	w: 330, h: 210, x: [0, 0.5], y: [0, 4], xl: R`\text{distance}\,/\,\text{m}`, yl: R`v\,/\,10^{-4}\,\text{m s}^{-1}`, xt: [0.25, 0.5], yt: [1, 2, 3, 4], grid: true,
	curves: [{ f: (x) => (4 / (areaD(2e-3 - 2e-3 * x) * nCu * e)) * 1e4 }],
});

// ---------- numbers ----------

const ex3A = areaD(1.2e-3);
const ex3v = 3.0 / (ex3A * nCu * e);
const ex4rho = ((2.4 / 0.37) * areaD(0.38e-3)) / 1.5;
const ex10R = 230 ** 2 / 1200;

const examples = [
	{
		level: "easy", title: "Charging a phone", marks: 3,
		q: "<p>A phone battery is charged with a constant current of 2.0 A for 45 minutes. Calculate (a) the charge that flows and (b) the number of electrons that pass a point in the cable.</p>",
		steps: [
			R`${mk("C1")}(a) Convert the time to seconds: \(t = 45 \times 60 = 2700\ \text{s}\). Use \(Q = It\).`,
			R`${mk("A1")}\(Q = 2.0 \times 2700 = 5400\ \text{C}\).`,
			R`${mk("A1")}(b) Each electron carries \(1.60\times10^{-19}\ \text{C}\), so \(N = \dfrac{5400}{1.60\times10^{-19}} = 3.4\times10^{22}\).`,
		],
		answer: R`(a) 5400 C (b) \(3.4\times10^{22}\)`,
	},
	{
		level: "easy", title: "A kettle", marks: 4,
		q: "<p>A kettle is rated at 2.3 kW when connected to a 230 V supply. Calculate (a) the current, (b) the resistance of the element, and (c) the energy transferred in 3.0 minutes.</p>",
		steps: [
			R`${mk("A1")}(a) \(I = \dfrac{P}{V} = \dfrac{2300}{230} = 10\ \text{A}\).`,
			R`${mk("A1")}(b) \(R = \dfrac{V}{I} = \dfrac{230}{10} = 23\ \Omega\).`,
			R`${mk("C1 A1")}(c) \(W = Pt = 2300 \times 180 = 4.1\times10^{5}\ \text{J}\).`,
		],
		answer: R`(a) 10 A (b) 23 Ω (c) \(4.1\times10^{5}\) J`,
	},
	{
		level: "standard", title: "How slow is a drifting electron?", marks: 5,
		q: R`<p>A copper wire of diameter 1.2 mm carries a current of 3.0 A. The number density of free electrons in copper is \(8.5\times10^{28}\ \text{m}^{-3}\). Calculate (a) the average drift speed of the electrons and (b) the time, in hours, for an electron to drift along 2.0 m of this wire.</p>`,
		steps: [
			R`${mk("C1")}Halve the diameter first: \(A = \pi(0.60\times10^{-3})^2 = 1.13\times10^{-6}\ \text{m}^2\).`,
			R`${mk("C1")}Rearrange \(I = Anvq\): \(v = \dfrac{I}{Anq} = \dfrac{3.0}{(1.13\times10^{-6})(8.5\times10^{28})(1.60\times10^{-19})}\).`,
			R`${mk("A1")}\(v = 2.0\times10^{-4}\ \text{m s}^{-1}\) (0.20 mm per second).`,
			R`${mk("C1 A1")}(b) \(t = \dfrac{2.0}{1.95\times10^{-4}} = 1.03\times10^{4}\ \text{s} = 2.9\ \text{hours}\).`,
		],
		answer: R`(a) \(2.0\times10^{-4}\ \text{m s}^{-1}\) (b) 2.9 hours`,
		note: "The lamp still lights at once, because every free electron in the circuit starts to drift at almost the same moment.",
	},
	{
		level: "standard", title: "Identifying a wire", marks: 4,
		q: "<p>A wire of length 1.50 m and diameter 0.38 mm has a p.d. of 2.4 V across it and a current of 0.37 A in it. Calculate the resistivity of the metal.</p>",
		steps: [
			R`${mk("C1")}\(R = \dfrac{V}{I} = \dfrac{2.4}{0.37} = 6.49\ \Omega\).`,
			R`${mk("C1")}\(A = \pi(0.19\times10^{-3})^2 = 1.134\times10^{-7}\ \text{m}^2\).`,
			R`${mk("C1")}\(\rho = \dfrac{RA}{L} = \dfrac{6.49 \times 1.134\times10^{-7}}{1.50}\).`,
			R`${mk("A1")}\(\rho = 4.9\times10^{-7}\ \Omega\,\text{m}\).`,
		],
		answer: R`\(4.9\times10^{-7}\ \Omega\,\text{m}\)`,
		note: R`The unit is the ohm metre, \(\Omega\,\text{m}\). Writing \(\Omega\,\text{m}^{-1}\) is a common slip.`,
	},
	{
		level: "standard", title: "Reading a lamp's characteristic", marks: 6,
		q: `<p>The graph shows the <i>I</i>–<i>V</i> characteristic of a filament lamp.</p>${fig(
			plot({
				w: 400, h: 230, x: [0, 12], y: [0, 2.4], xl: R`V\,/\,\text{V}`, yl: R`I\,/\,\text{A}`, xt: [3, 6, 9, 12], yt: [0.5, 1, 1.5, 2], grid: true,
				curves: [{ f: (v) => v / (2 + v / 3) }],
			}),
			"",
			56,
		)}<p>(a) Determine the resistance of the lamp at 3.0 V and at 12 V. (b) Explain the difference. (c) Calculate the power of the lamp at 12 V.</p>`,
		steps: [
			R`${mk("C1")}(a) Read the current at each p.d., then use \(R = V/I\). At 3.0 V, \(I = 1.0\ \text{A}\), so \(R = 3.0\ \Omega\).`,
			R`${mk("A1")}At 12 V, \(I = 2.0\ \text{A}\), so \(R = 6.0\ \Omega\).`,
			`${mk("B1")}(b) At the higher p.d. the current is larger, so the temperature of the filament is higher.`,
			`${mk("B1")}The resistance of a metal increases as its temperature increases.`,
			R`${mk("C1 A1")}(c) \(P = VI = 12 \times 2.0 = 24\ \text{W}\).`,
		],
		answer: "(a) 3.0 Ω and 6.0 Ω (b) hotter filament, higher resistance (c) 24 W",
	},
	{
		level: "hard", title: "Stretching a wire", marks: 5,
		q: `<p>A metal wire has resistance 4.0 Ω. It is stretched uniformly until its length is 1.5 times the original. Its volume and resistivity do not change.</p>${fig(stretchFig, "", 56)}<p>(a) Calculate the new resistance. (b) The same p.d. is applied across the wire before and after stretching. Determine the ratio (drift speed after) ÷ (drift speed before).</p>`,
		steps: [
			R`${mk("C1")}(a) Volume \(= AL\) is constant, so if \(L\) becomes \(1.5L\), \(A\) becomes \(\dfrac{A}{1.5}\).`,
			R`${mk("C1")}\(R = \dfrac{\rho L}{A}\) is therefore multiplied by \(1.5 \times 1.5 = 2.25\).`,
			R`${mk("A1")}New resistance \(= 2.25 \times 4.0 = 9.0\ \Omega\).`,
			R`${mk("C1")}(b) With the same p.d., the current is divided by 2.25. From \(v = \dfrac{I}{Anq}\), the ratio is \(\dfrac{1/2.25}{1/1.5}\).`,
			R`${mk("A1")}Ratio \(= 0.67\).`,
		],
		answer: "(a) 9.0 Ω (b) 0.67",
		note: "Stretching always changes two things. Forgetting that the area shrinks gives 6.0 Ω, which is the trap.",
	},
	{
		level: "hard", title: "Thin meets thick", marks: 6,
		q: `<p>Wires X and Y are made of the same metal and have equal lengths. Y has twice the diameter of X. They are joined in series with a total p.d. of 10 V across them.</p>${fig(seriesWires, "", 58)}<p>Determine (a) the ratio of drift speeds, X to Y, (b) the p.d. across each wire, and (c) the ratio of the powers dissipated, X to Y.</p>`,
		steps: [
			`${mk("B1")}In series the current is the same in both wires.`,
			R`${mk("C1 A1")}(a) \(v = \dfrac{I}{Anq}\), so \(v \propto \dfrac{1}{A}\). Doubling the diameter makes the area 4 times larger, so \(v_X : v_Y = 4 : 1\).`,
			R`${mk("C1")}(b) \(R = \rho L/A\), so \(R_X = 4R_Y\). The p.d.s are in the ratio of the resistances.`,
			R`${mk("A1")}\(V_X = \tfrac45 \times 10 = 8.0\ \text{V}\) and \(V_Y = 2.0\ \text{V}\).`,
			R`${mk("A1")}(c) \(P = I^2R\) with the same \(I\), so \(P_X : P_Y = 4 : 1\).`,
		],
		answer: "(a) 4 (b) 8.0 V across X, 2.0 V across Y (c) 4",
	},
	{
		level: "hard", title: "Which way through the block?", marks: 4,
		q: R`<p>A solid block of a carbon composite has resistivity \(3.5\times10^{-5}\ \Omega\,\text{m}\). A current can be passed between any pair of opposite faces.</p>${fig(blockFig, "", 46)}<p>Calculate the largest and the smallest resistance the block can have.</p>`,
		steps: [
			R`${mk("C1")}\(R = \rho L/A\). The largest value needs the longest path and the smallest area: \(L = 5.0\ \text{cm}\), \(A = 2.0 \times 3.0 = 6.0\ \text{cm}^2 = 6.0\times10^{-4}\ \text{m}^2\).`,
			R`${mk("A1")}\(R_\text{max} = \dfrac{3.5\times10^{-5} \times 0.050}{6.0\times10^{-4}} = 2.9\times10^{-3}\ \Omega\).`,
			R`${mk("C1")}The smallest value needs the shortest path and the largest area: \(L = 2.0\ \text{cm}\), \(A = 5.0 \times 3.0 = 15\ \text{cm}^2 = 1.5\times10^{-3}\ \text{m}^2\).`,
			R`${mk("A1")}\(R_\text{min} = \dfrac{3.5\times10^{-5} \times 0.020}{1.5\times10^{-3}} = 4.7\times10^{-4}\ \Omega\).`,
		],
		answer: R`\(2.9\times10^{-3}\ \Omega\) and \(4.7\times10^{-4}\ \Omega\)`,
		note: R`\(1\ \text{cm}^2 = 10^{-4}\ \text{m}^2\), not \(10^{-2}\). \(L\) is always measured along the direction of the current.`,
	},
	{
		level: "critical", title: "A tapered wire", marks: 7,
		q: R`<p>A copper wire of length 0.50 m tapers steadily from a diameter of 2.0 mm to a diameter of 1.0 mm. The current is 4.0 A and \(n = 8.5\times10^{28}\ \text{m}^{-3}\).</p>${fig(taperFig, "Not to scale.", 58)}<p>(a) Calculate the drift speed at each end. (b) Sketch how the drift speed varies along the wire, starting from the wide end. (c) Explain, without calculating it, why the resistance of the wire is less than that of a uniform wire of diameter 1.0 mm with the same length.</p>`,
		steps: [
			`${mk("B1")}(a) The current is the same at every point along the wire, because charge is conserved.`,
			R`${mk("C1")}Wide end: \(A = \pi(1.0\times10^{-3})^2 = 3.14\times10^{-6}\ \text{m}^2\), so \(v = \dfrac{4.0}{(3.14\times10^{-6})(8.5\times10^{28})(1.60\times10^{-19})}\).`,
			R`${mk("A1")}\(v = 9.4\times10^{-5}\ \text{m s}^{-1}\).`,
			R`${mk("A1")}Narrow end: half the diameter, a quarter of the area, so 4 times the speed: \(v = 3.7\times10^{-4}\ \text{m s}^{-1}\).`,
			`${mk("B1 B1")}(b) Starts at a non-zero value; curves upwards with an increasing gradient.${fig(taperGraph, "Drift speed is proportional to 1/<i>d</i><sup>2</sup>, so it rises faster and faster as the wire narrows.", 52)}`,
			R`${mk("B1")}(c) Everywhere except the narrow end, the tapered wire has a larger area. Resistance is proportional to \(1/A\), so each short length has a smaller resistance than the same length of the 1.0 mm wire.`,
		],
		answer: R`(a) \(9.4\times10^{-5}\) and \(3.7\times10^{-4}\ \text{m s}^{-1}\) (c) its area is larger along its length`,
	},
	{
		level: "critical", title: "Designing a heater", marks: 7,
		q: R`<p>A 1.2 kW heater for a 230 V supply is to be made from nichrome wire of diameter 0.50 mm. The resistivity of nichrome at the working temperature is \(1.1\times10^{-6}\ \Omega\,\text{m}\). (a) Calculate the length of wire needed. (b) The supply voltage falls by 5.0%. Assuming that the resistance stays constant, calculate the percentage fall in power. (c) In practice the resistance of nichrome rises slightly with temperature. State and explain how the actual fall in power compares with your answer to (b).</p>`,
		steps: [
			R`${mk("C1")}(a) \(R = \dfrac{V^2}{P} = \dfrac{230^2}{1200} = 44.1\ \Omega\).`,
			R`${mk("C1")}\(L = \dfrac{RA}{\rho}\) with \(A = \pi(0.25\times10^{-3})^2 = 1.963\times10^{-7}\ \text{m}^2\).`,
			R`${mk("A1")}\(L = \dfrac{44.1 \times 1.963\times10^{-7}}{1.1\times10^{-6}} = 7.9\ \text{m}\).`,
			R`${mk("C1")}(b) With \(R\) constant, \(P \propto V^2\), so the power becomes \(0.950^2 = 0.9025\) of its original value.`,
			R`${mk("A1")}The power falls by 9.8%.`,
			`${mk("B1")}(c) Less power means the wire is cooler, so its resistance is slightly lower than before.`,
			R`${mk("B1")}Since \(P = V^2/R\), the power is slightly higher than predicted, so the fall is slightly less than 9.8%.`,
		],
		answer: "(a) 7.9 m (b) 9.8% (c) slightly less",
		note: R`Use \(P = V^2/R\) when the p.d. is fixed and \(P = I^2R\) when the current is fixed. Choosing the wrong one reverses your conclusion.`,
	},
];

export default {
	num: 9,
	code: "AS",
	name: "Electricity",
	papers: "Papers 1 and 2",
	hook: "What is really moving in a wire, what a volt measures, and why some materials let charge through more easily than others.",
	cover,
	learn: [
		"explain current as a flow of quantised charge, and use Q = It",
		"use I = Anvq to find drift speeds",
		"define potential difference and resistance, and choose the right power formula",
		"sketch and explain three I–V characteristics, and state Ohm's law",
		"use resistivity to link a wire's resistance to its shape and material",
		"describe how LDRs and thermistors respond",
	],
	need: ["Standard form and prefixes such as m, k, M and μ", "Area of a circle from its diameter", "Series and parallel circuits at IGCSE level"],

	body: R`
<h2>Charge and current</h2>
<p>An <b>electric current</b> is a flow of charge carriers. In a metal the carriers are free electrons. In a salt solution they are positive and negative ions. Whatever they are, we measure how much charge passes a point each second.</p>
${def("Electric current", "<p>The rate of flow of charge. (The March 2026 examiner report warns against “number of particles per unit time”: it is the <b>charge</b> that counts.)</p>")}
\[ I = \frac{Q}{t} \qquad\Longleftrightarrow\qquad Q = It \]
<p>Current is measured in amperes (A) and charge in coulombs (C). One coulomb is the charge that passes a point in one second when the current is one ampere.</p>
<h3>Charge comes in lumps</h3>
<p>The charge on a carrier is <b>quantised</b>: it can only be a whole-number multiple of the elementary charge \(e = 1.60\times10^{-19}\ \text{C}\). An electron carries \(-e\), a proton \(+e\), and an ion such as \(\text{Cu}^{2+}\) carries \(+2e\). No free particle is ever found with, say, \(2.0\times10^{-19}\ \text{C}\).</p>
<p>So the number of carriers \(N\) that make up a charge \(Q\) is \(N = \dfrac{Q}{e}\) when each carries one elementary charge.</p>
${quick(R`A drop of oil is said to carry a charge of \(5.6\times10^{-19}\ \text{C}\). Is this possible?`, R`No. \(5.6\times10^{-19} \div 1.60\times10^{-19} = 3.5\), which is not a whole number.`)}
<h3>Which way does it go?</h3>
<p><b>Conventional current</b> points the way positive charge would move: from the positive terminal round to the negative terminal. Electrons are negative, so in a metal they drift the opposite way. Every circuit rule uses the conventional direction.</p>

<h2>Drift speed: I = Anvq</h2>
${story("A crowded corridor", "<p>Free electrons in a metal rush about at enormous random speeds, bouncing off the vibrating ions, but they get nowhere on average. Connect a battery and a very slow drift is added on top, like a packed crowd shuffling along a corridor while everyone in it jostles about. The current depends on that slow shuffle, and on how many people there are.</p>")}
${fig(driftFig, R`In a time \(\Delta t\), every carrier within a distance \(v\,\Delta t\) of a cross-section passes through it.`, 66)}
${derive("I = Anvq", [
	R`In time \(\Delta t\) the carriers move a distance \(v\,\Delta t\), so those in a volume \(A v\,\Delta t\) pass through the cross-section.`,
	R`There are \(n\) carriers per unit volume, so the number passing is \(nAv\,\Delta t\).`,
	R`Each has charge \(q\), so the charge passing is \(\Delta Q = nAvq\,\Delta t\).`,
	R`Current is charge per unit time: \(I = \dfrac{\Delta Q}{\Delta t} = Anvq\).`,
])}
<p>Here \(A\) is the cross-sectional area, \(n\) is the <b>number density</b> of charge carriers (number per unit volume, in \(\text{m}^{-3}\)), \(v\) is the average drift speed and \(q\) is the charge on each carrier.</p>
${table(
	["Material", R`Typical \(n\,/\,\text{m}^{-3}\)`, "What it means"],
	[
		["Metal (copper)", R`about \(10^{29}\)`, "huge supply of carriers, so tiny drift speeds"],
		["Semiconductor", "far smaller", "for the same current and area, carriers must drift much faster"],
		["Insulator", "almost none", "practically no current"],
	],
)}
${key("What changes when a wire gets narrower", R`<p>In a series circuit \(I\) is the same everywhere. If the area halves, the drift speed doubles, like water speeding up in a narrow section of a hose. \(n\) and \(q\) depend only on the material.</p>`)}
${trap("Number density is not number", R`<p>If a question gives the <b>total</b> number of free electrons \(N\) in a wire, divide by the volume first: \(n = \dfrac{N}{AL}\).</p>`)}

<h2>Potential difference</h2>
<p>As charge passes through a lamp, electrical energy is transferred to heat and light. The <b>potential difference</b> (p.d.) tells you how much energy each coulomb hands over.</p>
${def("Potential difference across a component", "<p>The energy transferred per unit charge (from electrical to other forms).</p>")}
\[ V = \frac{W}{Q} \qquad\text{so}\qquad 1\ \text{V} = 1\ \text{J C}^{-1} \]
${fig(pdFig, "A potential difference is always between two points: here, the two ends of the component.", 66)}
${trap("P.d. is across, current is in", "<p>Write “the p.d. <b>across</b> the lamp” and “the current <b>in</b> the lamp”. A p.d. does not flow through anything.</p>")}

<h2>Electrical power</h2>
<p>Power is energy transferred per unit time. Combine \(W = VQ\) with \(Q = It\):</p>
\[ P = \frac{W}{t} = \frac{VQ}{t} = VI \]
<p>Now put in \(V = IR\), or \(I = V/R\), to get the other two forms:</p>
\[ P = I^2R \qquad\qquad P = \frac{V^2}{R} \]
${table(
	["Use", "When"],
	[
		[R`\(P = VI\)`, "you know the p.d. across and the current in that same component"],
		[R`\(P = I^2R\)`, "the current is the same (components in series)"],
		[R`\(P = V^2/R\)`, "the p.d. is the same (components in parallel, or connected to a fixed supply)"],
	],
)}
<p>So a larger resistance dissipates <b>more</b> power in series but <b>less</b> power in parallel. Both facts come from the table above.</p>
<p>The energy transferred in a time \(t\) is \(W = Pt = VIt\).</p>
${quick("Two resistors, 10 Ω and 20 Ω, are in series. Which gets hotter?", R`The 20 Ω. The current is the same, and \(P = I^2R\).`)}

<h2>Resistance and I–V characteristics</h2>
${def("Resistance", R`<p>The ratio of the potential difference across a component to the current in it: \(R = \dfrac{V}{I}\).</p>`)}
<p>One ohm is one volt per ampere. This definition works for every component, whether or not its resistance is constant.</p>
${law("Ohm's law", "<p>The current in a conductor is directly proportional to the potential difference across it, <b>provided that its temperature remains constant</b>.</p>")}
<p>That is a two-mark statement. The second mark is for the temperature.</p>
<h3>Measuring a characteristic</h3>
${fig(ivCircuit, "Ammeter in series, voltmeter in parallel with the component. Change the variable resistor to get a set of readings, then reverse the battery for negative values.", 46)}
<h3>The three you must be able to sketch</h3>
${figs([
	[ohmicIV, "<b>Metal at constant temperature.</b> Straight line through the origin: constant resistance."],
	[lampIV, "<b>Filament lamp.</b> Curves towards the <i>V</i> axis: resistance rises."],
	[diodeIV, "<b>Semiconductor diode.</b> Almost no current until about 0.6 V forwards, then a steep rise."],
])}
<p>The first two are symmetrical: reversing the p.d. just reverses the current. The diode is not. In the reverse direction its resistance is very high and the current is practically zero.</p>
<h3>Why the lamp curves</h3>
<ol>
<li>As the p.d. increases, the current increases, so more power is dissipated in the filament.</li>
<li>The <b>temperature</b> of the filament rises.</li>
<li>The metal ions vibrate with larger amplitude, so the free electrons collide with them more often.</li>
<li>The <b>resistance</b> increases, so the ratio \(V/I\) gets larger and the curve bends over.</li>
</ol>
${trap("Resistance is not one over the gradient", R`<p>For a curved graph, read \(V\) and \(I\) at the point and divide. The gradient of the tangent gives the wrong value.</p>`)}
${fig(gradFig, R`At P the resistance is \(12 \div 2.0 = 6.0\ \Omega\). The dashed line from the origin has the right ratio. The tangent does not.`, 58)}
${tip("Check which way round the axes are", R`<p>In March 2026 many Paper 1 candidates recognised the lamp's S-shape without noticing that the graph was \(V\) against \(I\). With the axes swapped, a lamp curves the other way: it gets <b>steeper</b>.</p>`)}

<h2>Resistivity</h2>
<p>Resistance belongs to an <b>object</b>. Resistivity belongs to a <b>material</b>. A long, thin wire has more resistance than a short, thick one of the same metal, because electrons have further to go through a narrower space.</p>
${fig(rFig, R`Double the length and the resistance doubles. Double the area and it halves.`, 58)}
\[ R = \frac{\rho L}{A} \]
<p>The constant \(\rho\) is the <b>resistivity</b>, measured in \(\Omega\,\text{m}\). At a given temperature it depends only on the material.</p>
${table(
	["Material at room temperature", R`Approximate resistivity / \(\Omega\,\text{m}\)`],
	[
		["Copper", R`\(1.7\times10^{-8}\)`],
		["Nichrome", R`\(1.1\times10^{-6}\)`],
		["Glass", R`more than \(10^{9}\)`],
	],
)}
${trap("Diameter, radius and area", R`<p>A micrometer gives the <b>diameter</b>. Use \(A = \pi\left(\dfrac{d}{2}\right)^2 = \dfrac{\pi d^2}{4}\). Since \(A \propto d^2\), doubling the diameter divides the resistance by <b>four</b>, not two.</p>`)}
${experiment("Measuring the resistivity of a metal wire", {
	setup: "The test wire is stretched along a metre rule in series with a cell, a switch and an ammeter. A voltmeter is connected across the length being tested.",
	method: [
		"Measure the diameter with a micrometer at several places and in different directions. Find the mean, and check for zero error.",
		"Set the movable clip to give a length <i>L</i>. Record the p.d. and the current.",
		R`Calculate \(R = V/I\) for at least six different lengths.`,
		R`Plot \(R\) against \(L\) and draw the line of best fit.`,
	],
	analysis: R`\(R = \dfrac{\rho}{A}L\), so the gradient is \(\dfrac{\rho}{A}\) and \(\rho = \text{gradient} \times A\).`,
	accuracy: "Keep the current small and switch off between readings, so that the wire does not warm up. Using the gradient removes the effect of any constant contact resistance.",
})}
${figs([
	[resRig, "Moving the clip changes the length <i>L</i> of wire in the circuit."],
	[resGraph, R`Gradient \(= \rho/A\).`],
])}

<h2>Thermistors and LDRs</h2>
<p>These components are made of semiconductors. Giving them energy releases more charge carriers, so their resistance <b>falls</b>.</p>
${figs([
	[thermFig, "<b>Thermistor</b> (negative temperature coefficient): resistance decreases as temperature increases."],
	[ldrFig, "<b>Light-dependent resistor</b>: resistance decreases as light intensity increases."],
])}
<p>Neither graph is a straight line and neither reaches zero. Both components are used as sensors, usually in a potential divider (topic 10).</p>
${key("Metals and thermistors do opposite things", R`<p>Heat a metal: \(n\) stays the same, but the ions vibrate more and get in the way, so \(R\) rises. Heat a thermistor: \(n\) increases a great deal, and this wins, so \(R\) falls.</p>`)}
${quick("Which component would you use to switch on a street light at dusk, and does its resistance rise or fall as night comes?", "An LDR. Its resistance rises as the light fades.")}
`,

	formulas: [
		{ tex: R`Q = It`, says: "Charge that flows in a time <i>t</i>", where: R`\(Q\) in C, \(I\) in A, \(t\) in s`, given: false },
		{ tex: R`I = Anvq`, says: "Current from the drift of charge carriers", where: R`\(A\) in \(\text{m}^2\), \(n\) in \(\text{m}^{-3}\), \(v\) in \(\text{m s}^{-1}\), \(q\) in C`, given: true },
		{ tex: R`V = \frac{W}{Q}`, says: "P.d. is energy transferred per unit charge", where: R`\(V\) in V, \(W\) in J`, given: false },
		{ tex: R`P = VI = I^2R = \frac{V^2}{R}`, says: "Electrical power", where: R`\(P\) in W, \(R\) in \(\Omega\)`, given: false },
		{ tex: R`V = IR`, says: "Definition of resistance, rearranged", where: "values for the same component at the same moment", given: false },
		{ tex: R`R = \frac{\rho L}{A}`, says: "Resistance from shape and material", where: R`\(\rho\) in \(\Omega\,\text{m}\), \(L\) in m`, given: false },
	],

	examples,

	exam: {
		intro: "<p>Electricity appears in Papers 1 and 2, often joined to a D.C. circuits question. Paper 2 questions tend to start with a definition, move through two or three short calculations on a wire, and finish with a “state and explain” about what happens when something changes.</p>",
		patterns: [
			["Define p.d. or resistance, or state Ohm's law", "Learn the wording. Ohm's law needs the constant temperature condition."],
			["Drift speed or number density in a wire", R`\(I = Anvq\). Convert mm<sup>2</sup> to m<sup>2</sup> with \(10^{-6}\).`],
			["Resistivity from a wire's dimensions, or a length or diameter from resistivity", R`Rearrange \(R = \rho L/A\) in symbols first. Check whether you have the radius or the diameter.`],
			["Compare two wires of different size", "Write each quantity as a ratio. Decide first whether current or p.d. is shared."],
			["A wire whose thickness changes along its length", R`Same current throughout, so \(v \propto 1/A\).`],
			["Sketch or interpret an <i>I</i>–<i>V</i> characteristic", "Through the origin. Show both quadrants if the axes do. Check which quantity is on which axis."],
		],
		wording: [
			["Define electric potential difference", "Energy transferred per unit charge."],
			["Define resistance", "The ratio of potential difference to current (potential difference per unit current)."],
			["State Ohm's law", "The current in a conductor is directly proportional to the potential difference across it, provided the temperature is constant."],
			["Explain why a lamp's resistance rises with p.d.", "As the p.d. increases the current increases, so the temperature of the filament increases, so its resistance increases."],
			["Explain why a calculated carrier charge cannot be right", R`It is not a whole-number multiple of \(1.60\times10^{-19}\ \text{C}\) (for example, it is smaller than \(e\)).`],
			["Say which of two series resistors dissipates more power", R`The current is the same in both, and \(P = I^2R\), so the one with the larger resistance.`],
		],
		mistakes: [
			"Using the diameter as the radius, or converting mm to m but forgetting to square the factor for area.",
			"Leaving time in minutes or hours in <i>Q</i> = <i>It</i>.",
			"Rearranging the resistivity formula wrongly. The March 2026 Paper 1 report says many candidates could not manage the algebra.",
			"Using the letter <i>r</i> for resistivity, then confusing it with radius or internal resistance. Write ρ.",
			"Stating Ohm's law as <i>V</i> = <i>IR</i>. That is the definition of resistance; the law is about proportionality at constant temperature.",
			"Finding the resistance from the gradient of a curved <i>I</i>–<i>V</i> graph.",
		],
	},

	practice: [
		{ level: "easy", q: "A torch battery supplies 0.25 A for 4.0 hours. Calculate the charge that flows.", a: R`\(Q = 0.25 \times 4.0 \times 3600 = 3600\ \text{C}\)` },
		{ level: "easy", q: "A charge of 40 C passes through a motor, transferring 480 J. Calculate the p.d. across the motor.", a: R`\(V = 480/40 = 12\ \text{V}\)` },
		{ level: "standard", q: R`A lamp is marked “12 V, 36 W”. Calculate its working current and resistance.`, a: R`\(I = 36/12 = 3.0\ \text{A}\); \(R = 12/3.0 = 4.0\ \Omega\)` },
		{ level: "standard", q: R`Calculate the resistance of 25 m of copper wire of cross-sectional area 1.5 mm<sup>2</sup>. The resistivity of copper is \(1.7\times10^{-8}\ \Omega\,\text{m}\).`, a: R`\(R = (1.7\times10^{-8}\times25)/(1.5\times10^{-6}) = 0.28\ \Omega\)` },
		{ level: "standard", q: R`A semiconductor strip has cross-sectional area 0.80 mm<sup>2</sup> and \(n = 5.0\times10^{22}\ \text{m}^{-3}\). The carriers each have charge \(e\). Calculate the drift speed when the current is 12 mA.`, a: R`\(v = \dfrac{0.012}{(0.80\times10^{-6})(5.0\times10^{22})(1.60\times10^{-19})} = 1.9\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "Sketch <i>V</i> against <i>I</i> (with <i>V</i> on the vertical axis) for a filament lamp, for positive values only.", a: "A curve through the origin whose gradient increases: it bends upwards, towards the <i>V</i> axis." },
		{ level: "hard", q: R`Wires P and Q are made of the same material. P has twice the length and three times the diameter of Q. Calculate the ratio \(R_P/R_Q\).`, a: R`\(\dfrac{2}{3^2} = 0.22\)` },
		{ level: "hard", q: R`A wire of length 0.80 m and cross-sectional area \(2.0\times10^{-7}\ \text{m}^2\) contains \(1.4\times10^{22}\) free electrons in total. Calculate the drift speed when the current is 1.5 A.`, a: R`\(n = \dfrac{1.4\times10^{22}}{(2.0\times10^{-7})(0.80)} = 8.75\times10^{28}\ \text{m}^{-3}\); \(v = 5.4\times10^{-4}\ \text{m s}^{-1}\)` },
		{ level: "critical", q: R`Two heaters are made from equal <b>volumes</b> of the same metal. Heater B's wire has half the diameter of heater A's. Both are connected to the same supply. Calculate the ratio (power of A) ÷ (power of B).`, a: R`Half the diameter gives a quarter of the area, and so 4 times the length. \(R_B = 16R_A\). At the same p.d. \(P \propto 1/R\), so the ratio is 16.` },
	],

	recap: [
		"Current is the rate of flow of charge. Charge is quantised in units of <i>e</i>.",
		R`\(I = Anvq\): in one circuit loop, a narrower section means a faster drift.`,
		"P.d. is energy transferred per unit charge. Resistance is the ratio of p.d. to current.",
		R`Same current: use \(P = I^2R\). Same p.d.: use \(P = V^2/R\).`,
		"Ohm's law: current is proportional to p.d. at constant temperature.",
		"Lamp: hotter, so more resistance. Thermistor: hotter, so less. LDR: brighter, so less.",
		R`\(R = \rho L/A\). Halve the diameter and the resistance goes up four times.`,
	],

	checks: [
		["Ex1 Q", 2 * 45 * 60, 5400],
		["Ex1 N", 5400 / e, 3.4e22, 0.02],
		["Ex2 I", 2300 / 230, 10],
		["Ex2 R", 230 ** 2 / 2300, 23],
		["Ex2 W", 2300 * 180, 4.1e5, 0.02],
		["Ex3 A", ex3A, 1.13e-6],
		["Ex3 v", ex3v, 1.95e-4],
		["Ex3 v 2sf", ex3v, 2.0e-4, 0.03],
		["Ex3 t", 2 / ex3v, 1.03e4],
		["Ex3 h", 2 / ex3v / 3600, 2.9, 0.02],
		["Ex4 R", 2.4 / 0.37, 6.49],
		["Ex4 A", areaD(0.38e-3), 1.134e-7],
		["Ex4 rho", ex4rho, 4.9e-7],
		["Ex5 I3", 3 / (2 + 1), 1.0],
		["Ex5 I12", 12 / (2 + 4), 2.0],
		["Ex5 P", 144 / 6, 24],
		["Ex6 R", 4 * 1.5 ** 2, 9.0],
		["Ex6 v", 1 / 1.5, 0.67],
		["Ex7 VX", (10 * 4) / 5, 8.0],
		["Ex8 max", (3.5e-5 * 0.05) / 6e-4, 2.9e-3],
		["Ex8 min", (3.5e-5 * 0.02) / 15e-4, 4.7e-4],
		["Ex9 wide", 4 / (areaD(2e-3) * nCu * e), 9.4e-5],
		["Ex9 narrow", 4 / (areaD(1e-3) * nCu * e), 3.7e-4, 0.015],
		["Ex10 R", ex10R, 44.1],
		["Ex10 L", (ex10R * areaD(0.5e-3)) / 1.1e-6, 7.9],
		["Ex10 fall", (1 - 0.95 ** 2) * 100, 9.8],
		["Quick drop", 5.6e-19 / e, 3.5],
		["P1", 0.25 * 4 * 3600, 3600],
		["P2", 480 / 40, 12],
		["P3", 144 / 36, 4.0],
		["P4", (1.7e-8 * 25) / 1.5e-6, 0.28, 0.02],
		["P5", 0.012 / (0.8e-6 * 5e22 * e), 1.9, 0.015],
		["P7", 2 / 9, 0.22, 0.015],
		["P8 n", 1.4e22 / (2e-7 * 0.8), 8.75e28],
		["P8 v", (1.5 * 0.8) / (1.4e22 * e), 5.4e-4],
		["P9", 4 * 4, 16],
		...examples.map((x) => [`marks: ${x.title}`, (x.steps.join("").match(/class="mk">[^<]*/g) ?? []).join(" ").match(/[ABCM]1/g).length, x.marks]),
	],
};
