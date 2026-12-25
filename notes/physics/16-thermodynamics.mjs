import { arrow, C, circle, def, derive, dim, dot, fig, figs, key, law, line, M, mk, plot, poly, quick, R, rect, spring, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const Rg = 8.31;

// ---------- figures ----------

// Deterministic scatter for molecules.
const rnd = (i, s) => {
	const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
	return v - Math.floor(v);
};
const molecules = (x, y, w, h, n, len, c = C.blue) =>
	Array.from({ length: n }, (_, i) => {
		const cols = Math.ceil(Math.sqrt((n * w) / h));
		const rows = Math.ceil(n / cols);
		const px = x + ((i % cols) + 0.5 + (rnd(i, 1) - 0.5) * 0.4) * (w / cols);
		const py = y + (Math.floor(i / cols) + 0.5 + (rnd(i, 2) - 0.5) * 0.4) * (h / rows);
		const a = rnd(i, 3) * 2 * Math.PI;
		return arrow(px, py, px + len * Math.cos(a), py + len * Math.sin(a), { c: C.grey, w: 1.2, head: 5 }) + dot(px, py, 4, c);
	});

const cover = svg(
	620, 176,
	rect(210, 38, 200, 100, { r: 10, fill: C.fillTeal, c: C.teal, w: 2.4 }), T(310, 82, "internal energy", { b: true, size: 16 }), M(310, 106, "U", { size: 18 }),
	arrow(70, 70, 204, 70, { c: C.orange, w: 5, head: 15 }), T(130, 54, "heating the system", { c: C.orange }), M(56, 70, "q", { c: C.orange, size: 18 }),
	arrow(550, 104, 416, 104, { c: C.blue, w: 5, head: 15 }), T(494, 132, "work done on the system", { c: C.blue }), M(566, 104, "W", { c: C.blue, size: 18 }),
	T(310, 164, "energy in by either route raises the internal energy"),
);

const statesFig = (() => {
	const solid = [];
	for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) solid.push(dot(32 + k * 17, 52 + r * 17, 6.5, C.blue));
	const liquid = [];
	for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) liquid.push(dot(188 + k * 18 + (rnd(r * 6 + k, 5) - 0.5) * 6 + (r % 2) * 5, 74 + r * 17 + (rnd(r * 6 + k, 6) - 0.5) * 4, 6.5, C.blue));
	const gas = [[352, 58], [410, 46], [438, 92], [372, 104], [404, 78], [346, 124], [428, 128]].map(([x, y], i) => arrow(x, y, x + 20 * Math.cos(i * 2.1), y + 20 * Math.sin(i * 2.1), { c: C.grey, w: 1.3, head: 6 }) + dot(x, y, 6.5, C.blue));
	return svg(
		480, 214,
		rect(16, 34, 118, 106), solid, rect(176, 34, 118, 106), liquid, rect(336, 34, 118, 106), gas,
		T(75, 22, "solid", { b: true }), T(235, 22, "liquid", { b: true }), T(395, 22, "gas", { b: true }),
		arrow(16, 164, 454, 164, { c: C.orange, w: 2.4 }), T(235, 184, "molecules further apart: potential energy increases", { c: C.orange }),
		T(235, 204, "same temperature: same mean kinetic energy", { c: C.blue }),
	);
})();

const pistonFig = svg(
	430, 190,
	line(40, 40, 330, 40, { w: 3 }), line(40, 140, 330, 140, { w: 3 }), line(40, 40, 40, 140, { w: 3 }),
	rect(42, 42, 156, 96, { fill: C.fillBlue, c: "none", w: 0 }), rect(198, 42, 14, 96, { fill: C.fillGrey }),
	rect(268, 42, 14, 96, { c: C.grey, dash: true }), T(110, 84, "gas at"), M(110, 104, R`\text{pressure } p`),
	arrow(212, 90, 256, 90, { c: C.orange, w: 3 }), M(240, 70, "F=pA", { c: C.orange, size: 12 }),
	dim(198, 160, 268, 160, "x", { dy: 12 }), T(205, 20, "piston, area A"), line(205, 28, 205, 42, { c: C.grey, w: 1 }),
);

const areaFig = plot({
	w: 330, h: 230, x: [0, 6], y: [0, 4], xl: "V", yl: "p", xt: [[1.5, "V_1"], [4.8, "V_2"]], yt: [[2.6, "p"]],
	fills: [{ f: () => 2.6, from: 1.5, to: 4.8, c: C.fillOrange }], curves: [{ f: () => 2.6, from: 1.5, to: 4.8 }],
	arrows: [{ from: [3, 2.6], to: [3.5, 2.6], c: C.blue, w: 2.4 }], lines: [{ from: [1.5, 0], to: [1.5, 2.6] }, { from: [4.8, 0], to: [4.8, 2.6] }],
	texts: [{ at: [3.15, 1.2], m: R`\text{area}=p\,\Delta V` }],
});
const areaCurve = plot({
	w: 330, h: 230, x: [0, 6], y: [0, 4], xl: "V", yl: "p", xt: [[1.5, "V_1"], [4.8, "V_2"]],
	fills: [{ f: (v) => 5 / v, from: 1.5, to: 4.8, c: C.fillOrange }], curves: [{ f: (v) => 5 / v, from: 1.5, to: 4.8 }],
	arrows: [{ from: [2.55, 5 / 2.55], to: [2.8, 5 / 2.8], c: C.blue, w: 2.4 }], lines: [{ from: [1.5, 0], to: [1.5, 5 / 1.5] }, { from: [4.8, 0], to: [4.8, 5 / 4.8] }],
	texts: [{ at: [3.1, 0.45], s: "area = work done" }],
});

