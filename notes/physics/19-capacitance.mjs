import { arrow, C, circle, comp, curve, def, derive, dim, dot, experiment, fig, figs, key, line, M, mk, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const eps0 = 8.85e-12;

// ---------- figures ----------

const plusRow = (x, ys, c = C.orange) => ys.map((y) => line(x - 4, y, x + 4, y, { c, w: 1.7 }) + line(x, y - 4, x, y + 4, { c, w: 1.7 })).join("");
const minusRow = (x, ys, c = C.blue) => ys.map((y) => line(x - 4, y, x + 4, y, { c, w: 1.7 })).join("");

const cover = (() => {
	const ys = [44, 64, 84, 104, 124];
	return svg(
		620, 176,
		line(30, 84, 92, 84), rect(92, 32, 12, 104, { fill: C.fillOrange }), rect(196, 32, 12, 104, { fill: C.fillBlue }), line(208, 84, 268, 84),
		plusRow(82, ys.filter((y) => y !== 84)), minusRow(218, ys.filter((y) => y !== 84)),
		ys.map((y) => arrow(112, y, 188, y, { c: C.teal, w: 1.6, head: 8 })),
		T(150, 160, "charge separated, energy stored"),
		arrow(340, 136, 590, 136, { w: 1.5, head: 8 }), arrow(340, 136, 340, 26, { w: 1.5, head: 8 }),
		curve((x) => 136 - 92 * Math.exp(-(x - 340) / 62), 340, 578, { c: C.orange, w: 2.8 }),
		T(470, 160, "then released, quickly at first and slowly at the end"),
	);
})();

const plateFig = svg(
	330, 200,
	rect(116, 40, 12, 110, { fill: C.fillOrange }), rect(196, 40, 12, 110, { fill: C.fillBlue }), line(60, 95, 116, 95), line(208, 95, 264, 95),
	plusRow(105, [52, 72, 118, 138]), minusRow(220, [52, 72, 118, 138]),
	[56, 82, 108, 134].map((y) => arrow(133, y, 191, y, { c: C.teal, w: 1.5, head: 7 })),
	M(94, 28, "+Q", { c: C.orange }), M(230, 28, "-Q", { c: C.blue }), line(60, 95, 60, 178), line(264, 95, 264, 178), dim(64, 178, 260, 178, "V", { dy: 13 }),
);
const sphereFig = svg(
	330, 200,
	circle(165, 95, 44, { fill: C.fillOrange }),
	[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
		const a = (d * Math.PI) / 180;
		return arrow(165 + 50 * Math.cos(a), 95 + 50 * Math.sin(a), 165 + 84 * Math.cos(a), 95 + 84 * Math.sin(a), { c: C.teal, w: 1.5, head: 7 });
	}),
	line(165, 95, 196, 64, { c: C.grey, w: 1.2 }), M(172, 74, "r"), M(150, 112, "+Q", { c: C.orange }), dot(165, 95, 2.4),
	M(252, 30, R`V = \dfrac{Q}{4\pi\varepsilon_0 r}`, { a: "start", size: 13 }),
);

const parFig = svg(
	300, 200,
	comp("cell", 30, 34, 270, 34, { label: "V", off: 23 }), line(30, 34, 30, 134), line(270, 34, 270, 134), line(30, 134, 90, 134), line(210, 134, 270, 134),
	line(90, 100, 90, 168), line(210, 100, 210, 168), dot(90, 134, 3.4), dot(210, 134, 3.4),
	comp("capacitor", 90, 100, 210, 100, { label: "C_1", off: 26 }), comp("capacitor", 90, 168, 210, 168, { label: "C_2", off: 26 }),
	M(122, 86, "+Q_1", { size: 12, c: C.orange }), M(180, 86, "-Q_1", { size: 12, c: C.blue }), M(122, 154, "+Q_2", { size: 12, c: C.orange }), M(180, 154, "-Q_2", { size: 12, c: C.blue }),
);
const serFig = svg(
	300, 200,
	comp("cell", 30, 34, 270, 34, { label: "V", off: 23 }), line(30, 34, 30, 120), line(270, 34, 270, 120),
	comp("capacitor", 30, 120, 150, 120, { label: "C_1", off: 28 }), comp("capacitor", 150, 120, 270, 120, { label: "C_2", off: 28 }),
	M(66, 106, "+Q", { size: 12, c: C.orange }), M(114, 106, "-Q", { size: 12, c: C.blue }), M(186, 106, "+Q", { size: 12, c: C.orange }), M(234, 106, "-Q", { size: 12, c: C.blue }),
	rect(100, 138, 100, 22, { dash: true, c: C.grey, w: 1.2, r: 4 }), T(150, 153, "isolated section", { size: 11.5, c: C.grey }),
	dim(36, 174, 146, 174, "V_1", { dy: 13 }), dim(154, 174, 264, 174, "V_2", { dy: 13 }),
);

const energyFig = plot({
	w: 400, h: 240, x: [0, 10], y: [0, 10], xl: R`\text{charge}`, yl: R`\text{p.d.}`, xt: [[8, "Q"]], yt: [[8, "V"]],
	fills: [{ f: (q) => q, from: 0, to: 8, c: C.fillBlue }, { f: (q) => q, from: 5, to: 5.6, c: C.fillOrange }],
	curves: [{ f: (q) => q, from: 0, to: 8 }],
	lines: [{ from: [8, 0], to: [8, 8] }, { from: [0, 8], to: [8, 8] }],
	texts: [{ at: [6.75, 2.6], m: R`\tfrac12 QV` }, { at: [1.2, 6.5], s: "thin strip: work done moving", a: "start", c: C.orange, size: 12 }, { at: [1.2, 5.75], s: "a little more charge", a: "start", c: C.orange, size: 12 }],
	arrows: [{ from: [4.2, 5.55], to: [5.25, 4.4], c: C.orange }],
});

