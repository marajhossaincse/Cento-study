import { arrow, C, circle, def, derive, fig, figs, key, line, M, mk, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const c = 3.0e8;
const u = 1.66e-27;
const NA = 6.02e23;
const uJ = u * c * c; // energy equivalent of 1 u, from data-page values
const MeV = 1.6e-13;
const yr = 365 * 24 * 3600;
const LN2 = Math.LN2;

// ---------- figures ----------

// Repeatable pseudo-random numbers, so the figure is the same on every build.
const rng = (seed) => () => {
	seed = (seed * 1664525 + 1013904223) % 4294967296;
	return seed / 4294967296;
};

/** Cluster of nucleons: p protons (orange) and n neutrons (blue) around (x,y). */
const nucleus = (x, y, p, n, r = 6) => {
	const total = p + n;
	const out = [];
	let placedP = 0;
	for (let i = 0; i < total; i++) {
		const rad = r * 1.02 * Math.sqrt(i + 0.35) * 1.02;
		const a = i * 2.39996;
		const isP = Math.round(((i + 1) * p) / total) > placedP;
		placedP += isP ? 1 : 0;
		out.push(circle(x + rad * Math.cos(a), y + rad * Math.sin(a), r, { fill: isP ? "#f3b08f" : "#a9c4ee", c: isP ? C.orange : C.blue, w: 1 }));
	}
	return out.join("");
};

const cover = svg(
	620, 170,
	nucleus(150, 82, 20, 28, 6.5), circle(40, 82, 6.5, { fill: "#a9c4ee", c: C.blue, w: 1 }), arrow(50, 82, 92, 82, { c: C.blue }), T(40, 108, "neutron"),
	arrow(212, 82, 290, 82, { w: 2.4 }),
	nucleus(370, 44, 9, 12, 6.5), nucleus(378, 126, 9, 12, 6.5),
	[[440, 60, 494, 36], [446, 84, 504, 84], [440, 110, 494, 134]].map(([a, b, d, f]) => arrow(a, b, d, f, { c: C.blue }) + circle(d + 7, f + (f < 80 ? -3 : f > 90 ? 3 : 0), 6.5, { fill: "#a9c4ee", c: C.blue, w: 1 })),
	T(520, 88, "+ energy", { a: "start", b: true, c: C.orange, size: 15 }),
);

const defectFig = svg(
	460, 190,
	nucleus(90, 74, 2, 2, 13), T(90, 128, "helium-4 nucleus"), M(90, 152, R`4.001505\,u`),
	arrow(140, 74, 232, 74, { c: C.teal, w: 2.4 }), T(186, 60, "supply energy", { c: C.teal, size: 12.5 }),
	circle(270, 40, 13, { fill: "#f3b08f", c: C.orange }), circle(400, 34, 13, { fill: "#f3b08f", c: C.orange }), circle(300, 100, 13, { fill: "#a9c4ee", c: C.blue }), circle(420, 92, 13, { fill: "#a9c4ee", c: C.blue }),
	T(345, 128, "4 separate nucleons, far apart"), M(345, 152, R`4.031882\,u`), T(230, 182, "the separate nucleons have more mass", { size: 12.5, c: C.grey }),
);

const beData = [[1, 0], [2, 1.112], [3, 2.7], [4, 7.074], [6, 5.332], [7, 5.606], [9, 6.463], [12, 7.68], [14, 7.476], [16, 7.976], [20, 8.032], [28, 8.448], [32, 8.493], [40, 8.551], [56, 8.79], [62, 8.795], [84, 8.717], [90, 8.71], [98, 8.635], [120, 8.505], [138, 8.393], [158, 8.202], [184, 8.005], [197, 7.916], [208, 7.867], [235, 7.591], [238, 7.57]];
const beFig = plot({
	w: 560, h: 300, x: [0, 250], y: [0, 10], xl: R`\text{nucleon number } A`, yl: R`\text{binding energy per nucleon / MeV}`, xt: [50, 100, 150, 200, 250], yt: [2, 4, 6, 8], grid: true,
	curves: [{ pts: beData, c: C.blue }],
	points: [{ at: [4, 7.074], c: C.orange, label: R`^{4}_{2}\text{He}`, dx: 30, dy: 12 }, { at: [2, 1.112], c: C.orange, label: R`^{2}_{1}\text{H}`, dx: 12, dy: 0 }, { at: [56, 8.79], c: C.orange, label: R`^{56}_{26}\text{Fe}`, dx: 0, dy: 20, a: "middle" }, { at: [235, 7.591], c: C.orange, label: R`^{235}_{\ 92}\text{U}`, dx: 0, dy: 20, a: "middle" }],
	arrows: [{ from: [22, 3.4], to: [46, 5.6], c: C.teal }, { from: [196, 6.6], to: [150, 7.1], c: C.purple }],
	texts: [{ at: [28, 2.6], s: "fusion moves nuclei this way", a: "start", c: C.teal }, { at: [118, 5.7], s: "fission moves nuclei this way", a: "start", c: C.purple }],
});

const fissionFusion = svg(
	520, 210,
	T(6, 18, "Fission: one large nucleus splits", { a: "start", b: true }),
	circle(18, 62, 5, { fill: "#a9c4ee", c: C.blue }), arrow(27, 62, 62, 62, { c: C.blue }), nucleus(108, 62, 14, 20, 5), arrow(158, 62, 214, 62), nucleus(258, 62, 7, 10, 5), nucleus(318, 62, 6, 9, 5), arrow(352, 52, 388, 38, { c: C.blue }), arrow(352, 72, 388, 86, { c: C.blue }), T(396, 66, "neutrons + energy", { a: "start", size: 12 }),
	T(6, 126, "Fusion: two small nuclei join", { a: "start", b: true }),
	nucleus(52, 168, 1, 1, 7), nucleus(112, 168, 1, 2, 7), T(82, 173, "+"), arrow(158, 168, 214, 168), nucleus(258, 168, 2, 2, 7), T(286, 173, "+"), circle(308, 168, 7, { fill: "#a9c4ee", c: C.blue }), T(330, 172, "neutron + energy", { a: "start", size: 12 }),
);

const noise = (() => {
	const r = rng(20261);
	const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
	const f = (t) => 80 * Math.exp((-LN2 * t) / 40);
	const pts = Array.from({ length: 41 }, (_, i) => [i * 2.5, Math.max(0, f(i * 2.5) + gauss() * Math.sqrt(f(i * 2.5)) * 0.8)]);
	return plot({
		w: 420, h: 240, x: [0, 100], y: [0, 100], xl: R`t\,/\,\text{s}`, yl: R`\text{count rate / s}^{-1}`, xt: [20, 40, 60, 80, 100], yt: [20, 40, 60, 80],
		curves: [{ pts, c: C.orange, w: 1.6 }, { f, c: C.blue, dash: true, w: 2 }],
		texts: [{ at: [52, 78], s: "readings fluctuate: random", c: C.orange, a: "start" }, { at: [52, 66], s: "underlying trend: exponential", c: C.blue, a: "start" }],
	});
})();

const halfLife = plot({
	w: 440, h: 260, x: [0, 5], y: [0, 1.08], xl: R`\text{time}`, yl: R`x`, xt: [[1, R`t_{1/2}`], [2, R`2t_{1/2}`], [3, R`3t_{1/2}`], [4, R`4t_{1/2}`]], yt: [[1, "x_0"], [0.5, R`\tfrac12 x_0`], [0.25, R`\tfrac14 x_0`], [0.125, R`\tfrac18 x_0`]],
	curves: [{ f: (t) => 2 ** -t, c: C.blue }],
	lines: [1, 2, 3].flatMap((n) => [{ from: [0, 2 ** -n], to: [n, 2 ** -n] }, { from: [n, 0], to: [n, 2 ** -n] }]),
	points: [1, 2, 3].map((n) => ({ at: [n, 2 ** -n] })),
	texts: [{ at: [2.3, 0.82], s: "x can be activity, number of", a: "start" }, { at: [2.3, 0.73], s: "undecayed nuclei or count rate", a: "start" }],
});

const lnFig = plot({
	w: 330, h: 240, x: [0, 10], y: [0, 6], xl: R`t`, yl: R`\ln x`, xt: [], yt: [[5, R`\ln x_0`]],
	curves: [{ f: (t) => 5 - 0.42 * t, c: C.blue }],
	lines: [{ from: [3, 3.74], to: [3, 2.06], c: C.orange }, { from: [3, 2.06], to: [7, 2.06], c: C.orange }],
	texts: [{ at: [5.3, 4.2], m: R`\text{gradient} = -\lambda`, a: "start" }],
});
const growth = plot({
	w: 330, h: 240, x: [0, 5], y: [0, 1.1], xl: R`t\,/\,t_{1/2}`, yl: R`\text{number of nuclei}`, xt: [1, 2, 3, 4], yt: [[1, "N_0"], [0.5, R`\tfrac12 N_0`]],
	curves: [{ f: (t) => 2 ** -t, c: C.blue }, { f: (t) => 1 - 2 ** -t, c: C.orange }],
	lines: [{ from: [1, 0], to: [1, 0.5] }],
	texts: [{ at: [3.2, 0.24], s: "parent", c: C.blue, a: "start" }, { at: [3.2, 0.77], s: "stable daughter", c: C.orange, a: "start" }],
});

const detector = svg(
	440, 180,
	circle(150, 92, 10, { fill: C.fillOrange, c: C.orange }), T(150, 152, "source: emits in all directions", { size: 12.5 }),
	Array.from({ length: 10 }, (_, i) => {
		const a = (i * 36 * Math.PI) / 180 + 0.31;
		return arrow(150 + 14 * Math.cos(a), 92 + 14 * Math.sin(a), 150 + 42 * Math.cos(a), 92 + 42 * Math.sin(a), { c: C.grey, w: 1.4, head: 7 });
	}),
	arrow(166, 92, 300, 92, { c: C.orange, w: 2 }), line(250, 50, 250, 82, { c: C.light, w: 1 }), T(250, 42, "air absorbs some", { size: 12.5 }),
	rect(304, 74, 96, 36, { fill: C.fillGrey, r: 4 }), T(352, 97, "detector"), T(352, 130, "catches a small fraction", { size: 12.5 }),
);

// ---------- calculations quoted in the notes ----------
const dmHe = 2 * 1.007276 + 2 * 1.008665 - 4.001505;
const dmLi = 3 * 1.007276 + 4 * 1.008665 - 7.014357;
const dmDT = 2.013553 + 3.0155 - 4.001505 - 1.008665;
const lamCo = 0.693 / (5.27 * yr);
const NCo = 1.5e-9 / (60 * u);
const lam6 = Math.log(640 / 210) / 5;
const dmPo = 209.936793 - 205.929481 - 4.001506;
const Kalpha = (dmPo * uJ * 205.929481) / (205.929481 + 4.001506);

export default {
	num: 23,
	code: "A2",
	name: "Nuclear physics",
	papers: "Paper 4",
	hook: "Why a nucleus weighs less than the pieces it is made from, how that missing mass powers the stars, and how to predict a process that is completely random.",
	cover,
	learn: [
		R`use \(E = mc^2\) and calculate mass defect and binding energy`,
		"sketch the binding energy per nucleon curve and use it to explain fission and fusion",
		"balance nuclear equations and calculate the energy released",
		"explain what random and spontaneous mean, with evidence",
		"use activity, decay constant and half-life, including exponential calculations",
	],
	need: [R`Nuclide notation, isotopes, and α, β and γ radiation (topic 11)`, "The unified atomic mass unit u and the electronvolt", "Exponentials and natural logarithms"],

	body: R`
<h2>Mass and energy are the same currency</h2>
<p>Einstein's best-known equation says that energy and mass are equivalent. Any change in the energy of a system comes with a change in its mass:</p>
\[ E = mc^2 \qquad\qquad \Delta E = c^2\Delta m \]
<p>Because \(c^2 = 9.00\times10^{16}\ \text{m}^2\,\text{s}^{-2}\) is enormous, a tiny mass is worth a huge energy. One gram is equivalent to \(9\times10^{13}\ \text{J}\).</p>
<p>In chemistry the mass changes are far too small to notice. In nuclear reactions they are about a million times larger, and they can be measured.</p>
<h3>How much energy is 1 u?</h3>
\[ E = 1.66\times10^{-27}\times(3.00\times10^{8})^2 = 1.49\times10^{-10}\ \text{J} \approx 930\ \text{MeV} \]
${tip("Work in joules, then convert", R`<p>Books often quote 931 MeV per u, found with more precise constants. With the data-page values you get 934 MeV. To avoid mismatches, convert u to kg, use \(E = c^2\Delta m\) in joules, and change to MeV only at the end: \(1\ \text{MeV} = 1.60\times10^{-13}\ \text{J}\).</p>`)}

<h2>Nuclear equations</h2>
<p>In every nuclear reaction, two totals stay the same: <b>nucleon number</b> (top) and <b>charge</b> (bottom). For example, when an alpha particle hits a nitrogen nucleus:</p>
\[ ^{14}_{\ 7}\text{N} + {}^{4}_{2}\text{He} \rightarrow {}^{17}_{\ 8}\text{O} + {}^{1}_{1}\text{H} \]
<p>Top: 14 + 4 = 17 + 1. Bottom: 7 + 2 = 8 + 1. Balanced.</p>
${table(
	["Particle", "Symbol", "Particle", "Symbol"],
	[
		["neutron", R`\(^{1}_{0}\text{n}\)`, "alpha", R`\(^{4}_{2}\alpha\) or \(^{4}_{2}\text{He}\)`],
		["proton", R`\(^{1}_{1}\text{p}\) or \(^{1}_{1}\text{H}\)`, R`beta-minus`, R`\(^{\ \,0}_{-1}\beta\)`],
		["gamma", R`\(^{0}_{0}\gamma\)`, "beta-plus", R`\(^{\,0}_{+1}\beta\)`],
	],
)}

<h2>Mass defect and binding energy</h2>
<p>Weigh a helium-4 nucleus. Then weigh two protons and two neutrons separately. The nucleus is lighter. Nothing has been lost: energy was released when the nucleons came together, and that energy had mass.</p>
${fig(defectFig, "To pull a nucleus apart you must do work against the strong force. That energy appears as extra mass of the separated nucleons.", 70)}
${def("Mass defect", "<p>The <b>difference</b> between the mass of a nucleus and the total mass of its individual (constituent) nucleons when they are separated <b>to infinity</b>.</p>")}
${def("Binding energy", "<p>The (minimum) <b>energy required to separate</b> all the nucleons of a nucleus <b>to infinity</b>.</p>")}
<p>They are linked by \(E = c^2\Delta m\). For helium-4:</p>
\[ \Delta m = 2(1.007276) + 2(1.008665) - 4.001505 = 0.030377\ u \]
\[ E = 0.030377\times1.66\times10^{-27}\times(3.00\times10^{8})^2 = 4.54\times10^{-12}\ \text{J} = 28.4\ \text{MeV} \]
${trap("Binding energy is not stored in the nucleus", "<p>It is energy the nucleus does <b>not</b> have. It was released when the nucleus formed, and must be put back to take it apart. More binding energy means a more stable, more tightly bound nucleus.</p>")}
${story("A ball in a hole", "<p>A ball rolls into a deep hole and gives out energy as it falls. To get it out, you must put that energy back. A deeper hole means a more securely trapped ball. Binding energy is the depth of the hole.</p>")}
<h3>Binding energy per nucleon</h3>
<p>To compare how stable different nuclei are, share the binding energy between the nucleons:</p>
\[ \text{binding energy per nucleon} = \frac{\text{binding energy}}{\text{nucleon number}} \]
<p>For helium-4 this is \(28.4/4 = 7.1\ \text{MeV}\).</p>
${fig(beFig, "Binding energy per nucleon against nucleon number. Learn to sketch it: steep rise from zero, a single peak near A = 56 at about 8.8 MeV, then a slow fall to about 7.6 MeV for uranium.", 88)}
${tip("Sketching the curve", "<p>The peak must be well to the <b>left</b> of centre, because 56 is much less than 250. The left side is steep, the right side is shallow, and the line never returns to zero. In a simple sketch you do not need the small spike at helium-4.</p>")}
${quick("Nucleus P has binding energy 1200 MeV and 150 nucleons. Nucleus Q has 1500 MeV and 200 nucleons. Which is more stable?", "P: 8.0 MeV per nucleon against 7.5 MeV per nucleon.")}

<h2>Fission and fusion</h2>
${fig(fissionFusion, "Two opposite routes to a higher binding energy per nucleon.", 74)}
${table(
	["", "Fission", "Fusion"],
	[
		["What happens", "one large nucleus splits into two (or more) smaller nuclei", "two small nuclei join to form one larger nucleus"],
		["Nuclei involved", "large, such as uranium-235", "small, such as isotopes of hydrogen"],
		["Usually started by", "bombarding with neutrons", "very high temperature"],
		["Where", "nuclear power stations", "the cores of stars"],
	],
)}
<p>Fusion needs very high temperatures because nuclei are positively charged and repel. They must be moving very fast to get close enough for the short-range strong force to act.</p>
${key("Why both release energy", "<p>Both processes produce nuclei with a <b>greater binding energy per nucleon</b>, closer to the peak of the curve. Total binding energy increases, so energy is released, and the total mass falls.</p>")}
<h3>Two ways to calculate the energy released</h3>
<p>Which one you use depends on the data you are given.</p>
${table(
	["Given masses", "Given binding energy per nucleon"],
	[
		[R`\(\Delta m\) = total mass before − total mass after`, "Multiply each value by its nucleon number to get the total binding energy"],
		[R`Energy \(= c^2\Delta m\)`, "Energy = total binding energy <b>after</b> − total binding energy <b>before</b>"],
		["before − after", "after − before"],
	],
)}
${trap("Free neutrons and protons have no binding energy", "<p>A single nucleon is not bound to anything, so its binding energy is zero. Leave it out of the binding energy sum. But do include it when you are working with masses.</p>")}

<h2>Radioactive decay: random and spontaneous</h2>
<p>Some nuclei are unstable. Sooner or later each one emits radiation and changes. These two words describe how, and each has its own mark.</p>
${def("Random", "<p>It is not possible to predict <b>when</b> a particular nucleus will decay, or <b>which</b> nucleus will decay next.</p>")}
${def("Spontaneous", "<p>The decay is <b>not affected by external (environmental) factors</b>, such as temperature, pressure or chemical state.</p>")}
${fig(noise, "Simulated readings from a source with a half-life of 40 s. The fluctuations in count rate are the evidence that decay is random.", 64)}
${story("Six hundred dice", "<p>Roll 600 dice and remove every six. You cannot say which dice will go, but you can be fairly sure that about 100 will. Roll the remaining 500 and about 83 go. Every die has the same chance on every roll, so fewer dice means fewer removals. That one idea gives you exponential decay.</p>")}

<h2>Activity, decay constant and half-life</h2>
${def("Activity A", "<p>The number of nuclear decays (disintegrations) <b>per unit time</b>. Unit: becquerel (Bq). 1 Bq = 1 decay per second.</p>")}
${def("Decay constant λ", "<p>The <b>probability</b> that a nucleus will decay <b>per unit time</b>. Unit: s<sup>−1</sup> (or min<sup>−1</sup>, year<sup>−1</sup>).</p>")}
<p>If there are \(N\) undecayed nuclei, each with probability \(\lambda\) of decaying per unit time, the number decaying per unit time is</p>
\[ A = \lambda N \]
${def("Half-life", "<p>The time taken for the activity (or the number of undecayed nuclei) of a sample to <b>halve</b>.</p>")}
<h3>Why the decay is exponential</h3>
<p>The activity is the rate at which \(N\) falls, and it is proportional to \(N\) itself. As nuclei decay, fewer are left, so the rate of decay falls too. Any quantity whose rate of decrease is proportional to its size decreases exponentially:</p>
\[ x = x_0 e^{-\lambda t} \]
<p>Here \(x\) can be the activity, the number of undecayed nuclei, or the received count rate (after subtracting background).</p>
${fig(halfLife, "The same fraction is lost in each equal time interval. After n half-lives, the fraction left is (½)<sup>n</sup>.", 66)}
${derive("Linking decay constant and half-life", [
	R`After one half-life, \(x = \tfrac12 x_0\). Substitute: \(\tfrac12 x_0 = x_0 e^{-\lambda t_{1/2}}\).`,
	R`Cancel \(x_0\) and take natural logs: \(\ln\tfrac12 = -\lambda t_{1/2}\).`,
	R`Since \(\ln\tfrac12 = -0.693\): \(\lambda = 0.693/t_{1/2}\).`,
])}
<h3>Straight-line graphs</h3>
<p>Take logs of the decay equation: \(\ln x = \ln x_0 - \lambda t\). A graph of \(\ln x\) against \(t\) is a straight line with gradient \(-\lambda\). Random scatter is much easier to average with a straight line of best fit than with a curve.</p>
${figs([
	[lnFig, R`Gradient \(= -\lambda\), intercept \(= \ln x_0\).`],
	[growth, "If the daughter is stable, parent + daughter stays constant."],
])}
${tip("Two routes through a decay question", R`<p><b>Whole number of half-lives?</b> Just keep halving. <b>Anything else?</b> Find \(\lambda\) from the half-life, then use \(x = x_0e^{-\lambda t}\). To find a time, take logs: \(t = \dfrac{1}{\lambda}\ln\dfrac{x_0}{x}\). Keep \(\lambda\) and \(t\) in matching units.</p>`)}
<h3>Number of nuclei from a mass</h3>
<p>For a sample of mass \(m\) of a nuclide with nucleon number \(A\):</p>
\[ N = \frac{m}{A\,u}\quad(m\text{ in kg}) \qquad\text{or}\qquad N = \frac{m}{A}N_A\quad(m\text{ in g}) \]
<h3>Activity is not the count rate</h3>
${fig(detector, "A detector registers only a small fraction of the decays.", 66)}
<p>The measured count rate is lower than the activity because radiation is emitted in <b>all directions</b>, some is <b>absorbed</b> in the sample itself or in the air, and a detector does not register every particle that reaches it.</p>
${trap("Background and randomness do not explain the difference", "<p>Background radiation makes the count rate <b>higher</b>, not lower. Random variation affects activity and count rate equally. Examiners reported both of these as wrong answers in March 2026.</p>")}
${quick("A source has a half-life of 6.0 hours. What fraction of it remains after one day?", "Four half-lives, so 1/16.")}
`,

	formulas: [
		{ tex: R`E = mc^2,\ \ \Delta E = c^2\Delta m`, says: "Mass–energy equivalence", where: R`\(E\) in J, \(m\) in kg`, given: false },
		{ tex: R`A = \lambda N`, says: "Activity = decay constant × number of undecayed nuclei", where: R`\(A\) in Bq, \(\lambda\) in s<sup>−1</sup>`, given: false },
		{ tex: R`x = x_0 e^{-\lambda t}`, says: "Exponential decay of activity, number of nuclei or count rate", where: R`\(\lambda\) and \(t\) in matching units`, given: true },
		{ tex: R`\lambda = \frac{0.693}{t_{1/2}}`, says: "Decay constant from half-life", where: R`\(t_{1/2}\) = half-life`, given: true },
		{ tex: R`N = \frac{m}{A\,u}`, says: "Number of nuclei in a mass <i>m</i>", where: R`\(m\) in kg, \(A\) = nucleon number, \(u = 1.66\times10^{-27}\ \text{kg}\)`, given: false },
		{ tex: R`\frac{x}{x_0} = \left(\tfrac12\right)^{n}`, says: "Fraction left after <i>n</i> half-lives", where: R`\(n = t/t_{1/2}\)`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Two grams of mass", marks: 3,
			q: "<p>(a) Calculate the energy equivalent to a mass of 2.0 g. (b) Calculate how long this energy could supply a power of 1.0 GW.</p>",
			steps: [
				R`${mk("C1")}\(E = mc^2 = 2.0\times10^{-3}\times(3.00\times10^{8})^2\).`,
				R`${mk("A1")}\(E = 1.8\times10^{14}\ \text{J}\).`,
				R`${mk("A1")}(b) \(t = \dfrac{E}{P} = \dfrac{1.8\times10^{14}}{1.0\times10^{9}} = 1.8\times10^{5}\ \text{s}\), about 50 hours.`,
			],
			answer: R`(a) \(1.8\times10^{14}\ \text{J}\) (b) \(1.8\times10^{5}\ \text{s}\)`,
			note: "Mass must be in kilograms, not grams.",
		},
		{
			level: "easy", title: "Iodine in a hospital", marks: 3,
			q: "<p>Iodine-131 has a half-life of 8.0 days. (a) Calculate its decay constant in s<sup>−1</sup>. (b) State the fraction of a sample that remains after 24 days.</p>",
			steps: [
				R`${mk("C1")}\(\lambda = \dfrac{0.693}{t_{1/2}} = \dfrac{0.693}{8.0\times24\times3600}\).`,
				R`${mk("A1")}\(\lambda = 1.0\times10^{-6}\ \text{s}^{-1}\).`,
				R`${mk("A1")}(b) 24 days is 3 half-lives: \(\left(\tfrac12\right)^3 = \tfrac18\).`,
			],
			answer: R`(a) \(1.0\times10^{-6}\ \text{s}^{-1}\) (b) 1/8`,
		},
		{
			level: "standard", title: "Binding energy of lithium-7", marks: 5,
			q: R`<p>A nucleus of lithium-7, \(^7_3\text{Li}\), has mass 7.014357 u. The mass of a proton is 1.007276 u and of a neutron is 1.008665 u. Calculate the binding energy per nucleon, in MeV.</p>`,
			steps: [
				R`${mk("C1")}3 protons and 4 neutrons: \(3(1.007276) + 4(1.008665) = 7.056488\ u\).`,
				R`${mk("C1")}Mass defect \(= 7.056488 - 7.014357 = 0.042131\ u\).`,
				R`${mk("C1")}\(E = c^2\Delta m = (3.00\times10^{8})^2\times0.042131\times1.66\times10^{-27} = 6.29\times10^{-12}\ \text{J}\).`,
				R`${mk("C1")}Per nucleon: \(\dfrac{6.29\times10^{-12}}{7} = 8.99\times10^{-13}\ \text{J}\).`,
				R`${mk("A1")}\(\dfrac{8.99\times10^{-13}}{1.60\times10^{-13}} = 5.6\ \text{MeV}\).`,
			],
			answer: "5.6 MeV per nucleon",
			note: "Do not round the masses before subtracting. The answer lives in the later decimal places.",
		},
		{
			level: "standard", title: "A uranium fission", marks: 5,
			q: R`<p>A neutron is absorbed by a uranium-235 nucleus, which then splits:</p>\[ ^{235}_{\ 92}\text{U} + {}^1_0\text{n} \rightarrow {}^{140}_{\ 54}\text{Xe} + {}^{A}_{Z}\text{Sr} + 2\,{}^1_0\text{n} \]<p>(a) Determine \(A\) and \(Z\). (b) The binding energies per nucleon are: U-235, 7.59 MeV; Xe-140, 8.29 MeV; the strontium nuclide, 8.59 MeV. Calculate the energy released, in MeV.</p>`,
			steps: [
				R`${mk("A1")}Nucleon number: \(235 + 1 = 140 + A + 2\), so \(A = 94\).`,
				R`${mk("A1")}Charge: \(92 = 54 + Z\), so \(Z = 38\).`,
				R`${mk("C1")}(b) Total binding energy after: \(140(8.29) + 94(8.59) = 1160.6 + 807.5 = 1968.1\ \text{MeV}\).`,
				R`${mk("C1")}Before: \(235(7.59) = 1783.7\ \text{MeV}\). The free neutrons contribute nothing.`,
				R`${mk("A1")}Energy released \(= 1968.1 - 1783.7 = 184\ \text{MeV}\).`,
			],
			answer: "(a) A = 94, Z = 38 (b) 184 MeV",
		},
		{
			level: "standard", title: "Activity of a cobalt source", marks: 5,
			q: "<p>A source contains 1.5 μg of cobalt-60, which has a half-life of 5.27 years. Calculate its activity.</p>",
			steps: [
				R`${mk("C1")}\(1.5\ \mu\text{g} = 1.5\times10^{-9}\ \text{kg}\).`,
				R`${mk("C1")}\(N = \dfrac{1.5\times10^{-9}}{60\times1.66\times10^{-27}} = 1.51\times10^{16}\).`,
				R`${mk("C1")}\(\lambda = \dfrac{0.693}{5.27\times365\times24\times3600} = 4.17\times10^{-9}\ \text{s}^{-1}\).`,
				R`${mk("C1")}\(A = \lambda N = 4.17\times10^{-9}\times1.51\times10^{16}\).`,
				R`${mk("A1")}\(A = 6.3\times10^{7}\ \text{Bq}\).`,
			],
			answer: R`\(6.3\times10^{7}\ \text{Bq}\)`,
			note: "Becquerels are decays per second, so the decay constant must be in s<sup>−1</sup>.",
		},
		{
			level: "hard", title: "Working back from two readings", marks: 6,
			q: "<p>The activity of a sample falls from 640 Bq to 210 Bq in 5.0 hours. Calculate (a) the decay constant in h<sup>−1</sup>, (b) the half-life and (c) the total time taken for the activity to fall from 640 Bq to 50 Bq.</p>",
			steps: [
				R`${mk("C1")}\(210 = 640e^{-5.0\lambda}\), so \(\ln\dfrac{210}{640} = -5.0\lambda\).`,
				R`${mk("A1")}\(\lambda = \dfrac{1.114}{5.0} = 0.223\ \text{h}^{-1}\).`,
				R`${mk("C1 A1")}(b) \(t_{1/2} = \dfrac{0.693}{0.223} = 3.1\ \text{h}\).`,
				R`${mk("C1")}(c) \(t = \dfrac{1}{\lambda}\ln\dfrac{640}{50} = \dfrac{2.549}{0.223}\).`,
				R`${mk("A1")}\(t = 11.4\ \text{h}\).`,
			],
			answer: R`(a) 0.223 h<sup>−1</sup> (b) 3.1 h (c) 11.4 h`,
			note: "Quick check on (a): 640 → 320 → 160, so 5 hours should be between one and two half-lives. It is.",
		},
		{
			level: "hard", title: "Fusion fuel", marks: 6,
			q: R`<p>In a fusion reactor, deuterium and tritium react: \(^2_1\text{H} + {}^3_1\text{H} \rightarrow {}^4_2\text{He} + {}^1_0\text{n}\). The masses are: \(^2_1\text{H}\), 2.013553 u; \(^3_1\text{H}\), 3.015500 u; \(^4_2\text{He}\), 4.001505 u; neutron, 1.008665 u. Calculate (a) the energy released in one reaction and (b) the energy released when 1.0 kg of this fuel mixture reacts completely.</p>`,
			steps: [
				R`${mk("C1")}\(\Delta m = (2.013553 + 3.015500) - (4.001505 + 1.008665) = 0.018883\ u\).`,
				R`${mk("C1")}\(E = 0.018883\times1.66\times10^{-27}\times(3.00\times10^{8})^2\).`,
				R`${mk("A1")}\(E = 2.82\times10^{-12}\ \text{J}\) (about 18 MeV).`,
				R`${mk("C1")}(b) Each reaction uses \(5.029\ u = 8.35\times10^{-27}\ \text{kg}\) of fuel.`,
				R`${mk("C1")}Reactions in 1.0 kg \(= \dfrac{1.0}{8.35\times10^{-27}} = 1.20\times10^{26}\).`,
				R`${mk("A1")}Energy \(= 1.20\times10^{26}\times2.82\times10^{-12} = 3.4\times10^{14}\ \text{J}\).`,
			],
			answer: R`(a) \(2.8\times10^{-12}\ \text{J}\) (b) \(3.4\times10^{14}\ \text{J}\)`,
		},
		{
			level: "hard", title: "Reading a log graph", marks: 5,
			q: "<p>A student records the count rate <i>C</i>, in s<sup>−1</sup>, from a source, corrected for background. A graph of ln <i>C</i> against time <i>t</i> is a straight line passing through (0, 6.80) and (300 s, 4.40). (a) Explain why the graph is a straight line. (b) Determine the half-life. (c) Determine the initial count rate.</p>",
			steps: [
				R`${mk("B1")}\(C = C_0e^{-\lambda t}\), so \(\ln C = \ln C_0 - \lambda t\). This has the form \(y = mx + c\).`,
				R`${mk("C1")}(b) Gradient \(= \dfrac{4.40 - 6.80}{300} = -8.0\times10^{-3}\ \text{s}^{-1}\), so \(\lambda = 8.0\times10^{-3}\ \text{s}^{-1}\).`,
				R`${mk("A1")}\(t_{1/2} = \dfrac{0.693}{8.0\times10^{-3}} = 87\ \text{s}\).`,
				R`${mk("C1 A1")}(c) The intercept is \(\ln C_0 = 6.80\), so \(C_0 = e^{6.80} = 900\ \text{s}^{-1}\).`,
			],
			answer: "(b) 87 s (c) 900 s<sup>−1</sup>",
			note: "Subtract background <i>before</i> taking logs. Otherwise the line curves at long times.",
		},
		{
			level: "critical", title: "Dating a rock", marks: 6,
			q: "<p>Radioactive nuclide P decays with a half-life of 1.2 × 10<sup>9</sup> years to a stable nuclide Q. When a rock formed it contained P but no Q. Today the ratio (number of Q nuclei) ÷ (number of P nuclei) is 3.5. (a) Calculate the age of the rock. (b) Some Q has in fact leaked out of the rock over time. State and explain whether the true age is greater or less than your answer.</p>",
			steps: [
				R`${mk("C1")}Every Q nucleus was once a P nucleus, so \(N_0 = N_P + N_Q = N_P + 3.5N_P = 4.5N_P\).`,
				R`${mk("C1")}\(\dfrac{N_P}{N_0} = \dfrac{1}{4.5} = e^{-\lambda t}\), so \(\lambda t = \ln 4.5 = 1.504\).`,
				R`${mk("C1")}\(\lambda = \dfrac{0.693}{1.2\times10^{9}} = 5.78\times10^{-10}\ \text{year}^{-1}\).`,
				R`${mk("A1")}\(t = \dfrac{1.504}{5.78\times10^{-10}} = 2.6\times10^{9}\ \text{years}\).`,
				R`${mk("M1")}(b) Without the leak, the ratio of Q to P measured today would be higher than 3.5.`,
				R`${mk("A1")}More decay has happened than we assumed, so the true age is greater.`,
			],
			answer: R`(a) \(2.6\times10^{9}\) years (b) greater`,
			note: "The trap is using 1/3.5 as the fraction remaining. The fraction is P divided by the original total.",
		},
		{
			level: "critical", title: "Sharing out the energy", marks: 8,
			q: R`<p>A stationary polonium-210 nucleus (mass 209.936793 u) decays to lead-206 (205.929481 u) by emitting an alpha particle (4.001506 u). No gamma photon is emitted. (a) Calculate the total energy released. (b) Explain why the lead nucleus must recoil. (c) Determine the speed of the alpha particle.</p>`,
			steps: [
				R`${mk("C1")}\(\Delta m = 209.936793 - (205.929481 + 4.001506) = 5.806\times10^{-3}\ u\).`,
				R`${mk("A1")}\(E = 5.806\times10^{-3}\times1.66\times10^{-27}\times(3.00\times10^{8})^2 = 8.67\times10^{-13}\ \text{J}\).`,
				R`${mk("B1 B1")}(b) Momentum is conserved and the total momentum before is zero. So the lead nucleus must have momentum equal in magnitude and opposite in direction to that of the alpha particle.`,
				R`${mk("C1")}(c) Equal momentum \(p\), and \(E_K = \dfrac{p^2}{2m}\), so \(E_K \propto \dfrac{1}{m}\). The alpha particle gets the share \(\dfrac{205.93}{205.93 + 4.00} = 0.981\).`,
				R`${mk("C1")}\(E_K(\alpha) = 0.981\times8.67\times10^{-13} = 8.51\times10^{-13}\ \text{J}\).`,
				R`${mk("C1 A1")}\(v = \sqrt{\dfrac{2\times8.51\times10^{-13}}{4.0015\times1.66\times10^{-27}}} = 1.6\times10^{7}\ \text{m s}^{-1}\).`,
			],
			answer: R`(a) \(8.67\times10^{-13}\ \text{J}\) (c) \(1.6\times10^{7}\ \text{m s}^{-1}\)`,
			note: "The light particle carries nearly all the kinetic energy. Two-body decay fixes its value, which is why alpha particles from one nuclide have discrete energies.",
		},
	],

	exam: {
		intro: "<p>Nuclear physics is examined in Paper 4. Expect definitions first, then either a mass–energy calculation or an exponential decay calculation, and often both. Recent questions link it to PET scanning (topic 24), stellar luminosity (topic 25) and alpha or beta decay (topic 11).</p>",
		patterns: [
			["Define mass defect, binding energy, activity, half-life, decay constant", "Learn word for word. Mass defect and binding energy both need “to infinity”."],
			["State what is meant by random and by spontaneous", "Random: cannot predict when or which. Spontaneous: not affected by external factors."],
			["Sketch binding energy per nucleon against nucleon number, and mark nuclei on it", "Peak near 56, steep left, shallow right, never back to zero."],
			["Calculate energy released", "Check which data you have: masses (before − after) or binding energies (after − before)."],
			["Explain why decay is exponential", "Activity is proportional to the number of undecayed nuclei, and activity is the rate of change of that number."],
			["Sketch a decay curve through given points", "Mark the half-life points first, then draw a smooth curve through them."],
			["Suggest why count rate is less than activity", "All directions, absorption in the sample or air, detector not fully efficient."],
		],
		wording: [
			["Define binding energy", "The energy required to separate the nucleons of a nucleus to infinity."],
			["Define mass defect", "The difference between the mass of the nucleus and the total mass of its nucleons when separated to infinity."],
			["Define activity", "The number of nuclear disintegrations (decays) per unit time."],
			["Define half-life", "The time for the activity of a sample to halve."],
			["State evidence that decay is random", "The measured count rate fluctuates."],
			["Explain why fission and fusion both release energy", "Binding energy per nucleon is greatest for intermediate nucleon numbers. Both processes give products with greater binding energy per nucleon, so the total binding energy increases and energy is released."],
		],
		mistakes: [
			"Rounding too much. The March 2026 examiner report says a half-life given to three figures demands a decay constant to three figures.",
			"Mixing time units: half-life in minutes, decay constant in s<sup>−1</sup>, time in hours.",
			R`Forgetting to square \(c\), or leaving the mass in u.`,
			"Using binding energy <i>per nucleon</i> without multiplying by the number of nucleons.",
			"Describing binding energy as the energy that holds the nucleus together. It is the energy needed to separate it.",
			"Confusing “spontaneous” with “random”. If you wrote about prediction, that is random.",
			"Drawing the decay curve as a straight line, or letting it touch the time axis.",
		],
	},

	practice: [
		{ level: "easy", q: R`Complete the equation: \(^{14}_{\ 6}\text{C} \rightarrow {}^{A}_{Z}\text{N} + {}^{\ \,0}_{-1}\beta + \bar\nu\).`, a: R`\(A = 14,\ Z = 7\)` },
		{ level: "easy", q: "Calculate the percentage of a radioactive sample that remains after 5 half-lives.", a: R`\((1/2)^5 = 3.1\%\)` },
		{ level: "standard", q: R`A sample has an activity of 8.4 kBq. The decay constant is \(2.1\times10^{-6}\ \text{s}^{-1}\). Calculate the number of undecayed nuclei.`, a: R`\(N = A/\lambda = 4.0\times10^{9}\)` },
		{ level: "standard", q: R`A fission releases \(3.2\times10^{-11}\ \text{J}\). Calculate the decrease in mass, in u.`, a: R`\(\Delta m = E/c^2 = 3.56\times10^{-28}\ \text{kg} = 0.21\ u\)` },
		{ level: "standard", q: "Explain why very high temperatures are needed for nuclear fusion.", a: "Nuclei are positively charged and repel. At high temperature they have high kinetic energy, enough to overcome the repulsion and come close enough for the strong force to act." },
		{ level: "hard", q: "Radon-222 has a half-life of 3.82 days. Calculate the time taken for the activity of a sample to fall to 5.0% of its initial value.", a: R`\(\lambda = 0.1814\ \text{day}^{-1}\); \(t = \ln 20/\lambda = 16.5\ \text{days}\)` },
		{ level: "hard", q: R`A power station has an electrical output of 600 MW and an efficiency of 35%. Each fission of uranium-235 releases \(3.2\times10^{-11}\ \text{J}\). Calculate the mass of uranium-235 used per day.`, a: R`Fissions per second \(= 1.71\times10^{9}/3.2\times10^{-11} = 5.36\times10^{19}\); per day \(4.63\times10^{24}\); mass \(= 4.63\times10^{24}\times235\,u = 1.8\ \text{kg}\)` },
		{ level: "critical", q: "A sample is a mixture of nuclide X (half-life 2.0 h) and nuclide Y (half-life 10 h), both decaying to stable products. The total initial activity is 900 Bq. After 30 h the activity is 50 Bq. Determine the activity after 4.0 h.", a: R`After 30 h (15 half-lives) X is negligible. Y has halved 3 times, so \(Y_0 = 400\) Bq and \(X_0 = 500\) Bq. At 4.0 h: \(500/4 + 400\times2^{-0.4} = 125 + 303 = 430\ \text{Bq}\)` },
	],

	recap: [
		R`\(E = mc^2\). Work in kg and J, then convert: \(1\ \text{MeV} = 1.60\times10^{-13}\ \text{J}\).`,
		"Mass defect: separate nucleons weigh more than the nucleus. Binding energy: energy needed to separate them to infinity.",
		"The curve of binding energy per nucleon peaks near A = 56. Fission and fusion both move towards the peak and release energy.",
		"Random: cannot predict when or which. Spontaneous: unaffected by external factors. Fluctuating count rate is the evidence for random.",
		R`\(A = \lambda N\), \(x = x_0e^{-\lambda t}\), \(\lambda = 0.693/t_{1/2}\).`,
		R`Graph of \(\ln x\) against \(t\): gradient \(-\lambda\).`,
	],

	checks: [
		["1 g", 1e-3 * c * c, 9e13], ["1u J", uJ, 1.49e-10], ["1u MeV", uJ / MeV, 934], ["1u approx", uJ / MeV, 930],
		["He sum", 2 * 1.007276 + 2 * 1.008665, 4.031882, 1e-7], ["He dm", dmHe, 0.030377, 1e-5], ["He J", dmHe * uJ, 4.54e-12], ["He MeV", (dmHe * uJ) / MeV, 28.4], ["He per", (dmHe * uJ) / MeV / 4, 7.1],
		["quick P", 1200 / 150, 8], ["quick Q", 1500 / 200, 7.5], ["dice", 500 / 6, 83], ["day", 0.5 ** 4, 1 / 16], ["ln half", LN2, 0.693],
		["Ex1", 2e-3 * c * c, 1.8e14], ["Ex1 h", 1.8e5 / 3600, 50],
		["Ex2", 0.693 / (8 * 86400), 1.0e-6],
		["Ex3 dm", dmLi, 0.042131, 1e-5], ["Ex3 J", dmLi * uJ, 6.29e-12], ["Ex3 per J", (dmLi * uJ) / 7, 8.99e-13], ["Ex3", (dmLi * uJ) / 7 / MeV, 5.6],
		["Ex4 A", 236 - 140 - 2, 94], ["Ex4 Z", 92 - 54, 38], ["Ex4", 140 * 8.29 + 94 * 8.59 - 235 * 7.59, 184],
		["Ex5 N", NCo, 1.51e16], ["Ex5 l", lamCo, 4.17e-9], ["Ex5", NCo * lamCo, 6.3e7],
		["Ex6 l", lam6, 0.223], ["Ex6 t", LN2 / lam6, 3.1], ["Ex6 c", Math.log(12.8) / lam6, 11.4],
		["Ex7 dm", dmDT, 0.018883, 1e-4], ["Ex7 E", dmDT * uJ, 2.82e-12], ["Ex7 MeV", (dmDT * uJ) / MeV, 18, 0.03], ["Ex7 m", 5.029053 * u, 8.35e-27], ["Ex7 n", 1 / (5.029053 * u), 1.2e26], ["Ex7 kg", (dmDT * uJ) / (5.029053 * u), 3.4e14],
		["Ex8", 0.693 / 8e-3, 87], ["Ex8 C", Math.exp(6.8), 900],
		["Ex9", (Math.log(4.5) / LN2) * 1.2e9, 2.6e9], ["Ex9 l", 0.693 / 1.2e9, 5.78e-10],
		["Ex10 dm", dmPo, 5.806e-3, 1e-3], ["Ex10 E", dmPo * uJ, 8.67e-13], ["Ex10 K", Kalpha, 8.51e-13], ["Ex10 v", Math.sqrt((2 * Kalpha) / (4.001506 * u)), 1.6e7],
		["P2", 100 / 32, 3.1], ["P3", 8400 / 2.1e-6, 4e9], ["P4 kg", 3.2e-11 / c ** 2, 3.56e-28], ["P4 u", 3.2e-11 / c ** 2 / u, 0.21, 0.03], ["P6", (Math.log(20) / LN2) * 3.82, 16.5],
		["P7 rate", 600e6 / 0.35 / 3.2e-11, 5.36e19], ["P7", ((600e6 / 0.35 / 3.2e-11) * 86400 * 235) * u, 1.8],
		["P8", 500 * 2 ** -2 + 400 * 2 ** -0.4, 430], ["P8 check 30h", 500 * 2 ** -15 + 400 / 8, 50],
		["mole route", (1.5e-6 * NA) / 60, NCo, 0.01],
	],
};