// Four processes from the same starting state (2,2), drawn to scale for a monatomic ideal gas.
const four = plot({
	w: 440, h: 290, x: [0, 6], y: [0, 4], xl: R`V`, yl: R`p`,
	curves: [
		{ pts: [[2, 2], [2, 3.6]], c: C.purple, label: R`\text{A: constant volume}`, at: [2.12, 3.55] },
		{ pts: [[2, 2], [4.6, 2]], c: C.blue, label: R`\text{B: constant pressure}`, at: [3.3, 2.25] },
		{ f: (v) => 4 / v, from: 2, to: 4.6, c: C.teal, label: R`\text{C: constant } T`, at: [4.72, 0.98] },
		{ f: (v) => 2 * (2 / v) ** (5 / 3), from: 2, to: 4.6, c: C.orange, label: R`\text{D: no heating}`, at: [3.6, 0.3], dash: "7 4" },
	],
	points: [{ at: [2, 2], label: R`\text{start}`, a: "end", dx: -8, dy: 0, c: C.ink }],
});

const cycle = plot({
	w: 400, h: 260, x: [0, 6], y: [0, 5], xl: R`V\,/\,10^{-3}\ \text{m}^3`, yl: R`p\,/\,10^5\ \text{Pa}`, xt: [2, 5], yt: [1.5, 4],
	fills: [{ f: () => 4, from: 2, to: 5, base: 1.5, c: C.fillTeal }],
	curves: [{ pts: [[2, 4], [5, 4], [5, 1.5], [2, 1.5], [2, 4]] }],
	arrows: [{ from: [3.4, 4], to: [3.8, 4], c: C.blue }, { from: [5, 2.9], to: [5, 2.6], c: C.blue }, { from: [3.6, 1.5], to: [3.2, 1.5], c: C.blue }, { from: [2, 2.6], to: [2, 2.95], c: C.blue }],
	points: [{ at: [2, 4], label: "A", a: "end", c: C.ink }, { at: [5, 4], label: "B", c: C.ink }, { at: [5, 1.5], label: "C", dy: 14, c: C.ink }, { at: [2, 1.5], label: "D", a: "end", dy: 14, c: C.ink }],
	texts: [{ at: [3.5, 2.7], s: "net work done by gas" }],
});

const triangle = plot({
	w: 380, h: 250, x: [0, 6], y: [0, 4], xl: R`V\,/\,10^{-3}\ \text{m}^3`, yl: R`p\,/\,10^5\ \text{Pa}`, xt: [2, 5], yt: [1, 3], grid: true,
	curves: [{ pts: [[2, 1], [5, 3], [5, 1], [2, 1]] }],
	arrows: [{ from: [3.2, 1.8], to: [3.5, 2], c: C.blue }, { from: [5, 2.2], to: [5, 1.9], c: C.blue }, { from: [3.7, 1], to: [3.4, 1], c: C.blue }],
	points: [{ at: [2, 1], label: "A", a: "end", c: C.ink }, { at: [5, 3], label: "B", c: C.ink }, { at: [5, 1], label: "C", c: C.ink }],
});

const pump = svg(
	420, 150,
	line(40, 44, 280, 44, { w: 3 }), line(40, 104, 280, 104, { w: 3 }), line(40, 44, 40, 104, { w: 3 }), rect(150, 46, 12, 56, { fill: C.fillGrey }), line(162, 74, 330, 74, { w: 4, c: C.grey }), line(330, 50, 330, 98, { w: 6 }),
	molecules(44, 48, 100, 52, 10, 15), arrow(396, 74, 344, 74, { c: C.orange, w: 3.4, head: 12 }), T(372, 56, "push", { c: C.orange }),
	T(210, 132, "fast squeeze: no time for energy to leave"), T(230, 26, "work is done on the gas", { c: C.orange }),
);
const wire = svg(
	420, 150,
	spring(40, 56, 150, 56, { n: 6 }), T(95, 88, "normal spacing"), spring(250, 56, 390, 56, { n: 6, c: C.orange }), arrow(172, 56, 232, 56, { c: C.grey }), T(202, 40, "stretch"), T(318, 88, "bonds stretched"),
	T(210, 114, "potential energy increases"), T(210, 134, "kinetic energy unchanged at constant temperature"),
);

const dropFig = svg(
	300, 230,
	line(90, 110, 90, 215, { w: 3 }), line(210, 110, 210, 215, { w: 3 }), line(90, 215, 210, 215, { w: 3 }), rect(92, 138, 116, 10, { fill: C.fillGrey }), rect(92, 148, 116, 65, { fill: C.fillBlue, c: "none", w: 0 }),
	T(150, 186, "gas"), rect(122, 16, 56, 30, { fill: C.fillOrange }), T(150, 37, "5.0 kg"), dim(240, 46, 240, 138, R`0.80\,\text{m}`, { dx: 30, dy: 0 }), arrow(150, 52, 150, 90, { c: C.orange }), T(222, 186, "insulated walls", { a: "start", size: 12 }),
);

const A = { p: 4e5, V: 2e-3 };
const B = { p: 4e5, V: 5e-3 };
const Cc = { p: 1.5e5, V: 5e-3 };
const D = { p: 1.5e5, V: 2e-3 };
const U = (s) => 1.5 * s.p * s.V;