const dischargeCircuit = svg(
	330, 200,
	line(40, 40, 60, 40), comp("capacitor", 40, 40, 40, 160, { label: "C", off: 26 }), line(40, 160, 270, 160), line(40, 40, 110, 40),
	comp("switchClosed", 110, 40, 200, 40), line(200, 40, 270, 40), comp("resistor", 270, 40, 270, 160, { label: "R", off: -24 }),
	line(56, 92, 70, 92, { w: 0, c: "none" }), T(18, 90, "+", { c: C.orange, size: 17 }), T(18, 120, "−", { c: C.blue, size: 17 }),
	arrow(214, 40, 250, 40, { c: C.blue }), M(232, 24, "I", { c: C.blue }), arrow(200, 160, 130, 160, { c: C.blue }),
);

const decay = (yl, c, y0lab) =>
	plot({
		w: 250, h: 220, left: 40, x: [0, 4], y: [0, 1.15], xl: "t", yl, xt: [[1, "RC"]], yt: [[1, y0lab], [0.368, "37\\%"]],
		curves: [{ f: (t) => Math.exp(-t), c }],
		lines: [{ from: [0, 0.368], to: [1, 0.368] }, { from: [1, 0], to: [1, 0.368] }],
	});

const compareFig = plot({
	w: 420, h: 240, x: [0, 10], y: [0, 12], xl: R`t\,/\,\text{s}`, yl: R`V\,/\,\text{V}`, xt: [2, 4, 6, 8, 10], yt: [4, 8, 12],
	curves: [
		{ f: (t) => 12 * Math.exp(-t / 2), c: C.blue, label: R`RC = 2\,\text{s}`, at: [2.6, 1.3], a: "end" },
		{ f: (t) => 12 * Math.exp(-t / 5), c: C.orange, label: R`RC = 5\,\text{s}`, at: [4.6, 5.8] },
	],
});

const lnFig = plot({
	w: 300, h: 220, x: [0, 10], y: [0, 5], xl: "t", yl: R`\ln V`, yt: [[4.2, R`\ln V_0`]],
	curves: [{ f: (t) => 4.2 - 0.36 * t, c: C.purple }],
	texts: [{ at: [5.2, 3.4], m: R`\text{gradient} = -\dfrac{1}{RC}`, a: "start" }],
});
const tangentFig = plot({
	w: 300, h: 220, x: [0, 4], y: [0, 1.15], xl: "t", yl: "V", xt: [[1, "RC"]], yt: [[1, "V_0"]],
	curves: [{ f: (t) => Math.exp(-t) }],
	lines: [{ from: [0, 1], to: [1, 0], c: C.orange }],
	texts: [{ at: [0.92, 0.85], s: "initial rate, if it continued", a: "start", c: C.orange, size: 12 }],
});

const ex4Fig = svg(
	350, 190,
	comp("battery", 30, 32, 320, 32, { label: R`20\,\text{V}`, off: 23 }), line(30, 32, 30, 130), line(320, 32, 320, 130),
	comp("capacitor", 30, 130, 140, 130, { label: R`10\,\mu\text{F}`, off: 26 }), line(140, 98, 140, 162), line(280, 98, 280, 162), line(280, 130, 320, 130), dot(140, 130, 3.4), dot(280, 130, 3.4),
	comp("capacitor", 140, 98, 280, 98, { label: R`4.0\,\mu\text{F}`, off: 25 }), comp("capacitor", 140, 162, 280, 162, { label: R`11\,\mu\text{F}`, off: 25 }),
);
const ex7Graph = plot({
	w: 400, h: 240, x: [0, 80], y: [0, 5], xl: R`t\,/\,\text{s}`, yl: R`\ln\,(I\,/\,\mu\text{A})`, xt: [20, 40, 60, 80], yt: [1, 2, 3, 4, 5], grid: true,
	curves: [{ f: (t) => Math.log(80) - t / 20 }],
	points: [{ at: [0, Math.log(80)] }, { at: [60, Math.log(80) - 3], label: R`(60,\ 1.38)`, dx: 8, dy: -12 }],
	texts: [{ at: [3, 4.72], m: R`(0,\ 4.38)`, a: "start" }],
});
const ex8Fig = svg(
	380, 180,
	comp("capacitor", 80, 40, 80, 150), comp("capacitor", 290, 40, 290, 150), line(80, 150, 290, 150),
	line(80, 40, 140, 40), comp("switch", 140, 40, 230, 40), line(230, 40, 290, 40),
	M(56, 95, R`40\,\mu\text{F}`, { a: "end" }), T(46, 122, "15 V at first", { size: 12, a: "middle" }), M(314, 95, R`10\,\mu\text{F}`, { a: "start" }), T(338, 122, "uncharged", { size: 12 }),
);
const ex10Fig = svg(
	350, 108,
	line(30, 48, 70, 48), comp("capacitor", 70, 48, 180, 48, { label: R`2.0\,\mu\text{F}`, off: 27 }), comp("capacitor", 180, 48, 290, 48, { label: R`6.0\,\mu\text{F}`, off: 27 }), line(290, 48, 320, 48), circle(27, 48, 3, { fill: "#fff" }), circle(323, 48, 3, { fill: "#fff" }),
	dim(32, 80, 318, 80, R`\text{supply}`, { dy: 13 }),
);

const flashR = 2e-3 / (800e-6 * Math.log(6));

