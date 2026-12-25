import { arrow, C, circle, comp, def, derive, dim, dot, ellipse, experiment, fig, figs, key, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const h = 6.63e-34;
const c = 3.0e8;
const e = 1.6e-19;
const me = 9.11e-31;
const mp = 1.67e-27;

// ---------- figures ----------

/** Wavy photon arrow from (x1,y1) to (x2,y2); n = number of wiggles. */
const photon = (x1, y1, x2, y2, { c: col = C.purple, n = 5, amp = 5, w = 2 } = {}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / len;
	const uy = (y2 - y1) / len;
	const body = len - 14;
	const pts = Array.from({ length: 121 }, (_, i) => {
		const d = (body * i) / 120;
		const s = amp * Math.sin((2 * Math.PI * n * i) / 120);
		return [x1 + ux * d - uy * s, y1 + uy * d + ux * s];
	});
	return poly(pts, { c: col, w }) + arrow(x1 + ux * body, y1 + uy * body, x2, y2, { c: col, w, head: 9 });
};
const minus = (x, y, r = 8) => circle(x, y, r, { fill: C.fillBlue, c: C.blue }) + line(x - r * 0.5, y, x + r * 0.5, y, { c: C.blue, w: 1.8 });

const cover = svg(
	620, 190,
	rect(40, 140, 540, 34, { fill: C.fillGrey, c: C.grey }), T(310, 162, "clean metal surface"),
	photon(70, 30, 160, 134, { c: "#b91c1c", n: 4 }), T(66, 20, "red photon: too little energy", { a: "start", size: 13 }),
	photon(290, 30, 380, 134, { c: C.purple, n: 9 }), T(286, 20, "ultraviolet photon: enough energy", { a: "start", size: 13 }),
	minus(380, 128), arrow(388, 122, 470, 54, { c: C.blue, w: 2.4 }), minus(478, 47), T(494, 52, "photoelectron", { a: "start", c: C.blue }),
	minus(160, 128), T(176, 122, "electron stays put", { a: "start", c: C.blue }),
);

const packets = svg(
	420, 170,
	T(12, 26, "Wave picture: energy arrives as a continuous flow", { a: "start" }),
	poly(Array.from({ length: 301 }, (_, i) => [20 + i * 1.25, 56 + 14 * Math.sin(i / 7.5)]), { c: C.blue, w: 2.2 }),
	T(12, 108, "Photon picture: energy arrives in separate packets", { a: "start" }),
	[0, 1, 2, 3].map((i) => photon(24 + i * 96, 138, 24 + i * 96 + 72, 138, { n: 4, amp: 7 })),
);

const momentum = svg(
	440, 170,
	T(110, 20, "absorbed", { b: true }), rect(186, 36, 12, 110, { fill: C.ink }), photon(60, 80, 184, 80), M(110, 58, R`p`), T(110, 132, "change in momentum = p"),
	T(330, 20, "reflected", { b: true }), rect(406, 36, 12, 110, { fill: C.fillBlue }), photon(280, 72, 404, 72), M(330, 50, R`p`), photon(404, 104, 280, 104), M(266, 104, R`p`), T(322, 140, "change in momentum = 2p"),
);

const electroscope = (() => {
	const one = (x0, uv) => [
		rect(x0 + 20, 60, 100, 8, { fill: C.fillGrey }), line(x0 + 70, 68, x0 + 70, 150, { w: 3 }),
		rect(x0 + 30, 96, 80, 90, { r: 6, c: C.grey, w: 1.4 }),
		uv ? line(x0 + 70, 118, x0 + 74, 164, { c: "#b58900", w: 3 }) : line(x0 + 70, 118, x0 + 98, 158, { c: "#b58900", w: 3 }),
		photon(x0 + 128, 8, x0 + 82, 56, { c: uv ? C.purple : "#b91c1c", n: uv ? 7 : 3 }),
		T(x0 + 70, 204, uv ? "leaf falls" : "leaf stays up"),
		T(x0 + 136, 22, uv ? "ultraviolet" : "bright visible", { a: "start", size: 12.5 }),
	];
	return svg(460, 212, one(0, false), one(230, true), T(6, 54, "zinc plate", { a: "start", size: 12.5 }), minus(34, 78, 5), minus(48, 78, 5), minus(110, 78, 5), arrow(266, 58, 250, 32, { c: C.blue, w: 1.6, head: 7 }), minus(247, 25, 5), arrow(292, 58, 286, 28, { c: C.blue, w: 1.6, head: 7 }), minus(285, 20, 5));
})();

const well = (() => {
	const y0 = 150; // electron at surface level
	const top = 86; // just free
	return svg(
		440, 200,
		rect(30, y0, 170, 34, { fill: C.fillGrey, c: C.grey }), T(115, y0 + 22, "metal"),
		line(30, top, 420, top, { dash: true, c: C.grey }), T(412, top + 18, "just free, no kinetic energy", { a: "end", size: 12.5 }),
		dot(150, y0, 5, C.blue),
		arrow(150, y0 - 4, 150, 30, { c: C.purple, w: 2.6 }), M(138, 54, "hf", { a: "end", c: C.purple }),
		arrow(230, y0, 230, top + 1, { c: C.orange, w: 2.4 }), M(242, 122, R`\Phi`, { a: "start", c: C.orange }),
		arrow(230, top - 1, 230, 30, { c: C.blue, w: 2.4 }), M(242, 56, R`\tfrac12 m v_{\max}^2`, { a: "start", c: C.blue }),
		line(150, 30, 230, 30, { c: C.light, dash: true, w: 1.2 }), line(200, y0, 260, y0, { c: C.grey, w: 1.2 }),
	);
})();

const phi1 = 3.4; // 10^-19 J
const phi2 = 5.4;
const Emax = (phi) => (f) => 6.63e-34 * f * 1e14 * 1e19 - phi;
const ekGraph = plot({
	w: 440, h: 270, x: [0, 14], y: [-6, 6], left: 60, xl: R`f\,/\,10^{14}\,\text{Hz}`, yl: R`E_{\max}\,/\,10^{-19}\,\text{J}`, xt: [2, 6, 10, 12], yt: [-4, -2, 2, 4],
	curves: [
		{ f: Emax(phi1), from: phi1 / 6.63 * 10, to: 13.6, c: C.blue }, { f: Emax(phi1), from: 0, to: (phi1 / 6.63) * 10, c: C.blue, dash: true, w: 1.6 },
		{ f: Emax(phi2), from: (phi2 / 6.63) * 10, to: 13.6, c: C.orange }, { f: Emax(phi2), from: 0, to: (phi2 / 6.63) * 10, c: C.orange, dash: true, w: 1.6 },
	],
	points: [{ at: [(phi1 / 6.63) * 10, 0], c: C.blue }, { at: [(phi2 / 6.63) * 10, 0], c: C.orange }],
	texts: [{ at: [8.5, 3.6], s: "metal 1", c: C.blue, a: "middle" }, { at: [13.4, 2.0], s: "metal 2", c: C.orange, a: "middle" }, { at: [6.3, -4.6], s: "gradient of both lines = h", a: "start" }, { at: [6.3, -5.7], s: "vertical intercept = −Φ", a: "start" }],
});

const iv = (() => {
	const cur = (sat) => (V) => (V < -1.5 ? 0 : sat * (1 - Math.exp(-(V + 1.5) * 1.5)));
	return plot({
		w: 420, h: 240, x: [-3, 5], y: [0, 5], xl: R`\text{p.d. } V`, yl: R`\text{photocurrent}`, xt: [[-1.5, "-V_s"]], yt: [], ylDx: 9,
		curves: [{ f: cur(2), c: C.blue }, { f: cur(4), c: C.orange }],
		texts: [{ at: [3.6, 2.35], s: "intensity I", c: C.blue }, { at: [3.6, 4.35], s: "intensity 2I", c: C.orange }],
	});
})();

const photocell = svg(
	400, 230,
	ellipse(200, 62, 104, 40, { fill: "#fff", c: C.grey }), line(134, 40, 134, 84, { w: 4, c: C.orange }), line(266, 40, 266, 84, { w: 4 }),
	line(134, 62, 50, 62), line(266, 62, 350, 62), T(200, 118, "vacuum", { size: 12.5, c: C.grey }),
	photon(212, 8, 140, 52, { n: 6 }), arrow(142, 72, 196, 72, { c: C.blue, w: 1.8, head: 7 }), M(210, 72, "e^-", { c: C.blue }),
	T(104, 30, "emitter", { a: "end", size: 12.5, c: C.orange }), T(298, 30, "collector", { a: "start", size: 12.5 }),
	comp("ammeter", 50, 62, 50, 190), line(50, 190, 130, 190), comp("resistor", 130, 190, 270, 190), line(270, 190, 270, 212), line(270, 212, 130, 212), comp("battery", 130, 212, 270, 212), line(130, 212, 130, 190),
	line(350, 62, 350, 156), line(350, 156, 200, 156), arrow(200, 156, 200, 181, { w: 1.8, head: 8 }), T(264, 146, "sliding contact sets the p.d.", { size: 12 }),
);

const eTube = svg(
	460, 210,
	path("M40,70H250C300,10,380,10,404,60V150C380,200,300,200,250,140H40Z", { c: C.grey, fill: "#fbfcfc" }),
	rect(56, 92, 14, 26, { fill: C.fillOrange, c: C.orange }), T(84, 62, "hot filament", { size: 12.5 }),
	rect(120, 82, 6, 16, { fill: C.ink }), rect(120, 112, 6, 16, { fill: C.ink }), T(122, 158, "anode", { size: 12.5 }),
	line(72, 105, 206, 105, { c: C.blue, w: 2.4 }), arrow(150, 105, 180, 105, { c: C.blue }), line(208, 84, 208, 126, { w: 4, c: C.teal }), T(210, 158, "graphite", { size: 12.5 }),
	line(210, 105, 402, 105, { c: C.blue, w: 1.2 }), line(210, 105, 399, 66, { c: C.blue, w: 1.4 }), line(210, 105, 399, 144, { c: C.blue, w: 1.4 }),
	line(404, 60, 404, 150, { w: 4, c: C.purple }), T(414, 58, "screen", { a: "start", size: 12.5 }), T(150, 186, "evacuated tube", { size: 12.5, c: C.grey }),
);

const rings = (() => {
	const one = (x, k, lab) => [circle(x, 78, 66, { fill: "#12302c", c: C.ink }), ...[9, 6.5, 4].map((w, i) => circle(x, 78, [6, 26, 45][i] * k, { c: ["#e6fff6", "#7fe0bd", "#4fb593"][i], w: w * 0.75, fill: i ? "none" : "#e6fff6" })), T(x, 166, lab)];
	return svg(360, 176, one(90, 1, "lower accelerating p.d."), one(270, 0.68, "higher accelerating p.d."));
})();

const levels = [[1, -13.6], [2, -3.4], [3, -1.51], [4, -0.85], [5, -0.54]];
const hLevels = (() => {
	const y = { 1: 250, 2: 160, 3: 104, 4: 72, 5: 50, inf: 22 };
	const out = [];
	for (const [n, E] of levels) {
		out.push(line(90, y[n], 400, y[n], { w: 2 }), M(80, y[n], `n=${n}`, { a: "end", size: 13 }), T(410, y[n] + 4, `${E.toFixed(2).replace("-", "−")} eV`, { a: "start", size: 12.5 }));
	}
	out.push(line(90, y.inf, 400, y.inf, { w: 1.6, dash: true, c: C.grey }), T(410, y.inf + 4, "0 (ionised)", { a: "start", size: 12.5 }));
	const cols = ["#c81e1e", "#0e7490", "#4338ca"];
	[3, 4, 5].forEach((n, i) => out.push(arrow(240 + i * 46, y[n], 240 + i * 46, y[2] - 1, { c: cols[i], w: 2.2 })));
	[2, 3].forEach((n, i) => out.push(arrow(130 + i * 46, y[n], 130 + i * 46, y[1] - 1, { c: C.purple, w: 2.2 })));
	out.push(T(244, 212, "to n = 1: ultraviolet", { a: "start", size: 12.5, c: C.purple }), T(286, 182, "to n = 2: visible", { size: 12.5 }));
	return svg(480, 268, out);
})();

const lam = (dE) => ((h * c) / (dE * e)) * 1e9;
const spectra = (() => {
	const X = (nm) => 70 + ((nm - 400) / 300) * 380;
	const lines = [[656, "#e11d1d"], [486, "#22b8d6"], [434, "#6a5cff"], [410, "#9a5cff"]];
	const grad = `<defs><linearGradient id="rb"><stop offset="0" stop-color="#7a3cff"/><stop offset=".2" stop-color="#3b5bff"/><stop offset=".33" stop-color="#18b6d6"/><stop offset=".45" stop-color="#2bb24c"/><stop offset=".62" stop-color="#e8d21d"/><stop offset=".73" stop-color="#f08a1a"/><stop offset="1" stop-color="#d11919"/></linearGradient></defs>`;
	return svg(
		480, 190, grad,
		T(70, 18, "Emission: bright lines on a dark background", { a: "start" }), rect(70, 26, 380, 40, { fill: "#101820", c: "#101820" }), lines.map(([n, col]) => line(X(n), 27, X(n), 65, { c: col, w: 2.6 })),
		T(70, 96, "Absorption: dark lines at the same wavelengths", { a: "start" }), `<rect x="70" y="104" width="380" height="40" fill="url(#rb)"/>`, lines.map(([n]) => line(X(n), 105, X(n), 143, { c: "#101820", w: 2.6 })),
		lines.map(([n]) => T(X(n) + (n === 410 ? -4 : n === 434 ? 5 : 0), 162, String(n), { size: 12 })), T(260, 184, "wavelength / nm", { size: 12.5 }),
	);
})();

const gasTube = svg(
	510, 190,
	rect(16, 62, 44, 36, { fill: C.fillGrey }), T(38, 118, "white light", { size: 12.5 }), arrow(62, 80, 164, 80, { w: 2.4 }),
	rect(168, 48, 96, 64, { r: 12, fill: C.fillPurple, c: C.purple }), T(216, 84, "cool gas"), arrow(268, 80, 380, 80, { w: 2.4 }), T(388, 74, "white light with", { a: "start", size: 12.5 }), T(388, 90, "dark lines", { a: "start", size: 12.5 }),
	arrow(200, 46, 168, 14, { c: C.purple }), arrow(232, 46, 264, 14, { c: C.purple }), arrow(200, 114, 168, 146, { c: C.purple }), arrow(232, 114, 264, 146, { c: C.purple }),
	T(216, 176, "absorbed photons are re-emitted in all directions", { size: 12.5, c: C.purple }),
);

export default {
	num: 22,
	code: "A2",
	name: "Quantum physics",
	papers: "Paper 4",
	hook: "Light that arrives in lumps, electrons that behave like waves, and atoms that glow in only a few exact colours. Three puzzles with one small constant behind them all.",
	cover,
	learn: [
		"explain what a photon is and calculate its energy and momentum",
		"move between joules and electronvolts without slipping",
		"explain the photoelectric effect and use Einstein's equation",
		"describe the evidence for wave behaviour of particles and use the de Broglie wavelength",
		"explain line spectra using discrete energy levels",
	],
	need: [R`The wave equation \(c = f\lambda\) and the electromagnetic spectrum (topic 7)`, "Diffraction and interference (topic 8)", "Momentum, kinetic energy, and work done on a charge moved through a p.d."],

	body: R`
<h2>Light comes in packets</h2>
<p>By 1900 the wave model of light looked unbeatable: it explained diffraction, interference and polarisation. Then experiments appeared that it could not explain at all. The way out was to accept that electromagnetic radiation also has a <b>particulate nature</b>: it is emitted and absorbed in separate packets called <b>photons</b>.</p>
${fig(packets, "Same light, two models. The photon model is needed whenever light exchanges energy with matter.", 62)}
${def("Photon", "<p>A <b>quantum</b> (packet) of energy of <b>electromagnetic radiation</b>.</p><p>Both halves carry a mark. “A particle of light” is not enough.</p>")}
<p>The energy of one photon depends only on the frequency of the radiation:</p>
\[ E = hf = \frac{hc}{\lambda} \]
<p>Here \(h = 6.63\times10^{-34}\ \text{J s}\) is the Planck constant. High frequency means short wavelength means <b>more</b> energy per photon.</p>
<h3>The electronvolt</h3>
<p>Photon energies in joules are awkwardly tiny, so we use a smaller unit. One <b>electronvolt</b> is the energy transferred when an electron moves through a potential difference of 1 V.</p>
\[ 1\ \text{eV} = 1.60\times10^{-19}\ \text{J} \]
${table(
	["Radiation", "Typical wavelength", "Photon energy / J", "Photon energy / eV"],
	[
		["Microwave", "3.0 cm", R`\(6.6\times10^{-24}\)`, R`\(4.1\times10^{-5}\)`],
		["Red light", "700 nm", R`\(2.8\times10^{-19}\)`, "1.8"],
		["Violet light", "400 nm", R`\(5.0\times10^{-19}\)`, "3.1"],
		["Ultraviolet", "200 nm", R`\(9.9\times10^{-19}\)`, "6.2"],
		["X-ray", "0.10 nm", R`\(2.0\times10^{-15}\)`, R`\(1.2\times10^{4}\)`],
	],
)}
${trap("Joules or electronvolts, never both", R`<p>To go from eV to J, <b>multiply</b> by \(1.60\times10^{-19}\). To go from J to eV, <b>divide</b>. Before using \(E = hf\) or \(\tfrac12 mv^2\) with SI constants, every energy must be in joules.</p>`)}
<h3>Counting photons</h3>
<p>The power of a beam is (number of photons per second) × (energy of each photon). So</p>
\[ \text{number per unit time} = \frac{P}{hf} = \frac{P\lambda}{hc} \]
${key("Frequency and intensity do different jobs", "<p><b>Frequency</b> fixes the energy of each photon. <b>Intensity</b>, for a given frequency, fixes how many photons arrive each second. Keep these two apart and most of this topic falls into place.</p>")}
${quick("A blue laser and a red laser have the same power. Which emits more photons each second?", "The red one. Each red photon carries less energy, so more are needed for the same power.")}

<h2>Photons have momentum</h2>
<p>A photon has no rest mass, yet it carries momentum:</p>
\[ p = \frac{E}{c} \qquad\text{and, since } E = \frac{hc}{\lambda},\qquad p = \frac{h}{\lambda} \]
<p>So light pushes on whatever it hits. Force is the rate of change of momentum, so what matters is how much each photon's momentum changes.</p>
${fig(momentum, "A reflected photon transfers twice the momentum of an absorbed one, just as a ball that bounces back does.", 66)}
${derive("Force from a beam of power P at normal incidence", [
	R`Let \(n\) photons arrive each second, each with energy \(E\). Then \(P = nE\).`,
	R`Each absorbed photon loses momentum \(p = E/c\).`,
	R`Force = momentum change per second \(= n \times \dfrac{E}{c} = \dfrac{P}{c}\) if all the photons are absorbed.`,
	R`If all are reflected straight back, each one changes by \(2p\), so \(F = \dfrac{2P}{c}\).`,
])}
<p>For a 1 mW laser pointer that is about \(3\times10^{-12}\ \text{N}\): real, but you will not feel it.</p>

<h2>The photoelectric effect</h2>
${def("Photoelectric effect", "<p>The emission of <b>electrons</b> from a metal surface when <b>electromagnetic radiation</b> is incident on it. The emitted electrons are called photoelectrons.</p>")}
${fig(electroscope, "A negatively charged zinc plate on a gold-leaf electroscope. Visible light does nothing, however bright. Ultraviolet makes the leaf fall at once, because electrons are leaving the plate.", 66)}
<h3>What a wave model cannot explain</h3>
${table(
	["What is observed", "Why waves fail", "Why photons work"],
	[
		["No emission below a certain frequency, however intense the light", "A strong wave should deliver enough energy eventually", "Each photon has too little energy, and an electron absorbs only one"],
		["Emission starts immediately, even in dim light", "Energy spread over the surface would take time to build up", "One photon gives all its energy to one electron in one go"],
		["Maximum kinetic energy depends on frequency, not intensity", "A bigger wave should throw electrons out faster", "Intensity changes the number of photons, not the energy of each"],
		["Photocurrent is proportional to intensity", "No problem here: waves can explain this one too", "More photons per second release more electrons per second"],
	],
)}
<h3>Work function and threshold</h3>
${def("Work function energy Φ", "<p>The <b>minimum</b> energy needed to remove an electron from the <b>surface</b> of the metal.</p>")}
${def("Threshold frequency and threshold wavelength", R`<p>Threshold frequency \(f_0\): the <b>minimum</b> frequency of electromagnetic radiation that causes electrons to be emitted from the surface.</p><p>Threshold wavelength \(\lambda_0\): the <b>maximum</b> wavelength that does so.</p>`)}
\[ \Phi = hf_0 = \frac{hc}{\lambda_0} \]
<h3>Einstein's equation</h3>
<p>It is just conservation of energy for one photon and one electron. The photon pays the exit fee \(\Phi\), and the electron keeps the change as kinetic energy.</p>
\[ hf = \Phi + \tfrac12 mv_{\max}^2 \]
${fig(well, "Why the equation says maximum: electrons deeper in the metal use up extra energy getting to the surface, so they leave with less.", 62)}
${story("A drinks machine that takes one coin", "<p>A drink costs $3 and the machine accepts only one coin per drink, with no saving up. A thousand $1 coins get you nothing. One $5 coin gets you a drink and $2 change. Photon energy is the coin, work function is the price, and kinetic energy is the change.</p>")}
<h3>The graph examiners love</h3>
<p>Rearranged, \(E_{\max} = hf - \Phi\). Compare with \(y = mx + c\).</p>
${fig(ekGraph, R`Maximum kinetic energy against frequency for two metals. The lines are parallel because the gradient is \(h\) for every metal. The horizontal intercept is the threshold frequency. The dashed parts are extrapolations: no electrons are emitted there.`, 68)}
<h3>Measuring the maximum kinetic energy</h3>
${figs([
	[photocell, "The collector is made negative, so it repels the photoelectrons."],
	[iv, "Doubling the intensity doubles the current but leaves the stopping p.d. unchanged."],
])}
<p>Increase the reverse p.d. until even the fastest electrons are turned back and the current just reaches zero. At this <b>stopping potential</b> \(V_s\) all their kinetic energy has gone into work done against the field: \(eV_s = \tfrac12 mv_{\max}^2\).</p>
${trap("What happens if the frequency rises but the power stays the same?", "<p>Each photon now carries more energy, so <b>fewer</b> photons arrive each second. Maximum kinetic energy goes up and the photocurrent goes <b>down</b> (if the same fraction of photons release electrons).</p>")}
${quick(R`Light of photon energy 4.0 eV falls on a metal with work function energy 2.5 eV. What are the maximum kinetic energy and the stopping potential?`, "1.5 eV and 1.5 V.")}

<h2>Wave–particle duality</h2>
<p>If waves can act like particles, can particles act like waves? In 1924 Louis de Broglie suggested that they can.</p>
${def("De Broglie wavelength", "<p>The wavelength associated with a <b>moving particle</b>.</p>")}
\[ \lambda = \frac{h}{p} = \frac{h}{mv} \]
<h3>The evidence: electron diffraction</h3>
${fig(eTube, "Electrons are accelerated, then pass through a thin layer of graphite. The spacing between carbon atoms is similar to the electrons' wavelength, so the crystal acts as a diffraction grating.", 70)}
<p>The screen shows a bright centre surrounded by <b>concentric rings</b>. Particles travelling in straight lines would give a single spot. Bright and dark rings are an interference pattern, and diffraction and interference are wave behaviour. So moving electrons behave as waves.</p>
${fig(rings, "Raising the accelerating p.d. pulls the rings closer together.", 52)}
${derive("Wavelength of an electron accelerated through a p.d. V", [
	R`The work done on the electron becomes kinetic energy: \(eV = \tfrac12 mv^2\).`,
	R`Since \(p = mv\), kinetic energy is \(\dfrac{p^2}{2m}\). So \(p = \sqrt{2meV}\).`,
	R`Then \(\lambda = \dfrac{h}{p} = \dfrac{h}{\sqrt{2meV}}\).`,
	"A larger V gives greater momentum, so a shorter wavelength, so smaller diffraction angles and closer rings.",
])}
${table(
	["Evidence for…", "Electromagnetic radiation", "Electrons"],
	[
		["wave nature", "diffraction, interference", "electron diffraction"],
		["particle nature", "photoelectric effect", "deflection in fields, having mass and charge"],
	],
)}
<h3>Why you do not diffract through a doorway</h3>
<p>A 60 kg student walking at 1.5 m s<sup>−1</sup> has a de Broglie wavelength of about \(7\times10^{-36}\ \text{m}\). Diffraction is only noticeable when the gap is similar in size to the wavelength, and no gap is remotely that small.</p>
${trap("Electron diffraction is not the photoelectric effect", "<p>The photoelectric effect shows that <b>waves behave as particles</b>. Electron diffraction shows that <b>particles behave as waves</b>. If a question names one and asks what it shows, say which thing is behaving as which.</p>")}
${quick("An electron and a proton move at the same speed. Which has the longer de Broglie wavelength?", R`The electron: it has less mass, so less momentum, and \(\lambda = h/p\).`)}

<h2>Energy levels and line spectra</h2>
<p>Heat a solid and it glows with every colour. Pass a current through a tube of low-pressure hydrogen and you see only a few sharp colours. That is direct evidence about what goes on inside atoms.</p>
<p>In an <b>isolated atom</b>, an electron can have only certain <b>discrete energy levels</b>. The lowest is the <b>ground state</b>. The energies are negative because the electron is bound: energy must be supplied to remove it, and zero is the energy of an electron that has just escaped.</p>
${fig(hLevels, "Energy levels of hydrogen (spacing not to scale). Each downward arrow is one spectral line.", 66)}
<p>When an electron falls from a higher level \(E_1\) to a lower level \(E_2\), the atom emits <b>one photon</b> that carries away exactly the difference:</p>
\[ hf = E_1 - E_2 \]
${key("From lines to levels: the chain of reasoning", "<ol><li>Each spectral line has one frequency, so its photons all have one energy.</li><li>One photon is emitted when one electron moves between two levels.</li><li>Photon energy equals the difference between the levels.</li><li>Only certain frequencies appear, so only certain energy differences exist.</li><li>So the energy levels themselves must be discrete.</li></ol><p>Write any three of these clearly for a three-mark answer, and always say <b>which</b> energy you mean.</p>")}
<h3>Emission and absorption spectra</h3>
${fig(spectra, "The visible lines of hydrogen. The emission and absorption lines match exactly, because the same energy differences are involved.", 74)}
<p><b>Emission spectrum:</b> electrons in a hot or electrically excited gas are raised to higher levels, then fall back, emitting photons of particular energies.</p>
<p><b>Absorption spectrum:</b> white light passes through a cooler gas. Photons whose energy exactly matches a gap between levels are absorbed and lift electrons to higher levels. The electrons soon fall back and re-emit photons, but in <b>all directions</b>, so very little of that wavelength continues forwards. The result is dark lines on a continuous spectrum.</p>
${fig(gasTube, "Why the lines look dark: the light is not destroyed, it is redirected.", 66)}
${trap("Photons must match exactly", "<p>A photon with slightly too much energy is not absorbed with some left over. It must match a gap exactly. The exception is a photon with enough energy to ionise the atom: the freed electron can carry away any surplus as kinetic energy.</p>")}
${quick(R`Which hydrogen transition gives the shorter wavelength: \(n=3\to n=2\) or \(n=2\to n=1\)?`, R`\(n=2\to n=1\). The energy difference (10.2 eV) is larger than 1.89 eV, so the photon has a higher frequency.`)}
`,

	formulas: [
		{ tex: R`E = hf`, says: "Energy of one photon", where: R`\(E\) in J, \(f\) in Hz, \(h = 6.63\times10^{-34}\ \text{J s}\)`, given: false },
		{ tex: R`E = \frac{hc}{\lambda}`, says: "The same, using wavelength", where: R`\(\lambda\) in m, \(c = 3.00\times10^{8}\ \text{m s}^{-1}\)`, given: false },
		{ tex: R`p = \frac{E}{c}`, says: "Momentum of a photon", where: R`\(p\) in N s (or kg m s<sup>−1</sup>)`, given: false },
		{ tex: R`hf = \Phi + \tfrac12 mv_{\max}^2`, says: "Photon energy = work function energy + maximum kinetic energy", where: "every term in J", given: false },
		{ tex: R`\Phi = hf_0`, says: "Work function energy from threshold frequency", where: R`\(f_0\) in Hz`, given: false },
		{ tex: R`\lambda = \frac{h}{p}`, says: "De Broglie wavelength of a moving particle", where: R`\(p = mv\) in N s`, given: false },
		{ tex: R`hf = E_1 - E_2`, says: "Photon energy = difference between energy levels", where: "both levels in J", given: false },
		{ tex: R`eV = \tfrac12 mv^2`, says: "Kinetic energy gained through a p.d.", where: R`charge \(e = 1.60\times10^{-19}\ \text{C}\)`, given: false },
	],

	examples: [
		{
			level: "easy", title: "One photon of green light", marks: 3,
			q: "<p>A laser emits light of wavelength 532 nm. Calculate the energy of one photon (a) in joules and (b) in electronvolts.</p>",
			steps: [
				R`${mk("C1")}\(E = \dfrac{hc}{\lambda} = \dfrac{6.63\times10^{-34}\times3.00\times10^{8}}{532\times10^{-9}}\).`,
				R`${mk("A1")}\(E = 3.74\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}Divide by \(1.60\times10^{-19}\): \(E = 2.34\ \text{eV}\).`,
			],
			answer: R`(a) \(3.74\times10^{-19}\ \text{J}\) (b) 2.34 eV`,
			note: "Handy sense check: visible photons have energies of roughly 2 to 3 eV.",
		},
		{
			level: "easy", title: "A slow neutron", marks: 2,
			q: R`<p>Calculate the de Broglie wavelength of a neutron of mass \(1.67\times10^{-27}\ \text{kg}\) moving at \(2.2\times10^{3}\ \text{m s}^{-1}\).</p>`,
			steps: [
				R`${mk("C1")}\(\lambda = \dfrac{h}{mv} = \dfrac{6.63\times10^{-34}}{1.67\times10^{-27}\times2.2\times10^{3}}\).`,
				R`${mk("A1")}\(\lambda = 1.8\times10^{-10}\ \text{m}\).`,
			],
			answer: R`\(1.8\times10^{-10}\ \text{m}\)`,
			note: "That is about the spacing of atoms in a crystal, which is why neutron beams are used to study crystal structure.",
		},
		{
			level: "standard", title: "Will it emit?", marks: 4,
			q: "<p>The work function energy of zinc is 4.3 eV. (a) Calculate the threshold wavelength for zinc. (b) Explain whether radiation of wavelength 365 nm causes emission of electrons from zinc.</p>",
			steps: [
				R`${mk("C1")}\(\Phi = 4.3\times1.60\times10^{-19} = 6.88\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}\(\lambda_0 = \dfrac{hc}{\Phi} = \dfrac{1.989\times10^{-25}}{6.88\times10^{-19}} = 2.9\times10^{-7}\ \text{m}\).`,
				R`${mk("B1")}(b) 365 nm is longer than the threshold wavelength of 290 nm, so each photon has less energy than the work function energy.`,
				R`${mk("B1")}An electron absorbs only one photon, so no electrons are emitted, whatever the intensity.`,
			],
			answer: "(a) 290 nm (b) no emission",
		},
		{
			level: "standard", title: "Fastest photoelectron", marks: 4,
			q: "<p>Light of wavelength 420 nm is incident on caesium, which has a work function energy of 2.1 eV. Calculate the maximum speed of the emitted electrons.</p>",
			steps: [
				R`${mk("C1")}Photon energy \(= \dfrac{hc}{\lambda} = \dfrac{1.989\times10^{-25}}{420\times10^{-9}} = 4.74\times10^{-19}\ \text{J}\).`,
				R`${mk("C1")}Work function energy \(= 2.1\times1.60\times10^{-19} = 3.36\times10^{-19}\ \text{J}\).`,
				R`${mk("C1")}\(\tfrac12 mv^2 = 4.74\times10^{-19} - 3.36\times10^{-19} = 1.38\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}\(v = \sqrt{\dfrac{2\times1.38\times10^{-19}}{9.11\times10^{-31}}} = 5.5\times10^{5}\ \text{m s}^{-1}\).`,
			],
			answer: R`\(5.5\times10^{5}\ \text{m s}^{-1}\)`,
			note: "Subtract the energies first, then take the square root. Taking square roots term by term is a frequent algebra slip.",
		},
		{
			level: "standard", title: "A violet line in hydrogen", marks: 5,
			q: "<p>Two energy levels of the hydrogen atom are −0.54 eV and −3.40 eV. (a) Calculate the wavelength of the photon emitted when an electron moves between them. (b) Another hydrogen atom has its electron in the −3.40 eV level. The next levels up are −1.51 eV and −0.85 eV. Explain whether it can absorb a photon of energy 2.00 eV.</p>",
			steps: [
				R`${mk("C1")}\(\Delta E = -0.54 - (-3.40) = 2.86\ \text{eV}\).`,
				R`${mk("C1")}\(\Delta E = 2.86\times1.60\times10^{-19} = 4.58\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}\(\lambda = \dfrac{1.989\times10^{-25}}{4.58\times10^{-19}} = 4.35\times10^{-7}\ \text{m}\).`,
				R`${mk("B1")}(b) Absorption needs a photon energy equal to the difference between two levels: 1.89 eV or 2.55 eV here.`,
				R`${mk("B1")}2.00 eV would take the electron to −1.40 eV, where there is no level, so the photon is not absorbed.`,
			],
			answer: "(a) 435 nm (b) no",
		},
		{
			level: "hard", title: "Laser on a mirror", marks: 6,
			q: "<p>A laser beam of power 5.0 mW and wavelength 650 nm is incident normally on a mirror that reflects all the light. Calculate (a) the number of photons hitting the mirror each second, (b) the momentum of each photon and (c) the force on the mirror.</p>",
			steps: [
				R`${mk("C1")}Energy per photon \(= \dfrac{1.989\times10^{-25}}{650\times10^{-9}} = 3.06\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}Number per second \(= \dfrac{5.0\times10^{-3}}{3.06\times10^{-19}} = 1.63\times10^{16}\ \text{s}^{-1}\).`,
				R`${mk("C1 A1")}(b) \(p = \dfrac{E}{c} = \dfrac{3.06\times10^{-19}}{3.00\times10^{8}} = 1.02\times10^{-27}\ \text{N s}\).`,
				R`${mk("C1")}(c) Each photon reverses, so its change in momentum is \(2p\). Force \(= 1.63\times10^{16}\times2\times1.02\times10^{-27}\).`,
				R`${mk("A1")}\(F = 3.3\times10^{-11}\ \text{N}\).`,
			],
			answer: R`(a) \(1.6\times10^{16}\ \text{s}^{-1}\) (b) \(1.0\times10^{-27}\ \text{N s}\) (c) \(3.3\times10^{-11}\ \text{N}\)`,
			note: R`Check: \(F = 2P/c = 0.010/(3.00\times10^{8}) = 3.3\times10^{-11}\ \text{N}\).`,
		},
		{
			level: "hard", title: "Finding h from two readings", marks: 6,
			q: R`<p>In a photoelectric experiment, the maximum kinetic energy of the electrons is \(1.2\times10^{-19}\ \text{J}\) at a frequency of \(7.0\times10^{14}\ \text{Hz}\) and \(3.2\times10^{-19}\ \text{J}\) at \(10.0\times10^{14}\ \text{Hz}\). Use these data to determine (a) a value for the Planck constant, (b) the work function energy and (c) the threshold frequency.</p>`,
			steps: [
				R`${mk("C1")}\(E_{\max} = hf - \Phi\), so \(h\) is the gradient of a graph of \(E_{\max}\) against \(f\).`,
				R`${mk("A1")}\(h = \dfrac{(3.2-1.2)\times10^{-19}}{(10.0-7.0)\times10^{14}} = 6.7\times10^{-34}\ \text{J s}\).`,
				R`${mk("C1")}(b) \(\Phi = hf - E_{\max} = (6.67\times10^{-34})(7.0\times10^{14}) - 1.2\times10^{-19}\).`,
				R`${mk("A1")}\(\Phi = 3.5\times10^{-19}\ \text{J}\).`,
				R`${mk("C1 A1")}(c) \(f_0 = \dfrac{\Phi}{h} = \dfrac{3.47\times10^{-19}}{6.67\times10^{-34}} = 5.2\times10^{14}\ \text{Hz}\).`,
			],
			answer: R`(a) \(6.7\times10^{-34}\ \text{J s}\) (b) \(3.5\times10^{-19}\ \text{J}\) (c) \(5.2\times10^{14}\ \text{Hz}\)`,
			note: "“Use these data” means do not quote 6.63 from the data page. That would lose the marks in (a).",
		},
		{
			level: "hard", title: "Four times the voltage", marks: 6,
			q: "<p>Electrons are accelerated from rest through a p.d. of 2.5 kV and pass through a thin graphite film to a fluorescent screen, where rings are seen. (a) Calculate the de Broglie wavelength of the electrons. (b) The p.d. is increased to 10 kV. State the new wavelength, and explain how the pattern changes.</p>",
			steps: [
				R`${mk("C1")}\(eV = \tfrac12 mv^2\): \(v = \sqrt{\dfrac{2\times1.60\times10^{-19}\times2500}{9.11\times10^{-31}}} = 2.96\times10^{7}\ \text{m s}^{-1}\).`,
				R`${mk("C1")}\(\lambda = \dfrac{h}{mv} = \dfrac{6.63\times10^{-34}}{9.11\times10^{-31}\times2.96\times10^{7}}\).`,
				R`${mk("A1")}\(\lambda = 2.5\times10^{-11}\ \text{m}\).`,
				R`${mk("B1")}(b) \(\lambda \propto \dfrac{1}{\sqrt V}\). Four times the p.d. halves the wavelength: \(1.2\times10^{-11}\ \text{m}\).`,
				R`${mk("B1")}The electrons have greater momentum, so a shorter de Broglie wavelength.`,
				R`${mk("B1")}The angles of diffraction are smaller, so the rings are closer together.`,
			],
			answer: R`(a) \(2.5\times10^{-11}\ \text{m}\) (b) \(1.2\times10^{-11}\ \text{m}\); rings closer together`,
		},
		{
			level: "critical", title: "Inside a photocell", marks: 9,
			q: "<p>Ultraviolet radiation of wavelength 280 nm and power 2.0 mW falls on a metal of work function energy 3.7 eV. On average, 1 photon in every 500 releases an electron. (a) Calculate the photocurrent. (b) Calculate the maximum kinetic energy of the photoelectrons. (c) The frequency is doubled while the power is unchanged. Assume the same fraction of photons release electrons. State and explain the effect on the photocurrent and on the maximum kinetic energy.</p>",
			steps: [
				R`${mk("C1")}Photon energy \(= \dfrac{1.989\times10^{-25}}{280\times10^{-9}} = 7.10\times10^{-19}\ \text{J}\).`,
				R`${mk("C1")}Photons per second \(= \dfrac{2.0\times10^{-3}}{7.10\times10^{-19}} = 2.82\times10^{15}\). Electrons per second \(= \dfrac{2.82\times10^{15}}{500} = 5.63\times10^{12}\).`,
				R`${mk("A1")}Current \(= 5.63\times10^{12}\times1.60\times10^{-19} = 9.0\times10^{-7}\ \text{A}\).`,
				R`${mk("C1 A1")}(b) \(E_{\max} = 7.10\times10^{-19} - (3.7\times1.60\times10^{-19}) = 1.2\times10^{-19}\ \text{J}\).`,
				R`${mk("B1 B1")}(c) Each photon has twice the energy, so at the same power half as many arrive each second. The photocurrent halves.`,
				R`${mk("B1 B1")}Photon energy doubles but the work function energy is unchanged, so \(E_{\max}\) becomes \(14.2\times10^{-19} - 5.92\times10^{-19} = 8.3\times10^{-19}\ \text{J}\): much more than double.`,
			],
			answer: R`(a) \(9.0\times10^{-7}\ \text{A}\) (b) \(1.2\times10^{-19}\ \text{J}\) (c) current halves; maximum kinetic energy rises to \(8.3\times10^{-19}\ \text{J}\)`,
		},
		{
			level: "critical", title: "How many lines?", marks: 7,
			q: "<p>The energy levels of hydrogen for <i>n</i> = 1 to <i>n</i> = 4 are −13.60 eV, −3.40 eV, −1.51 eV and −0.85 eV. Hydrogen atoms in the ground state absorb photons of energy 12.75 eV. (a) State the level the electrons reach. (b) Determine the number of different wavelengths that may then be emitted. (c) Calculate the longest and the shortest of these wavelengths. (d) State the region of the spectrum of the longest.</p>",
			steps: [
				R`${mk("A1")}\(-13.60 + 12.75 = -0.85\ \text{eV}\), so the electrons reach \(n = 4\).`,
				R`${mk("B1")}(b) Electrons can fall in one step or several. Possible jumps: 4→3, 4→2, 4→1, 3→2, 3→1, 2→1. That is 6 wavelengths.`,
				R`${mk("C1")}(c) Longest wavelength means smallest energy difference: 4→3, \(\Delta E = 1.51 - 0.85 = 0.66\ \text{eV} = 1.06\times10^{-19}\ \text{J}\).`,
				R`${mk("A1")}\(\lambda = \dfrac{1.989\times10^{-25}}{1.056\times10^{-19}} = 1.9\times10^{-6}\ \text{m}\).`,
				R`${mk("C1 A1")}Shortest is 4→1: \(\lambda = \dfrac{1.989\times10^{-25}}{12.75\times1.60\times10^{-19}} = 9.75\times10^{-8}\ \text{m}\).`,
				R`${mk("B1")}(d) \(1.9\times10^{-6}\ \text{m}\) is longer than 700 nm: infrared.`,
			],
			answer: R`(a) \(n=4\) (b) 6 (c) \(1.9\times10^{-6}\ \text{m}\) and \(9.75\times10^{-8}\ \text{m}\) (d) infrared`,
		},
	],

	exam: {
		intro: "<p>Quantum physics is examined in Paper 4. A question usually opens with a short definition (photon, photoelectric effect, threshold frequency, de Broglie wavelength), moves into calculation, and includes an “explain” part. It is often joined to X-ray production, electron–positron annihilation, or redshifted spectra, so expect to carry these ideas into topics 24 and 25.</p>",
		patterns: [
			["State what is meant by a photon / the photoelectric effect / the de Broglie wavelength", "Learn the exact wording below. Two-mark definitions have two separate parts."],
			["Number of photons per second from a laser of given power", "Power ÷ energy of one photon. Convert mW to W."],
			["Force or pressure of a light beam", "Force = photons per second × change in momentum. Decide first: absorbed (<i>p</i>) or reflected (2<i>p</i>)."],
			[R`Interpret or sketch a graph of \(E_{\max}\) or stopping potential against frequency`, "Gradient gives <i>h</i> (or <i>h</i>/<i>e</i>), intercepts give threshold frequency and work function energy. A new metal gives a parallel line."],
			["Explain what changes when frequency or intensity is altered", "Treat photon energy and number of photons as two separate sentences."],
			["Electron diffraction: what happens to the rings if the p.d. increases?", "Momentum up, wavelength down, rings closer."],
			["Explain how line spectra show discrete energy levels", "Link line → photon energy → difference in levels → discrete levels."],
		],
		wording: [
			["State what is meant by a photon", "A quantum (packet) of energy of electromagnetic radiation."],
			["State what is meant by work function energy", "The minimum energy required for an electron to leave the surface of the metal."],
			["Explain why there is a threshold frequency", "Photons are packets of energy that depends on frequency; an electron can absorb only a single photon; emission is only possible if the photon energy is at least the work function energy."],
			["Explain why intensity does not change maximum kinetic energy", "Intensity determines the number of photons per unit time, not the energy of each photon."],
			["Explain what electron diffraction shows", "Diffraction (or interference) is characteristic of wave behaviour, so moving electrons behave like waves."],
			["Explain dark lines in an absorption spectrum", "A photon is absorbed and an electron is excited. The photon energy equals the difference between two energy levels, which corresponds to a single wavelength. The electron de-excites and emits a photon in any direction."],
		],
		mistakes: [
			"Writing “energy” without saying whose. The March 2026 examiner report asked for clarity: photon energy, energy of the electron, or difference between levels.",
			"Answering a spectral lines question with threshold frequency and the photoelectric effect. Different phenomenon.",
			"Leaving work function in eV while the photon energy is in J.",
			"Saying higher intensity gives photons more energy. It gives more photons.",
			"Forgetting the minus signs when subtracting energy levels, or giving a negative photon energy.",
			"Using the threshold <i>frequency</i> as a maximum. Threshold frequency is a minimum, threshold wavelength is a maximum.",
		],
	},

	practice: [
		{ level: "easy", q: "Calculate the energy, in keV, of an X-ray photon of wavelength 0.15 nm.", a: R`\(E = 1.989\times10^{-25}/(1.5\times10^{-10}) = 1.33\times10^{-15}\ \text{J} = 8.3\ \text{keV}\)` },
		{ level: "easy", q: "Calculate the momentum of a photon of wavelength 500 nm.", a: R`\(p = h/\lambda = 1.33\times10^{-27}\ \text{N s}\)` },
		{ level: "standard", q: "A radio station broadcasts at 100 MHz with a power of 2.0 kW. Calculate the number of photons it emits each second.", a: R`\(E = 6.63\times10^{-26}\ \text{J}\); number \(= 3.0\times10^{28}\ \text{s}^{-1}\)` },
		{ level: "standard", q: R`A metal has a work function energy of \(3.0\times10^{-19}\ \text{J}\). Calculate its threshold frequency.`, a: R`\(f_0 = \Phi/h = 4.5\times10^{14}\ \text{Hz}\)` },
		{ level: "standard", q: "White light passes through cool sodium vapour. Explain why a dark line is seen in the yellow part of the spectrum.", a: "Photons whose energy equals the difference between two sodium energy levels are absorbed, exciting electrons. This energy corresponds to one wavelength (yellow). The electrons fall back and re-emit photons in all directions, so little of this wavelength continues forwards." },
		{ level: "hard", q: "The stopping potential for photoelectrons from a metal of work function energy 2.3 eV is 1.5 V. Calculate the wavelength of the incident radiation.", a: R`Photon energy \(= 2.3 + 1.5 = 3.8\ \text{eV} = 6.08\times10^{-19}\ \text{J}\); \(\lambda = 3.3\times10^{-7}\ \text{m}\)` },
		{ level: "hard", q: "A proton and an electron have the same kinetic energy. Determine the ratio (wavelength of electron) ÷ (wavelength of proton).", a: R`\(p = \sqrt{2mE}\), so \(\lambda \propto 1/\sqrt m\). Ratio \(= \sqrt{1.67\times10^{-27}/9.11\times10^{-31}} = 43\)` },
		{ level: "critical", q: R`Calculate the p.d. through which electrons must be accelerated from rest for their de Broglie wavelength to be \(1.0\times10^{-10}\ \text{m}\).`, a: R`\(p = 6.63\times10^{-24}\ \text{N s}\); \(E = p^2/2m = 2.41\times10^{-17}\ \text{J}\); \(V = E/e = 150\ \text{V}\)` },
		{ level: "critical", q: "A spacecraft of total mass 4.0 kg has a perfectly reflecting sail of area 800 m<sup>2</sup> facing the Sun. The intensity of sunlight is 1400 W m<sup>−2</sup>. Calculate the acceleration due to the sunlight.", a: R`\(F = 2IA/c = 7.5\times10^{-3}\ \text{N}\); \(a = 1.9\times10^{-3}\ \text{m s}^{-2}\)` },
	],

	recap: [
		R`A photon is a quantum of energy of electromagnetic radiation: \(E = hf = hc/\lambda\), \(p = E/c\).`,
		"Frequency sets the energy of each photon. Intensity sets how many arrive.",
		R`Photoelectric effect: one photon, one electron, \(hf = \Phi + \tfrac12 mv_{\max}^2\). It shows the particle nature of light.`,
		R`Graph of \(E_{\max}\) against \(f\): gradient \(h\), horizontal intercept \(f_0\), vertical intercept \(-\Phi\).`,
		R`Electron diffraction shows the wave nature of particles: \(\lambda = h/p\). Higher p.d., shorter wavelength, closer rings.`,
		R`Line spectra show discrete energy levels: \(hf = E_1 - E_2\).`,
	],

	checks: [
		["table microwave J", (h * c) / 0.03, 6.6e-24], ["table microwave eV", (h * c) / 0.03 / e, 4.1e-5, 0.02],
		["table red J", (h * c) / 700e-9, 2.8e-19, 0.02], ["table red eV", (h * c) / 700e-9 / e, 1.8, 0.02],
		["table violet J", (h * c) / 400e-9, 5.0e-19], ["table violet eV", (h * c) / 400e-9 / e, 3.1],
		["table uv", (h * c) / 200e-9, 9.9e-19], ["table uv eV", (h * c) / 200e-9 / e, 6.2],
		["table x J", (h * c) / 1e-10, 2.0e-15], ["table x eV", (h * c) / 1e-10 / e, 1.2e4, 0.04],
		["pointer force", 1e-3 / c, 3e-12, 0.12], ["student", h / (60 * 1.5), 7e-36, 0.06],
		["spectrum 656", lam(3.4 - 1.51), 656, 0.005], ["spectrum 486", lam(3.4 - 0.85), 486, 0.005], ["spectrum 434", lam(3.4 - 0.54), 434, 0.005],
		["n2-n1", 13.6 - 3.4, 10.2], ["n3-n2", 3.4 - 1.51, 1.89],
		["Ex1 J", (h * c) / 532e-9, 3.74e-19], ["Ex1 eV", (h * c) / 532e-9 / e, 2.34],
		["Ex2", h / (mp * 2200), 1.8e-10],
		["Ex3", (h * c) / (4.3 * e), 2.9e-7],
		["Ex4 E", (h * c) / 420e-9, 4.74e-19], ["Ex4 K", (h * c) / 420e-9 - 2.1 * e, 1.38e-19], ["Ex4 v", Math.sqrt((2 * ((h * c) / 420e-9 - 2.1 * e)) / me), 5.5e5],
		["Ex5", (h * c) / (2.86 * e), 4.35e-7],
		["Ex6 E", (h * c) / 650e-9, 3.06e-19], ["Ex6 n", 5e-3 / ((h * c) / 650e-9), 1.63e16], ["Ex6 p", h / 650e-9, 1.02e-27], ["Ex6 F", 0.01 / c, 3.3e-11, 0.02],
		["Ex7 h", 2e-19 / 3e14, 6.7e-34], ["Ex7 phi", (2 / 3) * 1e-33 * 7e14 - 1.2e-19, 3.47e-19], ["Ex7 f0", ((2 / 3) * 1e-33 * 7e14 - 1.2e-19) / ((2 / 3) * 1e-33), 5.2e14],
		["Ex8 v", Math.sqrt((2 * e * 2500) / me), 2.96e7], ["Ex8 l", h / Math.sqrt(2 * me * e * 2500), 2.5e-11, 0.02], ["Ex8 l2", h / Math.sqrt(2 * me * e * 1e4), 1.2e-11, 0.03],
		["Ex9 E", (h * c) / 280e-9, 7.1e-19], ["Ex9 rate", 2e-3 / ((h * c) / 280e-9), 2.82e15], ["Ex9 I", (2e-3 / ((h * c) / 280e-9) / 500) * e, 9.0e-7], ["Ex9 K", (h * c) / 280e-9 - 3.7 * e, 1.2e-19, 0.02], ["Ex9 K2", (2 * h * c) / 280e-9 - 3.7 * e, 8.3e-19],
		["Ex10 long", (h * c) / (0.66 * e), 1.9e-6, 0.02], ["Ex10 short", (h * c) / (12.75 * e), 9.75e-8],
		["P1", (h * c) / 1.5e-10 / e / 1000, 8.3], ["P2", h / 5e-7, 1.33e-27], ["P3", 2000 / (h * 1e8), 3.0e28, 0.02], ["P4", 3e-19 / h, 4.5e14],
		["P6", (h * c) / (3.8 * e), 3.3e-7], ["P7", Math.sqrt(mp / me), 43], ["P8 E", (h / 1e-10) ** 2 / (2 * me), 2.41e-17], ["P8", (h / 1e-10) ** 2 / (2 * me) / e, 150],
		["P9 F", (2 * 1400 * 800) / c, 7.5e-3], ["P9 a", (2 * 1400 * 800) / c / 4, 1.9e-3, 0.02],
	],
};
