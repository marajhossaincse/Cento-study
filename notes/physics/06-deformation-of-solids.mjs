import { arrow, C, circle, def, derive, dim, dot, experiment, fig, figs, ground, key, law, line, M, mk, plot, poly, quick, R, rect, spring, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const area = (d) => (Math.PI * d * d) / 4;

// ---------- figures ----------

const cover = (() => {
	const top = 20;
	const p = [ground(30, top, 330, top, "above")];
	[[0, 70], [1, 96], [2, 122], [3, 148]].forEach(([n, y], i) => {
		const x = 65 + i * 76;
		p.push(spring(x, top, x, y, { n: 8, amp: 9, c: C.teal, w: 2 }));
		for (let k = 0; k < n; k++) {
			p.push(rect(x - 14, y + k * 11, 28, 9, { fill: C.fillOrange, c: C.orange, w: 1.4 }));
		}
		if (n) {
			p.push(line(x - 24, 70, x - 24, y, { c: C.blue, w: 2.4 }));
		}
	});
	p.push(line(40, 70, 318, 70, { c: C.grey, w: 1, dash: true }));
	const X = 400;
	p.push(arrow(X, 165, X + 180, 165, { w: 1.6 }), arrow(X, 165, X, 18, { w: 1.6 }), line(X, 165, X + 150, 45, { c: C.blue, w: 2.6 }));
	[1, 2, 3].forEach((n) => p.push(dot(X + n * 42, 165 - n * 42 * 0.8, 4.5, C.orange)));
	p.push(T(X + 96, 183, "extension"), T(X + 10, 20, "load", { a: "start" }));
	return svg(610, 192, p);
})();

const tensionFig = svg(
	440, 150,
	rect(150, 24, 140, 26, { fill: C.fillBlue, c: C.blue }), arrow(150, 37, 90, 37, { c: C.orange }), arrow(290, 37, 350, 37, { c: C.orange }), M(78, 37, "F", { c: C.orange }), M(362, 37, "F", { c: C.orange }), T(220, 16, "tensile forces: it gets longer"),
	rect(170, 98, 100, 32, { fill: C.fillBlue, c: C.blue }), arrow(105, 114, 168, 114, { c: C.orange }), arrow(335, 114, 272, 114, { c: C.orange }), M(94, 114, "F", { c: C.orange }), M(346, 114, "F", { c: C.orange }), T(220, 88, "compressive forces: it gets shorter"),
);

// Metal F-x curve: straight to (4,40), bends smoothly afterwards
const metal = (x) => (x <= 4 ? 10 * x : 40 + 22 * (1 - Math.exp(-(x - 4) / 2.2)));
const fxFig = plot({
	w: 430, h: 270, x: [0, 10], y: [0, 70], xl: R`\text{extension } x`, yl: R`\text{force } F`, xt: [], yt: [],
	curves: [{ f: metal, c: C.blue }],
	lines: [{ from: [4, 40], to: [6.3, 63], c: C.grey }],
	points: [{ at: [4, 40], c: C.orange }, { at: [4.9, metal(4.9)], c: C.purple }],
	texts: [
		{ at: [4.35, 34], s: "P: limit of proportionality", a: "start", c: C.orange },
		{ at: [5.2, 43], s: "E: elastic limit", a: "start", c: C.purple },
		{ at: [2.1, 32], s: "straight line:", a: "end" },
		{ at: [2.1, 27], s: "Hooke's law", a: "end" },
	],
});

const springsFig = svg(
	460, 250,
	ground(30, 24, 130, 24, "above"), spring(80, 24, 80, 104), spring(80, 104, 80, 184), rect(62, 184, 36, 22, { fill: C.fillOrange, c: C.orange }), T(80, 236, "in series"), M(98, 64, "k", { a: "start" }), M(98, 144, "k", { a: "start" }), M(112, 196, "W", { a: "start", c: C.orange }),
	ground(290, 24, 420, 24, "above"), spring(325, 24, 325, 92), spring(385, 24, 385, 92), line(312, 92, 398, 92, { w: 3 }), line(355, 92, 355, 112), rect(337, 112, 36, 22, { fill: C.fillOrange, c: C.orange }), T(355, 164, "in parallel"), M(308, 58, "k", { a: "end" }), M(402, 58, "k", { a: "start" }), M(386, 124, "W", { a: "start", c: C.orange }),
	T(165, 100, "each carries W", { a: "start", size: 12.5, c: C.grey }), T(165, 118, "extensions add", { a: "start", size: 12.5, c: C.grey }), T(355, 186, "each carries W/2", { size: 12.5, c: C.grey }), T(355, 204, "same extension", { size: 12.5, c: C.grey }),
);

const wireGeom = svg(
	440, 140,
	poly([[60, 50], [330, 50]], { w: 1.4 }), poly([[60, 82], [330, 82]], { w: 1.4 }), rect(60, 50, 270, 32, { fill: C.fillBlue, c: C.fillBlue }),
	line(60, 50, 330, 50), line(60, 82, 330, 82), `<ellipse cx="60" cy="66" rx="7" ry="16" fill="${C.fillTeal}" stroke="${C.ink}" stroke-width="1.8"/>`, `<ellipse cx="330" cy="66" rx="7" ry="16" fill="${C.fillTeal}" stroke="${C.ink}" stroke-width="1.8"/>`,
	line(330, 50, 366, 50, { c: C.orange, dash: true }), line(330, 82, 366, 82, { c: C.orange, dash: true }), `<ellipse cx="366" cy="66" rx="7" ry="16" fill="none" stroke="${C.orange}" stroke-width="1.6" stroke-dasharray="4 3"/>`,
	arrow(376, 66, 420, 66, { c: C.orange, w: 2.6 }), M(428, 66, "F", { a: "start", c: C.orange }), M(32, 66, "A"), line(40, 66, 53, 66, { c: C.grey, w: 1 }),
	dim(60, 108, 330, 108, "L", { dy: 14 }), dim(330, 108, 366, 108, "x", { dy: 14 }),
);

const ssFig = plot({
	w: 420, h: 250, x: [0, 5], y: [0, 5], xl: R`\text{strain } \varepsilon`, yl: R`\text{stress } \sigma`, xt: [], yt: [],
	curves: [{ f: (x) => 2.4 * x, to: 1.9, c: C.blue }, { f: (x) => 0.9 * x, to: 4.4, c: C.orange }],
	texts: [{ at: [1.55, 4.75], s: "stiff metal (large E)", a: "start", c: C.blue }, { at: [2.9, 1.9], s: "less stiff metal (small E)", a: "start", c: C.orange }, { at: [2.9, 0.7], s: "gradient = Young modulus", a: "start" }],
});

const rigFig = svg(
	560, 190,
	rect(20, 96, 470, 12, { fill: C.fillGrey, c: C.grey }), T(250, 126, "bench", { c: C.grey }),
	rect(34, 70, 30, 26, { fill: C.fillBlue }), T(49, 60, "clamp"),
	line(64, 84, 502, 84, { c: C.orange, w: 2 }), T(200, 74, "long thin wire", { c: C.orange }),
	circle(502, 98, 14, { fill: "#fff" }), dot(502, 98, 2.5), line(490, 104, 490, 108, { w: 1 }), T(530, 88, "pulley", { a: "start" }),
	line(516, 98, 516, 142, { c: C.orange, w: 2 }), rect(502, 142, 28, 24, { fill: C.fillOrange, c: C.orange }), T(516, 182, "masses"),
	rect(385, 88, 80, 8, { fill: "#fff", w: 1.2 }), ...Array.from({ length: 15 }, (_, i) => line(390 + i * 5, 88, 390 + i * 5, i % 5 ? 91 : 93, { w: 0.8 })),
	rect(416, 78, 7, 11, { fill: C.purple, c: C.purple, w: 1 }), T(419, 66, "marker", { c: C.purple }), T(425, 126, "fixed scale"), line(425, 113, 425, 97, { c: C.grey, w: 1 }),
	line(64, 28, 64, 66, { c: C.grey, w: 1, dash: true }), line(419, 28, 419, 50, { c: C.grey, w: 1, dash: true }), dim(64, 34, 419, 34, R`\text{original length } L`, { dy: -13 }),
);

const unloadFig = plot({
	w: 430, h: 265, x: [0, 10], y: [0, 70], xl: R`\text{extension}`, yl: R`\text{force}`, xt: [], yt: [],
	fills: [{ pts: [[0, 0], ...Array.from({ length: 41 }, (_, i) => [i * 0.2, metal(i * 0.2)])], c: C.fillOrange }, { pts: [[8 - metal(8) / 10, 0], [8, metal(8)]], c: C.fillBlue }],
	curves: [{ f: metal, to: 8, c: C.orange }, { pts: [[8, metal(8)], [8 - metal(8) / 10, 0]], c: C.blue }],
	texts: [
		{ at: [3.6, 47], s: "loading", a: "end", c: C.orange }, { at: [7.7, 40], s: "unloading", a: "start", c: C.blue },
		{ at: [5.0, 40], s: "energy not", size: 12 }, { at: [4.5, 34], s: "recovered", size: 12 }, { at: [6.6, 12], s: "recovered" },
		{ at: [8 - metal(8) / 10, -7], s: "permanent extension", c: C.ink },
	],
});

const energyFig = plot({
	w: 330, h: 235, x: [0, 5], y: [0, 5], xl: "x", yl: "F", xt: [[4, "x"]], yt: [[4, "F"]],
	fills: [{ f: (x) => x, to: 4, c: C.fillBlue }], curves: [{ f: (x) => x, to: 4.6 }], lines: [{ from: [4, 0], to: [4, 4] }, { from: [0, 4], to: [4, 4] }],
	texts: [{ at: [2.75, 1.1], m: R`\tfrac12 Fx` }],
});
const stripFig = plot({
	w: 330, h: 235, x: [0, 5], y: [0, 5], xl: "x", yl: "F", xt: [[2, "x_1"], [4, "x_2"]], yt: [[2, "F_1"], [4, "F_2"]],
	fills: [{ f: (x) => x, from: 2, to: 4, c: C.fillOrange }], curves: [{ f: (x) => x, to: 4.6 }], lines: [{ from: [2, 0], to: [2, 2] }, { from: [4, 0], to: [4, 4] }, { from: [0, 2], to: [2, 2] }, { from: [0, 4], to: [4, 4] }],
	texts: [{ at: [3, 1.2], s: "extra work", c: C.orange }],
});

const ex4Fig = plot({
	w: 400, h: 230, x: [0, 5], y: [0, 2], xl: R`\text{strain}\,/\,10^{-3}`, yl: R`\text{stress}\,/\,10^{8}\,\text{Pa}`, xt: [1, 2, 3, 4, 5], yt: [0.5, 1, 1.5, 2], grid: true,
	curves: [{ f: (x) => (x <= 2 ? 0.7 * x : 1.4 + 0.35 * (1 - Math.exp(-(x - 2) * 2))) }],
});
const ex8Fig = plot({
	w: 400, h: 230, x: [0, 6], y: [0, 100], xl: R`\text{extension}\,/\,\text{mm}`, yl: R`\text{force}\,/\,\text{N}`, xt: [1, 2, 3, 4, 5, 6], yt: [20, 40, 60, 80, 100], grid: true,
	curves: [{ pts: [[0, 0], [2, 60], [5, 80]] }], points: [{ at: [5, 80], label: R`\text{X}` }],
});
const beamFig = svg(
	420, 200,
	ground(50, 22, 370, 22, "above"), line(90, 22, 90, 130, { c: C.blue, w: 2.4 }), line(330, 22, 330, 130, { c: C.orange, w: 2.4 }), rect(80, 130, 260, 10, { fill: C.fillGrey }),
	T(100, 76, "steel", { a: "start", c: C.blue }), T(322, 76, "brass", { a: "end", c: C.orange }), arrow(223, 140, 223, 186, { w: 2.6 }), M(234, 174, R`120\,\text{N}`, { a: "start" }), dim(90, 158, 223, 158, "d", { dy: 13 }), dim(90, 112, 330, 112, R`0.90\,\text{m}`),
);

// ---------- calculated values ----------
const e2A = area(0.8e-3);
const e7k = (1.2e11 * 3.0e-7) / 1.6;

export default {
	num: 6,
	code: "AS",
	name: "Deformation of solids",
	papers: "Papers 1 and 2",
	hook: "Pull on anything and it stretches, even a steel cable. This topic is about how much, how much energy that takes, and whether it springs back.",
	cover,
	learn: [
		"use load, extension, compression and limit of proportionality correctly",
		"apply Hooke's law and combine springs",
		"define and calculate stress, strain and the Young modulus",
		"describe an experiment to measure the Young modulus of a metal wire",
		"tell elastic from plastic deformation, and find the elastic limit on a graph",
		"find work done and elastic potential energy from a force–extension graph",
	],
	need: ["Forces in equilibrium and moments (topic 4)", "Work and energy (topic 5)", "Standard form, and converting mm² to m²"],

	body: R`
<h2>Stretching and squashing</h2>
<p>To change the shape of a solid you need at least two forces. A single force just accelerates it. In this topic the forces act along one line, so the object only gets longer or shorter.</p>
${fig(tensionFig, "Deformation in one dimension.", 62)}
${table(
	["Term", "Meaning"],
	[
		["Load", "the force applied to the object, often a hanging weight"],
		["Extension", "increase in length: stretched length − original length"],
		["Compression", "decrease in length: original length − compressed length"],
		["Tensile force", "a force that tends to stretch"],
		["Compressive force", "a force that tends to squash"],
	],
)}
${trap("Length is not extension", "<p>If a 20 cm spring stretches to 26 cm, the extension is 6 cm. Graphs are sometimes plotted against <b>length</b>. Subtract the original length before using any formula.</p>")}

<h2>Hooke's law and springs</h2>
${law("Hooke's law", "<p>The extension is directly proportional to the applied force, provided the limit of proportionality is not exceeded.</p>")}
\[ F = kx \qquad\text{so}\qquad k = \frac{F}{x} \]
<p>The <b>spring constant</b> \(k\) is the force per unit extension, in N m<sup>−1</sup>. A large \(k\) means a stiff spring. The same law works for compression, and it works for wires as well as springs.</p>
${fig(fxFig, "A typical metal wire. Up to P the line is straight. Just beyond it, at E, the wire stops returning to its original length.", 66)}
<ul>
<li><b>Limit of proportionality (P):</b> the point beyond which extension is no longer proportional to force. The graph starts to curve.</li>
<li><b>Elastic limit (E):</b> the maximum force (or extension) for which the object still returns to its original length when the force is removed.</li>
</ul>
<p>The two points are close together but they are not the same thing. P is about the <i>shape of the graph</i>. E is about what happens <i>when you let go</i>.</p>
<h3>Combining springs</h3>
${fig(springsFig, R`Two identical springs carrying the same load \(W\).`, 64)}
${table(
	["Arrangement", "What is shared", "Two identical springs", "General rule"],
	[
		["Series (end to end)", "same force in each; extensions add", R`twice the extension, so \(\tfrac12 k\)`, R`\(\dfrac{1}{k_\text{total}} = \dfrac{1}{k_1} + \dfrac{1}{k_2}\)`],
		["Parallel (side by side)", "same extension; forces add", R`half the extension, so \(2k\)`, R`\(k_\text{total} = k_1 + k_2\)`],
	],
)}
<p>These rules are not in the syllabus as formulas to recall. You can always rebuild them by asking two questions: what force does each spring feel, and how far does each one stretch?</p>
${quick(R`Three identical springs, each of spring constant 60 N m<sup>−1</sup>, are joined end to end. What is the spring constant of the chain?`, R`Three times the extension for the same force, so \(60 \div 3 = 20\ \text{N m}^{-1}\).`)}

<h2>Stress, strain and the Young modulus</h2>
${story("Thick rope, thin rope", "<p>Hang from a thin nylon cord and it stretches a lot. Hang from a thick one of the same nylon and it barely moves. The nylon has not changed, only its size and shape. To describe the <b>material</b> itself, we have to remove the effect of length and thickness. That is what stress and strain are for.</p>")}
${fig(wireGeom, R`A wire of original length \(L\) and cross-sectional area \(A\), extended by \(x\).`, 62)}
${def("Stress", R`<p>The (normal) force per unit cross-sectional area. \(\ \sigma = \dfrac{F}{A}\), unit pascal (Pa) or N m<sup>−2</sup>.</p>`)}
${def("Strain", R`<p>The extension per unit original length. \(\ \varepsilon = \dfrac{x}{L}\). It is a ratio of two lengths, so it has no unit.</p>`)}
${def("Young modulus", R`<p>The ratio of stress to strain (within the limit of proportionality). \(\ E = \dfrac{\sigma}{\varepsilon}\), unit Pa.</p>`)}
${derive("One formula, and the spring constant of a wire", [
	R`Substitute the definitions: \(E = \dfrac{\sigma}{\varepsilon} = \dfrac{F/A}{x/L}\).`,
	R`Tidy up: \(E = \dfrac{FL}{Ax}\).`,
	R`But \(k = \dfrac{F}{x}\), so \(E = \dfrac{kL}{A}\), which gives \(k = \dfrac{EA}{L}\).`,
])}
<p>That last line is powerful. A wire is a very stiff spring: <b>thicker makes it stiffer, longer makes it stretchier</b>. The Young modulus stays the same whatever the size, because it belongs to the material.</p>
${fig(ssFig, "On a stress–strain graph, the gradient of the straight section is the Young modulus. A steeper line means a stiffer material.", 62)}
${table(
	["Material", "Typical Young modulus / Pa"],
	[["Steel", R`\(2.0 \times 10^{11}\)`], ["Copper", R`\(1.2 \times 10^{11}\)`], ["Aluminium", R`\(7 \times 10^{10}\)`], ["Glass", R`\(7 \times 10^{10}\)`], ["Nylon", R`about \(3 \times 10^{9}\)`]],
)}
<p>Real strains in metals are tiny, around 0.001. If you calculate a strain bigger than about 0.01 for a metal wire, look for a unit slip.</p>
${trap("Diameter, radius and millimetres", R`<p>The March 2026 examiner report lists both errors: using the diameter as a radius, and converting mm wrongly. Use \(A = \tfrac14\pi d^2\) with \(d\) already in metres. And remember \(1\ \text{mm}^2 = 1\times10^{-6}\ \text{m}^2\), not \(10^{-3}\).</p>`)}
${quick("A second wire of the same metal has the same length and twice the diameter. The same force is applied. How do stress, strain and extension change?", "The area is 4 times larger, so stress, strain and extension are all 4 times smaller. The Young modulus is unchanged.")}

<h2>Measuring the Young modulus</h2>
${fig(rigFig, "Wire stretched along a bench. A long wire gives an extension big enough to measure.", 84)}
${experiment("The Young modulus of a metal wire", {
	setup: "Clamp one end of a long, thin wire (2 m or more) to the bench. Pass the other end over a pulley to a mass hanger. Fix a marker to the wire above a millimetre scale.",
	method: [
		"Add a small load to pull the wire straight. Treat this as the starting point.",
		"Measure the original length <i>L</i> from the clamp to the marker with a metre rule or tape.",
		"Measure the diameter <i>d</i> with a micrometer screw gauge at several places along the wire and in perpendicular directions. Average the readings.",
		R`Add masses one at a time. For each, record the load \(F = mg\) and the marker position, and calculate the extension \(x\).`,
		"Remove the masses one at a time and check that the marker returns to its start, which shows the elastic limit was not passed.",
	],
	analysis: R`Plot \(F\) against \(x\). From \(E = \dfrac{FL}{Ax}\), the gradient of the straight section is \(\dfrac{EA}{L}\). So \(E = \text{gradient} \times \dfrac{L}{A}\), with \(A = \tfrac14\pi d^2\).`,
	accuracy: "A longer, thinner wire gives a larger extension, so a smaller percentage uncertainty. The diameter matters most: it is squared, so its percentage uncertainty counts twice. A travelling microscope or vernier scale reads the marker more precisely. Wear eye protection, because a snapped wire whips back, and keep feet clear of the masses.",
})}

<h2>Elastic or plastic?</h2>
${def("Elastic deformation", "<p>The object returns to its original shape and size when the force is removed.</p>")}
${def("Plastic deformation", "<p>The object does not return to its original shape and size when the force is removed. It is permanently deformed.</p>")}
<p>In a metal, elastic stretching pulls atoms slightly apart, and the bonds pull them back. Plastic deformation happens when layers of atoms slide past one another and stay there.</p>
${fig(unloadFig, "Loading past the elastic limit, then unloading. The unloading line is parallel to the original straight section and meets the axis at the permanent extension.", 66)}
${tip("Is it still elastic?", "<p>When asked whether a wire will return to its original length, compare numbers: find the stress (or strain) and compare it with the value <b>at the elastic limit</b>. “The stress is less than the stress at the elastic limit, so the wire behaves elastically” earns both marks.</p>")}

<h2>Energy stored in a stretched object</h2>
<p>Stretching something means moving a force through a distance, so work is done. But the force is not constant: it grows from zero as the extension grows. So we use the graph.</p>
${key("Area under a force–extension graph = work done", "<p>This is true for any shape of graph, straight or curved, elastic or not. For a curve, count squares.</p>")}
${figs([
	[energyFig, R`Up to the limit of proportionality the area is a triangle.`],
	[stripFig, R`Stretching further, from \(x_1\) to \(x_2\): the area is a trapezium.`],
])}
<p>Within the limit of proportionality all of this work is stored as <b>elastic potential energy</b>:</p>
\[ E_\text{P} = \tfrac12 Fx = \tfrac12 kx^2 \]
<p>The second form comes from putting \(F = kx\) into the first. Because of the square, doubling the extension stores <b>four times</b> the energy.</p>
${trap("The energy between two extensions", R`<p>The extra work from \(x_1\) to \(x_2\) is \(\tfrac12 k(x_2^2 - x_1^2)\). It is <b>not</b> \(\tfrac12 k(x_2 - x_1)^2\). Square first, then subtract.</p>`)}
<p>If the object has been stretched past its elastic limit, the area under the <b>loading</b> line is the work done on it, and the area under the <b>unloading</b> line is what you get back. The difference has become internal energy: bend a paperclip back and forth and feel it warm up.</p>
${quick(R`A spring stores 0.20 J when stretched by 3.0 cm. How much does it store at 9.0 cm, still obeying Hooke's law?`, R`Three times the extension, so \(3^2 = 9\) times the energy: 1.8 J.`)}
`,

	formulas: [
		{ tex: R`F = kx`, says: "Hooke's law: force is proportional to extension", where: R`\(k\) in N m<sup>−1</sup>, \(x\) in m`, given: false },
		{ tex: R`\sigma = \frac{F}{A}`, says: "Stress: force per unit cross-sectional area", where: "Pa (N m<sup>−2</sup>)", given: false },
		{ tex: R`\varepsilon = \frac{x}{L}`, says: "Strain: extension per unit original length", where: "no unit", given: false },
		{ tex: R`E = \frac{\sigma}{\varepsilon} = \frac{FL}{Ax}`, says: "Young modulus: ratio of stress to strain", where: "Pa; straight section only", given: false },
		{ tex: R`k = \frac{EA}{L}`, says: "Spring constant of a wire (derive it when needed)", where: R`\(A\) in m<sup>2</sup>, \(L\) in m`, given: false },
		{ tex: R`E_\text{P} = \tfrac12 Fx = \tfrac12 kx^2`, says: "Elastic potential energy", where: "J; within the limit of proportionality", given: false },
		{ tex: R`A = \tfrac14 \pi d^2`, says: "Cross-sectional area of a round wire", where: R`\(d\) = diameter in m`, given: false },
	],

	examples: [
		{
			level: "easy", title: "A spring balance", marks: 4,
			q: "<p>A spring obeys Hooke's law. A load of 6.0 N stretches it by 48 mm. Calculate (a) the spring constant and (b) the elastic potential energy stored.</p>",
			steps: [
				R`${mk("C1")}Convert first: \(x = 0.048\ \text{m}\). Use \(k = F/x\).`,
				R`${mk("A1")}\(k = \dfrac{6.0}{0.048} = 125\ \text{N m}^{-1}\).`,
				R`${mk("C1 A1")}\(E_\text{P} = \tfrac12 Fx = \tfrac12 (6.0)(0.048) = 0.14\ \text{J}\).`,
			],
			answer: "(a) 130 N m<sup>−1</sup> (125 to 3 s.f.) (b) 0.14 J",
		},
		{
			level: "easy", title: "Young modulus of a steel wire", marks: 5,
			q: "<p>A steel wire of length 2.2 m and diameter 0.80 mm extends by 1.8 mm when the tension in it is 85 N. Calculate (a) the stress, (b) the strain and (c) the Young modulus.</p>",
			steps: [
				R`${mk("C1")}\(A = \tfrac14\pi(0.80\times10^{-3})^2 = 5.03\times10^{-7}\ \text{m}^2\).`,
				R`${mk("A1")}(a) \(\sigma = \dfrac{85}{5.03\times10^{-7}} = 1.69\times10^{8}\ \text{Pa}\).`,
				R`${mk("A1")}(b) \(\varepsilon = \dfrac{1.8\times10^{-3}}{2.2} = 8.18\times10^{-4}\).`,
				R`${mk("C1 A1")}(c) \(E = \dfrac{1.69\times10^{8}}{8.18\times10^{-4}} = 2.1\times10^{11}\ \text{Pa}\).`,
			],
			answer: R`(a) \(1.7\times10^{8}\) Pa (b) \(8.2\times10^{-4}\) (c) \(2.1\times10^{11}\) Pa`,
			note: "The answer matches the usual value for steel, which is a good sign.",
		},
		{
			level: "standard", title: "Series against parallel", marks: 5,
			q: "<p>Two identical springs each have spring constant 40 N m<sup>−1</sup>. A 6.0 N load is hung first from the two springs in series, then from the two in parallel. Calculate the total extension in each case, and the ratio of the total elastic potential energies (series ÷ parallel).</p>",
			steps: [
				R`${mk("C1")}Series: each spring carries the full 6.0 N, so each extends by \(6.0/40 = 0.15\ \text{m}\).`,
				R`${mk("A1")}Total extension in series \(= 0.30\ \text{m}\).`,
				R`${mk("A1")}Parallel: each carries 3.0 N, so both extend by \(3.0/40 = 0.075\ \text{m}\).`,
				R`${mk("C1")}Energy \(= \tfrac12 Fx\), using the 6.0 N load each time: \(\tfrac12(6.0)(0.30) = 0.90\ \text{J}\) and \(\tfrac12(6.0)(0.075) = 0.225\ \text{J}\).`,
				R`${mk("A1")}Ratio \(= 0.90/0.225 = 4.0\).`,
			],
			answer: "0.30 m in series, 0.075 m in parallel; ratio 4.0",
		},
		{
			level: "standard", title: "Using a stress–strain graph", marks: 5,
			q: R`<p>The graph is for a metal wire of diameter 0.60 mm.</p>${fig(ex4Fig, "", 56)}<p>(a) Determine the Young modulus. (b) Calculate the tension when the strain is 1.2 × 10<sup>−3</sup>.</p>`,
			steps: [
				R`${mk("C1")}(a) Use the straight section only: at strain \(2.0\times10^{-3}\), stress \(= 1.4\times10^{8}\ \text{Pa}\).`,
				R`${mk("A1")}\(E = \dfrac{1.4\times10^{8}}{2.0\times10^{-3}} = 7.0\times10^{10}\ \text{Pa}\).`,
				R`${mk("C1")}(b) \(\sigma = E\varepsilon = 7.0\times10^{10}\times1.2\times10^{-3} = 8.4\times10^{7}\ \text{Pa}\).`,
				R`${mk("C1")}\(A = \tfrac14\pi(0.60\times10^{-3})^2 = 2.83\times10^{-7}\ \text{m}^2\).`,
				R`${mk("A1")}\(F = \sigma A = 24\ \text{N}\).`,
			],
			answer: R`(a) \(7.0\times10^{10}\) Pa (b) 24 N`,
			note: "Two traps on one graph: the powers of ten on both axes, and the curved section, which must not be used for the gradient.",
		},
		{
			level: "standard", title: "Spring launcher", marks: 5,
			q: "<p>A toy fires a 20 g ball vertically upwards using a spring of spring constant 320 N m<sup>−1</sup>, compressed by 4.5 cm. Air resistance and the mass of the spring are negligible. Calculate (a) the energy stored and (b) the maximum height of the ball above its starting position on the compressed spring.</p>",
			steps: [
				R`${mk("C1")}(a) \(E_\text{P} = \tfrac12 kx^2 = \tfrac12(320)(0.045)^2\).`,
				R`${mk("A1")}\(E_\text{P} = 0.324\ \text{J}\).`,
				R`${mk("C1")}(b) At the top, all of this has become gravitational potential energy: \(mgh = 0.324\).`,
				R`${mk("C1")}\(h = \dfrac{0.324}{0.020\times9.81}\).`,
				R`${mk("A1")}\(h = 1.7\ \text{m}\).`,
			],
			answer: "(a) 0.32 J (b) 1.7 m",
			note: "There is no need to find the speed. Compare the start and the end, where the kinetic energy is zero both times.",
		},
		{
			level: "hard", title: "Scaling a wire", marks: 5,
			q: "<p>Wires P and Q are made of the same metal. Q has twice the length and half the diameter of P. The same tensile force is applied to both, and neither passes its limit of proportionality. (a) State and explain how the extension of Q compares with that of P. (b) Determine the ratio (energy stored in Q) ÷ (energy stored in P).</p>",
			steps: [
				R`${mk("C1")}(a) From \(E = \dfrac{FL}{Ax}\): \(x = \dfrac{FL}{AE}\). Both have the same \(F\) and \(E\).`,
				R`${mk("B1")}Half the diameter means one quarter of the area, since \(A \propto d^2\). This makes the extension 4 times larger.`,
				R`${mk("A1")}Twice the length doubles it again, so the extension of Q is \(2\times4 = 8\) times that of P.`,
				R`${mk("C1 A1")}(b) \(E_\text{P} = \tfrac12 Fx\) with the same \(F\), so the ratio of energies equals the ratio of extensions: 8.`,
			],
			answer: "(a) 8 times larger (b) 8",
			note: R`Use \(\tfrac12 Fx\) when the force is shared and \(\tfrac12 kx^2\) when the spring constant is shared. Using the second here leads to a mess, because \(k\) differs.`,
		},
		{
			level: "hard", title: "Stretching it a bit further", marks: 5,
			q: "<p>A wire of length 1.6 m and cross-sectional area 3.0 × 10<sup>−7</sup> m<sup>2</sup> is made of a metal with Young modulus 1.2 × 10<sup>11</sup> Pa. It obeys Hooke's law throughout. Its extension is increased from 1.0 mm to 2.5 mm. Calculate the work done.</p>",
			steps: [
				R`${mk("C1")}Find the spring constant of the wire: \(k = \dfrac{EA}{L} = \dfrac{1.2\times10^{11}\times3.0\times10^{-7}}{1.6}\).`,
				R`${mk("C1")}\(k = 2.25\times10^{4}\ \text{N m}^{-1}\).`,
				R`${mk("C1")}Work done \(= \tfrac12 k(x_2^2 - x_1^2)\).`,
				R`${mk("C1")}\(= \tfrac12(2.25\times10^{4})\left[(2.5\times10^{-3})^2 - (1.0\times10^{-3})^2\right]\).`,
				R`${mk("A1")}\(= 0.059\ \text{J}\).`,
			],
			answer: "0.059 J",
			note: "Subtracting first and squaring 1.5 mm gives 0.025 J, less than half the right answer.",
		},
		{
			level: "hard", title: "Past the elastic limit", marks: 6,
			q: R`<p>A wire is loaded slowly to point X and then unloaded slowly. The unloading line is parallel to the first section of the graph.</p>${fig(ex8Fig, "", 56)}<p>Determine (a) the permanent extension, (b) the work done in loading the wire to X and (c) the energy not recovered.</p>`,
			steps: [
				R`${mk("C1")}(a) Gradient of the first section \(= 60/2.0 = 30\ \text{N mm}^{-1}\). While unloading from 80 N, the wire shortens by \(80/30 = 2.67\ \text{mm}\).`,
				R`${mk("A1")}Permanent extension \(= 5.0 - 2.67 = 2.3\ \text{mm}\).`,
				R`${mk("C1")}(b) Area under the loading line: triangle \(\tfrac12(60)(2.0\times10^{-3}) = 0.060\ \text{J}\), plus trapezium \(\tfrac12(60+80)(3.0\times10^{-3}) = 0.210\ \text{J}\).`,
				R`${mk("A1")}Work done \(= 0.27\ \text{J}\).`,
				R`${mk("C1")}(c) Energy recovered = area under the unloading line \(= \tfrac12(80)(2.67\times10^{-3}) = 0.107\ \text{J}\).`,
				R`${mk("A1")}Not recovered: \(0.270 - 0.107 = 0.16\ \text{J}\).`,
			],
			answer: "(a) 2.3 mm (b) 0.27 J (c) 0.16 J",
		},
		{
			level: "critical", title: "Two wires, one level bar", marks: 7,
			q: R`<p>A light rigid bar hangs from a steel wire and a brass wire, both 1.5 m long, fixed 0.90 m apart. A 120 N load hangs from the bar so that the bar stays <b>horizontal</b>.</p>${fig(beamFig, "Not to scale.", 54)}<p>Steel: \(E = 2.0\times10^{11}\) Pa, area 2.0 × 10<sup>−7</sup> m<sup>2</sup>. Brass: \(E = 1.0\times10^{11}\) Pa, area 5.0 × 10<sup>−7</sup> m<sup>2</sup>. Calculate (a) the tension in each wire, (b) the extension and (c) the distance \(d\).</p>`,
			steps: [
				R`${mk("B1")}The bar stays level, so both extensions are equal. The lengths are equal too, so the <b>strains</b> are equal.`,
				R`${mk("C1")}\(F = EA\varepsilon\), so the tensions are in the ratio of \(EA\): steel \(4.0\times10^{4}\ \text{N}\), brass \(5.0\times10^{4}\ \text{N}\). Ratio 4 : 5.`,
				R`${mk("C1 A1")}(a) They add up to 120 N: steel \(= \tfrac49(120) = 53.3\ \text{N}\), brass \(= \tfrac59(120) = 66.7\ \text{N}\).`,
				R`${mk("A1")}(b) \(x = \dfrac{FL}{EA} = \dfrac{53.3\times1.5}{4.0\times10^{4}} = 2.0\times10^{-3}\ \text{m}\).`,
				R`${mk("C1 A1")}(c) Moments about the steel wire: \(120\,d = 66.7\times0.90\), so \(d = 0.50\ \text{m}\).`,
			],
			answer: "(a) steel 53 N, brass 67 N (b) 2.0 mm (c) 0.50 m from the steel wire",
			note: "The key step is a sentence, not a calculation: horizontal bar means equal extensions.",
		},
		{
			level: "critical", title: "Choosing a lift cable", marks: 7,
			q: "<p>A lift of total mass 900 kg hangs from a steel cable 40 m long. The lift can accelerate upwards at up to 1.5 m s<sup>−2</sup>. For safety the stress must not exceed 1.2 × 10<sup>8</sup> Pa. The Young modulus of steel is 2.0 × 10<sup>11</sup> Pa and the mass of the cable is negligible. Calculate (a) the maximum tension, (b) the minimum cross-sectional area and (c) the extension of a cable of this area at maximum tension. (d) Explain why stress, not extension, decides whether the cable is safe.</p>",
			steps: [
				R`${mk("C1")}(a) Resultant force upwards: \(T - mg = ma\), so \(T = 900(9.81 + 1.5)\).`,
				R`${mk("A1")}\(T = 1.02\times10^{4}\ \text{N}\).`,
				R`${mk("C1 A1")}(b) \(A = \dfrac{T}{\sigma} = \dfrac{1.02\times10^{4}}{1.2\times10^{8}} = 8.5\times10^{-5}\ \text{m}^2\).`,
				R`${mk("C1 A1")}(c) \(x = \varepsilon L = \dfrac{\sigma}{E}L = \dfrac{1.2\times10^{8}}{2.0\times10^{11}}\times40 = 0.024\ \text{m}\).`,
				R`${mk("B1")}(d) The elastic limit of the material is reached at a particular stress, whatever the length. Extension also depends on length, so a long cable can stretch more and still be safe.`,
			],
			answer: R`(a) \(1.0\times10^{4}\) N (b) \(8.5\times10^{-5}\) m<sup>2</sup> (c) 2.4 cm (d) see step 5`,
			note: "Using only the weight in part (a) is the classic mistake. An upward acceleration needs extra tension.",
		},
	],

	exam: {
		intro: "<p>Expect a one-mark definition, a calculation with stress, strain or a spring, and an energy part. Recent structured questions often borrow from other topics: moments of a supported shelf, a launched ball, a pulley in equilibrium, or the resistance of a stretched wire.</p>",
		patterns: [
			["Define stress, strain or the Young modulus", "One mark each. Use “per unit” or “ratio of”."],
			["Find the Young modulus or area from a graph", "Straight section only. Check the powers of ten on both axes."],
			["Compare two wires without numbers", R`Write \(x = \dfrac{FL}{AE}\), say what is the same, then deal with each change in turn.`],
			["Work done between two extensions", "Trapezium area, or square first and then subtract."],
			["Spring launches or stops an object", "Energy conservation: elastic to kinetic or gravitational. Include any energy lost to friction."],
			["Will it behave elastically?", "Compare the stress with the stress at the elastic limit, then conclude."],
		],
		wording: [
			["Define the Young modulus", "The ratio of stress to strain."],
			["Define strain", "Extension per unit original length."],
			["State Hooke's law", "Extension is proportional to the applied force (up to the limit of proportionality)."],
			["Explain what is meant by plastic deformation", "The wire does not return to its original length when the load is removed."],
			["State what the area under the graph represents", "The work done to extend the wire, which equals the elastic potential energy stored if the deformation is elastic."],
			["Explain why a thicker wire has a larger spring constant", "Spring constant is proportional to area, so a greater force is needed for the same extension."],
		],
		mistakes: [
			"Using the diameter as the radius, or squaring before converting to metres.",
			"Writing “force by area” or “extension into length”. Say “ratio” or “per unit”, which means the same thing everywhere.",
			"Mixing up stress and strain. Strain comes from the <b>stretch</b>.",
			"Including the curved part of the graph when finding the gradient.",
			"Saying the limit of proportionality is where a wire becomes plastic. That is the elastic limit.",
			"Using the weight hanging elsewhere in the system instead of the tension in the wire you were asked about.",
		],
	},

	practice: [
		{ level: "easy", q: "A spring of spring constant 85 N m<sup>−1</sup> is compressed by 6.0 cm. Calculate the force needed.", a: R`\(F = 85\times0.060 = 5.1\ \text{N}\)` },
		{ level: "easy", q: "A wire of cross-sectional area 2.5 × 10<sup>−7</sup> m<sup>2</sup> carries a tension of 40 N. Calculate the stress.", a: R`\(\sigma = 1.6\times10^{8}\ \text{Pa}\)` },
		{ level: "standard", q: "A copper wire (Young modulus 1.2 × 10<sup>11</sup> Pa) is 3.0 m long and has diameter 0.50 mm. Calculate its extension when the tension is 25 N.", a: R`\(A = 1.96\times10^{-7}\ \text{m}^2\); \(x = \dfrac{FL}{AE} = 3.2\times10^{-3}\ \text{m}\)` },
		{ level: "standard", q: "In a Young modulus experiment, a graph of force against extension has gradient 1.8 × 10<sup>4</sup> N m<sup>−1</sup>. The wire is 2.5 m long with area 3.8 × 10<sup>−7</sup> m<sup>2</sup>. Calculate the Young modulus.", a: R`\(E = 1.8\times10^{4}\times\dfrac{2.5}{3.8\times10^{-7}} = 1.2\times10^{11}\ \text{Pa}\)` },
		{ level: "standard", q: "State two pieces of evidence, one from a graph and one from an unloading test, that a wire has been stretched past its elastic limit.", a: "The loading graph has curved away from the straight line, and after unloading there is a permanent extension: the wire is longer than at the start. (The curve alone only shows that the limit of proportionality has been passed.)" },
		{ level: "hard", q: "A 0.15 kg trolley moving at 1.8 m s<sup>−1</sup> on a frictionless track is stopped by a spring of spring constant 75 N m<sup>−1</sup>. Calculate the maximum compression and the maximum force.", a: R`\(\tfrac12 mv^2 = 0.243\ \text{J} = \tfrac12 kx^2\), so \(x = 0.080\ \text{m}\); \(F = kx = 6.0\ \text{N}\)` },
		{ level: "hard", q: "The percentage uncertainties are: force 1%, length 0.5%, extension 3%, diameter 2%. Find the percentage uncertainty in the Young modulus.", a: R`\(E = \dfrac{4FL}{\pi d^2 x}\), so \(1 + 0.5 + 3 + 2(2) = 8.5\%\)` },
		{ level: "critical", q: "A spring of spring constant 200 N m<sup>−1</sup> is cut exactly in half. (a) Find the spring constant of each half. (b) The halves are placed in parallel and support 24 N. Find the extension.", a: R`(a) Each half stretches half as much for the same force, so \(400\ \text{N m}^{-1}\). (b) In parallel \(800\ \text{N m}^{-1}\), so \(x = 24/800 = 0.030\ \text{m}\)` },
		{ level: "critical", q: "A wire is made of 1.0 m of steel (E = 2.0 × 10<sup>11</sup> Pa) joined end to end with 1.0 m of copper (E = 1.2 × 10<sup>11</sup> Pa). Both have area 4.0 × 10<sup>−7</sup> m<sup>2</sup>. Calculate the total extension under a tension of 60 N.", a: R`Same tension in both: \(x = \dfrac{F L}{A}\left(\dfrac{1}{E_1}+\dfrac{1}{E_2}\right) = 0.75\ \text{mm} + 1.25\ \text{mm} = 2.0\ \text{mm}\)` },
	],

	recap: [
		"Hooke's law: extension is proportional to force, up to the limit of proportionality.",
		"Stress is force per unit area, strain is extension per unit original length, and the Young modulus is their ratio.",
		R`A wire is a stiff spring with \(k = EA/L\): thicker is stiffer, longer is stretchier.`,
		"Elastic: returns to its original length. Plastic: does not. The boundary is the elastic limit.",
		R`Area under a force–extension graph is work done. In the straight section it is \(\tfrac12 Fx = \tfrac12 kx^2\).`,
		"Convert mm to m before squaring, and use the radius or diameter formula that matches your number.",
	],

	checks: [
		["quick series", 60 / 3, 20], ["quick energy", 0.2 * 9, 1.8],
		["Ex1 k", 6 / 0.048, 125], ["Ex1 E", 0.5 * 6 * 0.048, 0.14, 0.03],
		["Ex2 A", e2A, 5.03e-7], ["Ex2 stress", 85 / e2A, 1.69e8], ["Ex2 strain", 1.8e-3 / 2.2, 8.18e-4], ["Ex2 E", 85 / e2A / (1.8e-3 / 2.2), 2.1e11, 0.02],
		["Ex3 series", (2 * 6) / 40, 0.3], ["Ex3 par", 3 / 40, 0.075], ["Ex3 ratio", (0.5 * 40 * 0.15 ** 2) / (0.5 * 40 * 0.075 ** 2), 4],
		["Ex4 E", 1.4e8 / 2e-3, 7e10], ["Ex4 A", area(0.6e-3), 2.83e-7], ["Ex4 F", 7e10 * 1.2e-3 * area(0.6e-3), 24, 0.02],
		["Ex5 E", 0.5 * 320 * 0.045 ** 2, 0.324], ["Ex5 h", (0.5 * 320 * 0.045 ** 2) / (0.02 * g), 1.7, 0.03],
		["Ex6", 2 / 0.5 ** 2, 8],
		["Ex7 k", e7k, 2.25e4], ["Ex7 W", 0.5 * e7k * (2.5e-3 ** 2 - 1e-3 ** 2), 0.059], ["Ex7 wrong", 0.5 * e7k * 1.5e-3 ** 2, 0.025, 0.02],
		["Ex8 perm", 5 - 80 / 30, 2.3, 0.02], ["Ex8 W", 0.06 + 0.5 * 140 * 3e-3, 0.27], ["Ex8 back", 0.5 * 80 * (80 / 30) * 1e-3, 0.107], ["Ex8 lost", 0.27 - 0.5 * 80 * (80 / 30) * 1e-3, 0.16, 0.03],
		["Ex9 Ts", (120 * 4) / 9, 53.3], ["Ex9 Tb", (120 * 5) / 9, 66.7], ["Ex9 x", (((120 * 4) / 9) * 1.5) / (2e11 * 2e-7), 2e-3], ["Ex9 x brass", (((120 * 5) / 9) * 1.5) / (1e11 * 5e-7), 2e-3], ["Ex9 d", (((120 * 5) / 9) * 0.9) / 120, 0.5],
		["Ex10 T", 900 * (g + 1.5), 1.02e4], ["Ex10 A", (900 * (g + 1.5)) / 1.2e8, 8.5e-5], ["Ex10 x", (1.2e8 / 2e11) * 40, 0.024],
		["P1", 85 * 0.06, 5.1], ["P2", 40 / 2.5e-7, 1.6e8], ["P3 A", area(0.5e-3), 1.96e-7], ["P3 x", (25 * 3) / (area(0.5e-3) * 1.2e11), 3.2e-3],
		["P4", (1.8e4 * 2.5) / 3.8e-7, 1.2e11, 0.02], ["P6 E", 0.5 * 0.15 * 1.8 ** 2, 0.243], ["P6 x", Math.sqrt((0.15 * 1.8 ** 2) / 75), 0.08, 0.01], ["P6 F", 75 * Math.sqrt((0.15 * 1.8 ** 2) / 75), 6.0, 0.01],
		["P7", 1 + 0.5 + 3 + 4, 8.5], ["P8", 24 / (2 * 400), 0.03], ["P9", ((60 * 1) / 4e-7) * (1 / 2e11 + 1 / 1.2e11), 2e-3],
	],
};