const examples = [
	{
		level: "easy", title: "Charge and energy", marks: 4,
		q: "<p>A 220 μF capacitor is connected to a 12 V battery. Calculate (a) the charge on the capacitor and (b) the energy it stores.</p>",
		steps: [
			R`${mk("C1")}(a) \(Q = CV\), with \(C = 220\times10^{-6}\ \text{F}\).`,
			R`${mk("A1")}\(Q = 220\times10^{-6} \times 12 = 2.6\times10^{-3}\ \text{C}\).`,
			R`${mk("C1")}(b) \(W = \tfrac12 CV^2 = \tfrac12 (220\times10^{-6})(12)^2\).`,
			R`${mk("A1")}\(W = 1.6\times10^{-2}\ \text{J}\).`,
		],
		answer: R`(a) \(2.6\times10^{-3}\) C (b) \(1.6\times10^{-2}\) J`,
	},
	{
		level: "easy", title: "Together and in line", marks: 3,
		q: "<p>Calculate the combined capacitance of a 6.0 μF and a 3.0 μF capacitor connected (a) in parallel and (b) in series.</p>",
		steps: [
			R`${mk("A1")}(a) Parallel: \(C = 6.0 + 3.0 = 9.0\ \mu\text{F}\).`,
			R`${mk("C1")}(b) Series: \(\dfrac1C = \dfrac{1}{6.0} + \dfrac{1}{3.0} = \dfrac{3}{6.0}\).`,
			R`${mk("A1")}\(C = 2.0\ \mu\text{F}\).`,
		],
		answer: "(a) 9.0 μF (b) 2.0 μF",
		note: "The rules are the opposite way round from resistors. In series the answer must be smaller than the smallest capacitor.",
	},
	{
		level: "standard", title: "A charged sphere", marks: 4,
		q: "<p>An isolated metal sphere in free space has radius 0.15 m. (a) Show that its capacitance is about 17 pF. (b) Calculate the charge on it when its potential is 90 kV.</p>",
		steps: [
			R`${mk("C1")}(a) The potential at the surface is \(V = \dfrac{Q}{4\pi\varepsilon_0 r}\), so \(C = \dfrac{Q}{V} = 4\pi\varepsilon_0 r\).`,
			R`${mk("A1")}\(C = 4\pi(8.85\times10^{-12})(0.15) = 1.67\times10^{-11}\ \text{F} = 16.7\ \text{pF}\).`,
			R`${mk("C1")}(b) \(Q = CV = 1.67\times10^{-11} \times 90\times10^{3}\).`,
			R`${mk("A1")}\(Q = 1.5\times10^{-6}\ \text{C}\).`,
		],
		answer: R`(a) 16.7 pF (b) \(1.5\times10^{-6}\) C`,
		note: "In a “show that” question, give your answer to one more figure than the value you were told, to prove you calculated it.",
	},
	{
		level: "standard", title: "A capacitor network", marks: 6,
		q: `<p>Three capacitors are connected to a 20 V battery.</p>${fig(ex4Fig, "", 50)}<p>Calculate (a) the total capacitance, (b) the p.d. across the 10 μF capacitor and (c) the charge on the 4.0&nbsp;μF capacitor.</p>`,
		steps: [
			R`${mk("C1")}(a) Parallel pair: \(4.0 + 11 = 15\ \mu\text{F}\).`,
			R`${mk("A1")}In series with 10 μF: \(C = \left(\dfrac{1}{10} + \dfrac{1}{15}\right)^{-1} = 6.0\ \mu\text{F}\).`,
			R`${mk("C1")}(b) Total charge \(= 6.0 \times 20 = 120\ \mu\text{C}\). This is also the charge on the 10 μF capacitor, because it is in series.`,
			R`${mk("A1")}\(V = \dfrac{120}{10} = 12\ \text{V}\).`,
			R`${mk("C1")}(c) P.d. across the parallel pair \(= 20 - 12 = 8.0\ \text{V}\).`,
			R`${mk("A1")}\(Q = 4.0 \times 8.0 = 32\ \mu\text{C}\).`,
		],
		answer: "(a) 6.0 μF (b) 12 V (c) 32 μC",
		note: "You can work in μF, μC and V together, as long as you stay consistent. Check: the 11 μF holds 88 μC, and 32 + 88 = 120.",
	},
	{
		level: "standard", title: "Watching it discharge", marks: 6,
		q: "<p>A 470 μF capacitor is charged to 9.0 V and then discharged through a 22 kΩ resistor. Calculate (a) the time constant, (b) the initial current and (c) the p.d. across the capacitor after 15 s.</p>",
		steps: [
			R`${mk("C1")}(a) \(\tau = RC = (22\times10^{3})(470\times10^{-6})\).`,
			R`${mk("A1")}\(\tau = 10.3\ \text{s}\).`,
			R`${mk("C1 A1")}(b) At the start the resistor has the full 9.0 V across it: \(I_0 = \dfrac{9.0}{22\times10^{3}} = 4.1\times10^{-4}\ \text{A}\).`,
			R`${mk("C1")}(c) \(V = V_0 e^{-t/RC} = 9.0\,e^{-15/10.3}\).`,
			R`${mk("A1")}\(V = 2.1\ \text{V}\).`,
		],
		answer: R`(a) 10 s (b) \(4.1\times10^{-4}\) A (c) 2.1 V`,
		note: "Sense check: 15 s is about one and a half time constants, so the answer should lie between 37% (3.3 V) and 14% (1.2 V) of 9.0 V. It does.",
	},
	{
		level: "hard", title: "When is three quarters of the energy gone?", marks: 5,
		q: "<p>A 100 μF capacitor discharges through a 47 kΩ resistor. Calculate the time taken for the energy stored to fall to 25% of its initial value.</p>",
		steps: [
			R`${mk("C1")}\(W = \tfrac12 CV^2\), so \(W \propto V^2\).`,
			R`${mk("C1")}\(\left(\dfrac{V}{V_0}\right)^2 = 0.25\), so \(\dfrac{V}{V_0} = 0.50\).`,
			R`${mk("C1")}\(RC = (47\times10^{3})(100\times10^{-6}) = 4.7\ \text{s}\).`,
			R`${mk("C1")}\(0.50 = e^{-t/4.7}\). Take natural logs: \(\ln 0.50 = -\dfrac{t}{4.7}\).`,
			R`${mk("A1")}\(t = 4.7 \times 0.693 = 3.3\ \text{s}\).`,
		],
		answer: "3.3 s",
		note: R`Energy does <b>not</b> follow \(e^{-t/RC}\). Because it depends on \(V^2\), it falls as \(e^{-2t/RC}\), twice as fast.`,
	},
	{
		level: "hard", title: "Straightening the curve", marks: 7,
		q: `<p>A capacitor is charged to 12 V and discharged through a resistor. The graph shows the variation of ln (<i>I</i> / μA) with time <i>t</i>, where <i>I</i> is the current.</p>${fig(ex7Graph, "", 54)}<p>Determine (a) the initial current, (b) the resistance, (c) the time constant and (d) the capacitance.</p>`,
		steps: [
			R`${mk("C1 A1")}(a) Intercept: \(\ln(I_0/\mu\text{A}) = 4.38\), so \(I_0 = e^{4.38} = 80\ \mu\text{A}\).`,
			R`${mk("A1")}(b) \(R = \dfrac{V_0}{I_0} = \dfrac{12}{80\times10^{-6}} = 1.5\times10^{5}\ \Omega\).`,
			R`${mk("C1")}(c) \(I = I_0e^{-t/RC}\) gives \(\ln I = \ln I_0 - \dfrac{t}{RC}\), so the gradient is \(-\dfrac{1}{RC}\).`,
			R`${mk("C1")}Gradient \(= \dfrac{1.38 - 4.38}{60} = -0.050\ \text{s}^{-1}\).`,
			R`${mk("A1")}\(RC = \dfrac{1}{0.050} = 20\ \text{s}\).`,
			R`${mk("A1")}(d) \(C = \dfrac{20}{1.5\times10^{5}} = 1.3\times10^{-4}\ \text{F}\).`,
		],
		answer: R`(a) 80 μA (b) 150 kΩ (c) 20 s (d) 130 μF`,
	},
	{
		level: "hard", title: "Sharing the charge", marks: 7,
		q: `<p>A 40 μF capacitor is charged to 15 V and disconnected from its supply. It is then connected across an uncharged 10 μF capacitor by closing the switch.</p>${fig(ex8Fig, "", 48)}<p>Calculate (a) the final p.d. across the capacitors and (b) the energy lost. (c) Suggest what happens to this energy.</p>`,
		steps: [
			R`${mk("C1")}(a) Charge is conserved: \(Q = 40 \times 15 = 600\ \mu\text{C}\).`,
			R`${mk("C1")}The capacitors are now in parallel: total capacitance \(= 50\ \mu\text{F}\).`,
			R`${mk("A1")}\(V = \dfrac{600}{50} = 12\ \text{V}\).`,
			R`${mk("C1")}(b) Before: \(\tfrac12(40\times10^{-6})(15)^2 = 4.5\ \text{mJ}\).`,
			R`${mk("C1")}After: \(\tfrac12(50\times10^{-6})(12)^2 = 3.6\ \text{mJ}\).`,
			R`${mk("A1")}Energy lost \(= 0.90\ \text{mJ}\).`,
			`${mk("B1")}(c) There is a current while charge moves between the capacitors, so energy is dissipated as thermal energy in the resistance of the wires.`,
		],
		answer: "(a) 12 V (b) 0.90 mJ (c) thermal energy in the connecting wires",
		note: "Charge is conserved here but stored energy is not. Starting with “energy before = energy after” is the classic wrong turn.",
	},
	{
		level: "critical", title: "Camera flash", marks: 7,
		q: "<p>An 800 μF capacitor in a camera flash unit is charged to 300 V. It discharges through a lamp, and the p.d. falls to 50 V in 2.0 ms. (a) Calculate the energy transferred from the capacitor and the average power. (b) Assuming the lamp has a constant resistance, calculate this resistance. (c) Suggest why the battery of the camera cannot be connected directly to the lamp to give the same flash.</p>",
		steps: [
			R`${mk("C1")}(a) \(\Delta W = \tfrac12 C(V_1^2 - V_2^2) = \tfrac12(800\times10^{-6})(300^2 - 50^2)\).`,
			R`${mk("A1")}\(\Delta W = 35\ \text{J}\).`,
			R`${mk("A1")}\(P = \dfrac{35}{2.0\times10^{-3}} = 1.8\times10^{4}\ \text{W}\) (about 18 kW).`,
			R`${mk("C1")}(b) \(50 = 300\,e^{-t/RC}\), so \(\dfrac{t}{RC} = \ln 6.0 = 1.79\).`,
			R`${mk("C1")}\(RC = \dfrac{2.0\times10^{-3}}{1.79} = 1.12\times10^{-3}\ \text{s}\).`,
			R`${mk("A1")}\(R = \dfrac{1.12\times10^{-3}}{800\times10^{-6}} = 1.4\ \Omega\).`,
			`${mk("B1")}(c) The battery cannot supply energy at such a high rate. The capacitor stores energy from it slowly and releases it quickly.`,
		],
		answer: "(a) 35 J, 18 kW (b) 1.4 Ω (c) the battery's maximum power is far too small",
		note: R`Use \(V_1^2 - V_2^2\), never \((V_1 - V_2)^2\). The second gives 25 J, which is wrong.`,
	},
	{
		level: "critical", title: "How much can the pair take?", marks: 7,
		q: `<p>A 2.0 μF and a 6.0 μF capacitor are connected in series. Neither may have more than 100 V across it.</p>${fig(ex10Fig, "", 48)}<p>(a) Calculate the p.d. across each capacitor when the supply is 120 V. (b) Calculate the greatest safe supply p.d. (c) A student expects the larger capacitor to have the larger p.d. Explain why this is wrong.</p>`,
		steps: [
			R`${mk("C1")}(a) \(C = \left(\dfrac{1}{2.0} + \dfrac{1}{6.0}\right)^{-1} = 1.5\ \mu\text{F}\).`,
			R`${mk("C1")}Charge on each \(= 1.5 \times 120 = 180\ \mu\text{C}\).`,
			R`${mk("A1")}\(V_{2.0} = \dfrac{180}{2.0} = 90\ \text{V}\) and \(V_{6.0} = \dfrac{180}{6.0} = 30\ \text{V}\).`,
			R`${mk("C1")}(b) The 2.0 μF capacitor reaches 100 V first. Then \(Q = 200\ \mu\text{C}\).`,
			R`${mk("A1")}\(V_{6.0} = \dfrac{200}{6.0} = 33\ \text{V}\), so the supply can be at most \(133\ \text{V}\).`,
			`${mk("B1")}(c) Capacitors in series carry equal charge.`,
			R`${mk("B1")}Since \(V = Q/C\), for the same charge the smaller capacitance has the larger p.d.`,
		],
		answer: "(a) 90 V and 30 V (b) 133 V (c) same charge, so the smaller capacitance has the larger p.d.",
	},
];

