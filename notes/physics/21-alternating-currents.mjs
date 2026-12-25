import { arrow, C, circle, comp, def, derive, dot, fig, figs, key, line, M, mk, plot, quick, R, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const sin = (t) => Math.sin(2 * Math.PI * t);

// ---------- graphs. Time is measured in periods throughout. ----------

const wave = (f, o = {}) =>
	plot({
		w: o.w ?? 420, h: o.h ?? 200, x: [0, o.n ?? 2], y: o.y ?? [-1.25, 1.25], xl: "t", yl: o.yl ?? "V", xt: o.xt ?? [[0.5, R`\tfrac{T}{2}`], [1, "T"], [1.5, R`\tfrac{3T}{2}`], [2, "2T"]], yt: o.yt ?? [[1, "V_0"], [-1, "-V_0"]],
		curves: [...(o.under ?? []), { f, c: o.c ?? C.blue }], lines: o.lines ?? [], texts: o.texts ?? [], arrows: o.arrows ?? [], fills: o.fills ?? [],
	});
const half = (t) => Math.max(0, sin(t));
const full = (t) => Math.abs(sin(t));

/** Output of a smoothed rectifier: follows the input up, then decays with time constant tau. */
const smoothed = (f, tau, n) => {
	const pts = [];
	let v = 0;
	const dt = 0.004;
	for (let i = 0; i * dt <= n + 1e-9; i++) {
		v = Math.max(f(i * dt), i ? v * Math.exp(-dt / tau) : 0);
		pts.push([i * dt, v]);
	}
	return pts;
};
const smoothFig = (f, tau, o = {}) =>
	plot({
		w: o.w ?? 420, h: 190, x: [0, 2], y: [0, 1.25], xl: "t", yl: "V", xt: [[0.5, R`\tfrac{T}{2}`], [1, "T"], [1.5, R`\tfrac{3T}{2}`], [2, "2T"]], yt: [[1, "V_0"]],
		curves: [{ f, c: C.grey, w: 1.2, dash: true }, { pts: smoothed(f, tau, 2), c: o.c ?? C.orange, w: 2.8 }],
	});

const cover = (() => {
	const seg = (x0, f) => Array.from({ length: 121 }, (_, i) => [x0 + i * 1.3, 78 - 48 * f((i / 120) * 2)]);
	const p = (pts, c) => `<path d="M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}" fill="none" stroke="${c}" stroke-width="2.8"/>`;
	const s = smoothed(full, 1.6, 4).filter((_, i) => i >= 500);
	const sm = s.map(([, v], i) => [430 + (i / (s.length - 1)) * 156, 78 - 48 * v]);
	return svg(
		620, 160,
		[30, 230, 430].map((x) => line(x, 78, x + 160, 78, { c: C.light, w: 1.4 })),
		p(seg(30, sin), C.blue), p(seg(230, full), C.orange), p(sm, C.teal),
		arrow(196, 40, 222, 40, { c: C.grey }), arrow(396, 40, 422, 40, { c: C.grey }),
		T(108, 150, "alternating"), T(308, 150, "rectified"), T(508, 150, "smoothed"),
	);
})();

const sineFig = plot({
	w: 460, h: 240, x: [0, 2], y: [-1.45, 1.45], xl: "t", yl: "V", xt: [[1, "T"]], yt: [[1, "V_0"], [-1, "-V_0"]],
	curves: [{ f: sin }], lines: [{ from: [0, 1], to: [2, 1] }, { from: [0, 0.707], to: [2, 0.707], c: C.orange }],
	texts: [{ at: [0.75, 0.42], m: R`V_\text{r.m.s.} = 0.71\,V_0`, c: C.orange }, { at: [0.75, 1.27], s: "one period", c: C.grey, size: 12 }],
	arrows: [{ from: [0.25, 1.13], to: [1.25, 1.13], both: true, c: C.grey }],
});

const powerFig = plot({
	w: 460, h: 220, x: [0, 2], y: [0, 1.25], xl: "t", yl: "P", xt: [[0.5, R`\tfrac{T}{2}`], [1, "T"], [1.5, R`\tfrac{3T}{2}`], [2, "2T"]], yt: [[1, "P_0"], [0.5, R`\tfrac12 P_0`]],
	fills: [{ f: (t) => sin(t) ** 2, from: 0, to: 2, c: C.fillPurple }],
	curves: [{ f: (t) => sin(t) ** 2, c: C.purple }], lines: [{ from: [0, 0.5], to: [2, 0.5], c: C.orange }],
});

// ---------- circuits ----------

/** Alternating supply as in section 6 of the syllabus: two open circles with ~ between. */
const acSupply = (x, y1, y2, lab = "a.c. input") => {
	const m = (y1 + y2) / 2;
	return line(x, y1, x, m - 17) + circle(x, m - 14, 3, { fill: "#fff" }) + T(x, m + 6, "~", { size: 19 }) + circle(x, m + 14, 3, { fill: "#fff" }) + line(x, m + 17, x, y2) + (lab ? T(x, y2 + 20, lab, { size: 12.5 }) : "");
};

const halfCircuit = svg(
	330, 190,
	acSupply(50, 34, 150), line(50, 34, 110, 34), comp("diode", 110, 34, 200, 34), line(200, 34, 270, 34), comp("resistor", 270, 34, 270, 150, { label: "R", off: -24 }), line(50, 150, 270, 150),
	T(294, 62, "+", { size: 16, c: C.orange }), T(294, 130, "−", { size: 16, c: C.blue }),
);

/** Bridge rectifier. All four diodes point towards the positive output on the right. on: "" | "pos" | "neg" */
const bridge = ({ on = "", cap = false, names = true } = {}) => {
	const c1 = on === "pos" ? C.orange : on ? C.light : C.ink;
	const c2 = on === "neg" ? C.orange : on ? C.light : C.ink;
	const A = [200, 40], B = [200, 200], N = [120, 120], P = [280, 120];
	const lab = (c) => (c === C.orange ? { c, b: true } : c === C.ink ? {} : { c: C.grey });
	const live = on ? { c: C.orange, w: 2.2 } : {};
	return svg(
		430, 256,
		acSupply(40, 40, 200, ""), line(40, 40, ...A), line(40, 200, ...B),
		comp("diode", ...A, ...P, { c: c1 }), comp("diode", ...N, ...B, { c: c1 }), comp("diode", ...N, ...A, { c: c2 }), comp("diode", ...B, ...P, { c: c2 }),
		line(...P, 380, 120), comp("resistor", 380, 120, 380, 236, { label: "R", off: 24 }), line(380, 236, 90, 236), line(90, 236, 90, 120), line(90, 120, ...N),
		cap ? comp("capacitor", 326, 120, 326, 236, { label: "C", off: -26 }) + dot(326, 120, 3.4) + dot(326, 236, 3.4) : "",
		[A, B, N, P].map(([x, y]) => dot(x, y, 3.6)),
		names ? T(258, 68, "D1", lab(c1)) + T(142, 68, "D2", lab(c2)) + T(142, 182, "D3", lab(c1)) + T(258, 182, "D4", lab(c2)) : "",
		T(364, 108, "+", { size: 16, c: C.orange }), T(364, 226, "−", { size: 16, c: C.blue }),
		on ? T(20, 60, on === "pos" ? "+" : "−", { size: 17, ...live }) + T(20, 192, on === "pos" ? "−" : "+", { size: 17, ...live }) : "",
		on ? arrow(300, 120, 336, 120, { c: C.orange, w: 2.2 }) + arrow(250, 236, 200, 236, { c: C.orange, w: 2.2 }) : "",
		on === "pos" ? arrow(80, 40, 120, 40, { c: C.orange, w: 2.2 }) + arrow(160, 200, 124, 200, { c: C.orange, w: 2.2 }) : "",
		on === "neg" ? arrow(120, 200, 160, 200, { c: C.orange, w: 2.2 }) + arrow(120, 40, 80, 40, { c: C.orange, w: 2.2 }) : "",
	);
};

const ex6Graph = plot({
	w: 440, h: 230, x: [0, 16], y: [-8, 8], xl: R`t\,/\,\text{ms}`, yl: R`V\,/\,\text{V}`, xt: [4, 8, 12], yt: [-6, -3, 3, 6], grid: true,
	curves: [{ f: (t) => 6 * Math.sin((2 * Math.PI * t) / 8) }],
});
const ripple = (() => {
	const T0 = 20;
	const f = (t) => 17 * Math.abs(Math.sin((2 * Math.PI * t) / T0));
	const tau = 41.7;
	const pts = [];
	let v = 17;
	for (let t = 5; t <= 35.0001; t += 0.05) {
		v = t === 5 ? 17 : Math.max(f(t), v * Math.exp(-0.05 / tau));
		pts.push([t - 5, v]);
	}
	return plot({
		w: 440, h: 230, x: [0, 30], y: [0, 20], xl: R`t\,/\,\text{ms}`, yl: R`V\,/\,\text{V}`, xt: [5, 10, 15, 20, 25, 30], yt: [4, 8, 12, 16, 20], grid: true,
		curves: [{ f: (t) => f(t + 5), c: C.grey, dash: true, w: 1.2 }, { pts, c: C.orange, w: 2.8 }],
	});
})();
const ex8Graph = plot({
	w: 440, h: 220, x: [0, 16], y: [-4, 6], xl: R`t\,/\,\text{ms}`, yl: R`I\,/\,\text{A}`, xt: [4, 6, 12, 14], yt: [-2, 2, 4], grid: true,
	texts: [{ at: [2.5, 0.7], s: "2", size: 12 }, { at: [7.5, 0.7], s: "8", size: 12 }, { at: [10.6, 0.7], s: "10", size: 12 }],
	curves: [{ pts: [[0, 4], [2, 4], [2, -2], [8, -2], [8, 4], [10, 4], [10, -2], [16, -2]] }],
});

const tau7 = 8.1e-3 / Math.log(17 / 14);
const dead = (2 * Math.asin(1.4 / (6 * Math.SQRT2))) / Math.PI;

const examples = [
	{
		level: "easy", title: "Reading the equation", marks: 5,
		q: R`<p>An alternating p.d. is given by \(V = 34\sin(377t)\), with \(V\) in volts and \(t\) in seconds. Determine (a) the peak p.d., (b) the r.m.s. p.d., (c) the frequency and (d) the period.</p>`,
		steps: [
			R`${mk("A1")}(a) Compare with \(V = V_0\sin\omega t\): \(V_0 = 34\ \text{V}\).`,
			R`${mk("A1")}(b) \(V_\text{r.m.s.} = \dfrac{34}{\sqrt2} = 24\ \text{V}\).`,
			R`${mk("C1 A1")}(c) \(\omega = 377\ \text{rad s}^{-1}\) and \(\omega = 2\pi f\), so \(f = \dfrac{377}{2\pi} = 60\ \text{Hz}\).`,
			R`${mk("A1")}(d) \(T = \dfrac1f = 0.017\ \text{s}\).`,
		],
		answer: "(a) 34 V (b) 24 V (c) 60 Hz (d) 0.017 s",
	},
	{
		level: "easy", title: "An electric heater", marks: 4,
		q: "<p>A heater of constant resistance is rated 230 V r.m.s., 1150 W. Calculate (a) the r.m.s. current, (b) the peak current and (c) the maximum instantaneous power.</p>",
		steps: [
			R`${mk("A1")}(a) The rating gives the <b>mean</b> power: \(I_\text{r.m.s.} = \dfrac{1150}{230} = 5.0\ \text{A}\).`,
			R`${mk("A1")}(b) \(I_0 = \sqrt2 \times 5.0 = 7.1\ \text{A}\).`,
			`${mk("C1")}(c) For a sinusoidal current, mean power is half the maximum power.`,
			R`${mk("A1")}\(P_0 = 2 \times 1150 = 2300\ \text{W}\).`,
		],
		answer: "(a) 5.0 A (b) 7.1 A (c) 2300 W",
	},
	{
		level: "standard", title: "Power in a resistor", marks: 6,
		q: R`<p>The current in an 8.0 Ω resistor is \(I = 3.0\sin(100\pi t)\), with \(I\) in amperes and \(t\) in seconds. (a) Calculate the maximum power and the mean power. (b) Calculate the energy transferred in 5.0 minutes. (c) Describe the graph of power against time, including its period.</p>`,
		steps: [
			R`${mk("C1 A1")}(a) \(P_0 = I_0^2R = 3.0^2 \times 8.0 = 72\ \text{W}\).`,
			R`${mk("A1")}Mean power \(= \tfrac12 \times 72 = 36\ \text{W}\).`,
			R`${mk("A1")}(b) \(E = Pt = 36 \times 300 = 1.1\times10^{4}\ \text{J}\).`,
			`${mk("B1")}(c) A smooth repeating curve that is never negative, varying between 0 and 72 W.`,
			R`${mk("B1")}The current has period \(\dfrac{2\pi}{100\pi} = 0.020\ \text{s}\). The power has two peaks in each cycle of the current, so its period is \(0.010\ \text{s}\).`,
		],
		answer: R`(a) 72 W, 36 W (b) \(1.1\times10^{4}\) J (c) from 0 to 72 W, with period 0.010 s`,
	},
	{
		level: "standard", title: "Follow the current", marks: 5,
		q: `<p>The diagram shows a bridge rectifier.</p>${fig(bridge(), "", 50)}<p>(a) State the type of rectification produced. (b) State which diodes conduct when the upper input terminal is positive. (c) Explain why the current in <i>R</i> is always in the same direction.</p>`,
		steps: [
			`${mk("B1")}(a) Full-wave rectification.`,
			`${mk("B1")}(b) Diodes D1 and D3.`,
			`${mk("B1")}(c) When the upper terminal is positive, current passes through D1, down through <i>R</i>, and returns through D3.`,
			`${mk("B1")}When the lower terminal is positive, current passes through D4, down through <i>R</i>, and returns through D2.`,
			`${mk("B1")}In both halves of the cycle the current enters <i>R</i> at the same end.`,
		],
		answer: "(a) full-wave (b) D1 and D3 (c) both paths go down through <i>R</i>",
	},
	{
		level: "standard", title: "Half the wave, half the power", marks: 6,
		q: "<p>A 12 V r.m.s. sinusoidal supply is connected to a 20 Ω resistor. An ideal diode is then added in series. Calculate (a) the peak p.d. across the resistor, (b) the mean power without the diode, (c) the mean power with the diode and (d) the r.m.s. p.d. across the resistor with the diode.</p>",
		steps: [
			R`${mk("A1")}(a) \(V_0 = 12\sqrt2 = 17\ \text{V}\). An ideal diode does not change the peak.`,
			R`${mk("A1")}(b) \(P = \dfrac{V_\text{r.m.s.}^2}{R} = \dfrac{12^2}{20} = 7.2\ \text{W}\).`,
			`${mk("C1")}(c) One half of every cycle is unchanged and the other half gives zero power.`,
			R`${mk("A1")}Mean power \(= \tfrac12 \times 7.2 = 3.6\ \text{W}\).`,
			R`${mk("C1")}(d) By definition \(P = \dfrac{V_\text{r.m.s.}^2}{R}\), so \(V_\text{r.m.s.} = \sqrt{3.6 \times 20}\).`,
			R`${mk("A1")}\(V_\text{r.m.s.} = 8.5\ \text{V}\).`,
		],
		answer: "(a) 17 V (b) 7.2 W (c) 3.6 W (d) 8.5 V",
		note: R`The r.m.s. value is not halved, and \(V_0/\sqrt2\) does not work here because the output is not a full sine wave. Halve the <b>power</b>.`,
	},
	{
		level: "hard", title: "From trace to equation", marks: 7,
		q: `<p>The graph shows the variation with time of an alternating p.d.</p>${fig(ex6Graph, "", 58)}<p>(a) Write an equation for <i>V</i> in terms of <i>t</i>. (b) Calculate <i>V</i> at <i>t</i> = 1.0 ms. (c) Calculate the time at which <i>V</i> first reaches 3.0 V.</p>`,
		steps: [
			R`${mk("C1")}(a) From the graph, \(V_0 = 6.0\ \text{V}\) and \(T = 8.0\ \text{ms}\).`,
			R`${mk("C1")}\(\omega = \dfrac{2\pi}{T} = \dfrac{2\pi}{8.0\times10^{-3}} = 785\ \text{rad s}^{-1}\).`,
			R`${mk("A1")}\(V = 6.0\sin(785t)\), with \(V\) in volts and \(t\) in seconds.`,
			R`${mk("C1 A1")}(b) \(V = 6.0\sin(785 \times 1.0\times10^{-3}) = 6.0\sin(0.785) = 4.2\ \text{V}\).`,
			R`${mk("C1")}(c) \(\sin(785t) = 0.50\), so \(785t = 0.524\) rad.`,
			R`${mk("A1")}\(t = 6.7\times10^{-4}\ \text{s}\).`,
		],
		answer: R`(a) \(V = 6.0\sin(785t)\) (b) 4.2 V (c) 0.67 ms`,
		note: "Set your calculator to <b>radians</b>. In degrees, part (b) would give 0.08 V, which clearly does not match the graph.",
	},
	{
		level: "hard", title: "Finding the smoothing capacitor", marks: 7,
		q: `<p>A full-wave rectified p.d. is smoothed by a capacitor <i>C</i> connected across a 1.2 kΩ load. The solid line shows the p.d. across the load.</p>${fig(ripple, "", 58)}<p>The p.d. falls from 17.0 V to 14.0 V in 8.1 ms. (a) Determine the frequency of the alternating supply. (b) Calculate <i>C</i>. (c) State and explain the effect on the ripple of connecting a second 1.2 kΩ load in parallel with the first.</p>`,
		steps: [
			R`${mk("C1")}(a) Peaks are 10 ms apart. Full-wave rectification gives two peaks per cycle, so \(T = 20\ \text{ms}\).`,
			R`${mk("A1")}\(f = \dfrac{1}{0.020} = 50\ \text{Hz}\).`,
			R`${mk("C1")}(b) \(14.0 = 17.0\,e^{-t/RC}\), so \(\dfrac{t}{RC} = \ln\dfrac{17.0}{14.0} = 0.194\).`,
			R`${mk("C1")}\(RC = \dfrac{8.1\times10^{-3}}{0.194} = 0.0417\ \text{s}\).`,
			R`${mk("A1")}\(C = \dfrac{0.0417}{1200} = 3.5\times10^{-5}\ \text{F}\) (35 μF).`,
			`${mk("B1")}(c) The total load resistance is halved, so the time constant is halved.`,
			`${mk("B1")}The capacitor discharges more quickly between peaks, so the ripple is larger.`,
		],
		answer: "(a) 50 Hz (b) 35 μF (c) larger ripple",
	},
	{
		level: "hard", title: "An r.m.s. value without √2", marks: 6,
		q: `<p>The current in a 5.0 Ω resistor varies as shown.</p>${fig(ex8Graph, "", 56)}<p>(a) Calculate the mean power in the resistor. (b) Calculate the r.m.s. current. (c) Explain why dividing the peak current by √2 gives the wrong answer.</p>`,
		steps: [
			R`${mk("C1")}(a) Power is \(I^2R\): \(4.0^2 \times 5.0 = 80\ \text{W}\) for 2 ms, then \((-2.0)^2 \times 5.0 = 20\ \text{W}\) for 6 ms.`,
			R`${mk("C1")}Mean power \(= \dfrac{(80 \times 2) + (20 \times 6)}{8}\).`,
			R`${mk("A1")}Mean power \(= 35\ \text{W}\).`,
			R`${mk("C1")}(b) \(35 = I_\text{r.m.s.}^2 \times 5.0\).`,
			R`${mk("A1")}\(I_\text{r.m.s.} = \sqrt{7.0} = 2.6\ \text{A}\).`,
			`${mk("B1")}(c) The factor of √2 applies only to a sinusoidal current.`,
		],
		answer: "(a) 35 W (b) 2.6 A (c) the current is not sinusoidal",
		note: "Root-mean-square is a recipe, read backwards: <b>square</b> the values, find the <b>mean</b>, take the <b>root</b>. The minus sign disappears at the first step.",
	},
	{
		level: "critical", title: "Real diodes take their share", marks: 7,
		q: "<p>A 6.0 V r.m.s., 50 Hz sinusoidal supply is connected to a bridge rectifier and a resistor. Assume that each diode has a p.d. of 0.70 V across it when it conducts, and does not conduct below this. Calculate (a) the peak p.d. across the resistor, (b) the number of peaks per second in the output and (c) the percentage of the time for which there is no current in the resistor.</p>",
		steps: [
			R`${mk("C1")}(a) Peak input \(= 6.0\sqrt2 = 8.49\ \text{V}\).`,
			R`${mk("A1")}Two diodes conduct in series, so peak output \(= 8.49 - 1.40 = 7.1\ \text{V}\).`,
			`${mk("A1")}(b) Two peaks per cycle: 100 per second.`,
			`${mk("C1")}(c) There is no current while the size of the input p.d. is less than 1.40 V.`,
			R`${mk("C1")}\(8.49\sin\theta = 1.40\), so \(\theta = 0.166\) rad.`,
			R`${mk("C1")}In each half-cycle (\(\pi\) rad) this happens at the start and at the end: \(2 \times 0.166 = 0.331\) rad.`,
			R`${mk("A1")}Percentage \(= \dfrac{0.331}{\pi} \times 100 = 11\%\).`,
		],
		answer: "(a) 7.1 V (b) 100 (c) 11%",
		note: "Unless a question tells you otherwise, treat diodes as ideal, with no p.d. across them when they conduct.",
	},
	{
		level: "critical", title: "Designing a power supply", marks: 7,
		q: "<p>A rectified 50 Hz supply has a peak p.d. of 15 V. It is smoothed by a capacitor in parallel with a 600 Ω load. The p.d. across the load must not fall below 13.5 V. (a) By assuming that the capacitor discharges for the whole time between peaks, estimate the smallest suitable capacitance for full-wave rectification. (b) Repeat for half-wave rectification. (c) Explain whether the assumption makes the estimate too large or too small.</p>",
		steps: [
			R`${mk("C1")}(a) \(T = 20\ \text{ms}\), so full-wave peaks are \(10\ \text{ms}\) apart.`,
			R`${mk("C1")}\(13.5 = 15\,e^{-t/RC}\), so \(RC = \dfrac{0.010}{\ln(15/13.5)} = 0.0949\ \text{s}\).`,
			R`${mk("A1")}\(C = \dfrac{0.0949}{600} = 1.6\times10^{-4}\ \text{F}\).`,
			R`${mk("C1")}(b) Half-wave peaks are \(20\ \text{ms}\) apart, so \(RC\) must be twice as large.`,
			R`${mk("A1")}\(C = 3.2\times10^{-4}\ \text{F}\).`,
			`${mk("B1")}(c) The capacitor starts to recharge before the next peak, when the rising input reaches the p.d. across it. So it really discharges for less time than assumed.`,
			`${mk("B1")}A smaller capacitance would be enough, so the estimate is too large (which is safe).`,
		],
		answer: "(a) 160 μF (b) 320 μF (c) too large",
	},
];

export default {
	num: 21,
	code: "A2",
	name: "Alternating currents",
	papers: "Paper 4",
	hook: "The mains reverses direction many times a second, yet your phone needs a steady supply. This topic explains how to measure a current that averages zero, and how to turn it into one that doesn't.",
	cover,
	learn: [
		"use the terms period, frequency and peak value",
		R`use equations of the form \(x = x_0\sin\omega t\)`,
		"explain why mean power is half the maximum power for a sinusoidal current",
		"define r.m.s. values and use them",
		"distinguish half-wave from full-wave rectification, with graphs and circuits",
		"explain smoothing, and how <i>C</i> and <i>R</i> affect the ripple",
	],
	need: ["Power formulas (topic 9)", "Diodes (topic 9)", "Capacitor discharge and time constant (topic 19)", "Angles in radians"],

	body: R`
<h2>Describing an alternating current</h2>
<p>A <b>direct</b> current is always in one direction. An <b>alternating</b> current reverses direction regularly. The mains supply varies as a sine wave:</p>
\[ I = I_0\sin\omega t \qquad\qquad V = V_0\sin\omega t \]
${fig(sineFig, "A sinusoidal p.d. The orange line is the r.m.s. value, explained in section 2.", 68)}
${table(
	["Term", "Meaning", "Symbol"],
	[
		["Period", "time for one complete cycle", R`\(T\)`],
		["Frequency", "number of complete cycles per unit time", R`\(f = 1/T\)`],
		["Peak value", "maximum value, measured from zero", R`\(I_0\), \(V_0\)`],
		["Angular frequency", "the number multiplying \\(t\\) inside the sine", R`\(\omega = 2\pi f = 2\pi/T\)`],
	],
)}
${trap("Three easy slips", R`<ul><li>The number in front of \(t\) is \(\omega\), <b>not</b> the frequency. Divide by \(2\pi\).</li><li>The peak value is measured from zero to the top, not from bottom to top.</li><li>\(\omega t\) is in <b>radians</b>. Check your calculator.</li></ul>`)}
${quick(R`A current is \(I = 2.0\sin(40\pi t)\). What is its frequency?`, R`\(f = \dfrac{40\pi}{2\pi} = 20\ \text{Hz}\)`)}

<h2>Power and r.m.s. values</h2>
${story("The mean is useless", "<p>Average an alternating current over a cycle and you get zero: it spends equal time going each way. Yet the kettle still boils. Heating does not care about direction, so we need an average that ignores the sign. Squaring does exactly that.</p>")}
<p>In a resistor, \(P = I^2R\). The square makes the power positive in both halves of the cycle.</p>
${fig(powerFig, R`Power in a resistor with a sinusoidal current. The curve touches zero twice per cycle and every peak reaches \(P_0\).`, 68)}
${derive("Mean power is half the maximum power", [
	R`With \(I = I_0\sin\omega t\), the power is \(P = I_0^2R\sin^2\omega t\).`,
	R`The maximum is \(P_0 = I_0^2R\), when \(\sin^2\omega t = 1\).`,
	R`The curve of \(\sin^2\omega t\) is symmetrical about \(\tfrac12\): the parts above the line \(\tfrac12P_0\) fit exactly into the gaps below it.`,
	R`So the mean power is \(\langle P\rangle = \tfrac12 I_0^2R = \tfrac12 P_0\).`,
])}
${def("Root-mean-square (r.m.s.) current", "<p>The value of the <b>steady</b> (direct) current that produces the same <b>mean power</b> in a resistor as the alternating current.</p><p>The r.m.s. voltage is defined in the same way.</p>")}
${derive("The factor of √2", [
	R`By definition, \(I_\text{r.m.s.}^2R = \langle P\rangle\).`,
	R`For a sinusoidal current, \(\langle P\rangle = \tfrac12 I_0^2R\).`,
	R`So \(I_\text{r.m.s.}^2 = \tfrac12 I_0^2\), which gives \(I_\text{r.m.s.} = \dfrac{I_0}{\sqrt2}\).`,
])}
\[ I_\text{r.m.s.} = \frac{I_0}{\sqrt2} \qquad\qquad V_\text{r.m.s.} = \frac{V_0}{\sqrt2} \]
${key("With r.m.s. values, use the d.c. formulas", R`<p>Mean power \(= V_\text{r.m.s.}I_\text{r.m.s.} = I_\text{r.m.s.}^2R = \dfrac{V_\text{r.m.s.}^2}{R}\). There is no extra half. If you use peak values, \(V_0I_0\) gives the <b>maximum</b> power, and you must halve it.</p>`)}
${trap("Defining r.m.s. as “peak over √2”", "<p>That is a formula, true only for sine waves. It is not the definition. In March 2026, examiners wanted <b>mean power</b> in the answer. Leaving out “mean” also loses the mark.</p>")}
${quick("The mains is 230 V r.m.s. What is its peak value?", R`\(230\sqrt2 = 325\ \text{V}\)`)}

<h2>Rectification</h2>
${def("Rectification", "<p>The conversion of an alternating current into a direct current.</p>")}
<p>A <b>diode</b> does this because it conducts in one direction only.</p>
<h3>Half-wave: one diode</h3>
${figs([
	[halfCircuit, "A single diode in series with the load."],
	[wave(half, { w: 330, c: C.orange, xt: [[1, "T"]], under: [{ f: sin, c: C.grey, dash: true, w: 1.2 }] }), "Output across <i>R</i> (solid) and input (dashed)."],
])}
<p>In one half of the cycle the diode conducts and the output follows the input. In the other half it does not conduct, so there is no current and the output is zero.</p>
<h3>Full-wave: four diodes in a bridge</h3>
${fig(bridge(), "A bridge rectifier. Wires that cross without a dot are not connected.", 56)}
<p>All four diodes point towards the positive output terminal. That is the quickest way to check a drawing.</p>
${figs([
	[bridge({ on: "pos" }), "Upper terminal positive: D1 and D3 (orange) conduct."],
	[bridge({ on: "neg" }), "Lower terminal positive: D4 and D2 (orange) conduct."],
])}
<p>Whichever way round the input is, the current goes <b>down</b> through \(R\). The negative half of the wave is not thrown away; it is turned over.</p>
${fig(wave(full, { w: 460, c: C.orange, xt: [[1, "T"]], under: [{ f: sin, c: C.grey, dash: true, w: 1.2 }] }), "Full-wave rectified output (solid). There are two peaks in every period of the input.", 66)}
${table(
	["", "Half-wave", "Full-wave"],
	[
		["Diodes", "1", "4, in a bridge"],
		["What happens to the negative half", "removed: output is zero", "reversed: output is positive"],
		["Peaks per cycle of the input", "1", "2"],
		["Peak power in <i>R</i> (ideal diodes)", R`\(P_0\)`, R`\(P_0\)`],
		["Mean power in <i>R</i>", R`\(\tfrac14P_0\), half the unrectified value`, R`\(\tfrac12P_0\), same as unrectified`],
	],
)}
${tip("Mean power after rectification", R`<p>Full-wave: the mean power is unchanged, because power does not depend on the direction of the current. Half-wave: every other pulse of power is missing, so the mean is halved. The peaks that remain are the same height.</p>`)}
${quick("In a bridge rectifier, how many diodes conduct at any one time?", "Two. They are in series with the load.")}

<h2>Smoothing</h2>
<p>A rectified p.d. is in one direction, but it still drops to zero many times a second. A <b>capacitor in parallel with the load</b> fills in the gaps.</p>
${fig(bridge({ cap: true, names: false }), "The smoothing capacitor is connected across the load.", 54)}
<ol>
<li>As the rectified p.d. rises, the capacitor charges to the peak value.</li>
<li>When the rectified p.d. falls, the capacitor discharges through the load and keeps the current going.</li>
<li>When the next rise reaches the p.d. across the capacitor, it is charged up again.</li>
</ol>
${figs([
	[smoothFig(half, 1.6), "Half-wave, smoothed: a longer wait between peaks."],
	[smoothFig(full, 1.6), "Full-wave, smoothed: same <i>C</i> and <i>R</i>, smaller ripple."],
])}
<p>The variation that remains is called the <b>ripple</b>. Between peaks the p.d. follows the discharge curve from topic 19:</p>
\[ V = V_0\,e^{-t/RC} \]
${key("Bigger RC, smaller ripple", R`<p>If \(RC\) is much longer than the time between peaks, the capacitor hardly discharges before it is topped up. So the output is smoother when:</p><ul><li>the <b>capacitance is larger</b>, or</li><li>the <b>load resistance is larger</b> (a smaller current is drawn).</li></ul>`)}
${figs([
	[smoothFig(full, 0.45), R`Small \(RC\): large ripple.`],
	[smoothFig(full, 5, { c: C.teal }), R`Large \(RC\): almost steady.`],
])}
${trap("The capacitor does not rectify", "<p>Diodes rectify. The capacitor smooths. Examiners reported this mix-up in March 2026.</p>")}
${tip("Drawing a smoothed output", "<p>Start at a peak. Draw a gentle curve downwards until it <b>meets the next rising part</b> of the rectified wave, then follow that wave up to the peak. Do not go above the peak, and do not draw a straight line from one peak to the next.</p>")}
`,

	formulas: [
		{ tex: R`x = x_0\sin\omega t`, says: "Sinusoidal alternating current or voltage", where: R`\(\omega t\) in radians`, given: true },
		{ tex: R`\omega = 2\pi f = \frac{2\pi}{T}`, says: "Angular frequency from frequency or period", where: R`\(\omega\) in rad s<sup>−1</sup>`, given: false },
		{ tex: R`I_\text{r.m.s.} = \frac{I_0}{\sqrt2}`, says: "R.m.s. current", where: "sinusoidal current only", given: false },
		{ tex: R`V_\text{r.m.s.} = \frac{V_0}{\sqrt2}`, says: "R.m.s. voltage", where: "sinusoidal voltage only", given: false },
		{ tex: R`\langle P\rangle = \tfrac12 P_0`, says: "Mean power in a resistor", where: "sinusoidal current only", given: false },
		{ tex: R`\langle P\rangle = I_\text{r.m.s.}^2R = \frac{V_\text{r.m.s.}^2}{R}`, says: "Mean power from r.m.s. values", where: "any waveform", given: false },
		{ tex: R`V = V_0\,e^{-t/RC}`, says: "Discharge of the smoothing capacitor between peaks", where: R`from \(x = x_0e^{-t/RC}\)`, given: true },
	],

	examples,

	exam: {
		intro: "<p>Alternating currents is a Paper 4 topic. Expect short definitions, calculations with the sine equation, and graphs to sketch on a printed grid. Smoothing questions bring in capacitor discharge from topic 19.</p>",
		patterns: [
			["Define r.m.s. current or voltage", "Steady value, same mean power, in a resistor. All three ideas."],
			["Find the frequency or r.m.s. value from an equation", R`Match it to \(x = x_0\sin\omega t\) first.`],
			["Sketch power against time", R`Never negative, touches zero twice per cycle, rounded at the bottom, all peaks at \(P_0\).`],
			["Complete a bridge rectifier, or mark the output polarity", "All diodes point towards the positive output. Trace the path for each half-cycle."],
			["Sketch the smoothed output", "Curve down from each peak to meet the next rise."],
			["Find <i>C</i> or <i>R</i> from the ripple", R`Read two p.d.s and the time between them, then use logs.`],
			["Compare mean power before and after rectification", "Full-wave: same. Half-wave: half."],
		],
		wording: [
			["Define r.m.s. voltage", "The steady voltage that produces the same mean power in a resistor as the alternating voltage."],
			["State what is meant by rectification", "The conversion of alternating current to direct current."],
			["Distinguish half-wave from full-wave rectification", "Half-wave: the voltage in one direction is removed. Full-wave: the voltage in one direction is reversed."],
			["State the function of the capacitor", "To smooth the output: it reduces the variation in the p.d. across the load."],
			["Explain why full-wave rectification does not change the mean power", "Power depends on the square of the current, so reversing the direction of the current has no effect on it."],
			["Explain the effect of a larger capacitance", "The time constant is larger, so the capacitor discharges less between peaks and the ripple is smaller."],
		],
		mistakes: [
			"Giving the maximum power when the question asks for the mean power.",
			"Mixing a peak value with an r.m.s. value in the same calculation.",
			"Using √2 for a waveform that is not a sine wave.",
			"Saying that half-wave rectification halves the r.m.s. current. It halves the mean <b>power</b>.",
			"Drawing the power graph with the same period as the current. Its period is half as long.",
			"Drawing sharp points at the bottom of a power graph. Those belong to the full-wave p.d. graph.",
			"Putting the smoothing capacitor in series with the load. It goes in parallel.",
			"Rounding to one significant figure. Give two or three.",
		],
	},

	practice: [
		{ level: "easy", q: "An alternating p.d. has a peak value of 17 V. Calculate its r.m.s. value.", a: R`\(17/\sqrt2 = 12\ \text{V}\)` },
		{ level: "easy", q: R`An alternating current is \(I = 0.50\sin(628t)\). Calculate its frequency.`, a: R`\(628/2\pi = 100\ \text{Hz}\)` },
		{ level: "standard", q: "A sinusoidal current of peak value 2.0 A passes through a 15 Ω resistor. Calculate the mean power.", a: R`\(\tfrac12 \times 2.0^2 \times 15 = 30\ \text{W}\)` },
		{ level: "standard", q: "State the function of (a) the diodes and (b) the capacitor in a d.c. power supply.", a: "(a) To rectify: convert a.c. to d.c. (b) To smooth: reduce the variation in the output p.d." },
		{ level: "standard", q: "A 60 Hz supply is full-wave rectified. Calculate the time between adjacent peaks of the output.", a: R`\(\dfrac{1}{2 \times 60} = 8.3\times10^{-3}\ \text{s}\)` },
		{ level: "standard", q: "A resistor is connected to a sinusoidal supply of peak p.d. 10 V. Calculate the steady p.d. that would give the same mean power.", a: R`This is the r.m.s. value: \(10/\sqrt2 = 7.1\ \text{V}\)` },
		{ level: "hard", q: R`For the p.d. \(V = 20\sin(250t)\), calculate the first time after \(t = 0\) at which \(V = 10\ \text{V}\).`, a: R`\(250t = \sin^{-1}(0.50) = 0.524\), so \(t = 2.1\times10^{-3}\ \text{s}\)` },
		{ level: "hard", q: "The capacitor in a smoothing circuit is replaced by one of twice the capacitance, and the load resistance is halved. State and explain the effect on the ripple.", a: R`No change: \(RC\) is the same, so the p.d. falls by the same fraction between peaks.` },
		{ level: "critical", q: "One diode in a bridge rectifier breaks so that it never conducts. The output is not smoothed. Describe the new output and state what happens to the mean power in the load.", a: "Current needs two diodes in series, so one of the two paths is lost. The output becomes half-wave rectified, with zero p.d. for half of every cycle. The mean power is halved." },
	],

	recap: [
		R`In \(x = x_0\sin\omega t\), \(x_0\) is the peak and \(\omega = 2\pi f\).`,
		"R.m.s. value: the steady value giving the same mean power in a resistor.",
		R`For sine waves: divide the peak by \(\sqrt2\), and mean power is half the maximum.`,
		"One diode removes half the wave. Four diodes in a bridge turn it over.",
		"Full-wave rectification keeps the mean power the same; half-wave halves it.",
		R`A capacitor in parallel with the load smooths the output. A larger \(RC\) gives a smaller ripple.`,
	],

	checks: [
		["Ex1 rms", 34 / Math.SQRT2, 24],
		["Ex1 f", 377 / (2 * Math.PI), 60],
		["Ex1 T", (2 * Math.PI) / 377, 0.017, 0.025],
		["Ex2 I", 1150 / 230, 5.0],
		["Ex2 I0", 5 * Math.SQRT2, 7.1],
		["Ex2 P0", 230 * Math.SQRT2 * 5 * Math.SQRT2, 2300],
		["Ex3 P0", 9 * 8, 72],
		["Ex3 mean", (3 / Math.SQRT2) ** 2 * 8, 36],
		["Ex3 E", 36 * 300, 1.1e4, 0.02],
		["Ex5 V0", 12 * Math.SQRT2, 17],
		["Ex5 P", 144 / 20, 7.2],
		["Ex5 rms", (12 * Math.SQRT2) / 2, 8.5],
		["Ex6 omega", (2 * Math.PI) / 8e-3, 785],
		["Ex6 V", 6 * Math.sin(Math.PI / 4), 4.2, 0.012],
		["Ex6 degrees", 6 * Math.sin((0.785 * Math.PI) / 180), 0.08, 0.03],
		["Ex6 t", 8e-3 / 12, 6.7e-4],
		["Ex7 tau", tau7, 0.0417],
		["Ex7 C", tau7 / 1200, 3.5e-5],
		["Ex7 discharge time", 5 + (Math.asin(14 / 17) / Math.PI) * 10, 8.1],
		["Ex8 P", (80 * 2 + 20 * 6) / 8, 35],
		["Ex8 I", Math.sqrt((16 * 2 + 4 * 6) / 8), 2.6, 0.02],
		["Ex9 V", 6 * Math.SQRT2 - 1.4, 7.1],
		["Ex9 dead", dead * 100, 11, 0.05],
		["Ex10 tau", 0.01 / Math.log(15 / 13.5), 0.0949],
		["Ex10 C", 0.01 / Math.log(15 / 13.5) / 600, 1.6e-4, 0.015],
		["Ex10 C half", 0.02 / Math.log(15 / 13.5) / 600, 3.2e-4, 0.015],
		["Quick f", (40 * Math.PI) / (2 * Math.PI), 20],
		["Quick mains", 230 * Math.SQRT2, 325],
		["P1", 17 / Math.SQRT2, 12],
		["P2", 628 / (2 * Math.PI), 100],
		["P3", 0.5 * 4 * 15, 30],
		["P5", 1 / 120, 8.3e-3],
		["P6", 10 / Math.SQRT2, 7.1],
		["P7", Math.asin(0.5) / 250, 2.1e-3],
		...examples.map((x) => [`marks: ${x.title}`, (x.steps.join("").match(/class="mk">[^<]*/g) ?? []).join(" ").match(/[ABCM]1/g).length, x.marks]),
	],
};