export default {
	num: 16,
	code: "A2",
	name: "Thermodynamics",
	papers: "Paper 4",
	hook: "Why a bicycle pump gets hot, why a spray can gets cold, and how one short equation keeps track of all the energy.",
	cover,
	learn: [
		"say exactly what internal energy is, in terms of molecules",
		"link a rise in temperature to a rise in internal energy",
		"calculate the work done when a gas changes volume at constant pressure",
		"use the first law of thermodynamics with every sign correct",
		"follow a gas round a complete cycle and fill in an energy table",
	],
	need: ["Specific heat capacity and latent heat (topic 14)", R`Ideal gases: \(pV=nRT\) and mean kinetic energy \(\tfrac32 kT\) (topic 15)`, "Work done = force × distance moved in the direction of the force (topic 5)"],

	body: R`
<h2>Internal energy</h2>
<p>A glass of water on a table looks perfectly still. Inside, its molecules are colliding, vibrating and tumbling past each other at hundreds of metres per second. They have kinetic energy because they move, and potential energy because they attract and repel each other. Add it all up and you have the <b>internal energy</b>.</p>
${def("Internal energy", "<p>The sum of the <b>random distribution</b> of <b>kinetic and potential energies</b> of the <b>molecules</b> of a system.</p>")}
<p>Each part of that sentence does a job:</p>
<ul>
<li><b>Sum of kinetic and potential</b>: name both, or you lose a mark.</li>
<li><b>Random</b>: the orderly motion of the whole object does not count. Throwing the glass across the room raises the kinetic energy of the glass, not its internal energy.</li>
<li><b>Molecules</b>: this is energy inside the substance, not energy the object has because of its height or speed.</li>
</ul>
<h3>Which part changes?</h3>
${table(
	["Molecular energy", "Depends on", "So it changes when"],
	[
		["Kinetic", "thermodynamic temperature", "the temperature changes"],
		["Potential", "separation of the molecules", "the substance melts, boils, or is stretched"],
	],
)}
${fig(statesFig, "The same substance in three states. Pulling molecules apart against their attraction raises their potential energy, even with no change in temperature.", 74)}
${key("Temperature tells you about kinetic energy only", "<p>If the temperature of an object rises, the mean random kinetic energy of its molecules rises, so its internal energy increases. The reverse is not always true. While ice melts at 0 °C its internal energy increases, yet its temperature stays the same, because the energy goes into potential energy.</p>")}
<h3>Ideal gases are simpler</h3>
<p>In an ideal gas there are no intermolecular forces, so the molecules have <b>no potential energy</b>. The internal energy is just the total random kinetic energy. For a gas whose molecules only have translational kinetic energy, each with a mean of \(\tfrac32 kT\):</p>
\[ U = \tfrac32 NkT = \tfrac32 nRT = \tfrac32 pV \]
<p>So for a fixed amount of an ideal gas, <b>internal energy is proportional to thermodynamic temperature</b>. Double \(T\) in kelvin and you double \(U\). No change in \(T\) means no change in \(U\), whatever happens to the pressure and volume.</p>
${trap("Internal energy is not “heat”", "<p>Heating is a way of <i>transferring</i> energy. Internal energy is what the system <i>has</i>. A system never contains heat, just as a bank account contains money and not deposits.</p>")}
${quick("An ideal gas is squeezed to half its volume at constant temperature. What happens to its internal energy?", "Nothing. The temperature is unchanged, so the kinetic energy is unchanged, and an ideal gas has no potential energy.")}

<h2>Work done by a gas</h2>
<p>When a gas expands it pushes its surroundings back. That takes energy, and we can work out how much.</p>
${fig(pistonFig, "Gas pushing a piston out by a small distance at constant pressure.", 58)}
${derive("Work done at constant pressure", [
	R`The gas pushes the piston with force \(F = pA\).`,
	R`The piston moves a distance \(x\) in the direction of the force, so work done \(= Fx = pAx\).`,
	R`The volume swept out is \(Ax = \Delta V\), so \(W = p\,\Delta V\). This holds when the pressure is <b>constant</b>.`,
])}
<p>Use pascals and cubic metres and the answer comes out in joules. Useful conversions: \(1\ \text{cm}^3 = 10^{-6}\ \text{m}^3\) and \(1\ \text{litre} = 10^{-3}\ \text{m}^3\).</p>
${figs([
	[areaFig, R`Constant pressure: the work is the area of a rectangle, \(p\,\Delta V\).`],
	[areaCurve, "Changing pressure: the work is still the area under the line, but the simple formula no longer applies."],
])}
${key("By the gas, or on the gas?", R`${table(
	["The gas…", "Work done by the gas", R`Work done on the gas, \(W\)`],
	[["expands", "positive", "negative"], ["is compressed", "negative", "positive"], ["keeps the same volume", "zero", "zero"]],
)}<p>They are always equal in size and opposite in sign. Read the question twice for the word “by” or “on”.</p>`)}
${quick(R`A gas at \(2.0\times10^5\ \text{Pa}\) expands by \(3.0\times10^{-4}\ \text{m}^3\) at constant pressure. How much work does it do?`, R`\(2.0\times10^5 \times 3.0\times10^{-4} = 60\ \text{J}\). The work done <i>on</i> the gas is \(-60\ \text{J}\).`)}

<h2>The first law of thermodynamics</h2>
<p>There are only two ways to change the internal energy of a closed system: <b>heat it</b>, or <b>do work on it</b>. The first law says that these account for everything. It is conservation of energy applied to molecules.</p>
${law("First law of thermodynamics", R`<p>The <b>increase in</b> internal energy of a system equals the energy transferred <b>to</b> the system by heating plus the work done <b>on</b> the system.</p>\[ \Delta U = q + W \]`)}
${table(
	["Symbol", "Positive means", "Negative means"],
	[
		[R`\(\Delta U\)`, "internal energy increases (ideal gas: temperature rises)", "internal energy decreases (ideal gas: temperature falls)"],
		[R`\(q\)`, "energy supplied <b>to</b> the system by heating", "energy leaves the system by heating"],
		[R`\(W\)`, "work done <b>on</b> the system (compression)", "work done <b>by</b> the system (expansion)"],
	],
)}
${story("A bank account", R`<p>\(\Delta U\) is the change in your balance. Money can come in as cash (\(q\)) or by transfer (\(W\)). A negative number simply means it went out. The bank does not care which route it took, and nor does the balance: from the final temperature alone, you cannot tell whether a gas was heated or squeezed.</p>`)}
${trap("Leaving out the direction", R`<p>Writing “\(\Delta U\) is internal energy, \(q\) is heat, \(W\) is work” scores nothing. The March 2026 examiner report stressed that the direction of every energy change or transfer must be stated: <b>increase in</b> internal energy, energy <b>supplied to</b> the system, work done <b>on</b> the system.</p>`)}

<h2>Four processes to know</h2>
<p>Most questions are built from these four. Learn what is zero in each, and the rest follows from the first law.</p>
${fig(four, "Four ways to change the same gas from the same starting point.", 58)}
${table(
	["Process", "What is special", "First law becomes", "Result"],
	[
		["A: heated at constant volume", R`\(W=0\)`, R`\(\Delta U = q\)`, "all the energy supplied raises the internal energy"],
		["B: heated at constant pressure", R`\({W=-p\,\Delta V}\)`, R`\({\Delta U = q - p\,\Delta V}\)`, "some of the energy supplied is used to push back the surroundings"],
		["C: expands at constant temperature (ideal gas)", R`\(\Delta U=0\)`, R`\(q = -W\)`, "all the energy supplied leaves again as work done by the gas"],
		["D: expands fast, or is insulated", R`\(q=0\)`, R`\(\Delta U = W\)`, "the gas does work using its own internal energy, so it cools"],
	],
)}
<h3>Why a gas has more than one specific heat capacity</h3>
<p>Heat a gas by 1 K at constant volume, then do the same at constant pressure. The rise in internal energy is the same both times, because the temperature rise is the same. At constant pressure the gas also expands and does work, so <b>more energy must be supplied</b> for the same temperature rise. The specific heat capacity at constant pressure is therefore larger.</p>
${quick("A gas is heated with 500 J at constant volume. By how much does its internal energy rise?", "500 J. With no volume change there is no work done.")}

<h2>Round a cycle</h2>
<p>An engine takes a gas through a set of changes and brings it back to where it started. On a <i>p</i>–<i>V</i> graph that is a closed loop.</p>
${fig(cycle, "A cycle ABCDA. The work done by the gas along AB is larger than the work done on it along CD. The difference is the area enclosed.", 60)}
${key("Three facts for any complete cycle", R`<ol><li>The gas returns to its original temperature, so the total \(\Delta U = 0\).</li><li>The net work done is the <b>area enclosed</b> by the loop. Clockwise: net work is done <b>by</b> the gas. Anticlockwise: net work is done <b>on</b> the gas.</li><li>Since \(\Delta U = 0\), the net energy supplied by heating equals the net work done by the gas.</li></ol>`)}
<p>For table questions, each <b>row</b> obeys \(q + W = \Delta U\), and the \(\Delta U\) <b>column</b> adds up to zero. Those two rules fill in almost any table.</p>

<h2>Explaining everyday changes</h2>
<p>“Use the first law to explain…” questions need three steps: say what happens to \(q\), say what happens to \(W\), then conclude about \(\Delta U\).</p>
${figs([[pump, "A bicycle pump, pushed quickly."], [wire, "A wire stretched elastically at constant temperature."]])}
${table(
	["Situation", R`\(q\)`, R`\(W\) (on system)`, R`\(\Delta U\)`],
	[
		["Bicycle pump pushed quickly", "zero: no time for energy to leave", "positive: air is compressed", "positive, so temperature rises"],
		["Gas escaping quickly from a spray can", "zero: no time for energy to enter", "negative: gas expands against the atmosphere", "negative, so temperature falls"],
		["Water boiling at 100 °C", "positive: latent heat supplied", "negative: vapour pushes back the atmosphere", "positive: molecules separate, potential energy increases"],
		["Ice melting at 0 °C", "positive: latent heat supplied", "very small: volume hardly changes", "positive: potential energy increases"],
		["Wire stretched at constant temperature", "about zero", "positive: work done stretching bonds", "positive: potential energy increases"],
	],
)}
${tip("Choose the right language", "<p>If the question says “with reference to molecular energies”, talk about kinetic energy, potential energy and separation. If it says “use the first law”, talk about heating, work and the change in internal energy. Mixing them up loses marks even when the physics is right.</p>")}
`,

	formulas: [
		{ tex: R`\Delta U = q + W`, says: "First law of thermodynamics", where: R`\(\Delta U\) increase in internal energy, \(q\) energy supplied to system by heating, \(W\) work done on system, all in J`, given: false },
		{ tex: R`W = p\,\Delta V`, says: "Size of the work done at constant pressure", where: R`\(p\) in Pa, \(\Delta V\) in \(\text{m}^3\)`, given: false },
		{ tex: R`E_K = \tfrac32 kT`, says: "Mean translational kinetic energy of one molecule of an ideal gas", where: R`\(k = 1.38\times10^{-23}\ \text{J K}^{-1}\), \(T\) in K`, given: false },
		{ tex: R`U = \tfrac32 NkT = \tfrac32 pV`, says: "Internal energy of an ideal gas with translational kinetic energy only (deduce it when needed)", where: R`\(N\) number of molecules`, given: false },
		{ tex: R`pV = nRT = NkT`, says: "Equation of state of an ideal gas", where: R`\(n\) in mol, \(R = 8.31\ \text{J K}^{-1}\ \text{mol}^{-1}\)`, given: false },
	],

	examples: [
		{
			level: "easy", title: "A gas pushes a piston", marks: 3,
			q: R`<p>A gas expands at a constant pressure of 1.2 × 10<sup>5</sup> Pa from 3.0 × 10<sup>−3</sup> m³ to 4.5 × 10<sup>−3</sup> m³. Calculate (a) the work done by the gas and (b) the work done on the gas.</p>`,
			steps: [
				R`${mk("C1")}\(\Delta V = (4.5 - 3.0)\times10^{-3} = 1.5\times10^{-3}\ \text{m}^3\).`,
				R`${mk("A1")}\(W = p\,\Delta V = 1.2\times10^5 \times 1.5\times10^{-3} = 180\ \text{J}\) done by the gas.`,
				R`${mk("B1")}The work done on the gas has the same size and the opposite sign: \(-180\ \text{J}\).`,
			],
			answer: "(a) 180 J (b) −180 J",
		},
		{
			level: "easy", title: "Using the first law", marks: 2,
			q: "<p>A gas is supplied with 450 J by heating. At the same time it expands and does 170 J of work on its surroundings. Calculate the change in its internal energy.</p>",
			steps: [
				R`${mk("C1")}Energy is supplied, so \(q = +450\ \text{J}\). Work is done <i>by</i> the gas, so \(W = -170\ \text{J}\).`,
				R`${mk("A1")}\(\Delta U = 450 + (-170) = +280\ \text{J}\).`,
			],
			answer: "An increase of 280 J",
		},
		{
			level: "standard", title: "Helium at constant volume", marks: 4,
			q: R`<p>A sealed rigid container holds 0.25 mol of helium at 300 K. Helium may be treated as an ideal gas. The gas is heated to 420 K. Calculate (a) the increase in internal energy and (b) the energy supplied by heating.</p>`,
			steps: [
				R`${mk("C1")}An ideal gas has no potential energy, so \(U = \tfrac32 nRT\).`,
				R`${mk("A1")}\(\Delta U = \tfrac32 (0.25)(8.31)(420-300) = 374\ \text{J}\).`,
				R`${mk("B1")}The container is rigid, so the volume is constant and \(W = 0\).`,
				R`${mk("A1")}\(q = \Delta U - W = 374\ \text{J}\).`,
			],
			answer: "(a) 370 J (b) 370 J (2 s.f.)",
		},
		{
			level: "standard", title: "The same helium at constant pressure", marks: 5,
			q: "<p>The helium in Example 3 is instead heated from 300 K to 420 K at constant pressure. (a) Calculate the work done by the gas. (b) Calculate the energy supplied by heating. (c) Explain why this is more than in Example 3.</p>",
			steps: [
				R`${mk("C1")}At constant pressure \(p\,\Delta V = nR\,\Delta T\), because \(pV = nRT\).`,
				R`${mk("A1")}Work done by gas \(= 0.25 \times 8.31 \times 120 = 249\ \text{J}\).`,
				R`${mk("A1")}The temperature change is the same, so \(\Delta U = 374\ \text{J}\) again. \(q = \Delta U - W = 374 - (-249) = 623\ \text{J}\).`,
				R`${mk("B1")}The increase in internal energy is the same, because the temperature change is the same.`,
				R`${mk("B1")}At constant pressure the gas expands and does work, so more energy must be supplied.`,
			],
			answer: "(a) 249 J (b) 623 J (c) the gas also does work as it expands",
		},
		{
			level: "standard", title: "Boiling water", marks: 5,
			q: R`<p>At a pressure of 1.01 × 10<sup>5</sup> Pa, 2.0 g of water boils at 100 °C. Its volume changes from 2.0 × 10<sup>−6</sup> m³ to 3.35 × 10<sup>−3</sup> m³. The specific latent heat of vaporisation is 2.26 × 10<sup>6</sup> J kg<sup>−1</sup>. Calculate the increase in internal energy of the water.</p>`,
			steps: [
				R`${mk("C1")}Energy supplied: \(q = mL = 2.0\times10^{-3} \times 2.26\times10^6 = 4520\ \text{J}\).`,
				R`${mk("C1")}Work done by the water: \(p\,\Delta V = 1.01\times10^5 \times (3.35\times10^{-3} - 2.0\times10^{-6})\).`,
				R`${mk("C1")}\(= 338\ \text{J}\), so the work done on the water is \(W = -338\ \text{J}\).`,
				R`${mk("C1 A1")}\(\Delta U = 4520 - 338 = 4.18\times10^3\ \text{J}\).`,
			],
			answer: R`4.2 × 10<sup>3</sup> J`,
			note: "The temperature does not change, so all of this increase is molecular potential energy. Only 7.5% of the energy supplied is used in pushing back the atmosphere.",
		},
		{
			level: "hard", title: "Air rushing out of a tyre", marks: 4,
			q: "<p>When the valve of a car tyre is pressed, air escapes quickly and feels cold. Use the first law of thermodynamics to explain this.</p>",
			steps: [
				`${mk("B1")}The air escapes quickly, so there is no time for energy to be transferred to it by heating.`,
				`${mk("B1")}The air expands and does work against the atmosphere, so the work done on the air is negative.`,
				`${mk("B1")}The internal energy of the air therefore decreases.`,
				`${mk("B1")}The internal energy depends on temperature, so the temperature of the air falls.`,
			],
			answer: R`No heating and negative work, so \(\Delta U\) is negative and the air cools`,
			note: "Four links in a chain. Skipping from “it expands” to “so it cools” misses the middle two marks.",
		},
		{
			level: "hard", title: "Two specific heat capacities", marks: 7,
			q: R`<p>Nitrogen of mass 0.126 kg is heated at a constant pressure of 1.5 × 10<sup>5</sup> Pa. Its volume increases from 0.040 m³ to 0.048 m³, its temperature rises by 32 K and its internal energy increases by 3000 J. (a) Calculate the energy supplied by heating. (b) Calculate the specific heat capacity for this process. (c) Calculate the specific heat capacity if the gas is heated through the same temperature change at constant volume.</p>`,
			steps: [
				R`${mk("C1")}(a) Work done by gas \(= 1.5\times10^5 \times 0.008 = 1200\ \text{J}\), so \(W = -1200\ \text{J}\).`,
				R`${mk("C1 A1")}\(q = \Delta U - W = 3000 + 1200 = 4200\ \text{J}\).`,
				R`${mk("C1 A1")}(b) \(c = \dfrac{q}{m\,\Delta T} = \dfrac{4200}{0.126\times32} = 1040\ \text{J kg}^{-1}\ \text{K}^{-1}\).`,
				R`${mk("B1")}(c) Same temperature rise, so the same \(\Delta U\). No work is done, so \(q = 3000\ \text{J}\).`,
				R`${mk("A1")}\(c = \dfrac{3000}{0.126\times32} = 744\ \text{J kg}^{-1}\ \text{K}^{-1}\).`,
			],
			answer: R`(a) 4200 J (b) 1040 J kg<sup>−1</sup> K<sup>−1</sup> (c) 740 J kg<sup>−1</sup> K<sup>−1</sup>`,
		},
		{
			level: "hard", title: "A complete energy table", marks: 7,
			q: R`<p>An ideal gas goes round the rectangular cycle ABCDA shown in the “Round a cycle” section. Its internal energy is given by \(U = \tfrac32 pV\). Complete a table showing \(q\), \(W\) and \(\Delta U\) for each stage.</p>`,
			steps: [
				R`${mk("C1")}Internal energies: \(U_A = \tfrac32(4.0\times10^5)(2.0\times10^{-3}) = 1200\ \text{J}\). In the same way \(U_B = 3000\ \text{J}\), \(U_C = 1125\ \text{J}\), \(U_D = 450\ \text{J}\).`,
				R`${mk("C1")}Subtract for the \(\Delta U\) column: \(+1800,\ -1875,\ -675,\ +750\ \text{J}\).`,
				R`${mk("C1")}Work done on the gas. AB: \(-4.0\times10^5\times3.0\times10^{-3} = -1200\ \text{J}\). CD: \(+1.5\times10^5\times3.0\times10^{-3} = +450\ \text{J}\).`,
				R`${mk("B1")}BC and DA have no volume change, so \(W = 0\).`,
				R`${mk("C1")}Then \(q = \Delta U - W\) for each row.`,
				R`${mk("A2")}${table(["Stage", R`\(q\) / J`, R`\(W\) / J`, R`\(\Delta U\) / J`], [["A to B", "+3000", "−1200", "+1800"], ["B to C", "−1875", "0", "−1875"], ["C to D", "−1125", "+450", "−675"], ["D to A", "+750", "0", "+750"], ["<b>Whole cycle</b>", "<b>+750</b>", "<b>−750</b>", "<b>0</b>"]])}`,
			],
			answer: "see the table; net work done by the gas is 750 J per cycle",
			note: R`Two checks: the \(\Delta U\) column adds to zero, and 750 J equals the enclosed area, \((4.0-1.5)\times10^5 \times 3.0\times10^{-3}\).`,
		},
		{
			level: "critical", title: "A triangular cycle", marks: 9,
			q: R`<p>An ideal gas with \(U = \tfrac32 pV\) is taken round the cycle ABCA. The line AB is straight.</p>${fig(triangle, "", 44)}<p>(a) Calculate the work done by the gas during AB. (b) Calculate the energy supplied to the gas during AB. (c) Show that the net work done by the gas in one cycle equals the area of the triangle. (d) Calculate the ratio of the net work done by the gas to the energy supplied during AB.</p>`,
			steps: [
				R`${mk("C1")}(a) The pressure changes, so \(p\,\Delta V\) cannot be used directly. Use the area under AB, a trapezium.`,
				R`${mk("A1")}Work by gas \(= \tfrac12(1.0+3.0)\times10^5 \times 3.0\times10^{-3} = 600\ \text{J}\).`,
				R`${mk("C1")}(b) \(\Delta U = \tfrac32\left[(3.0\times10^5)(5.0\times10^{-3}) - (1.0\times10^5)(2.0\times10^{-3})\right] = \tfrac32(1500 - 200) = 1950\ \text{J}\).`,
				R`${mk("C1 A1")}\(q = \Delta U - W = 1950 - (-600) = 2550\ \text{J}\).`,
				R`${mk("B1")}(c) BC: no work. CA: the gas is compressed, so work done on it is \(1.0\times10^5\times3.0\times10^{-3} = 300\ \text{J}\).`,
				R`${mk("B1")}Net work by gas \(= 600 - 300 = 300\ \text{J}\). Triangle: \(\tfrac12(3.0\times10^{-3})(2.0\times10^5) = 300\ \text{J}\).`,
				R`${mk("C1 A1")}(d) \(300/2550 = 0.12\).`,
			],
			answer: "(a) 600 J (b) 2550 J (c) both 300 J (d) 0.12",
			note: "That ratio is the efficiency of this cycle used as an engine. The other 88% of the energy is lost to the surroundings during BC and CA.",
		},
		{
			level: "critical", title: "A falling mass heats a gas", marks: 6,
			q: R`<p>A 5.0 kg mass falls 0.80 m on to a light piston, compressing 0.10 mol of an ideal gas at 290 K in an insulated cylinder. Assume that all the gravitational potential energy lost during the 0.80 m fall is transferred to the gas as work, and that \(U = \tfrac32 nRT\). Work done by the atmosphere may be ignored.</p>${fig(dropFig, "Not to scale.", 32)}<p>(a) Calculate the final temperature of the gas. (b) The cylinder is now replaced by one that conducts well, and the gas ends at 290 K. State and explain the value of \(q\).</p>`,
			steps: [
				R`${mk("C1")}(a) \(W = mgh = 5.0 \times 9.81 \times 0.80 = 39.2\ \text{J}\) done on the gas.`,
				R`${mk("C1")}Insulated, so \(q = 0\) and \(\Delta U = W = 39.2\ \text{J}\).`,
				R`${mk("C1")}\(\Delta T = \dfrac{39.2}{\tfrac32 \times 0.10 \times 8.31} = 31.5\ \text{K}\).`,
				R`${mk("A1")}Final temperature \(= 290 + 31.5 = 321\ \text{K}\).`,
				R`${mk("B1")}(b) The temperature is unchanged, so \(\Delta U = 0\).`,
				R`${mk("B1")}Then \(q = -W = -39.2\ \text{J}\): the gas passes 39 J to the surroundings by heating.`,
			],
			answer: "(a) 320 K (2 s.f.) (b) −39 J",
			note: "The negative sign carries a mark. “39 J” alone does not say which way the energy goes.",
		},
	],

	exam: {
		intro: "<p>In the current syllabus this topic is examined in Paper 4. (The multiple-choice questions counted above are filed under this topic but come from the older 2016 to 2021 papers.) Expect one question that opens with a two-mark statement and leads into a table, a graph or an explanation. It is often combined with ideal gases or specific heat capacity.</p>",
		patterns: [
			["State what is meant by internal energy", "Two marks: sum of kinetic and potential energies, and random motion of molecules."],
			["State the first law, or the meaning of each symbol", "Give the direction of all three quantities."],
			["Show that the work done is a given value", R`Write \(p\,\Delta V\) with the subtraction of volumes shown. A “show that” needs every step.`],
			[R`Complete a table of \(q\), \(W\) and \(\Delta U\)`, R`Zeros first (constant volume, full cycle), then use \(q+W=\Delta U\) along each row and zero down the \(\Delta U\) column.`],
			["Explain a change using molecular energies", "Temperature for kinetic energy, separation for potential energy, then a conclusion about internal energy."],
			["Compare heating at constant volume and constant pressure", R`Same \(\Delta T\), so same \(\Delta U\). Work is done only at constant pressure, so more energy is needed there.`],
		],
		wording: [
			["State what is meant by internal energy", "The sum of the potential and kinetic energies of the molecules, due to their random motion."],
			["State the first law", "The increase in internal energy of a system equals the work done on the system plus the energy transferred to the system by heating."],
			["Explain why the internal energy of an ideal gas is proportional to <i>T</i>", "The molecules of an ideal gas have no potential energy, so the internal energy equals the total kinetic energy. The kinetic energy of the molecules is proportional to the thermodynamic temperature."],
			["Explain why the work done on an expanding gas is negative", "The gas expands against an external pressure, so work is done by the gas."],
			["Explain why boiling water stays at 100 °C", "The separation of the molecules increases, so their potential energy increases. Their kinetic energy does not change, so the temperature does not change."],
			["Explain the total change in internal energy over a cycle", "Zero, because the gas returns to its original temperature."],
		],
		mistakes: [
			"Giving only the kinetic energy in the definition of internal energy.",
			"Missing the word “random”, or missing the link to molecules.",
			"Sign errors. Decide whether the gas expands or is compressed before you write a number.",
			R`Using \(W = p\,\Delta V\) when the pressure is not constant. Use the area under the graph.`,
			"Using temperatures in °C in a ratio such as “the internal energy doubles”. Convert to kelvin first.",
			"Saying that energy supplied always raises the temperature. It can go into potential energy or into work.",
		],
	},

	practice: [
		{ level: "easy", q: "State the two ways in which the internal energy of a system can be increased.", a: "Transfer energy to it by heating; do work on it." },
		{ level: "easy", q: "Work of 90 J is done on a gas while 60 J of energy leaves it by heating. Calculate the change in internal energy.", a: R`\(\Delta U = -60 + 90 = +30\ \text{J}\)` },
		{ level: "standard", q: R`A gas at a constant pressure of 1.01 × 10<sup>5</sup> Pa is cooled so that its volume falls from 750 cm³ to 520 cm³. During this change 81 J of energy leaves the gas by heating. Calculate the change in internal energy.`, a: R`\(W = +1.01\times10^5\times230\times10^{-6} = +23.2\ \text{J}\); \(\Delta U = -81 + 23.2 = -58\ \text{J}\)` },
		{ level: "standard", q: "An ideal gas expands at constant temperature and does 320 J of work. State the energy supplied to it by heating, and explain your answer.", a: R`\(q = 320\ \text{J}\). Constant temperature means \(\Delta U = 0\), so \(q = -W = 320\ \text{J}\).` },
		{ level: "standard", q: "An ideal gas is heated from 27 °C to 127 °C. By what factor does its internal energy increase?", a: R`\(400/300 = 1.33\)` },
		{ level: "hard", q: "With reference to molecular energies, explain how the internal energy of a lump of wax changes as it melts at constant temperature.", a: "Temperature is constant, so the kinetic energy of the molecules is unchanged. Molecular separation increases, so potential energy increases. Hence internal energy increases." },
		{ level: "hard", q: R`An ideal gas (\(U = \tfrac32 pV\)) at 2.0 × 10<sup>5</sup> Pa expands at constant pressure from 1.0 × 10<sup>−3</sup> m³ to 2.5 × 10<sup>−3</sup> m³. Calculate the energy supplied by heating.`, a: R`Work by gas \(= 300\ \text{J}\); \(\Delta U = \tfrac32\times300 = 450\ \text{J}\); \(q = 750\ \text{J}\)` },
		{ level: "critical", q: R`An ideal gas has internal energy \(E\) at temperature \(T\). It is compressed until its temperature is \(2.5T\), and work \(w\) is done on it. It is then cooled at constant volume to \(1.5T\). In terms of \(E\) and \(w\), find the energy supplied to the gas by heating in each stage.`, a: R`Compression: \(\Delta U = 1.5E\), so \(q = 1.5E - w\). Cooling: \(W = 0\) and \(\Delta U = -E\), so \(q = -E\).` },
		{ level: "critical", q: "A gas goes round a cycle in which 900 J is supplied by heating in one stage and 640 J leaves by heating in the others. The cycle repeats 25 times each second. Calculate the mean power output.", a: R`Net work by gas per cycle \(= 900 - 640 = 260\ \text{J}\); power \(= 260\times25 = 6500\ \text{W}\)` },
	],

	recap: [
		"Internal energy is the sum of the random kinetic and potential energies of the molecules.",
		"Temperature controls molecular kinetic energy. Separation controls potential energy.",
		R`Ideal gas: no potential energy, so \(U \propto T\) with \(T\) in kelvin.`,
		R`First law: \(\Delta U = q + W\), with \(q\) into the system and \(W\) done on the system.`,
		R`Constant pressure: size of work \(= p\,\Delta V\). Otherwise use the area under the \(p\)–\(V\) graph.`,
		R`Constant volume: \(W=0\). Constant temperature (ideal gas): \(\Delta U=0\). Very fast or insulated: \(q=0\). Full cycle: \(\Delta U=0\).`,
	],

	checks: [
		["quick work", 2e5 * 3e-4, 60],
		["Ex1", 1.2e5 * 1.5e-3, 180],
		["Ex2", 450 - 170, 280],
		["Ex3", 1.5 * 0.25 * Rg * 120, 374],
		["Ex4 W", 0.25 * Rg * 120, 249],
		["Ex4 q", 2.5 * 0.25 * Rg * 120, 623],
		["Ex5 q", 2e-3 * 2.26e6, 4520],
		["Ex5 W", 1.01e5 * (3.35e-3 - 2e-6), 338],
		["Ex5 dU", 4520 - 1.01e5 * (3.35e-3 - 2e-6), 4180],
		["Ex5 percent", (338 / 4520) * 100, 7.5, 0.02],
		["Ex7 q", 3000 + 1.5e5 * 0.008, 4200],
		["Ex7 cp", 4200 / (0.126 * 32), 1040],
		["Ex7 cv", 3000 / (0.126 * 32), 744],
		["Ex8 UA", U(A), 1200], ["Ex8 UB", U(B), 3000], ["Ex8 UC", U(Cc), 1125], ["Ex8 UD", U(D), 450],
		["Ex8 qAB", U(B) - U(A) + A.p * 3e-3, 3000],
		["Ex8 qCD", U(D) - U(Cc) - D.p * 3e-3, -1125],
		["Ex8 net", 2.5e5 * 3e-3, 750],
		["Ex9 W", 0.5 * 4e5 * 3e-3, 600],
		["Ex9 q", 1.5 * (1500 - 200) + 600, 2550],
		["Ex9 ratio", 300 / 2550, 0.12, 0.03],
		["Ex10 W", 5 * 9.81 * 0.8, 39.2],
		["Ex10 T", 290 + (5 * 9.81 * 0.8) / (1.5 * 0.1 * Rg), 321, 0.003],
		["P2", -60 + 90, 30],
		["P3 W", 1.01e5 * 230e-6, 23.2],
		["P3 dU", -81 + 1.01e5 * 230e-6, -58],
		["P5", 400 / 300, 1.33],
		["P7", 2.5 * 2e5 * 1.5e-3, 750],
		["P9", 260 * 25, 6500],
	],
};