export default {
	num: 19,
	code: "A2",
	name: "Capacitance",
	papers: "Paper 4",
	hook: "How two metal plates and a gap can store energy, and why the energy comes back out in one of the most useful curves in physics.",
	cover,
	learn: [
		"define capacitance for parallel plates and for an isolated sphere",
		"derive and use the series and parallel capacitance formulas",
		"find the energy stored from a potential–charge graph",
		"explain and sketch exponential discharge for p.d., charge and current",
		"use the time constant and the discharge equation, including with logarithms",
	],
	need: ["Kirchhoff's laws and V = IR (topic 10)", "Electric potential of a charged sphere (topic 18)", R`Natural logarithms: if \(y = e^x\) then \(\ln y = x\)`],

	body: R`
<h2>Storing charge</h2>
<p>A <b>capacitor</b> is two conducting plates separated by an insulator. Connect it to a battery and electrons are pulled off one plate and pushed onto the other. No charge crosses the gap. When the p.d. between the plates equals the e.m.f. of the battery, the flow stops.</p>
${figs([
	[plateFig, "Parallel plates: equal and opposite charges, +<i>Q</i> and −<i>Q</i>."],
	[sphereFig, "An isolated sphere: the charge is on its surface."],
])}
${def("Capacitance", R`<p><b>Charge per unit potential.</b> The meaning of each word depends on the object:</p><ul><li><b>Parallel-plate capacitor:</b> the charge on <b>one</b> plate divided by the <b>potential difference between</b> the plates.</li><li><b>Isolated spherical conductor:</b> the charge on the sphere divided by its electric <b>potential</b>.</li></ul>`)}
\[ C = \frac{Q}{V} \]
<p>The unit is the farad: \(1\ \text{F} = 1\ \text{C V}^{-1}\). One farad is very large, so expect μF, nF and pF in questions.</p>
${trap("The total charge is zero", R`<p>A charged capacitor has \(+Q\) on one plate and \(-Q\) on the other, so its overall charge is zero. “The charge on the capacitor” means the size of the charge on <b>one</b> plate. A two-mark definition expects you to say so.</p>`)}
<h3>An isolated sphere</h3>
<p>From topic 18, the potential at the surface of a sphere of radius \(r\) is \(V = \dfrac{Q}{4\pi\varepsilon_0 r}\). So:</p>
\[ C = \frac{Q}{V} = 4\pi\varepsilon_0 r \]
<p>The capacitance of a sphere depends only on its radius. A bigger sphere holds more charge at the same potential.</p>
${key("Capacitance is not capacity", "<p>A bucket has a fixed amount it can hold. A capacitor does not: raise the p.d. and it stores more charge. Capacitance tells you how much charge is stored <b>for each volt</b>. For a given capacitor it is constant.</p>")}
${quick("A capacitor holds 0.60 mC when the p.d. across it is 5.0 V. What charge does it hold at 10 V?", "1.2 mC. The capacitance is unchanged, so double the p.d. means double the charge.")}

<h2>Capacitors in parallel and in series</h2>
${figs([
	[parFig, "Parallel: the same p.d. across each."],
	[serFig, "Series: the same charge on each."],
])}
${derive("Capacitors in parallel", [
	R`Both capacitors are connected to the same two points, so each has p.d. \(V\).`,
	R`The supply provides the charge on both: \(Q = Q_1 + Q_2\).`,
	R`Use \(Q = CV\): \(CV = C_1V + C_2V\).`,
	R`Divide by \(V\): \(C = C_1 + C_2\).`,
])}
${derive("Capacitors in series", [
	R`The section between the capacitors is isolated, so its total charge stays zero. If one end has \(-Q\), the other must have \(+Q\). So both capacitors have the <b>same charge</b> \(Q\).`,
	R`By Kirchhoff's second law, \(V = V_1 + V_2\).`,
	R`Use \(V = \dfrac{Q}{C}\): \(\dfrac{Q}{C} = \dfrac{Q}{C_1} + \dfrac{Q}{C_2}\).`,
	R`Divide by \(Q\): \(\dfrac{1}{C} = \dfrac{1}{C_1} + \dfrac{1}{C_2}\).`,
])}
${table(
	["", "Parallel", "Series"],
	[
		["Charge", R`\(Q = Q_1 + Q_2\)`, R`\(Q = Q_1 = Q_2\)`],
		["P.d.", R`\(V = V_1 = V_2\)`, R`\(V = V_1 + V_2\)`],
		["Combined capacitance", "larger than either", "smaller than either"],
		["Which has more?", "the larger capacitor has more charge", "the smaller capacitor has more p.d."],
	],
)}
${trap("The charge in series does not add", R`<p>Two capacitors in series, each holding 10 μC, hold a total of <b>10 μC</b>, not 20 μC. That is the charge that left the battery.</p>`)}

