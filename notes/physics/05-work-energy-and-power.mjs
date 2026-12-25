import { arc, arrow, C, circle, curve, def, derive, dim, dot, fig, figs, ground, group, key, law, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;

// ---------- figures ----------

// Cover: a frictionless track with bars showing how total energy is shared at each point.
const cover = (() => {
	const base = 166;
	const top = 44;
	const Y = (x) => (x < 90 ? top : 105 + 61 * Math.cos(((x - 90) / 200) * Math.PI) * -1 - 0 + (x > 290 ? 0 : 0));
	const y = (x) => (x < 290 ? Y(x) : x < 450 ? 166 - 36 * (1 - Math.cos(((x - 290) / 160) * Math.PI)) : 94);
	const parts = [curve(y, 40, 580, { c: C.ink, w: 3 }), line(40, base + 1, 580, base + 1, { c: C.light, w: 1.2 }), line(40, top, 580, top, { c: C.light, w: 1.2, dash: true })];
	for (const x of [70, 190, 290, 520]) {
		const h = (base - y(x)) / (base - top);
		const H = 52;
		const bx = x === 290 ? x + 26 : x + 18;
		const by = x === 70 ? 154 : x === 520 ? 78 : y(x) - 12;
		parts.push(rect(bx, by - H * h, 14, H * h + 0.01, { fill: C.orange, c: C.orange, w: 0.5, r: 0 }), rect(bx, by - H, 14, H * (1 - h) + 0.01, { fill: C.blue, c: C.blue, w: 0.5, r: 0 }), circle(x, y(x) - 9, 8, { fill: "#fff", w: 2.2 }));
	}
	parts.push(rect(230, 12, 11, 11, { fill: C.orange, c: C.orange }), T(248, 22, "gravitational potential", { a: "start" }), rect(400, 12, 11, 11, { fill: C.blue, c: C.blue }), T(418, 22, "kinetic", { a: "start" }));
	return svg(620, 180, parts);
})();

const workFig = svg(
	420, 170, ground(20, 130, 400, 130), rect(60, 84, 70, 46, { fill: C.fillBlue }), rect(300, 84, 70, 46, { c: C.light, w: 1.5 }),
	arrow(130, 104, 130 + 100 * Math.cos(rad(32)), 104 - 100 * Math.sin(rad(32)), { c: C.orange, w: 2.8 }), arrow(130, 104, 130 + 100 * Math.cos(rad(32)), 104, { c: C.blue, w: 2.4 }), line(130 + 100 * Math.cos(rad(32)), 104, 130 + 100 * Math.cos(rad(32)), 104 - 100 * Math.sin(rad(32)), { dash: true, c: C.grey, w: 1.2 }),
	arc(130, 104, 38, 0, 32, R`\theta`), M(170, 62, "F", { c: C.orange }), M(224, 114, R`F\cos\theta`, { a: "start", c: C.blue }), dim(60, 154, 300, 154, "s", { dy: 11 }),
);
const fsConst = plot({
	w: 330, h: 220, x: [0, 5], y: [0, 10], xl: R`\text{displacement}`, yl: R`\text{force}`, xt: [], yt: [],
	fills: [{ f: () => 6, from: 0, to: 4, c: C.fillBlue }], curves: [{ f: () => 6, from: 0, to: 4 }], texts: [{ at: [2, 2.8], m: R`W=Fs` }],
});
const fsVar = plot({
	w: 330, h: 220, x: [0, 5], y: [0, 10], xl: R`\text{displacement}`, yl: R`\text{force}`, xt: [], yt: [],
	fills: [{ f: (x) => 8 * Math.exp(-x / 2.2), from: 0, to: 4.4, c: C.fillOrange }], curves: [{ f: (x) => 8 * Math.exp(-x / 2.2), from: 0, to: 4.4, c: C.orange }], texts: [{ at: [1.4, 1.8], s: "W = area" }],
});

const liftFig = svg(
	300, 220, ground(30, 200, 270, 200), rect(110, 156, 60, 44, { fill: C.fillBlue }), rect(110, 42, 60, 44, { c: C.light, w: 1.6 }),
	arrow(140, 156, 140, 100, { c: C.orange, w: 2.8 }), M(150, 126, R`F=mg`, { a: "start", c: C.orange }), T(140, 183, "mass m"), dim(80, 86, 80, 200, R`\Delta h`, { dx: -15, dy: 0 }), T(180, 68, "constant speed", { a: "start", size: 12.5 }),
);

const eGraph = plot({
	w: 340, h: 230, x: [0, 10], y: [0, 12], xl: R`\text{height}`, yl: R`\text{energy}`, xt: [[10, "h"]], yt: [],
	curves: [{ f: () => 10, c: C.ink, w: 2 }, { f: (h) => h, c: C.orange }, { f: (h) => 10 - h, c: C.blue }],
	texts: [{ at: [5, 10.8], s: "total" }, { at: [7.2, 8.6], s: "potential", c: C.orange, a: "end" }, { at: [1.7, 6.2], s: "kinetic", c: C.blue }],
});
const eFric = plot({
	w: 340, h: 230, x: [0, 10], y: [0, 12], xl: R`\text{distance along slope}`, yl: R`\text{energy}`, xt: [], yt: [],
	curves: [{ f: () => 10, c: C.ink, w: 2 }, { f: (x) => 10 - x, c: C.orange }, { f: (x) => 0.6 * x, c: C.blue }, { f: (x) => 0.4 * x, c: C.purple, dash: "6 5" }],
	texts: [{ at: [5, 10.8], s: "total" }, { at: [2.5, 8.5], s: "potential", c: C.orange, a: "start" }, { at: [8, 6], s: "kinetic", c: C.blue }, { at: [4.8, 0.6], s: "thermal", c: C.purple }],
});

const sankey = (() => {
	const k = 1.0;
	return svg(
		440, 190,
		path("M30 40H300V22L346 65L300 108V90H190C214 92 226 108 226 134H242L211 166L180 134H196C196 128 190 120 176 120H30Z", { fill: C.fillTeal, c: C.teal, w: 1.8 * k }),
		T(92, 76, "total input", { b: true }), T(92, 94, "100 J"), T(262, 62, "useful output", { b: true }), T(262, 79, "62.5 J"), T(256, 142, "wasted (thermal)", { a: "start", b: true }), T(256, 159, "37.5 J", { a: "start" }),
	);
})();

const hill = (labels) => {
	const a = 14;
	const cx = 210;
	const y0 = 196;
	const yy = (x) => y0 - (x - 40) * Math.tan(rad(a));
	const c = Math.cos(rad(a));
	const s = Math.sin(rad(a));
	const oy = yy(cx) - 26;
	const ox = cx - 6;
	return svg(
		440, 215, poly([[40, y0], [410, y0], [410, yy(410)]], { close: true, fill: C.fillGrey }),
		group(`translate(${cx} ${yy(cx)}) rotate(${-a})`, path("M-46 -8V-20H-28L-16 -36H16L28 -20H46V-8Z", { fill: C.fillBlue }), circle(-26, -8, 8, { fill: "#fff" }), circle(26, -8, 8, { fill: "#fff" })),
		arrow(cx + 50 * c - 18 * s, yy(cx) - 50 * s - 18 * c, cx + 118 * c - 18 * s, yy(cx) - 118 * s - 18 * c, { c: C.blue, w: 2.8 }), arrow(cx - 50 * c - 18 * s, yy(cx) + 50 * s - 18 * c, cx - 92 * c - 18 * s, yy(cx) + 92 * s - 18 * c, { c: C.purple, w: 2.6 }),
		arrow(ox, oy + 6, ox, oy + 72, { c: C.orange, w: 2.6 }), M(cx + 116, yy(cx) - 66, labels[0], { c: C.blue }), M(cx - 100, yy(cx) - 14, labels[1], { c: C.purple }), M(ox + 8, oy + 60, labels[2], { a: "start", c: C.orange }), arc(40, y0, 70, 0, a, labels[3], { gap: 20 }),
	);
};

const slideFig = svg(
	400, 190, ground(20, 165, 390, 165), line(80, 165, 80, 45, { w: 2 }), path(`M80 45L${80 + Math.sqrt((120 * 6.5 / 3.2) ** 2 - 120 ** 2)} 165`, { c: C.blue, w: 4 }),
	circle(96, 41, 8, { fill: C.fillOrange }), dim(56, 45, 56, 165, R`3.2\,\text{m}`, { dx: -24, dy: 0 }), M(208, 84, R`6.5\,\text{m}`, { a: "start" }), arrow(306, 150, 362, 150, { c: C.orange }), M(334, 134, R`4.6\,\text{m s}^{-1}`, { c: C.orange }),
);

const ex8 = plot({
	w: 380, h: 220, x: [0, 5], y: [0, 70], xl: R`x\,/\,\text{m}`, yl: R`F\,/\,\text{N}`, xt: [1, 2, 3, 4], yt: [20, 40, 60], grid: true,
	fills: [{ f: (x) => 60 - 15 * x, from: 0, to: 4, c: C.fillBlue }], curves: [{ f: (x) => 60 - 15 * x, from: 0, to: 4 }],
});

const pump = svg(
	360, 220, rect(30, 160, 130, 50, { fill: C.fillBlue, c: C.grey }), circle(210, 180, 18, { fill: C.fillGrey }), T(210, 184, "P", { b: true }), path("M130 180H192M228 180H270V46H318", { w: 5, c: C.grey }), arrow(320, 46, 352, 46, { c: C.blue, w: 2.6 }), M(330, 28, R`8.0\,\text{m s}^{-1}`, { c: C.blue }), dim(296, 46, 296, 160, R`6.0\,\text{m}`, { dx: 26, dy: 0 }), line(160, 160, 306, 160, { dash: true, c: C.light }), T(80, 200, "water"), T(210, 212, "pump"),
);

// ---------- calculated values ----------
const v9 = 15 * (g * 6 + 32);
const D10 = 240 / 9;
const k10 = D10 / 81;
const comp7 = 1300 * g * Math.sin(rad(5));

export default {
	num: 5,
	code: "AS",
	name: "Work, energy and power",
	papers: "Papers 1 and 2",
	hook: "Energy is the great shortcut of physics. When forces and accelerations get messy, compare the start with the end and let conservation do the work.",
	cover,
	learn: [
		"calculate work done, including when the force is at an angle",
		"state and apply the principle of conservation of energy",
		R`derive and use \(\Delta E_P = mg\Delta h\) and \(E_K = \tfrac12mv^2\)`,
		"define power and calculate efficiency",
		R`derive and use \(P = Fv\), on the level and on slopes`,
	],
	need: ["The equations of motion (topic 2)", R`Resultant force and \(F=ma\) (topic 3)`, "Resolving a force into components (topic 1)"],

	body: R`
<h2>Work done by a force</h2>
<p>Hold a heavy box still for ten minutes and your arms ache, yet you have done no work on the box. In physics, work needs <b>movement in the direction of the force</b>.</p>
${def("Work done", R`<p>The product of the force and the <b>displacement in the direction of the force</b>: \(W = Fs\). It is a scalar. Unit: joule, \(1\ \text{J} = 1\ \text{N m}\).</p>`)}
${fig(workFig, R`Only the component of the force along the motion does work: \(W = Fs\cos\theta\).`, 64)}
<p>Doing work is a way of <b>transferring energy</b>: 1 J of work transfers 1 J of energy.</p>
${table(
	["Angle between force and motion", "Work done by the force", "Example"],
	[
		["0° (same direction)", R`\(Fs\): energy transferred to the object`, "pushing a car"],
		[R`between 0° and 90°`, R`\(Fs\cos\theta\)`, "pulling a sledge with a rope"],
		["90°", "zero", "weight of a car on a level road"],
		["180° (opposite)", R`energy taken from the object: it does work <b>against</b> the force`, "friction, drag, brakes"],
	],
)}
<h3>When the force changes</h3>
<p>\(W = Fs\) needs a constant force. If the force varies, the work done is the <b>area under the force–displacement graph</b>.</p>
${figs([
	[fsConst, "Constant force: the area is a rectangle."],
	[fsVar, "Varying force: still the area. Count squares or split into shapes."],
])}
${trap("“Force × distance” is not enough", "<p>The definition needs <b>displacement in the direction of the force</b> (or distance <b>moved</b> in the direction of the force). Leave out the direction and you lose the mark.</p>")}
${quick(R`A 150 N force at 60° to the horizontal pulls a crate 8.0 m along the floor. Find the work done by the force.`, R`\(150\cos60^\circ\times8.0 = 600\ \text{J}\).`)}

<h2>Conservation of energy</h2>
${law("Principle of conservation of energy", "<p>Energy cannot be created or destroyed. It can only be transferred from one form to another, so the <b>total energy of a closed system is constant</b>.</p>")}
${story("The bank account", "<p>Think of energy as money in several accounts: kinetic, gravitational potential, elastic, thermal. You can move it around as often as you like. The total only changes if someone outside pays in or takes out, and that payment is called <b>work</b>.</p>")}
<p>Turn that into an equation you can use anywhere:</p>
\[ \text{total energy at start} = \text{total energy at end} + \text{work done against resistive forces} \]
${key("Why energy beats equations of motion", "<p>The equations of motion need constant acceleration in a straight line. Energy does not care about the path. On a curved, bumpy slide you only need the start, the end, and any energy lost on the way.</p>")}

<h2>Gravitational potential energy</h2>
<p>Lift an object and you do work against its weight. That energy is stored as gravitational potential energy, ready to be returned.</p>
${fig(liftFig, "Lifting at constant speed: the upward force equals the weight.", 44)}
${derive("Gravitational potential energy from W = Fs", [
	R`To lift a mass \(m\) at constant speed, the upward force must equal the weight: \(F = mg\).`,
	R`The displacement in the direction of the force is the height gained, \(\Delta h\).`,
	R`Work done \(W = Fs = mg\,\Delta h\).`,
	R`No kinetic energy is gained, so all of this work becomes gravitational potential energy: \(\Delta E_P = mg\,\Delta h\).`,
])}
<p>\(\Delta h\) is the <b>vertical</b> height change. The route does not matter. The formula needs a <b>uniform</b> gravitational field, which is a good approximation near the Earth's surface.</p>

<h2>Kinetic energy</h2>
${derive("Kinetic energy from the equations of motion", [
	R`A constant resultant force \(F\) accelerates a mass \(m\) from rest to speed \(v\) over a displacement \(s\).`,
	R`Work done: \(W = Fs\), and \(F = ma\), so \(W = mas\).`,
	R`From \(v^2 = u^2 + 2as\) with \(u = 0\): \(as = \tfrac12v^2\).`,
	R`Substitute: \(W = \tfrac12mv^2\). This work is the kinetic energy gained: \(E_K = \tfrac12mv^2\).`,
])}
${key("Speed counts twice", "<p>Kinetic energy depends on the <b>square</b> of the speed. Double the speed and you have four times the kinetic energy, so with the same braking force you need four times the braking distance.</p>")}
${trap("Change in kinetic energy", R`<p>\(\Delta E_K = \tfrac12m(v^2 - u^2)\). It is <b>not</b> \(\tfrac12m(v-u)^2\). For a 2.0 kg object going from 3.0 to 5.0 m s<sup>−1</sup> the right answer is 16 J; the wrong formula gives 4 J.</p>`)}
<h3>A useful link with momentum</h3>
<p>Since \(p = mv\), kinetic energy can be written \(E_K = \dfrac{p^2}{2m}\). It is handy when a question gives you momentum and energy but no speed.</p>

<h2>Swapping potential for kinetic</h2>
<p>With no resistive forces, the loss of one equals the gain of the other: \(mg\Delta h = \tfrac12m(v^2-u^2)\). The mass cancels, which is why all objects fall alike.</p>
${figs([
	[eGraph, "A falling ball, no air resistance. Against height, both energies are straight lines and the total is constant."],
	[eFric, "Sliding down a uniform rough slope. Some energy becomes thermal, so less is left as kinetic."],
])}
<p>With resistive forces, part of the energy is transferred to thermal energy of the object and its surroundings:</p>
\[ \text{average resistive force} = \frac{\text{energy transferred}}{\text{distance moved along the path}} \]
${trap("Forgetting one of the energy changes", "<p>Before you calculate, list every change: kinetic, potential, and work against resistance. The March 2026 report says many candidates did not consider all the energy changes of a moving carriage. Many also linked its final speed to the <b>steepness</b> of the slope: energy only cares about height and losses.</p>")}
${tip("Height or distance?", "<p>Use the <b>vertical height</b> for potential energy and the <b>distance along the slope</b> for work done against friction. Mixing these is the classic slope error.</p>")}
${quick(R`A ball is dropped from rest from 5.0 m. Find its speed on landing with no air resistance.`, R`\(v = \sqrt{2gh} = \sqrt{2\times9.81\times5.0} = 9.9\ \text{m s}^{-1}\).`)}

<h2>Efficiency</h2>
${def("Efficiency", R`<p>The ratio of <b>useful energy output</b> to <b>total energy input</b> of a system. (Equally: useful power output to total power input.)</p>`)}
\[ \text{efficiency} = \frac{\text{useful energy output}}{\text{total energy input}}\ (\times\,100\%) \]
${fig(sankey, "An energy flow diagram for an efficiency of 62.5%. Nothing disappears: the outputs add up to the input.", 66)}
<p>Efficiency has no unit and cannot be more than 1 (or 100%). “Wasted” energy still exists. It has been transferred to a form you do not want, usually thermal energy.</p>
${tip("Which way round?", "<p>Input is always the <b>larger</b> number. To find an input, <b>divide</b> the useful output by the efficiency. If your answer for the input is smaller than the output, you have it upside down. For machines in a chain, multiply the efficiencies.</p>")}

<h2>Power</h2>
${def("Power", R`<p>Work done per unit time: \(P = \dfrac{W}{t}\). Unit: watt, \(1\ \text{W} = 1\ \text{J s}^{-1}\).</p>`)}
<p>Climb the stairs slowly or sprint up them: the gain in potential energy is the same, but sprinting needs more power because the time is shorter.</p>
${derive("P = Fv", [
	R`Work done by a force \(F\) moving an object a distance \(s\) in its own direction: \(W = Fs\).`,
	R`Power is work done per unit time: \(P = \dfrac{W}{t} = \dfrac{Fs}{t}\).`,
	R`\(\dfrac st\) is the velocity, so \(P = Fv\).`,
])}
<h3>Vehicles at constant speed</h3>
<p>At constant velocity the resultant force is zero, so the driving force equals the total force opposing the motion.</p>
<ul><li>On the <b>level</b>: driving force = resistive force \(F_R\), so \(P = F_R\,v\).</li><li><b>Uphill</b>: driving force = \(F_R + mg\sin\theta\), so \(P = (F_R + mg\sin\theta)\,v\).</li><li><b>Downhill</b>: the weight component helps, so less power is needed.</li></ul>
${fig(hill([R`\text{driving force}`, R`F_R`, "mg", R`\theta`]), "Climbing at constant speed: the engine works against both resistance and gravity.", 62)}
<p>There is a neat check: \(mg\sin\theta\times v\) is the potential energy gained per second, because \(v\sin\theta\) is the height gained per second.</p>
${key("Why vehicles have a top speed", R`<p>With a fixed maximum power, \(F = P/v\) falls as speed rises, while drag increases with speed. When the driving force has dropped to equal the resistance, the resultant force is zero and the vehicle can go no faster.</p>`)}
${quick(R`A cyclist works at 210 W against a total resistance of 30 N on a level road. Find the steady speed.`, R`\(v = P/F = 7.0\ \text{m s}^{-1}\).`)}
`,

	formulas: [
		{ tex: R`W = Fs\cos\theta`, says: "Work = force × displacement in the direction of the force", where: R`J; \(\theta\) between force and displacement`, given: false },
		{ tex: R`\Delta E_P = mg\,\Delta h`, says: "Change in gravitational potential energy", where: R`uniform field; \(\Delta h\) vertical`, given: false },
		{ tex: R`E_K = \tfrac12 mv^2`, says: "Kinetic energy", where: R`\(m\) in kg, \(v\) in \(\text{m s}^{-1}\)`, given: false },
		{ tex: R`P = \frac{W}{t}`, says: "Power is work done per unit time", where: "W", given: false },
		{ tex: R`P = Fv`, says: "Power of a force moving at velocity <i>v</i>", where: "force and velocity in the same direction", given: false },
		{ tex: R`\text{efficiency} = \frac{\text{useful output}}{\text{total input}}`, says: "Fraction of energy (or power) used as intended", where: "no unit; × 100 for a percentage", given: false },
	],

	examples: [
		{
			level: "easy", title: "Pulling a sledge", marks: 2,
			q: R`<p>A rope at 25° to the horizontal pulls a sledge 40 m along level snow with a tension of 90 N. Calculate the work done by the tension.</p>`,
			steps: [
				R`${mk("C1")}Component along the motion: \(90\cos25^\circ = 81.6\ \text{N}\).`,
				R`${mk("A1")}\(W = 81.6\times40 = 3.3\times10^3\ \text{J}\).`,
			],
			answer: R`\(3.3\times10^3\) J (3.3 kJ)`,
		},
		{
			level: "easy", title: "A crane", marks: 5,
			q: R`<p>A crane raises a load of mass 450 kg through 12 m at constant speed in 30 s. The input power to its motor is 2.6 kW. Calculate (a) the gain in gravitational potential energy, (b) the useful output power and (c) the efficiency.</p>`,
			steps: [
				R`${mk("C1")}(a) \(\Delta E_P = mg\Delta h = 450\times9.81\times12\).`,
				R`${mk("A1")}\(= 5.3\times10^4\ \text{J}\).`,
				R`${mk("A1")}(b) \(P = \dfrac Wt = \dfrac{5.30\times10^4}{30} = 1770\ \text{W}\).`,
				R`${mk("C1 A1")}(c) \(\dfrac{1770}{2600} = 0.68\).`,
			],
			answer: R`(a) \(5.3\times10^4\) J (b) 1.8 kW (c) 0.68 or 68%`,
		},
		{
			level: "standard", title: "Down the track", marks: 4,
			q: R`<p>A roller-coaster car passes point X, 24 m above the ground, at 3.0 m s<sup>−1</sup>. Resistive forces are negligible. Calculate its speed at point Y, 9.0 m above the ground.</p>`,
			steps: [
				R`${mk("C1")}Loss in potential energy = gain in kinetic energy: \(mg\Delta h = \tfrac12m(v^2 - u^2)\).`,
				R`${mk("C1")}\(\Delta h = 24 - 9.0 = 15\ \text{m}\), and the mass cancels.`,
				R`${mk("C1")}\(v^2 = 3.0^2 + 2(9.81)(15) = 303\).`,
				R`${mk("A1")}\(v = 17\ \text{m s}^{-1}\).`,
			],
			answer: R`17 m s<sup>−1</sup>`,
			note: "The initial kinetic energy is easy to leave out. It matters little here, but it earns a mark.",
		},
		{
			level: "standard", title: "Cruising on the motorway", marks: 4,
			q: R`<p>A car travels at a constant 28 m s<sup>−1</sup> on a level road. The total resistive force is 620 N. Calculate (a) the useful power output of the engine and (b) the work it does against resistance in 5.0 minutes.</p>`,
			steps: [
				R`${mk("C1")}(a) Constant velocity, so driving force = 620 N. \(P = Fv = 620\times28\).`,
				R`${mk("A1")}\(P = 1.7\times10^4\ \text{W}\).`,
				R`${mk("C1")}(b) \(W = Pt = 17\,360\times(5.0\times60)\).`,
				R`${mk("A1")}\(W = 5.2\times10^6\ \text{J}\).`,
			],
			answer: R`(a) 17 kW (b) 5.2 MJ`,
			note: "The kinetic energy is constant, so all of this work ends up as thermal energy in the air, road and tyres.",
		},
		{
			level: "standard", title: "Braking distances", marks: 4,
			q: R`<p>A car travelling at 15 m s<sup>−1</sup> stops in 12 m when the brakes are applied. Assuming the same constant braking force, use energy to determine the stopping distance from 30 m s<sup>−1</sup>.</p>`,
			steps: [
				R`${mk("B1")}Work done by the brakes = kinetic energy lost: \(Fs = \tfrac12mv^2\).`,
				R`${mk("C1")}\(F\) and \(m\) are constant, so \(s \propto v^2\).`,
				R`${mk("C1")}The speed doubles, so \(s\) is multiplied by \(2^2 = 4\).`,
				R`${mk("A1")}\(s = 4\times12 = 48\ \text{m}\).`,
			],
			answer: "48 m",
			note: "Ratio questions rarely need the mass. Find the proportionality first and the arithmetic almost vanishes.",
		},
		{
			level: "hard", title: "Friction on a slide", marks: 5,
			q: R`<p>A child of mass 28 kg starts from rest at the top of a straight slide. The top is 3.2 m above the ground and the slide is 6.5 m long. The child reaches the bottom at 4.6 m s<sup>−1</sup>. Calculate the average resistive force.</p>${fig(slideFig, "", 52)}`,
			steps: [
				R`${mk("C1")}Potential energy lost: \(28\times9.81\times3.2 = 879\ \text{J}\).`,
				R`${mk("C1")}Kinetic energy gained: \(\tfrac12(28)(4.6)^2 = 296\ \text{J}\).`,
				R`${mk("C1")}Work done against resistance \(= 879 - 296 = 583\ \text{J}\).`,
				R`${mk("C1")}This work is done along the slide: \(F\times6.5 = 583\).`,
				R`${mk("A1")}\(F = 90\ \text{N}\).`,
			],
			answer: "90 N",
			note: "Height for the potential energy, slide length for the friction.",
		},
		{
			level: "hard", title: "Climbing a hill", marks: 6,
			q: R`<p>A car of mass 1300 kg climbs a slope of 5.0° at a constant 22 m s<sup>−1</sup>. The resistive force is 480 N. (a) Calculate the output power of the engine. (b) The engine is 26% efficient. Calculate the rate at which energy is supplied by the fuel.</p>`,
			steps: [
				R`${mk("C1")}(a) Component of weight down the slope: \(1300\times9.81\times\sin5.0^\circ = 1110\ \text{N}\).`,
				R`${mk("C1")}Constant speed, so driving force \(= 1110 + 480 = 1590\ \text{N}\).`,
				R`${mk("C1 A1")}\(P = Fv = 1590\times22 = 3.5\times10^4\ \text{W}\).`,
				R`${mk("C1")}(b) Input = output ÷ efficiency \(= \dfrac{3.5\times10^4}{0.26}\).`,
				R`${mk("A1")}\(= 1.3\times10^5\ \text{W}\).`,
			],
			answer: R`(a) 35 kW (b) 130 kW`,
			note: "On the level at the same speed the engine would need only 11 kW. Gravity takes the other 24 kW.",
		},
		{
			level: "hard", title: "A fading push", marks: 6,
			q: R`<p>A trolley of mass 3.0 kg is at rest on a horizontal track. It is pushed with a horizontal force \(F\) that varies with distance \(x\) as shown. (a) Calculate the work done by \(F\). (b) A constant friction force of 10 N acts throughout. Calculate the speed at \(x = 4.0\) m. (c) State and explain at which value of \(x\) the trolley is fastest.</p>${fig(ex8, "", 52)}`,
			steps: [
				R`${mk("C1 A1")}(a) Area of triangle \(= \tfrac12\times4.0\times60 = 120\ \text{J}\).`,
				R`${mk("C1")}(b) Work done against friction \(= 10\times4.0 = 40\ \text{J}\), so the kinetic energy is \(80\ \text{J}\).`,
				R`${mk("A1")}\(v = \sqrt{\dfrac{2\times80}{3.0}} = 7.3\ \text{m s}^{-1}\).`,
				R`${mk("B1")}(c) It speeds up while \(F\) is greater than friction and slows down after that, so it is fastest when \(F = 10\ \text{N}\).`,
				R`${mk("B1")}The line is \(F = 60 - 15x\), so \(x = 3.3\ \text{m}\).`,
			],
			answer: R`(a) 120 J (b) 7.3 m s<sup>−1</sup> (c) 3.3 m, where the resultant force is zero`,
			note: "Greatest speed happens where the resultant force is zero, not where the force is greatest.",
		},
		{
			level: "critical", title: "A fire pump", marks: 6,
			q: R`<p>A pump draws water of density 1000 kg m<sup>−3</sup> from rest in a tank, raises it 6.0 m and ejects it at 8.0 m s<sup>−1</sup>. The flow rate is 0.015 m<sup>3</sup> s<sup>−1</sup>. The pump is 70% efficient. Calculate the input power to the pump.</p>${fig(pump, "Not to scale.", 44)}`,
			steps: [
				R`${mk("C1")}Mass of water per second \(= 1000\times0.015 = 15\ \text{kg s}^{-1}\).`,
				R`${mk("C1")}Potential energy per second: \(15\times9.81\times6.0 = 883\ \text{W}\).`,
				R`${mk("C1")}Kinetic energy per second: \(\tfrac12\times15\times8.0^2 = 480\ \text{W}\).`,
				R`${mk("C1")}Useful output power \(= 883 + 480 = 1363\ \text{W}\).`,
				R`${mk("C1 A1")}Input \(= \dfrac{1363}{0.70} = 1900\ \text{W}\).`,
			],
			answer: "1.9 kW",
			note: "For anything that flows, work out what happens in one second. Mass per second gives energy per second, which is power.",
		},
		{
			level: "critical", title: "Cycling faster", marks: 7,
			q: R`<p>A cyclist rides on a level road at a steady 9.0 m s<sup>−1</sup> with a useful power of 240 W. Assume the only resistive force is drag, \(D = kv^2\). (a) Calculate \(k\). (b) Calculate the power needed to ride at 12 m s<sup>−1</sup>. (c) The total mass is 85 kg. Calculate the steady speed when freewheeling down a 4.0° slope.</p>`,
			steps: [
				R`${mk("C1")}(a) \(D = \dfrac Pv = \dfrac{240}{9.0} = 26.7\ \text{N}\).`,
				R`${mk("A1")}\(k = \dfrac{26.7}{9.0^2} = 0.33\ \text{kg m}^{-1}\).`,
				R`${mk("C1")}(b) \(P = Dv = kv^3 = 0.329\times12^3\).`,
				R`${mk("A1")}\(P = 570\ \text{W}\).`,
				R`${mk("C1")}(c) At steady speed, drag = component of weight: \(kv^2 = 85\times9.81\times\sin4.0^\circ = 58.2\ \text{N}\).`,
				R`${mk("C1 A1")}\(v = \sqrt{\dfrac{58.2}{0.329}} = 13\ \text{m s}^{-1}\).`,
			],
			answer: R`(a) 0.33 kg m<sup>−1</sup> (b) 570 W (c) 13 m s<sup>−1</sup>`,
			note: "Power rises with the cube of speed: 33% faster needs about 2.4 times the power. A gentle hill does the same job for nothing.",
		},
	],

	exam: {
		intro: "<p>Energy turns up in Paper 2 both as its own question and inside others: projectiles, springs, collisions and electrical circuits all borrow it. The syllabus lists three derivations here. Practise each one until you can write it without notes: potential energy, kinetic energy and <i>P</i> = <i>Fv</i>.</p>",
		patterns: [
			["Define work done or power", "One mark, exact words. See the table below."],
			[R`Derive or show \(P = Fv\), \(mg\Delta h\) or \(\tfrac12mv^2\)`, "Start from the definition of work, state each substitution, and identify your symbols."],
			["Power at constant speed on a slope", R`Driving force = resistance + \(mg\sin\theta\), then \(P = Fv\).`],
			["Average resistive force", "Energy lost ÷ distance along the path."],
			["Efficiency of a motor or engine", "Useful ÷ total. Later parts may link to electrical power, so be ready to use P = VI."],
			["Sketch kinetic or potential energy against height, distance or time", "Against height or distance with a constant force: straight. Against time while accelerating uniformly: curved."],
			["State and explain how the power or speed changes", "Say which force or energy changes, which stays the same, and the consequence."],
		],
		wording: [
			["Define work done", "The product of the force and the displacement in the direction of the force."],
			["Define power", "Work done per unit time."],
			["State what is meant by efficiency", "The ratio of useful energy output to total energy input."],
			["Explain why drag is unchanged on a slope", "The speed is the same, so the air resistance is the same."],
			["Explain why less speed is gained than expected", "Work is done against resistive forces, so some of the potential energy is transferred to thermal energy, and the gain in kinetic energy is less."],
			["State the energy change of a block falling at constant speed", "Gravitational potential energy to thermal energy. (Kinetic energy does not change.)"],
		],
		mistakes: [
			R`Using \(\tfrac12m(v-u)^2\) for a change in kinetic energy.`,
			"Forgetting to square the speed, or to take the square root at the end.",
			"Using the length of a slope as the height, or the height as the distance moved.",
			"Leaving out one of the energy changes when both height and speed change.",
			"Multiplying by the efficiency when the question wants the input.",
			"Leaving kJ, kW, minutes or km unconverted.",
			"Writing that energy is “lost” or “used up” without saying where it goes.",
		],
	},

	practice: [
		{ level: "easy", q: R`Calculate the kinetic energy of a 0.16 kg cricket ball moving at 35 m s<sup>−1</sup>.`, a: R`\(98\ \text{J}\)` },
		{ level: "easy", q: R`A motor takes in 500 J and does 380 J of useful work. Calculate its efficiency and the energy wasted.`, a: R`0.76 (76%); 120 J` },
		{ level: "standard", q: R`A 65 kg student runs up stairs of vertical height 4.5 m in 3.6 s. Calculate the average useful power.`, a: R`\(65\times9.81\times4.5/3.6 = 800\ \text{W}\)` },
		{ level: "standard", q: R`A 0.050 kg arrow leaves a bow at 60 m s<sup>−1</sup>. The bow stores 120 J before release. Calculate the efficiency of the transfer.`, a: R`\(90/120 = 0.75\)` },
		{ level: "standard", q: R`A box is pulled 6.0 m along a floor by a horizontal force of 70 N against a friction force of 45 N. Calculate the work done by the pull and the gain in kinetic energy.`, a: R`\(420\ \text{J}\); \((70-45)\times6.0 = 150\ \text{J}\)` },
		{ level: "standard", q: R`An object has kinetic energy 50 J and momentum 10 kg m s<sup>−1</sup>. Calculate its mass and speed.`, a: R`\(m = p^2/2E_K = 1.0\ \text{kg}\); \(v = 10\ \text{m s}^{-1}\)` },
		{ level: "hard", q: R`A pendulum bob on a 1.2 m string is released from rest with the string at 40° to the vertical. Calculate its greatest speed.`, a: R`Height lost \(= 1.2(1-\cos40^\circ) = 0.281\ \text{m}\); \(v = 2.3\ \text{m s}^{-1}\)` },
		{ level: "hard", q: R`A 0.40 kg ball is thrown vertically upwards at 15 m s<sup>−1</sup> and rises 9.8 m. Calculate the average air resistance on the way up.`, a: R`\(45.0 - 38.5 = 6.5\ \text{J}\); \(6.5/9.8 = 0.67\ \text{N}\)` },
		{ level: "critical", q: R`A lorry of mass 18 000 kg has a maximum useful power of 240 kW. The resistive force is 5000 N. Calculate its greatest steady speed up a slope of 3.0°.`, a: R`Force \(= 5000 + 18\,000\times9.81\sin3.0^\circ = 14\,240\ \text{N}\); \(v = 17\ \text{m s}^{-1}\)` },
		{ level: "critical", q: R`A car of mass 1100 kg moves at 20 m s<sup>−1</sup> on a level road. The engine's useful power is 30 kW and the resistive force is 700 N. Calculate the acceleration at that instant, and explain why it decreases as the car speeds up at the same power.`, a: R`Driving force \(= 30\,000/20 = 1500\ \text{N}\); \(a = 800/1100 = 0.73\ \text{m s}^{-2}\). As \(v\) rises, \(F = P/v\) falls and drag rises, so the resultant force decreases` },
	],

	recap: [
		"Work done = force × displacement in the direction of the force = area under a force–displacement graph.",
		"Energy at the start = energy at the end + work done against resistive forces.",
		R`\(\Delta E_P = mg\Delta h\) uses vertical height. \(E_K = \tfrac12mv^2\) depends on speed squared.`,
		"Efficiency = useful output ÷ total input. Divide by it to find an input.",
		R`Power = work done per unit time \(= Fv\).`,
		R`Up a slope at constant speed, driving force = resistance + \(mg\sin\theta\).`,
	],

	checks: [
		["quick work", 150 * Math.cos(rad(60)) * 8, 600],
		["dKE right", 0.5 * 2 * (25 - 9), 16],
		["dKE wrong", 0.5 * 2 * 4, 4],
		["drop 5 m", Math.sqrt(2 * g * 5), 9.9],
		["sankey", 100 - 62.5, 37.5],
		["cyclist", 210 / 30, 7],
		["Ex1", 90 * Math.cos(rad(25)) * 40, 3300, 0.02],
		["Ex2 E", 450 * g * 12, 5.3e4],
		["Ex2 P", (450 * g * 12) / 30, 1770],
		["Ex2 eff", (450 * g * 12) / 30 / 2600, 0.68],
		["Ex3", Math.sqrt(9 + 2 * g * 15), 17, 0.03],
		["Ex3 v2", 9 + 2 * g * 15, 303],
		["Ex4 P", 620 * 28, 17360],
		["Ex4 W", 620 * 28 * 300, 5.2e6],
		["Ex5", 12 * 4, 48],
		["Ex6 GPE", 28 * g * 3.2, 879],
		["Ex6 KE", 14 * 4.6 ** 2, 296],
		["Ex6 F", (28 * g * 3.2 - 14 * 4.6 ** 2) / 6.5, 90],
		["Ex7 comp", comp7, 1110],
		["Ex7 P", (comp7 + 480) * 22, 3.5e4],
		["Ex7 in", ((comp7 + 480) * 22) / 0.26, 1.3e5, 0.04],
		["Ex7 level", 480 * 22, 11000, 0.05],
		["Ex7 gravity", comp7 * 22, 24000, 0.03],
		["Ex8 v", Math.sqrt(160 / 3), 7.3],
		["Ex8 x", 50 / 15, 3.3, 0.02],
		["Ex9 out", v9, 1363],
		["Ex9 in", v9 / 0.7, 1900, 0.03],
		["Ex10 k", k10, 0.329],
		["Ex10 P", k10 * 1728, 570],
		["Ex10 ratio", (12 / 9) ** 3, 2.4, 0.02],
		["Ex10 v", Math.sqrt((85 * g * Math.sin(rad(4))) / k10), 13, 0.03],
		["P1", 0.08 * 35 ** 2, 98],
		["P3", (65 * g * 4.5) / 3.6, 800],
		["P4", (0.025 * 3600) / 120, 0.75],
		["P7", Math.sqrt(2 * g * 1.2 * (1 - Math.cos(rad(40)))), 2.3, 0.03],
		["P8", (0.2 * 225 - 0.4 * g * 9.8) / 9.8, 0.67],
		["P9", 240000 / (5000 + 18000 * g * Math.sin(rad(3))), 17, 0.02],
		["P10", 800 / 1100, 0.73],
	],
};
