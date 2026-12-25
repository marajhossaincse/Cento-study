import { arrow, C, circle, curve, def, dot, ellipse, fig, figs, key, law, line, M, mk, path, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const e = 1.6e-19;
const u = 1.66e-27;
const TAU = 2 * Math.PI;
const nuc = (A, Z, X) => String.raw`{}^{${A}}_{${Z}}\text{${X}}`;
const HE = nuc(4, 2, "He");
const NUBAR = String.raw`\bar{\nu}`;
const ball = (x, y, kind, r = 11) => [circle(x, y, r, { fill: kind === "p" ? C.fillOrange : C.fillGrey, c: kind === "p" ? C.orange : C.grey, w: 1.5 }), T(x, y + 4, kind, { size: 12, c: kind === "p" ? C.orange : C.ink })];
const quark = (x, y, name, col = C.blue, bg = C.fillBlue) => [circle(x, y, 15, { fill: bg, c: col, w: 1.6 }), M(x, y, name, { c: col })];

// ---------- figures ----------

const cover = (() => {
	const p = [];
	for (const a of [0, 60, 120]) p.push(`<g transform="rotate(${a} 120 92)">${ellipse(120, 92, 88, 30, { c: C.light, w: 1.6 })}</g>`);
	p.push(circle(120, 92, 13, { fill: C.fillOrange, c: C.orange }));
	for (const [x, y] of [[208, 92], [76, 16], [76, 168]]) p.push(dot(x, y, 5, C.blue));
	p.push(line(132, 84, 262, 34, { c: C.light, w: 1.2 }), line(132, 100, 262, 150, { c: C.light, w: 1.2 }));
	p.push(ball(296, 78, "p", 17), ball(326, 72, "n", 17), ball(286, 104, "n", 17), ball(336, 102, "p", 17), ball(311, 92, "p", 17), ball(310, 120, "n", 17));
	p.push(line(352, 92, 442, 42, { c: C.light, w: 1.2 }), line(352, 110, 442, 142, { c: C.light, w: 1.2 }), circle(500, 92, 58, { fill: "#fff", c: C.orange }));
	p.push(quark(478, 72, "u"), quark(522, 72, "u"), quark(500, 114, "d", C.purple, C.fillPurple));
	p.push(T(120, 192, "atom"), T(311, 192, "nucleus"), T(500, 192, "proton"));
	return svg(600, 200, p);
})();

const apparatus = (() => {
	const cx = 270; const cy = 105; const p = [];
	p.push(circle(cx, cy, 88, { c: C.light, w: 1.6, dash: true }));
	p.push(rect(24, 90, 60, 30, { fill: C.fillGrey }), T(54, 144, "α source"), line(84, 105, cx, 105, { c: C.orange, w: 2.4 }), rect(cx - 3, 70, 6, 70, { fill: "#f0d98c", c: C.ink, w: 1.2 }), T(cx, 160, "thin gold foil"));
	p.push(arrow(cx + 3, cy, cx + 82, cy, { c: C.orange, w: 3 }), arrow(cx + 3, cy, cx + 78, cy - 26, { c: C.orange, w: 1.6 }), arrow(cx + 3, cy, cx + 76, cy + 30, { c: C.orange, w: 1.6 }), arrow(cx - 3, cy, cx - 58, cy - 56, { c: C.orange, w: 1.2, dash: true }));
	p.push(rect(cx + 90, cy - 14, 28, 28, { fill: C.fillBlue, c: C.blue }), T(cx + 128, cy - 2, "detector, moved", { a: "start", c: C.blue }), T(cx + 128, cy + 16, "round the circle", { a: "start", c: C.blue }), T(cx, 210, "all inside a vacuum", { c: C.grey, size: 12.5 }));
	return svg(520, 218, p);
})();

// True Coulomb paths, integrated numerically
const alphaPath = (b, k = 1500, v0 = 10) => {
	let x = -210; let y = b; let vx = v0; let vy = 0; const dt = 0.02; const pts = [];
	for (let i = 0; i < 4000; i++) {
		const r = Math.hypot(x, y); const a = k / r ** 3;
		vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt;
		if (i % 12 === 0) pts.push([x, y]);
		if (Math.abs(x) > 212 || Math.abs(y) > 98) break;
	}
	return pts;
};
const pathsFig = (() => {
	const p = [];
	for (const b of [75, 45, 22, 9, 2, -14, -32, -60]) {
		const pts = alphaPath(b).map(([x, y]) => [230 + x, 105 - y]);
		p.push(path("M" + pts.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L"), { c: Math.abs(b) < 10 ? C.purple : C.orange, w: 1.8 }));
	}
	p.push(circle(230, 105, 6, { fill: C.ink }), T(462, 58, "nucleus", { a: "start" }), line(458, 56, 237, 102, { c: C.grey, w: 1, dash: true }), T(4, 14, "α-particles", { a: "start", c: C.orange }));
	return svg(520, 212, p);
})();

const notation = svg(
	360, 130,
	M(180, 64, R`{}^{A}_{Z}\text{X}`, { size: 40 }),
	T(124, 34, "nucleon number", { a: "end", c: C.blue }), T(124, 50, "protons + neutrons", { a: "end", size: 12, c: C.grey }),
	T(124, 88, "proton number", { a: "end", c: C.orange }), T(124, 104, "protons", { a: "end", size: 12, c: C.grey }), T(230, 68, "chemical symbol", { a: "start" }),
);

const isotopes = (() => {
	const one = (x, name, ns, label) => [T(x, 116, name, { b: true }), T(x, 134, label, { size: 12, c: C.grey }), ball(x, 50, "p", 15), ns.map(([dx, dy]) => ball(x + dx, 50 + dy, "n", 15))];
	return svg(460, 144, one(80, "hydrogen-1", [], "1 proton"), one(230, "hydrogen-2", [[26, 0]], "1 proton, 1 neutron"), one(380, "hydrogen-3", [[26, 0], [13, 24]], "1 proton, 2 neutrons"));
})();

const nzFig = (() => {
	const X = (z) => 60 + (z - 80) * 46; const Y = (n) => 200 - (n - 122) * 32; const p = [];
	for (let z = 80; z <= 86; z++) p.push(line(X(z), 40, X(z), 200, { c: "#e3e9eb", w: 1 }), T(X(z), 218, String(z), { size: 12 }));
	for (let n = 122; n <= 127; n++) p.push(line(60, Y(n), 336, Y(n), { c: "#e3e9eb", w: 1 }), T(48, Y(n) + 4, String(n), { a: "end", size: 12 }));
	p.push(arrow(60, 200, 356, 200), arrow(60, 200, 60, 24), T(200, 240, "proton number"), T(70, 22, "neutron number", { a: "start" }));
	const S = [84, 125];
	p.push(dot(X(83.97), Y(125), 7), arrow(X(S[0]), Y(S[1]), X(82) + 6, Y(123) - 4, { c: C.orange, w: 2.6 }), arrow(X(S[0]), Y(S[1]), X(85) - 5, Y(124) - 4, { c: C.blue, w: 2.6 }), arrow(X(S[0]), Y(S[1]), X(83) + 5, Y(126) + 4, { c: C.purple, w: 2.6 }));
	p.push(dot(X(82), Y(123), 5, C.orange), dot(X(85), Y(124), 5, C.blue), dot(X(83), Y(126), 5, C.purple));
	p.push(M(X(82) - 14, Y(123) + 12, R`\alpha`, { c: C.orange }), M(X(85) + 18, Y(124) + 10, R`\beta^-`, { c: C.blue }), M(X(83) - 18, Y(126) - 10, R`\beta^+`, { c: C.purple }));
	return svg(380, 248, p);
})();

const alphaSpec = plot({ w: 310, h: 190, x: [0, 7], y: [0, 1.15], left: 26, xl: R`\text{kinetic energy}`, yl: R`\text{number}`, xt: [], yt: [], lines: [{ from: [5.4, 0], to: [5.4, 1], c: C.orange, dash: false, w: 5 }] });
const betaSpec = plot({ w: 310, h: 190, x: [0, 7], y: [0, 1.15], left: 26, xl: R`\text{kinetic energy}`, yl: R`\text{number}`, xt: [[5.4, R`E_{\max}`]], yt: [], curves: [{ f: (x) => (0.3 + x) ** 0.7 * (5.4 - x) ** 2 / 24, from: 0, to: 5.4, c: C.blue }] });

const hadrons = (() => {
	const P = (x, col, cap, sub, qs, lab) => [circle(x, 62, 48, { fill: "#fff", c: col }), qs, M(x, 128, lab), T(x, 150, cap, { b: true }), T(x, 168, sub, { size: 12, c: C.grey })];
	return svg(
		580, 176,
		P(70, C.orange, "proton", "baryon", [quark(52, 48, "u"), quark(88, 48, "u"), quark(70, 82, "d", C.purple, C.fillPurple)], R`\tfrac23+\tfrac23-\tfrac13 = +1`),
		P(215, C.grey, "neutron", "baryon", [quark(197, 48, "u"), quark(233, 48, "d", C.purple, C.fillPurple), quark(215, 82, "d", C.purple, C.fillPurple)], R`\tfrac23-\tfrac13-\tfrac13 = 0`),
		P(360, C.teal, "antiproton", "antibaryon", [quark(342, 48, R`\bar{u}`, C.orange, C.fillOrange), quark(378, 48, R`\bar{u}`, C.orange, C.fillOrange), quark(360, 82, R`\bar{d}`, C.orange, C.fillOrange)], R`-\tfrac23-\tfrac23+\tfrac13 = -1`),
		P(505, C.blue, "positive pion", "meson", [quark(486, 62, "u"), quark(524, 62, R`\bar{d}`, C.orange, C.fillOrange)], R`\tfrac23+\tfrac13 = +1`),
	);
})();

const betaQuarks = (() => {
	const one = (x0, title, L, Rr, out1, out2, nL, nR) => {
		const p = [M(x0 + 82, 16, title)];
		p.push(rect(x0, 34, 44, 116, { fill: "#fff", c: C.grey, r: 20 }), rect(x0 + 120, 34, 44, 116, { fill: "#fff", c: C.grey, r: 20 }));
		const q = (x, y, n) => (n === "u" ? quark(x, y, "u") : quark(x, y, "d", C.purple, C.fillPurple));
		L.forEach((n, i) => p.push(q(x0 + 22, 56 + i * 36, n)));
		Rr.forEach((n, i) => p.push(q(x0 + 142, 56 + i * 36, n)));
		p.push(line(x0 + 48, 56, x0 + 116, 56, { c: C.light }), line(x0 + 48, 92, x0 + 116, 92, { c: C.light }), arrow(x0 + 48, 128, x0 + 116, 128, { c: C.orange, w: 2.4 }));
		p.push(T(x0 + 22, 170, nL), T(x0 + 142, 170, nR), arrow(x0 + 172, 118, x0 + 206, 92, { c: C.orange, w: 1.8 }), arrow(x0 + 172, 134, x0 + 206, 142, { c: C.orange, w: 1.8 }), M(x0 + 214, 86, out1, { a: "start" }), M(x0 + 214, 146, out2, { a: "start" }));
		return p;
	};
	return svg(560, 180, one(20, R`\beta^-\ \text{decay}`, ["u", "d", "d"], ["u", "d", "u"], R`\beta^-`, NUBAR, "neutron", "proton"), one(310, R`\beta^+\ \text{decay}`, ["u", "d", "u"], ["u", "d", "d"], R`\beta^+`, R`\nu`, "proton", "neutron"));
})();

const tree = (() => {
	const box = (x, y, w, t, s, fill, c) => [rect(x - w / 2, y, w, 44, { fill, c, r: 8 }), T(x, y + 19, t, { b: true }), T(x, y + 35, s, { size: 11.5, c: C.grey })];
	const link = (x1, y1, x2, y2) => path(`M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2}`, { c: C.grey, w: 1.4 });
	return svg(
		560, 216,
		link(280, 50, 150, 86), link(280, 50, 430, 86), link(150, 130, 72, 166), link(150, 130, 228, 166),
		box(280, 6, 170, "particles of matter", "and their antiparticles", C.fillGrey, C.grey),
		box(150, 86, 210, "hadrons", "made of quarks, not fundamental", C.fillBlue, C.blue), box(430, 86, 200, "leptons", "fundamental: no quarks inside", C.fillPurple, C.purple),
		box(72, 166, 134, "baryons", "3 quarks: p, n", C.fillBlue, C.blue), box(228, 166, 150, "mesons", "quark + antiquark", C.fillBlue, C.blue),
		T(430, 156, "electron, positron,"), T(430, 174, "neutrino, antineutrino"),
	);
})();

const recoilFig = svg(
	420, 100,
	circle(210, 40, 6, { fill: C.ink }), T(210, 72, "at rest before", { size: 12, c: C.grey }),
	circle(150, 40, 20, { fill: C.fillBlue, c: C.blue }), T(150, 88, "Np", { c: C.blue }), arrow(126, 40, 96, 40, { c: C.blue, w: 2.4 }),
	circle(270, 40, 8, { fill: C.fillOrange, c: C.orange }), T(270, 88, "α", { c: C.orange }), arrow(282, 40, 392, 40, { c: C.orange, w: 2.4 }),
);

const rho = (197 * u) / ((4 / 3) * Math.PI * 7e-15 ** 3);

export default {
	num: 11,
	code: "AS",
	name: "Particle physics",
	papers: "Papers 1 and 2",
	hook: "Fire tiny bullets at gold leaf, and one in thousands bounces straight back. That surprise opened the door to the nucleus, and then to quarks.",
	cover,
	learn: [
		"explain what α-particle scattering reveals about the atom",
		"use nuclide notation, and describe isotopes",
		"compare α, β<sup>−</sup>, β<sup>+</sup> and γ radiation",
		"write and balance decay equations, including neutrinos",
		"explain why β-particles have a range of energies",
		"use the quark model for hadrons and for β decay",
		"classify particles as hadrons, baryons, mesons or leptons",
	],
	need: ["Charge as a multiple of <i>e</i>", "Momentum conservation (topic 3) and kinetic energy (topic 5)", "Density (topic 4) and powers of ten"],

	body: R`
<h2>Finding the nucleus</h2>
${story("A shell bouncing off tissue paper", "<p>In Rutherford's laboratory in Manchester, Geiger and Marsden fired α-particles at very thin gold foil. The atom was then pictured as a soft ball of positive charge with electrons dotted through it, so every α-particle should have ploughed through almost undisturbed. A few came back. Rutherford later compared it to firing a large shell at tissue paper and having it bounce back at you.</p>")}
${fig(apparatus, "The α-particle scattering experiment. The vacuum matters because α-particles travel only a few centimetres in air.", 76)}
${table(
	["What was seen", "What it shows"],
	[
		["<b>Most</b> α-particles passed straight through, or were deflected by only small angles", "most of the atom is <b>empty space</b>; the nucleus is very small compared with the atom"],
		["A <b>very small proportion</b> were deflected through large angles, more than 90°", "the mass and the charge are concentrated in a very small region: the <b>nucleus</b>"],
		["The deflections fit repulsion between like charges", "the nucleus is charged (positive, as α-particles are)"],
	],
)}
${fig(pathsFig, "Calculated paths of α-particles near one nucleus. Only those heading almost directly at it (purple) turn back.", 76)}
${trap("Match the evidence to the conclusion", "<p>“Most pass straight through” gives <b>small nucleus, mostly empty space</b>. “A few bounce back” gives <b>massive and charged</b>. Swapping them loses both marks. Also write “a very small proportion”, not just “some”.</p>")}

<h2>The nuclear atom</h2>
<p>An atom has a tiny central <b>nucleus</b> made of <b>protons</b> and <b>neutrons</b>, with <b>electrons</b> in orbit around it. An atom is about \(10^{-10}\ \text{m}\) across. A nucleus is about \(10^{-15}\) to \(10^{-14}\ \text{m}\) across. If the atom were a sports stadium, the nucleus would be about the size of a pea at the centre.</p>
${table(
	["Particle", "Charge", "Approximate mass", "Where"],
	[
		["proton", R`\(+e\)`, "1 u", "nucleus"],
		["neutron", "0", "1 u", "nucleus"],
		["electron", R`\(-e\)`, R`0.0005 u`, "orbiting the nucleus"],
	],
)}
<p>Here \(e = 1.60\times10^{-19}\ \text{C}\) is the elementary charge, and u is the unified atomic mass unit, \(1\ \text{u} = 1.66\times10^{-27}\ \text{kg}\). Both are on the data sheet.</p>
${fig(notation, "Nuclide notation.", 52)}
<ul><li><b>Proton number</b> \(Z\): the number of protons. It decides which element it is.</li><li><b>Nucleon number</b> \(A\): the total number of protons and neutrons.</li><li>Number of neutrons \(= A - Z\).</li><li>A neutral atom has \(Z\) electrons. An ion has more or fewer.</li></ul>
${def("Isotopes", "<p>Nuclei (or atoms) of the same element, with the same number of protons but different numbers of neutrons.</p>")}
${fig(isotopes, "Three isotopes of hydrogen.", 62)}
${trap("Words that look alike", "<p>A <b>nucleon</b> is a proton or a neutron. A <b>nucleus</b> is the whole core. A <b>neutron</b> is one particle. “Nuclear atom” means an atom with a nucleus. It does not mean radioactive.</p>")}
${quick(R`How many protons, neutrons and electrons are in a neutral atom of \(${nuc(63, 29, "Cu")}\)?`, "29 protons, 34 neutrons, 29 electrons.")}

<h2>Alpha, beta and gamma</h2>
<p>An unstable nucleus can change by throwing something out.</p>
${table(
	["Radiation", "What it is", "Charge", "Mass", "Symbol"],
	[
		["α", "helium nucleus: 2 protons and 2 neutrons", R`\(+2e\)`, "4 u", R`\(${HE}\)`],
		["β<sup>−</sup>", "fast electron from the nucleus", R`\(-e\)`, "about 0.0005 u", R`\(${nuc(0, "-1", "e")}\)`],
		["β<sup>+</sup>", "fast positron from the nucleus", R`\(+e\)`, "about 0.0005 u", R`\(${nuc(0, "+1", "e")}\)`],
		["γ", "electromagnetic radiation (a photon)", "0", "0", R`\(${nuc(0, 0, "γ")}\)`],
	],
)}
<h3>Antiparticles</h3>
${def("Antiparticle", "<p>A particle with the same mass as the corresponding particle but the opposite charge.</p>")}
<p>The <b>positron</b> is the antiparticle of the electron: same mass, charge \(+e\). An <b>antiproton</b> has the mass of a proton and charge \(-e\). A neutral particle such as the neutrino also has an antiparticle, the antineutrino, with a bar on its symbol.</p>
<h3>Writing decay equations</h3>
${law("Conserved in every nuclear process", "<p><b>Nucleon number</b> and <b>charge</b> (shown by proton number) have the same totals before and after. So do <b>momentum</b> and <b>mass–energy</b>.</p>")}
\[ \alpha:\quad ${nuc("A", "Z", "X")} \to ${nuc("A-4", "Z-2", "Y")} + ${HE} \]
\[ \beta^-:\quad ${nuc("A", "Z", "X")} \to ${nuc("A", "Z+1", "Y")} + ${nuc(0, "-1", "e")} + ${NUBAR} \]
\[ \beta^+:\quad ${nuc("A", "Z", "X")} \to ${nuc("A", "Z-1", "Y")} + ${nuc(0, "+1", "e")} + \nu \]
<p>Gamma emission changes neither \(A\) nor \(Z\). The nucleus only loses energy.</p>
${fig(nzFig, "How each decay moves a nucleus on a chart of neutron number against proton number. Alpha moves two down and two left. Beta moves one step along a diagonal.", 52)}
${tip("Particle with antiparticle", "<p>An electron (particle) comes with an <b>anti</b>neutrino. A positron (antiparticle) comes with a neutrino. One of each, every time.</p>")}
${trap("Just writing “beta”", "<p>State β<sup>−</sup> or β<sup>+</sup>. The March 2026 examiner report asks for this explicitly. Use the sign of the charge to decide.</p>")}
${quick(R`Complete: \(${nuc(22, 11, "Na")} \to \text{Ne} + \ldots\) for β<sup>+</sup> decay.`, R`\(${nuc(22, 11, "Na")} \to ${nuc(22, 10, "Ne")} + ${nuc(0, "+1", "e")} + \nu\)`)}

<h2>The missing energy</h2>
<p>Measure the kinetic energies of the particles from many identical nuclei and you find two very different graphs.</p>
${figs([
	[alphaSpec, "Alpha: one energy (or a few separate values). The energies are discrete."],
	[betaSpec, "Beta: every energy from zero up to a maximum. The range is continuous."],
])}
<p>In a given α decay, the same energy is always released and it is shared between just <b>two</b> bodies, the α-particle and the nucleus left behind. Momentum conservation fixes how it is split, so the α-particle always gets the same amount.</p>
<p>For β decay the total released is also fixed, yet the β-particles carry varying amounts. Something else must take the rest. That is how the <b>neutrino</b> was predicted, long before it was detected.</p>
${key("Why β energies are continuous", "<p>The energy released is shared between the nucleus, the β-particle <b>and</b> an (anti)neutrino. The share taken by the (anti)neutrino varies from decay to decay, so the energy of the β-particle varies too.</p>")}
<p>The neutrino has no charge and very little mass, and it hardly interacts with matter. That is why it was so hard to detect.</p>

<h2>Quarks and leptons</h2>
${def("Fundamental particle", "<p>A particle that is not made of smaller particles: it has no internal structure and cannot be subdivided.</p>")}
<p>Protons and neutrons are <b>not</b> fundamental. They are made of <b>quarks</b>. There are six types, called <b>flavours</b>.</p>
${table(
	["Charge", "Quark flavours", "Antiquarks have charge"],
	[
		[R`\(+\tfrac23 e\)`, "up (u), charm (c), top (t)", R`\(-\tfrac23 e\)`],
		[R`\(-\tfrac13 e\)`, "down (d), strange (s), bottom (b)", R`\(+\tfrac13 e\)`],
	],
)}
${fig(hadrons, "Add the quark charges to get the charge of the particle.", 96)}
<ul><li><b>Hadrons</b> are particles made of quarks.</li><li><b>Baryons</b> are hadrons made of three quarks. (An antibaryon has three antiquarks.)</li><li><b>Mesons</b> are hadrons made of one quark and one antiquark.</li><li><b>Leptons</b>, such as electrons and neutrinos, are fundamental. They contain no quarks.</li></ul>
${fig(tree, "The family tree you need for this course.", 82)}
<h3>Beta decay, one level deeper</h3>
<p>In β decay a single quark changes flavour. The other two just watch.</p>
${fig(betaQuarks, "In β<sup>−</sup> decay a down quark becomes an up quark. In β<sup>+</sup> decay an up quark becomes a down quark.", 92)}
\[ \beta^-:\ \ \text{d} \to \text{u} + ${nuc(0, "-1", "e")} + ${NUBAR} \qquad\qquad \beta^+:\ \ \text{u} \to \text{d} + ${nuc(0, "+1", "e")} + \nu \]
<p>Check the charge for β<sup>−</sup>: \(-\tfrac13 = +\tfrac23 - 1\). It balances.</p>
${trap("Meson does not mean two quarks", "<p>A meson is a quark and an <b>antiquark</b>. Two quarks together would have a total charge such as \\(+\\tfrac43 e\\), which no meson has.</p>")}
${quick(R`A meson is made of a strange quark and an anti-up quark. What is its charge?`, R`\(-\tfrac13 e - \tfrac23 e = -e\)`)}
`,

	formulas: [
		{ tex: R`N = A - Z`, says: "Number of neutrons in a nucleus", where: "nucleon number minus proton number", given: false },
		{ tex: R`q = Ze`, says: "Charge of a nucleus", where: R`\(e = 1.60\times10^{-19}\ \text{C}\) is given`, given: false },
		{ tex: R`m \approx A\,\text{u}`, says: "Approximate mass of a nucleus", where: R`\(1\ \text{u} = 1.66\times10^{-27}\ \text{kg}\) is given`, given: false },
		{ tex: R`\alpha:\ A-4,\ Z-2`, says: "Change in α decay", where: "emits a helium nucleus", given: false },
		{ tex: R`\beta^-:\ A,\ Z+1`, says: "Change in β<sup>−</sup> decay", where: "electron and antineutrino; d to u", given: false },
		{ tex: R`\beta^+:\ A,\ Z-1`, says: "Change in β<sup>+</sup> decay", where: "positron and neutrino; u to d", given: false },
		{ tex: R`\text{u, c, t}: +\tfrac23 e \quad \text{d, s, b}: -\tfrac13 e`, says: "Quark charges", where: "antiquarks: opposite sign", given: false },
	],

	examples: [
		{
			level: "easy", title: "Counting particles", marks: 3,
			q: R`<p>An ion of iron, \(\text{Fe}^{2+}\), has the nucleus \(${nuc(56, 26, "Fe")}\). State the number of (a) protons, (b) neutrons and (c) electrons in the ion.</p>`,
			steps: [
				R`${mk("B1")}(a) The proton number is 26, so there are 26 protons.`,
				R`${mk("B1")}(b) \(56 - 26 = 30\) neutrons.`,
				R`${mk("B1")}(c) A charge of \(+2e\) means two electrons have been lost: \(26 - 2 = 24\).`,
			],
			answer: "26 protons, 30 neutrons, 24 electrons",
		},
		{
			level: "easy", title: "An alpha decay", marks: 3,
			q: R`<p>Polonium-210, \(${nuc(210, 84, "Po")}\), decays by α emission to an isotope of lead (Pb). Write the equation, and state the number of neutrons in the lead nucleus.</p>`,
			steps: [
				R`${mk("B1")}The α-particle is \(${HE}\).`,
				R`${mk("B1")}Balance the top and bottom rows: \(${nuc(210, 84, "Po")} \to ${nuc(206, 82, "Pb")} + ${HE}\).`,
				R`${mk("B1")}Neutrons: \(206 - 82 = 124\).`,
			],
			answer: R`\(${nuc(210, 84, "Po")} \to ${nuc(206, 82, "Pb")} + ${HE}\); 124 neutrons`,
		},
		{
			level: "standard", title: "Beta decay at two levels", marks: 5,
			q: R`<p>Strontium-90, \(${nuc(90, 38, "Sr")}\), decays to yttrium (Y) by β<sup>−</sup> emission. (a) Write the full decay equation. (b) Describe the change in quark composition of the nucleon that decays. (c) Show that charge is conserved in the quark change.</p>`,
			steps: [
				R`${mk("B1")}(a) The β<sup>−</sup> particle is \(${nuc(0, "-1", "e")}\) and yttrium has \(A = 90\), \(Z = 39\).`,
				R`${mk("B1")}\(${nuc(90, 38, "Sr")} \to ${nuc(90, 39, "Y")} + ${nuc(0, "-1", "e")} + ${NUBAR}\).`,
				R`${mk("B1 B1")}(b) A neutron (udd) becomes a proton (uud): a down quark changes to an up quark.`,
				R`${mk("B1")}(c) Before: \(-\tfrac13 e\). After: \(+\tfrac23 e - e + 0 = -\tfrac13 e\).`,
			],
			answer: "(b) d changes to u",
			note: "Leaving out the antineutrino is the usual way to lose the second mark.",
		},
		{
			level: "standard", title: "A decay chain", marks: 4,
			q: R`<p>Uranium-238, \(${nuc(238, 92, "U")}\), decays through a series of α and β<sup>−</sup> emissions to lead-206, \(${nuc(206, 82, "Pb")}\). Determine the number of each type of decay.</p>`,
			steps: [
				R`${mk("C1")}Only α emission changes the nucleon number: \(238 - 206 = 32\).`,
				R`${mk("A1")}\(32/4 = 8\) α decays.`,
				R`${mk("C1")}Eight α decays lower \(Z\) by 16, to \(92 - 16 = 76\).`,
				R`${mk("A1")}The final \(Z\) is 82, so there must be \(82 - 76 = 6\) β<sup>−</sup> decays.`,
			],
			answer: "8 α and 6 β<sup>−</sup>",
			note: "Always start with the nucleon number. Beta decay does not touch it.",
		},
		{
			level: "standard", title: "Finding the third quark", marks: 4,
			q: "<p>A baryon has zero charge. Two of its quarks are strange. (a) Determine the charge of the third quark. (b) State the possible flavours of the third quark. (c) State the charge of the antiparticle of this baryon and its composition in terms of the third quark, q.</p>",
			steps: [
				R`${mk("C1")}(a) \(2\left(-\tfrac13 e\right) + q = 0\).`,
				R`${mk("A1")}\(q = +\tfrac23 e\).`,
				R`${mk("B1")}(b) Up, charm or top.`,
				R`${mk("B1")}(c) Charge zero, made of \(\bar{\text{s}}\,\bar{\text{s}}\,\bar{\text{q}}\).`,
			],
			answer: R`(a) \(+\tfrac23 e\) (b) u, c or t (c) 0, two antistrange and one antiquark \(\bar{\text{q}}\)`,
			note: "The question asks for all possible flavours. Giving only “up” is incomplete.",
		},
		{
			level: "hard", title: "Charge-to-mass ratio", marks: 6,
			q: R`<p>(a) Calculate the ratio charge ÷ mass for an α-particle, taking its mass as 4.0 u. (b) Without further calculation, state the ratio for a \(${nuc(12, 6, "C")}\) nucleus, and explain your answer. (c) A nucleus of nucleon number 9 has a ratio of \(4.28\times10^{7}\ \text{C kg}^{-1}\). Determine its proton number.</p>`,
			steps: [
				R`${mk("C1")}(a) \(\dfrac{q}{m} = \dfrac{2\times1.60\times10^{-19}}{4.0\times1.66\times10^{-27}}\).`,
				R`${mk("A1")}\(= 4.8\times10^{7}\ \text{C kg}^{-1}\).`,
				R`${mk("B1")}(b) The same, because carbon-12 also has \(Z/A = \tfrac12\): three times the charge and three times the mass.`,
				R`${mk("C1")}(c) \(m = 9\times1.66\times10^{-27} = 1.494\times10^{-26}\ \text{kg}\).`,
				R`${mk("C1")}\(q = 4.28\times10^{7}\times1.494\times10^{-26} = 6.39\times10^{-19}\ \text{C}\).`,
				R`${mk("A1")}\(Z = \dfrac{6.39\times10^{-19}}{1.60\times10^{-19}} = 4\).`,
			],
			answer: R`(a) \(4.8\times10^{7}\) C kg<sup>−1</sup> (b) the same (c) 4`,
		},
		{
			level: "hard", title: "The recoiling nucleus", marks: 7,
			q: R`<p>A stationary americium-241 nucleus, \(${nuc(241, 95, "Am")}\), emits an α-particle at \(1.6\times10^{7}\ \text{m s}^{-1}\) and becomes a nucleus of neptunium (Np).</p>${fig(recoilFig, "", 50)}<p>(a) State the nucleon number and proton number of the neptunium nucleus. (b) Calculate its speed. (c) Calculate the ratio (kinetic energy of α) ÷ (kinetic energy of Np). (d) Explain why every α-particle from this decay has the same energy.</p>`,
			steps: [
				R`${mk("B1")}(a) \(A = 237\), \(Z = 93\).`,
				R`${mk("C1")}(b) The total momentum is zero: \(4\times1.6\times10^{7} = 237\,v\). The unit u cancels.`,
				R`${mk("A1")}\(v = 2.7\times10^{5}\ \text{m s}^{-1}\), in the opposite direction.`,
				R`${mk("C1")}(c) Equal momenta \(p\), and \(E_\text{K} = \dfrac{p^2}{2m}\), so the ratio is \(\dfrac{m_\text{Np}}{m_\alpha}\).`,
				R`${mk("A1")}\(= \dfrac{237}{4} = 59\).`,
				R`${mk("B1 B1")}(d) The same total energy is released each time, and it is shared between only two bodies. Conservation of momentum then fixes each share.`,
			],
			answer: R`(a) 237, 93 (b) \(2.7\times10^{5}\) m s<sup>−1</sup> (c) 59`,
			note: "The light particle takes nearly all the energy, even though the momenta are equal in size.",
		},
		{
			level: "hard", title: "Reading a beta spectrum", marks: 5,
			q: "<p>A source contains one type of nucleus that decays by β<sup>+</sup> emission. The emitted particles have kinetic energies from zero up to 0.96 MeV. (a) Name the β<sup>+</sup> particle and state how it compares with an electron. (b) Explain why the energies are not all the same. (c) One β<sup>+</sup> particle has kinetic energy 0.35 MeV. Estimate the energy of the other emitted particle, and state the assumption you make.</p>",
			steps: [
				R`${mk("B1")}(a) A positron. It has the same mass as an electron and the opposite charge (\(+e\)).`,
				R`${mk("B1")}(b) A neutrino is emitted as well.`,
				R`${mk("B1")}The fixed energy released is shared between the positron and the neutrino in varying proportions.`,
				R`${mk("A1")}(c) \(0.96 - 0.35 = 0.61\ \text{MeV}\).`,
				R`${mk("B1")}Assumption: the kinetic energy of the recoiling nucleus is negligible.`,
			],
			answer: "(c) 0.61 MeV",
		},
		{
			level: "critical", title: "How dense is a nucleus?", marks: 7,
			q: R`<p>A gold nucleus, \(${nuc(197, 79, "Au")}\), can be modelled as a sphere of radius \(7.0\times10^{-15}\ \text{m}\). The density of gold metal is \(1.93\times10^{4}\ \text{kg m}^{-3}\). (a) Estimate the density of the nucleus. (b) Calculate the ratio (density of nucleus) ÷ (density of metal). (c) Explain what the ratio suggests about the atom, and state the evidence for this from α-particle scattering.</p>`,
			steps: [
				R`${mk("C1")}(a) \(m = 197\times1.66\times10^{-27} = 3.27\times10^{-25}\ \text{kg}\).`,
				R`${mk("C1")}\(V = \tfrac43\pi(7.0\times10^{-15})^3 = 1.44\times10^{-42}\ \text{m}^3\).`,
				R`${mk("A1")}\(\rho = \dfrac{m}{V} = 2.3\times10^{17}\ \text{kg m}^{-3}\).`,
				R`${mk("A1")}(b) \(\dfrac{2.28\times10^{17}}{1.93\times10^{4}} = 1.2\times10^{13}\).`,
				R`${mk("B1 B1")}(c) Nearly all the mass is in the nucleus, which takes up a minute fraction of the volume. The atom is mostly empty space.`,
				R`${mk("B1")}Evidence: most α-particles pass straight through the foil or are deflected only slightly.`,
			],
			answer: R`(a) \(2.3\times10^{17}\) kg m<sup>−3</sup> (b) \(1.2\times10^{13}\)`,
			note: "A teaspoon (5 cm³) of nuclear matter would have a mass of about a million million kilograms.",
		},
		{
			level: "critical", title: "Decay of a strange particle", marks: 7,
			q: R`<p>A sigma-plus particle, \(\Sigma^+\), has quark composition uus. It can decay into a neutron and a particle X. (a) Show that the charge of the \(\Sigma^+\) is \(+e\). (b) Use charge conservation to find the charge of X. (c) X is a meson containing only up or down quarks or their antiquarks. Determine its composition. (d) State, for each of \(\Sigma^+\), the neutron and X, whether it is a baryon or a meson. (e) State which quark flavour is present before the decay but not after it.</p>`,
			steps: [
				R`${mk("B1")}(a) \(+\tfrac23 e + \tfrac23 e - \tfrac13 e = +e\).`,
				R`${mk("B1")}(b) The neutron has no charge, so X has charge \(+e\).`,
				R`${mk("C1 A1")}(c) A meson is a quark and an antiquark. Only \(\text{u}\bar{\text{d}}\) works: \(+\tfrac23 e + \tfrac13 e = +e\).`,
				R`${mk("B1 B1")}(d) \(\Sigma^+\) and the neutron are baryons (three quarks). X is a meson.`,
				R`${mk("B1")}(e) Strange.`,
			],
			answer: R`(b) \(+e\) (c) \(\text{u}\bar{\text{d}}\) (d) baryon, baryon, meson (e) strange`,
			note: R`Test the other options: \(\text{u}\bar{\text{u}}\) and \(\text{d}\bar{\text{d}}\) are neutral, and \(\text{d}\bar{\text{u}}\) has charge \(-e\). You do not need to know the \(\Sigma^+\) beforehand. The question gives you everything.`,
		},
	],

	exam: {
		intro: "<p>Much of this topic is recall, so the marks are there for students who know the exact words. Structured questions often combine a decay equation, quark compositions and one calculation on charge, mass, momentum or energy.</p>",
		patterns: [
			["Describe the results of the α-scattering experiment, or what they show", "Pair each observation with its conclusion. Use “most” and “very small proportion”."],
			["Complete a decay equation", "Balance the top row, then the bottom row. Add the neutrino or antineutrino."],
			["Explain the continuous range of β energies", "Fixed energy, shared with an (anti)neutrino, in varying proportions."],
			["Give the quark composition of a nucleon, or the change in β decay", "Proton uud, neutron udd. Name the decay as β<sup>−</sup> or β<sup>+</sup>."],
			["Find a possible quark composition from a charge", "Write the charge equation in thirds of <i>e</i>. Use an antiquark for a meson."],
			["Classify particles", "Quarks inside: hadron. Three: baryon. Quark and antiquark: meson. None: lepton."],
			["Compare two types of radiation", "Give charge, mass and composition for <b>both</b>."],
			["Recoil after a decay", "Momentum before is zero. Use nucleon numbers as masses."],
		],
		wording: [
			["State what is meant by isotopes", "Nuclei with the same number of protons but different numbers of neutrons."],
			["State what is meant by a fundamental particle", "A particle that cannot be divided into smaller particles (it has no internal structure)."],
			["State the quantities conserved in a decay", "Charge, nucleon number, momentum and mass–energy."],
			["Describe the nuclear model of the atom", "A very small nucleus of protons and neutrons, with electrons orbiting it."],
			["State one similarity and one difference between an electron and a positron", "Same mass; opposite charge."],
			["Explain how β energies suggest another particle", "The energy released is fixed but the β energies vary, so another particle must carry the rest."],
		],
		mistakes: [
			"Leaving the neutrino or antineutrino out of a β decay equation, or choosing the wrong one.",
			"Writing that the β<sup>−</sup> particle comes from the electron orbits. It comes from the nucleus.",
			"Mixing up nucleon, nucleus and neutron.",
			"Forgetting to include <i>e</i> in a charge, or giving a quark charge without its sign.",
			"Describing a meson as two quarks.",
			"Saying that nothing hits the nucleus because it is empty. The <b>atom</b> is mostly empty; the nucleus is extremely dense.",
			"Calling a proton fundamental.",
		],
	},

	practice: [
		{ level: "easy", q: R`State the number of protons and neutrons in \(${nuc(131, 53, "I")}\).`, a: "53 protons and 78 neutrons" },
		{ level: "easy", q: "State the quark composition of an antineutron and show that its charge is zero.", a: R`\(\bar{\text{u}}\bar{\text{d}}\bar{\text{d}}\): \(-\tfrac23+\tfrac13+\tfrac13 = 0\)` },
		{ level: "standard", q: R`Fluorine-18, \(${nuc(18, 9, "F")}\), decays to oxygen (O) by β<sup>+</sup> emission. Write the equation.`, a: R`\(${nuc(18, 9, "F")} \to ${nuc(18, 8, "O")} + ${nuc(0, "+1", "e")} + \nu\)` },
		{ level: "standard", q: "A nucleus emits one α-particle and then two β<sup>−</sup> particles. Compare the final nucleus with the original.", a: "Nucleon number is 4 less and proton number is unchanged (−2 + 2), so it is an isotope of the original element." },
		{ level: "standard", q: "Classify each as baryon, meson or lepton: antineutrino, neutron, positron, a particle made of c and anti-d.", a: "lepton, baryon, lepton, meson" },
		{ level: "hard", q: "A baryon has charge +2<i>e</i>. State what this tells you about its quarks, and give one possible composition.", a: R`Each quark must have charge \(+\tfrac23 e\), so all three are u, c or t, for example uuu.` },
		{ level: "hard", q: R`An α-particle has kinetic energy 5.3 MeV. Calculate its speed, taking its mass as 4.0 u. (1 MeV = \(1.60\times10^{-13}\) J.)`, a: R`\(v = \sqrt{\dfrac{2\times5.3\times1.60\times10^{-13}}{4.0\times1.66\times10^{-27}}} = 1.6\times10^{7}\ \text{m s}^{-1}\)` },
		{ level: "critical", q: R`Thorium-232, \(${nuc(232, 90, "Th")}\), decays in a series to a stable nucleus of lead (\(Z = 82\)), emitting 6 α-particles in total. Find the nucleon number of the lead nucleus and the number of β<sup>−</sup> particles emitted.`, a: R`\(A = 232 - 24 = 208\). \(Z\) falls to \(90 - 12 = 78\), so 4 β<sup>−</sup> particles are needed to reach 82.` },
		{ level: "critical", q: "In the scattering experiment, the gold foil is replaced by a foil of the same thickness made of a metal with a much smaller proton number and about the same number of atoms per unit volume. Suggest and explain the effect on the number of α-particles deflected through more than 90°.", a: "Fewer. Each nucleus has a smaller charge, so the repulsive force at a given distance is smaller and an α-particle must head even more directly at a nucleus to be turned back." },
	],

	recap: [
		"Most α-particles pass through: the atom is mostly empty. A very small proportion bounce back: the nucleus is tiny, massive and charged.",
		"Nucleon number, charge, momentum and mass–energy are conserved.",
		"α: 2 protons and 2 neutrons. β<sup>−</sup>: electron, with an antineutrino. β<sup>+</sup>: positron, with a neutrino. γ: electromagnetic radiation.",
		"α energies are discrete. β energies are continuous because the (anti)neutrino takes a varying share.",
		R`u, c, t have charge \(+\tfrac23 e\). d, s, b have charge \(-\tfrac13 e\). Antiquarks have the opposite sign.`,
		"Proton uud, neutron udd. β<sup>−</sup>: d to u. β<sup>+</sup>: u to d.",
		"Hadrons contain quarks: baryons three, mesons a quark and an antiquark. Leptons are fundamental.",
	],

	checks: [
		["quick Cu", 63 - 29, 34], ["electron mass in u", 9.11e-31 / u, 0.0005, 0.12], ["proton q", 2 / 3 + 2 / 3 - 1 / 3, 1], ["meson", -1 / 3 - 2 / 3, -1], ["beta q", 2 / 3 - 1, -1 / 3],
		["Ex1 n", 56 - 26, 30], ["Ex1 e", 26 - 2, 24], ["Ex2 A", 210 - 4, 206], ["Ex2 n", 206 - 82, 124], ["Ex4 a", (238 - 206) / 4, 8], ["Ex4 b", 82 - (92 - 16), 6], ["Ex5", 2 / 3, 2 * (1 / 3)],
		["Ex6 a", (2 * e) / (4 * u), 4.8e7], ["Ex6 b", (6 * e) / (12 * u), 4.8e7], ["Ex6 m", 9 * u, 1.494e-26], ["Ex6 q", 4.28e7 * 9 * u, 6.39e-19], ["Ex6 Z", (4.28e7 * 9 * u) / e, 4],
		["Ex7 v", (4 * 1.6e7) / 237, 2.7e5], ["Ex7 ratio", (0.5 * 4 * 1.6e7 ** 2) / (0.5 * 237 * ((4 * 1.6e7) / 237) ** 2), 59], ["Ex8", 0.96 - 0.35, 0.61],
		["Ex9 m", 197 * u, 3.27e-25], ["Ex9 V", (4 / 3) * Math.PI * 7e-15 ** 3, 1.44e-42], ["Ex9 rho", rho, 2.3e17, 0.02], ["Ex9 rho 3sf", rho, 2.28e17], ["Ex9 ratio", rho / 1.93e4, 1.2e13, 0.02], ["Ex9 teaspoon", rho * 5e-6, 1e12, 0.2],
		["Ex10", 2 / 3 + 1 / 3, 1], ["P1", 131 - 53, 78], ["P7", Math.sqrt((2 * 5.3 * 1.6e-13) / (4 * u)), 1.6e7], ["P8 A", 232 - 24, 208], ["P8 b", 82 - (90 - 12), 4],
	],
};