<h2>Energy stored</h2>
<p>The first bit of charge is easy to move, because there is no p.d. to push against. As charge builds up, each extra bit needs more work. The p.d. rises in proportion to the charge, so the graph is a straight line through the origin.</p>
${fig(energyFig, "The work done in charging equals the area under the potential–charge graph: a triangle.", 58)}
<p>The energy stored is the area of the triangle. Substitute \(Q = CV\) to get the other forms:</p>
\[ W = \tfrac12 QV = \tfrac12 CV^2 = \frac{Q^2}{2C} \]
${key("Where does the other half go?", R`<p>A battery of e.m.f. \(V\) that moves charge \(Q\) does work \(QV\). Only \(\tfrac12 QV\) ends up in the capacitor. The other half is dissipated as thermal energy in the resistance of the circuit, however small that resistance is.</p>`)}
${tip("Choose the form by what stays fixed", R`<p>Connected to a battery, \(V\) is fixed: use \(\tfrac12 CV^2\). Isolated, \(Q\) is fixed: use \(\dfrac{Q^2}{2C}\). If the p.d. changes from \(V_1\) to \(V_2\), the energy change is \(\tfrac12 C(V_1^2 - V_2^2)\).</p>`)}
${quick("The p.d. across a capacitor is doubled. What happens to the energy stored?", R`It becomes four times as large, because \(W \propto V^2\).`)}

