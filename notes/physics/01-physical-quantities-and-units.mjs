import { arc, arrow, C, circle, def, derive, dot, fig, figs, group, key, line, M, mk, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

// ---------- figures ----------

// Cover: a logarithmic ruler of lengths; positions are true powers of ten.
const cover = (() => {
	const X = (p) => 40 + ((p + 15) / 24) * 540;
	const parts = [arrow(26, 92, 604, 92, { w: 2.2 })];
	for (let p = -15; p <= 9; p += 3) {
		parts.push(line(X(p), 86, X(p), 98, { w: 1.8 }), M(X(p), 114, `10^{${p}}`, { size: 14 }));
	}
	for (const [p, s, up, c] of [[-14.6, "nucleus", 1, C.orange], [-10, "atom", 0, C.blue], [-6.3, "light wave", 1, C.purple], [-4.1, "hair", 0, C.teal], [0.23, "you", 1, C.orange], [3.95, "Mt Everest", 0, C.blue], [7.1, "Earth", 1, C.teal]]) {
		const y = up ? 30 : 52;
		parts.push(line(X(p), y + 6, X(p), 88, { c, w: 1.4 }), dot(X(p), 92, 5, c), T(X(p), y, s, { c, b: true, size: 14, a: p < -14 ? "start" : "middle" }));
	}
	parts.push(T(310, 142, "length in metres: each step is 1000 times the last", { size: 13, c: C.grey }));
	return svg(620, 152, parts);
})();

const target = (hits) =>
	svg(150, 150, circle(75, 75, 62, { c: C.light, w: 1.4, fill: "#fff" }), circle(75, 75, 42, { c: C.light, w: 1.4, fill: C.fillGrey }), circle(75, 75, 22, { c: C.light, w: 1.4, fill: "#fff" }), dot(75, 75, 3, C.grey), hits.map(([x, y]) => dot(75 + x, 75 + y, 4.6, C.orange)));
const targets = `<div class="figs">${[
	["precise and accurate", [[2, -5], [-6, 3], [6, 5], [-2, 9], [8, -4]]],
	["precise, not accurate", [[36, -30], [42, -24], [31, -23], [38, -37], [45, -33]]],
	["accurate, not precise", [[-32, 16], [28, 30], [6, -42], [-22, -24], [24, 18]]],
	["neither", [[10, 48], [50, 20], [-10, 14], [38, 44], [30, -8]]],
]
	.map(([c, h]) => `<figure style="--w:100%">${target(h)}<figcaption>${c}</figcaption></figure>`)
	.join("")}</div>`;

const sysFig = plot({
	w: 330, h: 230, x: [0, 5], y: [0, 12], xl: R`\text{true value}`, yl: R`\text{reading}`, xt: [], yt: [],
	curves: [{ f: (x) => 2 * x, c: C.grey, dash: true, w: 1.8 }, { f: (x) => 2 * x + 2, to: 4.8, c: C.orange }],
	points: [0.7, 1.7, 2.7, 3.7, 4.5].map((x) => ({ at: [x, 2 * x + 2], cross: true, c: C.orange })),
	arrows: [{ from: [3.2, 6.4], to: [3.2, 8.4], both: true }],
	texts: [{ at: [3.35, 6.1], s: "same shift every time", a: "start", size: 12 }],
});
const ranFig = plot({
	w: 330, h: 230, x: [0, 5], y: [0, 12], xl: R`\text{true value}`, yl: R`\text{reading}`, xt: [], yt: [],
	curves: [{ f: (x) => 2 * x, c: C.grey, dash: true, w: 1.8 }],
	points: [[0.5, 1.9], [1.1, 1.3], [1.7, 4.4], [2.3, 3.6], [2.9, 6.8], [3.5, 6.2], [4.1, 9.2], [4.7, 8.6]].map((p) => ({ at: p, cross: true, c: C.blue })),
	texts: [{ at: [2.7, 2.2], s: "scatter above and below", a: "start", size: 12 }],
});

const micrometer = svg(
	420, 150,
	rect(40, 48, 150, 44, { fill: C.fillGrey }), line(50, 70, 190, 70, { w: 1.4 }),
	[0, 1, 2, 3, 4, 5, 6].map((i) => line(60 + i * 20, i % 2 ? 78 : 60, 60 + i * 20, 70, { w: 1.2 })),
	T(60, 56, "0", { size: 11 }), T(140, 56, "2", { size: 11 }), T(100, 56, "1", { size: 11 }),
	rect(190, 38, 90, 64, { fill: C.fillBlue }),
	[-2, -1, 0, 1, 2].map((i) => line(190, 74 - i * 12, 190 + (i === 0 ? 24 : 16), 74 - i * 12, { w: 1.2 })),
	T(222, 78, "0", { size: 11 }), T(214, 55, "10", { size: 11, a: "start" }),
	T(100, 118, "main scale", { c: C.grey }), T(236, 122, "rotating thimble", { c: C.grey }),
	T(300, 66, "Close the jaws first.", { a: "start" }), T(300, 84, "Not at zero? That is", { a: "start" }), T(300, 102, "the zero error.", { a: "start" }),
);

const tipTail = svg(
	320, 210,
	arrow(40, 170, 200, 170, { c: C.blue, w: 2.6 }), arrow(200, 170, 260, 60, { c: C.orange, w: 2.6 }), arrow(40, 170, 260, 60, { w: 3 }),
	M(120, 188, "A", { c: C.blue }), M(248, 122, "B", { c: C.orange }), M(132, 104, "A+B"),
);
const subFig = svg(
	320, 210,
	arrow(60, 100, 220, 100, { c: C.blue, w: 2.6 }), arrow(220, 100, 160, 200, { c: C.orange, w: 2.6 }), arrow(60, 100, 160, 200, { w: 3 }),
	arrow(60, 100, 120, 0 + 6, { c: C.orange, w: 1.8, dash: true }),
	M(150, 84, "A", { c: C.blue }), M(208, 156, "-B", { c: C.orange }), M(82, 160, "A-B"), M(106, 60, "B", { c: C.orange }),
);

const compFig = svg(
	340, 210,
	arrow(50, 170, 300, 170, { c: C.grey, w: 1.2, head: 7 }), arrow(50, 170, 50, 20, { c: C.grey, w: 1.2, head: 7 }),
	arrow(50, 170, 230, 170, { c: C.blue, w: 2.8 }), arrow(50, 170, 50, 170 - 180 * Math.tan(rad(35)), { c: C.orange, w: 2.8 }), arrow(50, 170, 230, 170 - 180 * Math.tan(rad(35)), { w: 3 }),
	line(230, 170, 230, 44, { dash: true, c: C.grey, w: 1.2 }), line(50, 44, 230, 44, { dash: true, c: C.grey, w: 1.2 }),
	arc(50, 170, 42, 0, 35, R`\theta`), M(152, 84, "F"), M(140, 189, R`F_x=F\cos\theta`, { c: C.blue }), M(62, 32, R`F_y=F\sin\theta`, { a: "start", c: C.orange }),
	T(306, 187, "x", { i: true }), T(38, 24, "y", { i: true }),
);

const slopeFig = (() => {
	const a = 28;
	const c = Math.cos(rad(a));
	const s = Math.sin(rad(a));
	const px = 190;
	const py = 208 - (px - 40) * Math.tan(rad(a));
	const cx = px - 20 * s;
	const cy = py - 20 * c;
	const L = 74;
	return svg(
		400, 250,
		poly([[40, 208], [340, 208], [340, 208 - 300 * Math.tan(rad(a))]], { close: true, fill: C.fillGrey }),
		group(`translate(${px} ${py}) rotate(${-a})`, rect(-26, -40, 52, 40, { fill: C.fillBlue })),
		arrow(cx, cy, cx, cy + L, { w: 2.8 }), arrow(cx, cy, cx - L * s * c, cy + L * s * s, { c: C.blue, w: 2.6 }), arrow(cx - L * s * c, cy + L * s * s, cx, cy + L, { c: C.orange, w: 2.6, dash: true }),
		arc(40, 208, 48, 0, a, R`\theta`), M(cx + 9, cy + L - 8, "W", { a: "start" }), M(cx - L * s * c - 6, cy + L * s * s - 16, R`W\sin\theta`, { a: "end", c: C.blue }), M(cx - 12, cy + L + 5, R`W\cos\theta`, { a: "end", c: C.orange }),
	);
})();

const river = svg(
	330, 210,
	line(20, 180, 310, 180, { c: C.grey }), line(20, 24, 310, 24, { c: C.grey }),
	arrow(90, 180, 90, 180 - 3.2 * 42, { c: C.blue, w: 2.6 }), arrow(90, 180 - 3.2 * 42, 90 + 1.4 * 42, 180 - 3.2 * 42, { c: C.orange, w: 2.6 }), arrow(90, 180, 90 + 1.4 * 42, 180 - 3.2 * 42, { w: 3 }),
	M(80, 112, R`3.2\,\text{m s}^{-1}`, { a: "end", c: C.blue }), M(158, 46, R`1.4\,\text{m s}^{-1}`, { a: "start", c: C.orange }), M(132, 116, "v", { a: "start" }),
	arc(90, 180, 60, 66.4, 90, R`\alpha`), T(260, 200, "river bank", { c: C.grey }),
);

const dvFig = svg(
	330, 230,
	arrow(60, 190, 60, 40, { c: C.blue, w: 2.6 }), arrow(60, 190, 260, 190, { c: C.orange, w: 2.6 }), arrow(60, 40, 260, 190, { w: 3 }),
	M(48, 112, R`v_1`, { a: "end", c: C.blue }), M(160, 209, R`v_2`, { c: C.orange }), M(176, 104, R`\Delta v=v_2-v_1`, { a: "start" }), T(60, 26, "north"), T(290, 194, "east"),
);

const threeF = (() => {
	const F = [[40, 0, C.blue, "40"], [30, 120, C.orange, "30"], [25, 250, C.teal, "25"]];
	const k = 2.7;
	return svg(
		340, 230, line(60, 120, 150, 120, { c: C.light, w: 1.2 }), line(150, 20, 150, 210, { c: C.light, w: 1.2 }),
		F.map(([f, a, c, s]) => arrow(150, 120, 150 + f * k * Math.cos(rad(a)), 120 - f * k * Math.sin(rad(a)), { c, w: 2.6 }) + M(150 + (f * k + 24) * Math.cos(rad(a)), 120 - (f * k + 18) * Math.sin(rad(a)), R`${s}\,\text{N}`, { c })),
		arc(150, 120, 26, 0, 120, R`120^\circ`, { gap: 20 }), arc(150, 120, 38, 0, 250, "", { c: C.grey }), M(82, 128, R`250^\circ`, { c: C.grey }), dot(150, 120, 4),
	);
})();

// ---------- calculated values ----------
const pend = (4 * Math.PI ** 2 * 0.85) / 1.85 ** 2;
const pendPc = (0.002 / 0.85) * 100 + 2 * (0.02 / 1.85) * 100;
const c8 = 12400 / (0.5 * 27.5);
const c8pc = (0.2 / 12.4 + 0.005 / 0.5 + 1 / 27.5) * 100;
const Rx = 40 + 30 * Math.cos(rad(120)) + 25 * Math.cos(rad(250));
const Ry = 30 * Math.sin(rad(120)) + 25 * Math.sin(rad(250));

export default {
	num: 1,
	code: "AS",
	name: "Physical quantities and units",
	papers: "Papers 1 and 2",
	hook: "The grammar of physics. Units, uncertainties and vectors appear in every other topic, so a few hours here pays you back in every paper you sit.",
	cover,
	learn: [
		"recall the SI base quantities and units, and build any derived unit from them",
		"check whether an equation is homogeneous",
		"use prefixes from pico to tera without losing powers of ten",
		"tell systematic from random errors, and precision from accuracy",
		"combine uncertainties in a calculated quantity",
		"add, subtract and resolve vectors",
	],
	need: ["Standard form and powers of ten", "Rearranging formulas", "Pythagoras, sine, cosine and tangent"],

	body: R`
<h2>Physical quantities</h2>
<p>Ask someone how far it is to the station and they reply “fifteen”. Fifteen what? Minutes, kilometres, stops? A number on its own tells you nothing. In physics <b>every quantity is a numerical magnitude multiplied by a unit</b>.</p>
\[ \underbrace{\text{speed}}_{\text{quantity}} = \underbrace{12}_{\text{magnitude}}\ \underbrace{\text{m s}^{-1}}_{\text{unit}} \]
<p>This is why table headings and graph axes are written as quantity / unit, such as \(v\,/\,\text{m s}^{-1}\). Dividing the quantity by its unit leaves a pure number, which is what you plot.</p>
<h3>Making sensible estimates</h3>
<p>Paper 1 likes to ask which value is reasonable. Learn a few anchors, then reason from them.</p>
${table(
	["Quantity", "Rough value", "Quantity", "Rough value"],
	[
		["Mass of an apple", "0.1 kg (weight about 1 N)", "Diameter of an atom", R`\(10^{-10}\) m`],
		["Mass of an adult", "70 kg", "Diameter of a nucleus", R`\(10^{-15}\) to \(10^{-14}\) m`],
		["Mass of a small car", "1000 kg to 1500 kg", "Wavelength of visible light", R`400 nm to 700 nm`],
		["Walking speed", R`1.5 m s<sup>−1</sup>`, "Atmospheric pressure", R`\(1\times10^{5}\) Pa`],
		["Sprinter's speed", R`10 m s<sup>−1</sup>`, "Room temperature", "about 293 K"],
		["Height of a room", "2.5 m to 3 m", "Power of an electric kettle", "2 kW to 3 kW"],
	],
)}
${quick("Estimate the kinetic energy of a sprinter.", R`\(\tfrac12 mv^2 \approx \tfrac12\times70\times10^2 = 3500\ \text{J}\), so a few kilojoules. Any answer from about 2 kJ to 5 kJ is sensible; 35 J or 350 kJ is not.`)}

<h2>SI units</h2>
<p>All the units in this course are built from a small set of <b>base units</b>. Learn the five below for AS. The mole joins them in A Level topic 15.</p>
${table(
	["Base quantity", "Base unit", "Symbol"],
	[
		["mass", "kilogram", "kg"],
		["length", "metre", "m"],
		["time", "second", "s"],
		["electric current", "ampere", "A"],
		["(thermodynamic) temperature", "kelvin", "K"],
	],
)}
${trap("The three favourite wrong answers", "<p><b>Charge</b>, <b>force</b> and <b>energy</b> feel fundamental, but none is a base quantity. Watch the wording too: a question may ask for base <i>quantities</i> (mass, current) or base <i>units</i> (kilogram, ampere). The gram is not the base unit of mass; the kilogram is.</p>")}
<h3>Building derived units</h3>
<p>Every other unit is a <b>product or quotient</b> of base units. To find it, write a defining equation and replace each quantity with its units.</p>
${table(
	["Quantity", "Start from", "Usual unit", "In SI base units"],
	[
		["Force", R`\(F = ma\)`, "N", R`\(\text{kg m s}^{-2}\)`],
		["Pressure", R`\(p = F/A\)`, "Pa", R`\(\text{kg m}^{-1}\text{ s}^{-2}\)`],
		["Energy, work", R`\(W = Fs\)`, "J", R`\(\text{kg m}^{2}\text{ s}^{-2}\)`],
		["Power", R`\(P = W/t\)`, "W", R`\(\text{kg m}^{2}\text{ s}^{-3}\)`],
		["Charge", R`\(Q = It\)`, "C", R`\(\text{A s}\)`],
		["Potential difference", R`\(V = W/Q\)`, "V", R`\(\text{kg m}^{2}\text{ s}^{-3}\text{ A}^{-1}\)`],
		["Resistance", R`\(R = V/I\)`, R`\(\Omega\)`, R`\(\text{kg m}^{2}\text{ s}^{-3}\text{ A}^{-2}\)`],
	],
)}
<h3>Checking an equation is homogeneous</h3>
${def("Homogeneous equation", "<p>An equation is homogeneous if every term on both sides has the same base units.</p>")}
<p>You can only add or equate things of the same kind, so an equation that is not homogeneous <b>must</b> be wrong.</p>
${derive("Checking one of the motion equations", [
	R`Take \(v^2 = u^2 + 2as\). Left side: \(v^2\) has units \((\text{m s}^{-1})^2 = \text{m}^2\text{ s}^{-2}\).`,
	R`First term on the right: \(u^2\) has units \(\text{m}^2\text{ s}^{-2}\).`,
	R`Second term: \(2as\) has units \(\text{m s}^{-2}\times\text{m} = \text{m}^2\text{ s}^{-2}\). The 2 is a pure number and has no unit.`,
	"All three terms match, so the equation is homogeneous. Finish by saying so: the statement is part of the answer.",
])}
${key("Homogeneous does not mean correct", R`<p>Units cannot see pure numbers. \(v^2 = u^2 + 5as\) is homogeneous and completely wrong. A units check can prove an equation false, but never prove it true.</p>`)}
<h3>Prefixes</h3>
${table(
	["Prefix", "Symbol", "Factor", "Prefix", "Symbol", "Factor"],
	[
		["tera", "T", R`\(10^{12}\)`, "deci", "d", R`\(10^{-1}\)`],
		["giga", "G", R`\(10^{9}\)`, "centi", "c", R`\(10^{-2}\)`],
		["mega", "M", R`\(10^{6}\)`, "milli", "m", R`\(10^{-3}\)`],
		["kilo", "k", R`\(10^{3}\)`, "micro", "μ", R`\(10^{-6}\)`],
		["", "", "", "nano", "n", R`\(10^{-9}\)`],
		["", "", "", "pico", "p", R`\(10^{-12}\)`],
	],
)}
${trap("Squared and cubed units", R`<p>The power applies to the prefix as well. \(1\ \text{cm}^2 = (10^{-2}\ \text{m})^2 = 10^{-4}\ \text{m}^2\) and \(1\ \text{cm}^3 = 10^{-6}\ \text{m}^3\). The March 2026 examiner report notes that most candidates in one question converted cm<sup>3</sup> to m<sup>3</sup> incorrectly.</p>`)}
${quick(R`Convert a density of 2.7 g cm<sup>−3</sup> to kg m<sup>−3</sup>.`, R`\(\dfrac{2.7\times10^{-3}\ \text{kg}}{10^{-6}\ \text{m}^3} = 2700\ \text{kg m}^{-3}\). Multiply by 1000.`)}

<h2>Errors: systematic and random</h2>
<p>No measurement is perfect. What matters is <b>how</b> it is imperfect, because the two kinds of error need different cures.</p>
${table(
	["", "Systematic error", "Random error"],
	[
		["What it does", "shifts every reading the same way, by the same amount or proportion", "scatters readings above and below the true value"],
		["Typical causes", "zero error, wrong calibration, a consistent fault in the method", "judging a reading by eye, reaction time, changing conditions"],
		["Averaging repeats", "does not help", "reduces its effect"],
		["Cure", "check the zero, recalibrate, correct the readings, change the method", "repeat and average, plot a graph and draw a best-fit line"],
		["Affects", "accuracy", "precision"],
	],
)}
${figs([
	[sysFig, "Systematic: the whole line (solid) is shifted from the true line (dashed)."],
	[ranFig, "Random: points scatter on both sides of the true line."],
])}
<h3>Zero error</h3>
<p>A <b>zero error</b> is a systematic error: the instrument does not read zero when it should. If a micrometer reads +0.03 mm with its jaws closed, then every reading is 0.03 mm too large, so subtract 0.03 mm from each one. If it reads −0.03 mm, add 0.03 mm.</p>
${fig(micrometer, "A micrometer reads to 0.01 mm. Always check the closed reading before you start.", 56)}

<h2>Precision and accuracy</h2>
${def("Accuracy", "<p>How close a measured value is to the <b>true value</b>.</p>")}
${def("Precision", "<p>How close repeated measurements are to <b>each other</b>. Precise results have a small range.</p>")}
${targets}
<p>The centre of each target is the true value. Precision you can see from the readings alone. Accuracy needs something to compare with.</p>
${tip("Quote the evidence", "<p>If you are told to comment on precision, talk about the <b>range or scatter</b> of the readings. If asked about accuracy, compare the <b>mean</b> with the true value. Swapping these two loses both marks.</p>")}

<h2>Combining uncertainties</h2>
<p>If a length is \((24.0 \pm 0.1)\) cm, then 0.1 cm is the <b>absolute uncertainty</b>. As a fraction it is \(0.1/24.0 = 0.0042\), and as a <b>percentage uncertainty</b> 0.42%.</p>
${table(
	["Calculation", "Rule", "Example"],
	[
		[R`Add or subtract: \(y = a \pm b\)`, R`add the <b>absolute</b> uncertainties: \(\Delta y = \Delta a + \Delta b\)`, R`\((8.0\pm0.1) - (5.0\pm0.1) = 3.0\pm0.2\)`],
		[R`Multiply or divide: \(y = ab\) or \(a/b\)`, R`add the <b>percentage</b> uncertainties`, "2% and 3% give 5%"],
		[R`Power: \(y = a^n\)`, R`multiply the percentage uncertainty by \(n\)`, R`\(r\) at 2% gives \(r^3\) at 6%`],
		[R`Root: \(y = \sqrt{a}\)`, R`\(n = \tfrac12\), so halve it`, R`\(a\) at 6% gives \(\sqrt a\) at 3%`],
		[R`Pure numbers: 2, \(\pi\), \(\tfrac43\)`, "contribute nothing", R`\(2a\) has the same % as \(a\)`],
	],
)}
${key("Uncertainties always add", R`<p>Even when you subtract or divide the quantities themselves. You are finding the worst case, and errors in two readings may well push the answer the same way.</p>`)}
${trap("Subtracting two similar readings", R`<p>\((52\pm1) - (48\pm1) = 4\pm2\). Each reading was good to about 2%, but the difference is only good to 50%. Good experiments avoid small differences.</p>`)}
<h3>Writing the final answer</h3>
<ol><li>Find the percentage uncertainty in the result.</li><li>Convert it to an absolute uncertainty: percentage ÷ 100 × value.</li><li>Round the absolute uncertainty to <b>one significant figure</b>.</li><li>Round the value to the <b>same decimal place</b>.</li></ol>
<p>So 9.805 with an uncertainty of 0.235 is written \((9.8 \pm 0.2)\).</p>
${tip("Diameter and radius", R`<p>\(r = d/2\), and 2 is exact, so radius and diameter have the <b>same percentage</b> uncertainty. The absolute uncertainty in the radius is half as large.</p>`)}
<h3>Do two results agree?</h3>
<p>Work out the range of each: value − uncertainty to value + uncertainty. If the ranges <b>overlap</b>, the results are consistent with each other. If not, they differ by more than the uncertainties can explain.</p>
${quick(R`\(I = (2.0\pm0.1)\) A and \(R = (15\pm1)\ \Omega\). Find the percentage uncertainty in \(P = I^2R\).`, R`\(2\times5\% + 6.7\% = 17\%\).`)}

<h2>Scalars and vectors</h2>
${def("Scalar and vector", "<p>A <b>scalar</b> has magnitude only. A <b>vector</b> has magnitude and direction.</p>")}
${table(
	["Scalars", "Vectors"],
	[
		["distance, speed", "displacement, velocity"],
		["mass, density, volume", "acceleration"],
		["time, temperature", "force, weight, upthrust, tension, drag"],
		["energy, work, power", "momentum, impulse"],
		["pressure, charge, current, potential difference", "electric, gravitational and magnetic field strength"],
	],
)}
${trap("Pressure and current are scalars", "<p>Both seem to have a direction. Pressure at a point in a fluid acts equally in all directions, and currents add as ordinary numbers at a junction whatever the angle between the wires. Energy is a scalar in all its forms.</p>")}
<h3>Adding vectors</h3>
<p>Draw them <b>tip to tail</b>. The resultant goes from the start of the first to the tip of the last. The order does not matter.</p>
<h3>Subtracting vectors</h3>
<p>\(A - B\) means \(A + (-B)\). Turn \(B\) round, then add. You need this whenever you find a <b>change</b> in velocity or momentum: final minus initial.</p>
${figs([
	[tipTail, R`Adding: \(B\) starts where \(A\) ends.`],
	[subFig, R`Subtracting: reverse \(B\) (dashed), then add it to \(A\).`],
])}
<p>If two vectors are <b>perpendicular</b>, use Pythagoras for the size and tangent for the angle. If they are not, resolve each into components or make a scale drawing.</p>
<h3>Resolving a vector into components</h3>
<p>Any vector can be replaced by two perpendicular vectors that together do the same job. That turns an awkward angle into two easy sums.</p>
${fig(compFig, R`The component <b>next to</b> the angle uses cosine. The one <b>opposite</b> uses sine.`, 44)}
${story("Pulling a suitcase", "<p>Pull a wheeled suitcase by a steep handle and part of your effort lifts it while part drags it along. Lower the handle and more of the same force goes forwards. The force has not changed, only how it splits.</p>")}
<p>The axes do not have to be horizontal and vertical. On a slope, choose <b>along</b> and <b>perpendicular to</b> the surface.</p>
${fig(slopeFig, R`Weight on a slope: \(W\sin\theta\) acts down the slope and \(W\cos\theta\) presses into it.`, 48)}
${tip("Check with an extreme angle", R`<p>Unsure whether it is sine or cosine? Imagine the slope is flat, \(\theta = 0\). Nothing should pull the block along it, and \(\sin 0 = 0\). So the component down the slope is \(W\sin\theta\).</p>`)}
${quick(R`A 50 N force acts at 60° to the horizontal. Find its horizontal and vertical components.`, R`\(50\cos60^\circ = 25\ \text{N}\) horizontally and \(50\sin60^\circ = 43\ \text{N}\) vertically.`)}
`,

	formulas: [
		{ tex: R`\%\text{ uncertainty} = \frac{\Delta x}{x}\times100`, says: "Turns an absolute uncertainty into a percentage", where: R`\(\Delta x\) and \(x\) in the same unit`, given: false },
		{ tex: R`y = a \pm b:\ \ \Delta y = \Delta a + \Delta b`, says: "Sums and differences: add absolute uncertainties", where: "all in the same unit", given: false },
		{ tex: R`y = \frac{a^m b^n}{c}:\ \ \%y = m\,\%a + n\,\%b + \%c`, says: "Products, quotients and powers: add percentages, multiplied by the power", where: "no units", given: false },
		{ tex: R`R = \sqrt{A^2 + B^2},\ \ \tan\theta = \frac{B}{A}`, says: "Resultant of two perpendicular vectors", where: R`\(\theta\) measured from \(A\)`, given: false },
		{ tex: R`F_x = F\cos\theta,\ \ F_y = F\sin\theta`, says: "Perpendicular components of a vector", where: R`\(\theta\) measured from the \(x\) direction`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Prefixes and powers", marks: 3,
			q: R`<p>Express (a) 650 nm in metres in standard form, (b) 0.0042 A in mA and (c) an area of 3.5 mm<sup>2</sup> in m<sup>2</sup>.</p>`,
			steps: [
				R`${mk("A1")}(a) \(650\times10^{-9} = 6.5\times10^{-7}\ \text{m}\).`,
				R`${mk("A1")}(b) Dividing by \(10^{-3}\): \(0.0042\ \text{A} = 4.2\ \text{mA}\).`,
				R`${mk("A1")}(c) Square the prefix too: \(3.5\times(10^{-3})^2 = 3.5\times10^{-6}\ \text{m}^2\).`,
			],
			answer: R`(a) \(6.5\times10^{-7}\) m (b) 4.2 mA (c) \(3.5\times10^{-6}\) m<sup>2</sup>`,
		},
		{
			level: "easy", title: "Base units of specific heat capacity", marks: 2,
			q: R`<p>The energy \(E\) needed to raise the temperature of a mass \(m\) by \(\Delta T\) is \(E = mc\,\Delta T\). Determine the SI base units of \(c\).</p>`,
			steps: [
				R`${mk("C1")}Rearrange: \(c = \dfrac{E}{m\,\Delta T}\). Energy has base units \(\text{kg m}^2\text{ s}^{-2}\).`,
				R`${mk("A1")}\(\dfrac{\text{kg m}^2\text{ s}^{-2}}{\text{kg K}} = \text{m}^2\text{ s}^{-2}\text{ K}^{-1}\).`,
			],
			answer: R`\(\text{m}^2\text{ s}^{-2}\text{ K}^{-1}\)`,
			note: R`\(\text{J kg}^{-1}\text{ K}^{-1}\) is a correct unit, but the joule is not a base unit, so it would not score.`,
		},
		{
			level: "standard", title: "Is this equation possible?", marks: 4,
			q: R`<p>The speed \(v\) of waves on deep water is thought to be related to their wavelength \(\lambda\) and the acceleration of free fall \(g\) by \(v^2 = \dfrac{g\lambda}{2\pi}\). (a) Show that the equation is homogeneous. (b) State why this does not prove the equation is correct.</p>`,
			steps: [
				R`${mk("B1")}(a) Units of \(v^2\): \((\text{m s}^{-1})^2 = \text{m}^2\text{ s}^{-2}\).`,
				R`${mk("B1")}Units of \(g\lambda\): \(\text{m s}^{-2}\times\text{m} = \text{m}^2\text{ s}^{-2}\). \(2\pi\) has no units.`,
				R`${mk("B1")}Both sides have the same base units, so the equation is homogeneous.`,
				R`${mk("B1")}(b) The check cannot test pure numbers such as \(2\pi\), so the constant could be wrong.`,
			],
			answer: R`(a) both sides are \(\text{m}^2\text{ s}^{-2}\) (b) numerical constants are not tested`,
		},
		{
			level: "standard", title: "Measuring g with a pendulum", marks: 5,
			q: R`<p>For a simple pendulum, \(g = \dfrac{4\pi^2 L}{T^2}\). A student measures \(L = (0.850\pm0.002)\) m and \(T = (1.85\pm0.02)\) s. Determine \(g\) with its absolute uncertainty.</p>`,
			steps: [
				R`${mk("C1")}\(g = \dfrac{4\pi^2\times0.850}{1.85^2} = 9.80\ \text{m s}^{-2}\).`,
				R`${mk("C1")}Percentage uncertainties: \(L\): \(\dfrac{0.002}{0.850}\times100 = 0.24\%\). \(T\): \(\dfrac{0.02}{1.85}\times100 = 1.08\%\).`,
				R`${mk("C1")}\(T\) is squared, so double it: \(0.24 + 2(1.08) = 2.4\%\).`,
				R`${mk("C1")}Absolute uncertainty \(= 0.024\times9.80 = 0.24\), which rounds to 0.2.`,
				R`${mk("A1")}\(g = (9.8\pm0.2)\ \text{m s}^{-2}\).`,
			],
			answer: R`(9.8 ± 0.2) m s<sup>−2</sup>`,
			note: "The timing dominates. Timing 20 swings instead of one would divide the uncertainty in <i>T</i> by 20, a far better use of effort than a finer ruler.",
		},
		{
			level: "standard", title: "Crossing a river", marks: 3,
			q: R`<p>A swimmer heads straight across a river at 3.2 m s<sup>−1</sup> relative to the water. The current flows parallel to the banks at 1.4 m s<sup>−1</sup>. Calculate the magnitude of the swimmer's resultant velocity and its angle to the direction straight across.</p>${fig(river, "Scale diagram of the velocities, seen from above.", 40)}`,
			steps: [
				R`${mk("C1")}The velocities are perpendicular: \(v = \sqrt{3.2^2 + 1.4^2}\).`,
				R`${mk("A1")}\(v = 3.5\ \text{m s}^{-1}\).`,
				R`${mk("A1")}\(\alpha = \tan^{-1}\!\left(\dfrac{1.4}{3.2}\right) = 24^\circ\) downstream.`,
			],
			answer: R`3.5 m s<sup>−1</sup> at 24° downstream`,
			note: "A vector answer needs both parts: size and direction.",
		},
		{
			level: "hard", title: "Turning a corner", marks: 4,
			q: R`<p>A car travels north at 15 m s<sup>−1</sup>. It turns a corner and then travels east at 20 m s<sup>−1</sup>. Determine the change in velocity of the car.</p>`,
			steps: [
				R`${mk("C1")}Change \(= v_2 - v_1\). Draw both from one point; the change joins the tip of \(v_1\) to the tip of \(v_2\).${fig(dvFig, "", 36)}`,
				R`${mk("C1")}\(\Delta v = \sqrt{20^2 + 15^2}\).`,
				R`${mk("A1")}\(\Delta v = 25\ \text{m s}^{-1}\).`,
				R`${mk("A1")}Direction: \(\tan^{-1}(15/20) = 37^\circ\) south of east.`,
			],
			answer: R`25 m s<sup>−1</sup> at 37° south of east`,
			note: "The speed rose by only 5 m s<sup>−1</sup>. Change in speed and change in velocity are different questions.",
		},
		{
			level: "hard", title: "Finding an unknown power", marks: 5,
			q: R`<p>The power \(P\) available from wind of density \(\rho\) and speed \(v\) passing through an area \(A\) is \(P = k\rho A v^n\), where \(k\) has no units. (a) Use base units to determine \(n\). (b) The uncertainty in \(v\) is 4%. The uncertainties in \(\rho\) and \(A\) are 1% each. Calculate the percentage uncertainty in \(P\).</p>`,
			steps: [
				R`${mk("C1")}(a) Units of \(P\): \(\text{kg m}^2\text{ s}^{-3}\).`,
				R`${mk("C1")}Units of \(\rho A v^n\): \(\text{kg m}^{-3}\times\text{m}^2\times\text{m}^n\text{ s}^{-n} = \text{kg m}^{n-1}\text{ s}^{-n}\).`,
				R`${mk("A1")}Compare powers of s: \(-n = -3\), so \(n = 3\). Check with m: \(n - 1 = 2\), which agrees.`,
				R`${mk("C1")}(b) \(1 + 1 + (3\times4)\).`,
				R`${mk("A1")}\(= 14\%\).`,
			],
			answer: R`(a) \(n = 3\) (b) 14%`,
			note: "The cube has a big consequence: double the wind speed and the available power rises eightfold.",
		},
		{
			level: "hard", title: "A difference inside a quotient", marks: 5,
			q: R`<p>To find the specific heat capacity of a metal, \(c = \dfrac{E}{m(\theta_2-\theta_1)}\), a student records \(E = (12.4\pm0.2)\) kJ, \(m = (0.500\pm0.005)\) kg, \(\theta_1 = (21.0\pm0.5)\) °C and \(\theta_2 = (48.5\pm0.5)\) °C. Determine \(c\) with its absolute uncertainty.</p>`,
			steps: [
				R`${mk("C1")}Subtraction first, so add absolute uncertainties: \(\Delta\theta = (27.5\pm1.0)\) °C.`,
				R`${mk("C1")}\(c = \dfrac{12.4\times10^3}{0.500\times27.5} = 902\ \text{J kg}^{-1}\text{ K}^{-1}\).`,
				R`${mk("C1")}Now percentages: \(E\) 1.6%, \(m\) 1.0%, temperature rise \(\dfrac{1.0}{27.5} = 3.6\%\).`,
				R`${mk("C1")}Total 6.2%, so \(\Delta c = 0.062\times902 = 56\), which rounds to 60.`,
				R`${mk("A1")}\(c = (900\pm60)\ \text{J kg}^{-1}\text{ K}^{-1}\).`,
			],
			answer: R`(900 ± 60) J kg<sup>−1</sup> K<sup>−1</sup>`,
			note: "Taking percentages of the two temperatures and adding those is the classic error. The rule changes at each operation, so work in the order the formula does.",
		},
		{
			level: "critical", title: "Three forces at a point", marks: 6,
			q: R`<p>Three coplanar forces act at a point, as shown. Angles are measured anticlockwise from the direction of the 40 N force. Determine the magnitude and direction of the resultant force.</p>${fig(threeF, "Drawn to scale.", 42)}`,
			steps: [
				R`${mk("C1")}Take \(x\) along the 40 N force. Using the full angle gives every sign automatically.`,
				R`${mk("C1")}\(F_x = 40 + 30\cos120^\circ + 25\cos250^\circ = 40 - 15.0 - 8.55 = 16.4\ \text{N}\).`,
				R`${mk("C1")}\(F_y = 0 + 30\sin120^\circ + 25\sin250^\circ = 26.0 - 23.5 = 2.5\ \text{N}\).`,
				R`${mk("C1 A1")}\(F = \sqrt{16.4^2 + 2.5^2} = 17\ \text{N}\).`,
				R`${mk("A1")}\(\tan^{-1}(2.5/16.4) = 8.6^\circ\), so about 9° anticlockwise from the 40 N force.`,
			],
			answer: "17 N at 9° anticlockwise from the 40 N force",
			note: "Any number of forces, at any angles, falls to the same method: add the <i>x</i> components, add the <i>y</i> components, recombine.",
		},
		{
			level: "critical", title: "Whose result is better?", marks: 7,
			q: R`<p>Two students measure the speed of sound in air. The accepted value for the conditions is 343 m s<sup>−1</sup>.</p>${table(["Student", "Results / m s<sup>−1</sup>", "Mean / m s<sup>−1</sup>"], [["A", "331, 349, 322, 358", "340"], ["B", "352, 353, 351, 352", "352"]])}<p>(a) State and explain whose results are more precise and whose mean is more accurate. (b) Suggest the main type of error affecting B, and explain why more repeats would not help. (c) Student C obtains (349 ± 2) m s<sup>−1</sup>. State and explain whether C's result agrees with (344 ± 4) m s<sup>−1</sup>, obtained by student D.</p>`,
			steps: [
				R`${mk("B1")}(a) B is more precise: the results have a range of only 2 m s<sup>−1</sup>, compared with 36 m s<sup>−1</sup> for A.`,
				R`${mk("B1")}A is more accurate: the mean differs from the accepted value by 3 m s<sup>−1</sup>, compared with 9 m s<sup>−1</sup> for B.`,
				R`${mk("B1")}(b) A systematic error, because every reading is too high by a similar amount.`,
				R`${mk("B1")}Repeating gives the same shift each time, so the mean keeps the error. Averaging only reduces random error.`,
				R`${mk("M1")}(c) C's range is 347 to 351 m s<sup>−1</sup>. D's range is 340 to 348 m s<sup>−1</sup>.`,
				R`${mk("M1 A1")}The ranges overlap between 347 and 348 m s<sup>−1</sup>, so the results agree within their uncertainties.`,
			],
			answer: "(a) B more precise, A more accurate (b) systematic (c) yes, the ranges overlap",
		},
	],

	exam: {
		intro: "<p>In your question bank this topic was question 1 in 17 of the 27 Paper 2s set from 2022 to 2025. The usual shape is a short recall part (a definition, or ticking scalars and vectors), then base units or an uncertainty calculation built around an unfamiliar formula. The formula may be new to you, but everything you need is printed in the question.</p>",
		patterns: [
			["Tick or underline the base quantities, base units, scalars or vectors", "One slip loses the mark, so check every row. Charge, force and energy are the usual decoys."],
			["Determine the SI base units of a constant in a given formula", "Rearrange for the constant, replace each quantity by base units, then cancel."],
			["Show that a constant has no units, or that an equation is homogeneous", "Write the units of each side separately, cancel, then state the conclusion in words."],
			["Percentage uncertainty in a calculated quantity", "Percentage for each measurement, times its power, then add."],
			["Give the value with its absolute uncertainty", "Uncertainty to one significant figure, value to the same decimal place."],
			["Could these be the same material or value?", "Compare ranges. Say whether they overlap, then conclude."],
			["Suggest a cause of a systematic error", "Zero error on a named instrument, or incorrect calibration."],
		],
		wording: [
			["State what is meant by a vector", "A quantity that has both magnitude and direction."],
			["Explain what is meant by accuracy", "How close the measured value is to the true value."],
			["Explain why results are precise", "The measurements are close together: they have a small range (little scatter)."],
			["Explain why results are not accurate", "The mean of the measurements is not close to the true value."],
			["State and explain whether two values agree", "The ranges of the two values overlap, so they could be the same."],
		],
		mistakes: [
			R`Leaving N, J, Pa or V in an answer that asks for <b>base</b> units.`,
			R`Forgetting to multiply by the power: \(r^3\) contributes three times the percentage uncertainty in \(r\).`,
			"Subtracting uncertainties because the quantities are subtracted or divided. They always add.",
			"Adding percentage uncertainties for a sum or difference.",
			R`Converting cm<sup>2</sup> or cm<sup>3</sup> with a single factor of 100.`,
			"Rounding a final answer to one significant figure. (Only the uncertainty is.)",
			"Giving the size of a resultant without its direction.",
		],
	},

	practice: [
		{ level: "easy", q: "State which of these are SI base quantities: charge, mass, temperature, energy, current.", a: "Mass, temperature and current" },
		{ level: "easy", q: R`Express 4.7 GHz in Hz and 330 pF in F.`, a: R`\(4.7\times10^{9}\ \text{Hz}\); \(3.3\times10^{-10}\ \text{F}\)` },
		{ level: "standard", q: R`The energy stored in a stretched spring is \(E = \tfrac12 kx^2\). Determine the SI base units of \(k\).`, a: R`\(\text{kg m}^2\text{ s}^{-2}/\text{m}^2 = \text{kg s}^{-2}\)` },
		{ level: "standard", q: R`A voltmeter reads (6.0 ± 0.1) V and an ammeter (0.25 ± 0.01) A. Calculate the resistance and its percentage uncertainty.`, a: R`\(24\ \Omega\); \(1.7\% + 4.0\% = 5.7\%\) (about 6%)` },
		{ level: "standard", q: R`A micrometer reads 0.04 mm when closed and 1.27 mm across a wire. State the diameter of the wire and the type of error corrected.`, a: "1.23 mm; systematic (zero) error" },
		{ level: "standard", q: R`Forces of 12 N and 9.0 N act at right angles at a point. Find the resultant and its angle to the 12 N force.`, a: R`15 N at \(\tan^{-1}(9.0/12) = 37^\circ\)` },
		{ level: "hard", q: R`The volume of a sphere is measured to 4.5%. Calculate the percentage uncertainty in its radius.`, a: R`\(r \propto V^{1/3}\), so \(4.5/3 = 1.5\%\)` },
		{ level: "hard", q: R`A trolley of weight 85 N rests on a ramp at 12° to the horizontal. Calculate the components of its weight along and perpendicular to the ramp.`, a: R`\(85\sin12^\circ = 18\ \text{N}\) down the ramp; \(85\cos12^\circ = 83\ \text{N}\) into it` },
		{ level: "critical", q: R`A ball moving at 8.0 m s<sup>−1</sup> rebounds from a wall at the same speed. Its path makes 30° with the wall both before and after. Determine the change in velocity.`, a: R`The component along the wall is unchanged. The component perpendicular to the wall reverses: \(2\times8.0\sin30^\circ = 8.0\ \text{m s}^{-1}\), directed away from the wall at right angles to it` },
		{ level: "critical", q: R`The period of a planet's orbit depends on its radius \(r\), the mass \(M\) of the star and \(G\) (unit \(\text{N m}^2\text{ kg}^{-2}\)) through \(T^2 = k\,G^{a}M^{b}r^{c}\), where \(k\) has no units. Find \(a\), \(b\) and \(c\).`, a: R`\(G\) is \(\text{kg}^{-1}\text{ m}^3\text{ s}^{-2}\). Seconds: \(-2a = 2\), \(a = -1\). Kilograms: \(-a + b = 0\), \(b = -1\). Metres: \(3a + c = 0\), \(c = 3\)` },
	],

	recap: [
		"Base units: kg, m, s, A, K. Everything else is a product or quotient of these.",
		"Homogeneous: every term has the same base units. It does not prove an equation right.",
		"Systematic errors shift all readings and survive averaging. Random errors scatter them.",
		"Precision: readings close to each other. Accuracy: close to the true value.",
		"Add or subtract: add absolute uncertainties. Multiply, divide or raise to a power: add percentages, times the power.",
		"Add vectors tip to tail. To subtract, reverse and add. Resolve with cosine next to the angle, sine opposite.",
	],

	checks: [
		["sprinter KE", 0.5 * 70 * 100, 3500],
		["density conv", (2.7e-3) / 1e-6, 2700],
		["length %", (0.1 / 24) * 100, 0.42],
		["I2R %", 2 * 5 + 100 / 15, 17, 0.03],
		["50 cos60", 50 * Math.cos(rad(60)), 25],
		["50 sin60", 50 * Math.sin(rad(60)), 43],
		["Ex1a", 650e-9, 6.5e-7],
		["Ex1c", 3.5 * 1e-3 ** 2, 3.5e-6],
		["Ex4 g", pend, 9.8],
		["Ex4 %", pendPc, 2.4],
		["Ex4 abs", (pend * pendPc) / 100, 0.24, 0.03],
		["body 0.235", (pend * pendPc) / 100, 0.235],
		["Ex5 v", Math.hypot(3.2, 1.4), 3.5],
		["Ex5 angle", deg(Math.atan(1.4 / 3.2)), 24, 0.02],
		["Ex6", Math.hypot(20, 15), 25],
		["Ex6 angle", deg(Math.atan(15 / 20)), 37],
		["Ex8 c", c8, 902],
		["Ex8 %", c8pc, 6.2, 0.012],
		["Ex8 abs", (c8 * c8pc) / 100, 56, 0.012],
		["Ex9 x", Rx, 16.4],
		["Ex9 y", Ry, 2.5],
		["Ex9 R", Math.hypot(Rx, Ry), 17, 0.03],
		["Ex9 angle", deg(Math.atan2(Ry, Rx)), 8.6],
		["Ex10 mean A", (331 + 349 + 322 + 358) / 4, 340],
		["Ex10 mean B", (352 + 353 + 351 + 352) / 4, 352],
		["P4 R", 6 / 0.25, 24],
		["P4 %", 10 / 6 + 4, 5.7],
		["P6", deg(Math.atan(9 / 12)), 37],
		["P8 along", 85 * Math.sin(rad(12)), 18, 0.02],
		["P8 perp", 85 * Math.cos(rad(12)), 83],
		["P9", 2 * 8 * Math.sin(rad(30)), 8],
		["g constant used", g, 9.81],
	],
};