<h2>Discharging through a resistor</h2>
${story("Water from a tank", "<p>Open a tap at the bottom of a full tank. Water rushes out, because there is a tall column pushing it. As the level drops, the push weakens, so the flow slows, so the level drops more slowly. The tank never quite empties. A discharging capacitor behaves the same way: p.d. is the water level, and current is the flow.</p>")}
${fig(dischargeCircuit, "When the switch is closed, the capacitor acts as the supply.", 44)}
<h3>Why the decay is exponential</h3>
<p>You may be asked to explain this in words. Build it in order:</p>
<ol>
<li>The p.d. across the capacitor equals the p.d. across the resistor.</li>
<li>The current in the resistor is proportional to this p.d., and the p.d. is proportional to the charge on the capacitor. So current is proportional to charge.</li>
<li>The current <b>is</b> the rate at which the charge decreases. So the rate of decrease of charge is proportional to the charge remaining.</li>
</ol>
<p>A quantity whose rate of decrease is proportional to the amount left decays <b>exponentially</b>. It falls by the same fraction in equal times.</p>
\[ x = x_0\,e^{-t/RC} \]
<p>Here \(x\) can be the charge \(Q\), the p.d. \(V\) or the current \(I\), and \(x_0\) is its value at \(t = 0\).</p>
${figs([
	[decay("V", C.blue, "V_0"), "P.d."],
	[decay("Q", C.orange, "Q_0"), R`Charge, with \(Q_0 = CV_0\).`],
	[decay("I", C.purple, "I_0"), R`Current, with \(I_0 = V_0/R\).`],
])}
<p>All three have the same shape and the same time constant. On the charge graph, the <b>gradient</b> at any instant is the size of the current. On the current graph, the <b>area</b> is the charge that has flowed.</p>

<h2>The time constant</h2>
${def("Time constant", R`<p>\(\tau = RC\). It is the time taken for the p.d. (or charge, or current) to fall to \(\dfrac1e\), about 37%, of its initial value.</p>`)}
${table(
	["Time", R`\(1RC\)`, R`\(2RC\)`, R`\(3RC\)`, R`\(5RC\)`],
	[["Percentage left", "37%", "14%", "5.0%", "0.67%"]],
)}
${fig(compareFig, R`Same starting p.d., different time constants. A larger \(R\) or a larger \(C\) gives a slower discharge.`, 58)}
<p>A larger resistance makes the current smaller, so charge leaves more slowly. A larger capacitance means there is more charge to remove for the same p.d.</p>
<h3>Four ways to find it from data</h3>
<ol>
<li><b>Read the 37% point.</b> Work out \(0.37\,V_0\) and read off the time.</li>
<li><b>Use two points.</b> Substitute into \(V_2 = V_1 e^{-\Delta t/RC}\) and take logs.</li>
<li><b>Use the halving time.</b> \(t_{1/2} = RC\ln 2 = 0.693\,RC\).</li>
<li><b>Draw a log graph.</b> Take natural logs of \(V = V_0e^{-t/RC}\):</li>
</ol>
\[ \ln V = \ln V_0 - \frac{t}{RC} \]
${figs([
	[lnFig, R`A straight line proves the decay is exponential. The gradient gives \(RC\).`],
	[tangentFig, R`If the initial rate continued, the capacitor would be empty at \(t = RC\).`],
])}
${trap("Logs need care", R`<p>Use \(\ln\), not \(\log_{10}\). The gradient is negative, and the time constant is \(-\dfrac{1}{\text{gradient}}\), not the gradient itself. Convert ms, kΩ and μF before you multiply.</p>`)}
${experiment("Investigating the discharge of a capacitor", {
	setup: "A capacitor is charged from a battery through a two-way switch. A voltmeter of very high resistance is connected across it. Moving the switch connects the capacitor to a resistor of known resistance.",
	method: [
		"Charge the capacitor fully and record the initial p.d.",
		"Move the switch to start the discharge, and start a stop-watch at the same moment.",
		"Record the p.d. at regular intervals, for example every 10 s, for at least two time constants. A data logger is better if the discharge is fast.",
		R`Repeat and average, then plot \(\ln V\) against \(t\).`,
	],
	analysis: R`The gradient is \(-\dfrac{1}{RC}\). Knowing \(R\), you can find \(C\).`,
	accuracy: R`Choose \(R\) and \(C\) to give a time constant of around 30 s or more, so that reaction time is a small fraction of the time measured.`,
})}
${quick("What is the time constant of a 50 μF capacitor and a 200 kΩ resistor?", R`\(50\times10^{-6} \times 200\times10^{3} = 10\ \text{s}\)`)}
`,

	formulas: [
		{ tex: R`C = \frac{Q}{V}`, says: "Capacitance is charge per unit potential (difference)", where: R`\(C\) in F, \(Q\) in C, \(V\) in V`, given: false },
		{ tex: R`C = 4\pi\varepsilon_0 r`, says: "Capacitance of an isolated sphere", where: R`from \(V = Q/4\pi\varepsilon_0 r\), which is given`, given: false },
		{ tex: R`C = C_1 + C_2 + \dots`, says: "Capacitors in parallel", where: "same p.d.", given: true },
		{ tex: R`\frac1C = \frac{1}{C_1} + \frac{1}{C_2} + \dots`, says: "Capacitors in series", where: "same charge", given: true },
		{ tex: R`W = \tfrac12 QV = \tfrac12 CV^2`, says: "Energy stored in a capacitor", where: R`\(W\) in J`, given: false },
		{ tex: R`\tau = RC`, says: "Time constant of the discharge", where: R`\(\tau\) in s, \(R\) in \(\Omega\)`, given: false },
		{ tex: R`x = x_0\,e^{-t/RC}`, says: "Exponential discharge", where: R`\(x\) is \(Q\), \(V\) or \(I\)`, given: true },
	],

	examples,

	exam: {
		intro: "<p>Capacitance is a Paper 4 topic. Expect a definition or derivation, a network or energy calculation, and a discharge graph. It also joins naturally with rectifier smoothing (topic 21) and electric fields (topic 18).</p>",
		patterns: [
			["Define the capacitance of a parallel-plate capacitor", "Say what the charge is and what the potential difference is between."],
			["Derive the series or parallel formula", "State the charge relationship and the p.d. relationship first. Those lines carry marks."],
			["Find a capacitance, resistance or time constant from a discharge graph", "Two clear readings from the line, or the 37% point. Watch the units on the axes."],
			["Explain why the discharge is exponential", "Link p.d., current and charge, then say that the rate of decrease is proportional to what is left."],
			["Connect a charged capacitor to an uncharged one", "Charge is conserved, the final p.d.s are equal, and the stored energy decreases."],
			["Sketch how a graph changes when <i>R</i> or <i>C</i> changes", R`Mark the starting value first. A larger \(R\) lowers \(I_0\) but does not change \(V_0\).`],
		],
		wording: [
			["Define capacitance of a parallel-plate capacitor", "Charge per unit potential difference, where the charge is the charge on one plate and the potential difference is between the plates."],
			["Explain why capacitors in series have equal charge", "Charge is conserved: the connected plates between them are isolated, so their total charge stays zero."],
			["Explain why energy stored is ½<i>QV</i>", "Work done is the area under the potential–charge graph, which is a triangle, because potential difference is proportional to charge."],
			["Explain the shape of a discharge curve", "Current is proportional to the charge on the capacitor. Current is the rate of decrease of charge. So the rate of decrease falls as the charge falls."],
			["Explain why charge moves when two capacitors are joined", "The p.d.s across them are different. Charge flows until the p.d.s are equal."],
		],
		mistakes: [
			"Using the resistor rules for capacitors. In parallel, capacitances add.",
			R`Forgetting to square \(V\), or squaring a difference: \((V_1 - V_2)^2\) is not \(V_1^2 - V_2^2\).`,
			"Losing the prefix: μF is 10<sup>−6</sup> F, nF is 10<sup>−9</sup> F, pF is 10<sup>−12</sup> F.",
			"Drawing a discharge curve that touches the time axis. It gets closer but never reaches it.",
			"Assuming that energy is conserved when capacitors share charge.",
			"Rounding the time constant early. Exponentials magnify the error, so keep three figures or more.",
		],
	},

	practice: [
		{ level: "easy", q: "A capacitor stores 3.0 mC when the p.d. across it is 25 V. Calculate its capacitance.", a: R`\(C = 3.0\times10^{-3}/25 = 1.2\times10^{-4}\ \text{F} = 120\ \mu\text{F}\)` },
		{ level: "easy", q: "Find the total capacitance of three 12 μF capacitors (a) in series (b) in parallel.", a: "(a) 4.0 μF (b) 36 μF" },
		{ level: "standard", q: "Show that the product <i>RC</i> has the unit of time.", a: R`\(\Omega\,\text{F} = \dfrac{\text{V}}{\text{A}} \times \dfrac{\text{C}}{\text{V}} = \dfrac{\text{C}}{\text{A}} = \text{s}\)` },
		{ level: "standard", q: "A capacitor stores 0.50 J at 40 V. Calculate its capacitance.", a: R`\(C = \dfrac{2 \times 0.50}{40^2} = 6.3\times10^{-4}\ \text{F}\)` },
		{ level: "standard", q: "A 30 μF and a 60 μF capacitor are connected in parallel to a 10 V supply. Calculate the total energy stored.", a: R`\(\tfrac12 (90\times10^{-6})(10)^2 = 4.5\times10^{-3}\ \text{J}\)` },
		{ level: "standard", q: "Calculate the percentage of the initial charge that remains after three time constants.", a: R`\(e^{-3} = 0.050\), so 5.0%` },
		{ level: "hard", q: "The p.d. across a discharging capacitor falls from 8.0 V to 5.0 V in 12 s. The resistance is 100 kΩ. Calculate the time constant and the capacitance.", a: R`\(\tau = \dfrac{12}{\ln(8.0/5.0)} = 26\ \text{s}\) (25.5 s); \(C = 2.6\times10^{-4}\ \text{F}\)` },
		{ level: "hard", q: "A capacitor is discharged through a resistor <i>R</i>. It is recharged to the same p.d. and discharged through 2<i>R</i>. State the effect on the initial current, the time constant and the total charge that flows.", a: "Initial current halves; time constant doubles; total charge is unchanged." },
		{ level: "critical", q: "A metal sphere of radius 0.10 m is charged to a potential of 5.0 kV. It is connected by a long thin wire to a distant uncharged sphere of radius 0.30 m. Calculate the final potential, and the fraction of the original charge on the smaller sphere.", a: R`\(C \propto r\), and the spheres reach the same potential. Total capacitance is 4 times the original: \(V = 5.0/4 = 1.25\ \text{kV}\) (1.3 kV). The smaller sphere keeps \(\tfrac14\) of the charge.` },
	],

	recap: [
		R`\(C = Q/V\): charge on one plate per unit p.d. between the plates.`,
		"Parallel: same p.d., capacitances add. Series: same charge, reciprocals add.",
		R`Energy is the area under the potential–charge graph: \(W = \tfrac12 QV = \tfrac12 CV^2\).`,
		"Discharge is exponential because the rate of loss of charge is proportional to the charge left.",
		R`\(\tau = RC\) is the time to fall to 37%. A larger \(R\) or \(C\) means a slower discharge.`,
		R`A graph of \(\ln V\) against \(t\) is a straight line with gradient \(-1/RC\).`,
		"When capacitors share charge, charge is conserved and stored energy is not.",
	],

	checks: [
		["Ex1 Q", 220e-6 * 12, 2.6e-3, 0.02],
		["Ex1 W", 0.5 * 220e-6 * 144, 1.6e-2, 0.015],
		["Ex2", 1 / (1 / 6 + 1 / 3), 2.0],
		["Ex3 C", 4 * Math.PI * eps0 * 0.15, 1.67e-11],
		["Ex3 Q", 4 * Math.PI * eps0 * 0.15 * 90e3, 1.5e-6],
		["Ex4 C", 1 / (1 / 10 + 1 / 15), 6.0],
		["Ex4 V", (6 * 20) / 10, 12],
		["Ex4 Q", 4 * (20 - 12), 32],
		["Ex5 tau", 22e3 * 470e-6, 10.3],
		["Ex5 I", 9 / 22e3, 4.1e-4],
		["Ex5 V", 9 * Math.exp(-15 / (22e3 * 470e-6)), 2.1],
		["Ex5 range low", 9 * Math.exp(-2), 1.2, 0.02],
		["Ex6 t", 47e3 * 100e-6 * Math.log(2), 3.3, 0.015],
		["Ex7 I0", Math.exp(4.38), 80],
		["Ex7 R", 12 / 80e-6, 1.5e5],
		["Ex7 tau", 60 / 3, 20],
		["Ex7 C", 20 / 1.5e5, 1.3e-4, 0.03],
		["Ex8 V", (40 * 15) / 50, 12],
		["Ex8 loss mJ", (0.5 * 40e-6 * 225 - 0.5 * 50e-6 * 144) * 1e3, 0.9],
		["Ex9 W", 0.5 * 800e-6 * (300 ** 2 - 50 ** 2), 35],
		["Ex9 P", 35 / 2e-3, 1.8e4, 0.03],
		["Ex9 R", flashR, 1.4],
		["Ex9 wrong", 0.5 * 800e-6 * 250 ** 2, 25],
		["Ex10 V2", (1.5 * 120) / 2, 90],
		["Ex10 max", 100 + 200 / 6, 133],
		["2 tau", Math.exp(-2) * 100, 14, 0.04],
		["5 tau", Math.exp(-5) * 100, 0.67],
		["Quick tau", 50e-6 * 200e3, 10],
		["P4", 1 / 1600, 6.3e-4],
		["P5", 0.5 * 90e-6 * 100, 4.5e-3],
		["P6", Math.exp(-3) * 100, 5.0],
		["P7 tau", 12 / Math.log(1.6), 25.5],
		["P7 C", 12 / Math.log(1.6) / 1e5, 2.6e-4, 0.02],
		["P9", (5 * 0.1) / 0.4, 1.25],
		...examples.map((x) => [`marks: ${x.title}`, (x.steps.join("").match(/class="mk">[^<]*/g) ?? []).join(" ").match(/[ABCM]1/g).length, x.marks]),
	],
};
