import { arc, arrow, C, circle, curve, def, derive, dim, dot, ellipse, experiment, fig, figs, key, law, line, M, mk, path, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;
const TAU = 2 * Math.PI;

// ---------- figures ----------

const cover = svg(
	610, 170,
	line(20, 88, 590, 88, { c: C.light, w: 1.4 }),
	curve((x) => 88 - 48 * Math.sin((TAU * (x - 40)) / 200), 40, 560, { c: C.teal, w: 3 }),
	...Array.from({ length: 14 }, (_, i) => { const x = 40 + i * 40; return dot(x, 88 - 48 * Math.sin((TAU * (x - 40)) / 200), 4.5, i === 6 ? C.orange : C.ink); }),
	dim(90, 24, 290, 24, R`\lambda`), dim(490, 88, 490, 40, "A", { dx: 13, dy: 2 }),
	arrow(500, 152, 580, 152, { c: C.blue, w: 2.4 }), T(490, 156, "energy travels", { a: "end", c: C.blue }),
	line(280, 40, 280, 136, { c: C.orange, w: 1, dash: true }), arrow(264, 60, 264, 38, { c: C.orange }), arrow(264, 114, 264, 136, { c: C.orange }), T(272, 156, "each particle only moves up and down", { a: "end", c: C.orange, size: 12.5 }),
);

const xFig = plot({
	w: 330, h: 230, x: [0, 1.6], y: [-3, 3], xl: R`\text{distance}\,/\,\text{m}`, yl: R`\text{displacement}\,/\,\text{cm}`, xt: [0.2, 0.6, 1.0, 1.4], yt: [-2, 2],
	curves: [{ f: (x) => 2 * Math.sin((TAU * x) / 0.8) }], arrows: [{ from: [0.6, -2.5], to: [1.4, -2.5], both: true }],
	lines: [{ from: [0.6, -2], to: [0.6, -2.7] }, { from: [1.4, -2], to: [1.4, -2.7] }], texts: [{ at: [1.0, -2.95], m: R`\lambda` }],
});
const tFig = plot({
	w: 330, h: 230, x: [0, 8], y: [-3, 3], xl: R`\text{time}\,/\,\text{ms}`, yl: R`\text{displacement}\,/\,\text{cm}`, xt: [1, 3, 5, 7], yt: [-2, 2],
	curves: [{ f: (x) => 2 * Math.sin((TAU * x) / 4), c: C.orange }], arrows: [{ from: [3, -2.5], to: [7, -2.5], both: true }],
	lines: [{ from: [3, -2], to: [3, -2.7] }, { from: [7, -2], to: [7, -2.7] }], texts: [{ at: [5, -2.95], m: "T" }],
});

const phaseFig = (() => {
	const f = (d) => (x) => 70 - 40 * Math.sin((TAU * (x - 40 - d)) / 160);
	return svg(
		440, 150,
		line(30, 70, 420, 70, { c: C.grey, w: 1.2 }), curve(f(0), 40, 400, { c: C.blue, w: 2.4 }), curve(f(40), 40, 400, { c: C.orange, w: 2.4, dash: true }),
		line(240, 30, 240, 122, { c: C.grey, w: 1, dash: true }), line(280, 30, 280, 122, { c: C.grey, w: 1, dash: true }), dim(240, 122, 280, 122, "x", { dy: 13 }), dim(80, 18, 240, 18, R`\lambda`, { dy: -9 }),
		T(330, 24, "wave 1", { a: "start", c: C.blue }), T(360, 128, "wave 2", { a: "start", c: C.orange }),
	);
})();

const directionFig = (() => {
	const f = (d) => (x) => 78 - 40 * Math.sin((TAU * (x - 40 - d)) / 180);
	const now = f(0);
	const next = f(20);
	const pts = [[60, "P"], [130, "Q"]];
	return svg(
		440, 150,
		line(30, 78, 420, 78, { c: C.grey, w: 1 }), curve(now, 40, 400, { c: C.blue, w: 2.4 }), curve(next, 40, 400, { c: C.light, w: 2.2, dash: true }),
		...pts.map(([x, n]) => [dot(x, now(x), 4.5), arrow(x, now(x), x, now(x) + Math.sign(next(x) - now(x)) * 30, { c: C.orange })]),
		T(46, 44, "P"), T(118, 100, "Q"), arrow(290, 18, 360, 18, { c: C.blue }), T(280, 22, "wave moves right", { a: "end", c: C.blue }), T(400, 140, "dashed: a moment later", { a: "end", c: C.grey, size: 12.5 }),
	);
})();

// Longitudinal: particle rest positions displaced by A sin
const lonShift = (x) => 9 * Math.sin((TAU * (x - 40)) / 160);
const compareFig = (() => {
	const p = [];
	p.push(T(30, 16, "transverse", { a: "start", b: true }));
	p.push(curve((x) => 52 - 20 * Math.sin((TAU * (x - 40)) / 160), 40, 440, { c: C.light, w: 1.4 }));
	for (let x = 40; x <= 440; x += 10) {
		p.push(dot(x, 52 - 20 * Math.sin((TAU * (x - 40)) / 160), 2.8, C.blue));
	}
	p.push(arrow(476, 50, 476, 24, { c: C.orange, head: 8 }), arrow(476, 54, 476, 80, { c: C.orange, head: 8 }));
	p.push(T(30, 112, "longitudinal", { a: "start", b: true }));
	for (let x = 40; x <= 440; x += 8) {
		p.push(line(x + lonShift(x) * 1.6, 128, x + lonShift(x) * 1.6, 164, { c: C.blue, w: 1.8 }));
	}
	p.push(arrow(474, 146, 450, 146, { c: C.orange, head: 8 }), arrow(478, 146, 502, 146, { c: C.orange, head: 8 }));
	// compressions where shift' most negative: (x-40)/160 = 0.5 + n
	for (const n of [0, 1]) {
		p.push(T(120 + n * 160, 182, "C", { b: true }), T(200 + n * 160, 182, "R", { b: true }));
	}
	p.push(dim(120, 196, 280, 196, R`\lambda`, { dy: 13 }), arrow(320, 208, 440, 208, { c: C.ink }), T(312, 212, "energy", { a: "end" }));
	return svg(510, 222, p);
})();

const lonGraph = (() => {
	const p = [T(12, 14, "particles", { a: "start", size: 12, c: C.grey }), T(12, 78, "graph", { a: "start", size: 12, c: C.grey })];
	for (let i = 0; i <= 16; i++) {
		const x = 70 + i * 20;
		const d = 14 * Math.sin((TAU * i) / 8);
		p.push(line(x, 26, x, 42, { c: C.light, w: 1.2 }), circle(x + d, 34, 4, { fill: C.fillBlue, c: C.blue, w: 1.4 }));
	}
	p.push(line(60, 110, 410, 110, { c: C.grey, w: 1.2 }), curve((x) => 110 - 30 * Math.sin((TAU * (x - 70)) / 160), 70, 390, { c: C.orange, w: 2.4 }));
	p.push(line(150, 46, 150, 150, { c: C.grey, w: 1, dash: true }), line(310, 46, 310, 150, { c: C.grey, w: 1, dash: true }), line(230, 46, 230, 150, { c: C.grey, w: 1, dash: true }));
	p.push(T(150, 164, "compression"), T(310, 164, "compression"), T(230, 164, "rarefaction"));
	return svg(430, 172, p);
})();

const croFig = (() => {
	const x0 = 70; const y0 = 16; const s = 24;
	const p = [rect(x0 - 14, y0 - 10, 10 * s + 28, 8 * s + 20, { fill: C.fillGrey, r: 10 }), rect(x0, y0, 10 * s, 8 * s, { fill: "#fff", c: C.grey, w: 1 })];
	for (let i = 1; i < 10; i++) p.push(line(x0 + i * s, y0, x0 + i * s, y0 + 8 * s, { c: "#c9d3d6", w: i === 5 ? 1.6 : 0.8 }));
	for (let i = 1; i < 8; i++) p.push(line(x0, y0 + i * s, x0 + 10 * s, y0 + i * s, { c: "#c9d3d6", w: i === 4 ? 1.6 : 0.8 }));
	p.push(curve((x) => y0 + 4 * s - 3 * s * Math.sin((TAU * (x - x0)) / (4 * s)), x0, x0 + 10 * s, { c: C.teal, w: 2.6 }));
	const X = x0 + 10 * s + 30;
	p.push(T(X, 50, "time-base: 0.50 ms per division", { a: "start" }), T(X, 70, "y-gain: 2.0 V per division", { a: "start" }), T(X, 112, "one cycle = 4 divisions", { a: "start", c: C.orange }), T(X, 132, "amplitude = 3 divisions", { a: "start", c: C.orange }));
	p.push(dim(x0 + s, y0 + 8 * s + 22, x0 + 5 * s, y0 + 8 * s + 22, R`4\ \text{div}`, { dy: 12 }), line(x0 + s, y0 + s, x0 + s, y0 + 8 * s + 24, { c: C.orange, w: 1, dash: true }), line(x0 + 5 * s, y0 + s, x0 + 5 * s, y0 + 8 * s + 24, { c: C.orange, w: 1, dash: true }));
	return svg(530, 250, p);
})();

const intensityFig = (() => {
	const cy = 140;
	const p = [dot(50, cy, 7, C.orange), T(50, cy + 28, "source")];
	for (const a of [-20, -7, 7, 20]) p.push(line(50, cy, 50 + 330 * Math.cos(rad(a)), cy - 330 * Math.sin(rad(a)), { c: C.orange, w: 1.2 }));
	for (const [r, n, i] of [[110, "r", "I"], [220, "2r", R`\tfrac14 I`], [330, "3r", R`\tfrac19 I`]]) {
		const x = 50 + r * Math.cos(rad(20));
		const h = r * Math.sin(rad(20));
		p.push(path(`M${x} ${cy - h}A${r} ${r} 0 0 1 ${x} ${cy + h}`, { c: C.blue, w: 2.4 }), M(x - 2, cy - h - 16, i, { c: C.blue }), M(x - 2, cy + h + 15, n));
	}
	return svg(410, 280, p);
})();

const dopplerFig = (() => {
	// Source speed is 0.65 of the wave speed, exaggerated so the bunching is easy to see.
	const p = [];
	for (let n = 1; n <= 5; n++) p.push(circle(345 - n * 15, 122, n * 23, { c: C.blue, w: 1.6 }));
	p.push(dot(345, 122, 6, C.orange), arrow(353, 122, 392, 122, { c: C.orange, w: 2.6 }), T(418, 28, "moving source", { a: "start", c: C.orange }), line(414, 30, 349, 114, { c: C.orange, w: 1 }));
	p.push(T(424, 110, "observer in front", { a: "start", b: true }), T(424, 128, "shorter wavelength", { a: "start" }), T(424, 146, "higher frequency", { a: "start" }));
	p.push(T(140, 110, "observer behind", { a: "end", b: true }), T(140, 128, "longer wavelength", { a: "end" }), T(140, 146, "lower frequency", { a: "end" }));
	return svg(560, 244, p);
})();

const spectrumFig = (() => {
	// log10(lambda) from +3 (left) to -13 (right)
	const X = (e) => 20 + ((3 - e) / 16) * 560;
	const B = [["radio", 3, -1, C.fillGrey], ["micro", -1, -3, C.fillBlue], ["infrared", -3, -6.15, C.fillOrange], ["", -6.15, -6.4, C.teal], ["ultraviolet", -6.4, -8, C.fillPurple], ["X-ray", -8, -10.5, C.fillBlue], [R`gamma`, -10.5, -13, C.fillGrey]];
	const p = B.map(([, a, b, c]) => rect(X(a), 40, X(b) - X(a), 44, { fill: c, w: 1, r: 0 }));
	for (const [n, a, b] of B) if (n) p.push(T((X(a) + X(b)) / 2, 67, n, { size: n === "ultraviolet" ? 11 : 13 }));
	p.push(T(X(-6.28), 20, "visible: 400 to 700 nm", { c: C.teal }), line(X(-6.28), 26, X(-6.28), 39, { c: C.teal, w: 1.4 }));
	for (let e = 3; e >= -13; e -= 2) p.push(line(X(e), 84, X(e), 91, { w: 1.2 }), M(X(e), 104, `10^{${e}}`, { size: 12 }));
	p.push(T(300, 130, "wavelength in free space / m"), arrow(430, 126, 580, 126, { c: C.grey }), T(505, 146, "higher frequency", { c: C.grey, size: 12.5 }));
	return svg(600, 152, p);
})();

const polarFig = (() => {
	const f = (x, a) => [ellipse(x, 90, 22, 52, { fill: C.fillBlue, c: C.blue }), line(x - 18 * Math.sin(rad(a)), 90 - 46 * Math.cos(rad(a)), x + 18 * Math.sin(rad(a)), 90 + 46 * Math.cos(rad(a)), { c: C.blue, w: 1.6, dash: true })];
	const p = [line(20, 90, 560, 90, { c: C.light, w: 1.4 })];
	for (const a of [0, 45, 90, 135]) p.push(arrow(60, 90, 60 + 28 * Math.cos(rad(a)), 90 - 28 * Math.sin(rad(a)), { head: 7, w: 1.6 }), arrow(60, 90, 60 - 28 * Math.cos(rad(a)), 90 + 28 * Math.sin(rad(a)), { head: 7, w: 1.6 }));
	p.push(f(180, 0), arrow(285, 90, 285, 52, { c: C.orange, both: false }), arrow(285, 90, 285, 128, { c: C.orange }), f(390, 60));
	p.push(arrow(500, 90, 478, 77, { c: C.orange, head: 7 }), arrow(500, 90, 522, 103, { c: C.orange, head: 7 }));
	p.push(T(60, 150, "unpolarised"), T(180, 164, "filter 1"), T(285, 150, "plane polarised"), T(390, 164, "filter 2, turned"), T(500, 150, "weaker, new plane"));
	p.push(M(285, 32, "I_0"), M(500, 56, R`I_0\cos^2\theta`));
	return svg(580, 172, p);
})();

const malusFig = plot({
	w: 440, h: 230, x: [0, 360], y: [0, 1.1], xl: R`\theta\,/\,^\circ`, yl: "I", xt: [90, 180, 270, 360], yt: [[0.5, R`\tfrac12 I_0`], [1, "I_0"]], grid: true,
	curves: [{ f: (x) => Math.cos(rad(x)) ** 2 }],
});

const componentFig = svg(
	330, 170,
	arrow(110, 140, 110, 30, { c: C.orange, w: 2.6 }), line(110, 140, 110 + 90, 140 - 104, { c: C.blue, w: 1.4, dash: true }),
	arrow(110, 140, 110 + 110 * Math.cos(rad(40.87)) * Math.sin(rad(40.87)), 140 - 110 * Math.cos(rad(40.87)) * Math.cos(rad(40.87)), { c: C.blue, w: 2.8 }),
	line(110, 30, 110 + 110 * Math.cos(rad(40.87)) * Math.sin(rad(40.87)), 140 - 110 * Math.cos(rad(40.87)) ** 2, { c: C.grey, w: 1.2, dash: true }),
	arc(110, 140, 34, 90, 49, R`\theta`), M(96, 80, "A_0", { a: "end", c: C.orange }), M(170, 108, R`A_0\cos\theta`, { a: "start", c: C.blue }), T(206, 32, "transmission axis", { a: "start", c: C.blue, size: 12.5 }),
);

const ex1Cro = (() => {
	const x0 = 20; const y0 = 10; const s = 26;
	const p = [rect(x0, y0, 10 * s, 8 * s, { fill: "#fff", c: C.grey, w: 1.4 })];
	for (let i = 1; i < 10; i++) p.push(line(x0 + i * s, y0, x0 + i * s, y0 + 8 * s, { c: "#c9d3d6", w: 0.9 }));
	for (let i = 1; i < 8; i++) p.push(line(x0, y0 + i * s, x0 + 10 * s, y0 + i * s, { c: "#c9d3d6", w: 0.9 }));
	p.push(curve((x) => y0 + 4 * s - 3 * s * Math.sin((TAU * (x - x0)) / (5 * s)), x0, x0 + 10 * s, { c: C.teal, w: 2.6 }));
	return svg(300, 228, p);
})();

const ex9Fig = plot({
	w: 430, h: 230, x: [0, 0.4], y: [-4, 4], xl: R`x\,/\,\text{m}`, yl: R`y\,/\,\text{mm}`, xt: [0.05, 0.15, 0.25, 0.35], yt: [-3, 3],
	curves: [{ f: (x) => 3 * Math.sin((TAU * x) / 0.2) }, { f: (x) => 3 * Math.sin((TAU * (x - 0.03)) / 0.2), c: C.orange, dash: true }],
	texts: [{ at: [0.055, 3.6], s: "t = 0", c: C.blue, size: 12.5 }, { at: [0.105, 3.6], s: "later", c: C.orange, size: 12.5 }], points: [{ at: [0.2, 0], c: C.ink, label: R`\text{P}`, dx: -16, dy: 14 }],
});

const ov = (fs, vs, v = 340) => (fs * v) / (v - vs);

export default {
	num: 7,
	code: "AS",
	name: "Waves",
	papers: "Papers 1 and 2",
	hook: "Light from a star, a guitar note, a ripple on a pond: energy on the move, with nothing carried along except the disturbance itself.",
	cover,
	learn: [
		"describe wave motion and use all of its vocabulary precisely",
		"read frequency and amplitude from an oscilloscope trace",
		"derive and use the wave equation",
		"link intensity to power, area and amplitude",
		"compare transverse and longitudinal waves, in words and on graphs",
		"calculate Doppler shifts for a moving source of sound",
		"recall the electromagnetic spectrum and apply Malus's law",
	],
	need: ["Sine graphs, and angles in degrees and radians", "Power as energy per unit time (topic 5)", "Powers of ten and prefixes from pico to tera (topic 1)"],

	body: R`
<h2>What a wave is</h2>
${story("The stadium wave", "<p>When a crowd does the wave, a pulse races round the stadium, yet nobody leaves their seat. Each person stands and sits. What travels is the <b>pattern</b>, and the energy. The people are the medium.</p>")}
<p>You can see the same thing in the lab. Flick a <b>rope</b> and a hump runs along it while each bit of rope just moves up and down. Push the end of a <b>spring</b> and a squash travels along the coils. Dip a bar in a <b>ripple tank</b> and straight ripples cross the water while a floating cork only bobs.</p>
${key("A progressive wave", "<p>A progressive wave transfers <b>energy</b> from one place to another by vibrations. It does not transfer matter.</p>")}
<h3>The vocabulary</h3>
${table(
	["Term", "Meaning", "Symbol, unit"],
	[
		["Displacement", "distance of a point on the wave from its equilibrium position, in a stated direction", R`\(x\) or \(y\), m`],
		["Amplitude", "maximum displacement from the equilibrium position", R`\(A\), m`],
		["Wavelength", "minimum distance between two points in phase, such as neighbouring crests (or wavefronts)", R`\(\lambda\), m`],
		["Period", "time for one complete oscillation of a point on the wave", R`\(T\), s`],
		["Frequency", "number of oscillations per unit time", R`\(f\), Hz`],
		["Speed", "distance travelled by a wavefront (or by the energy) per unit time", R`\(v\), m s<sup>−1</sup>`],
	],
)}
\[ f = \frac{1}{T} \]
${figs([
	[xFig, R`A snapshot: the whole wave at one instant. The repeat distance is \(\lambda = 0.80\ \text{m}\).`],
	[tFig, R`A diary: one particle over time. The repeat interval is \(T = 4.0\ \text{ms}\).`],
])}
${trap("Same shape, different axis", "<p>Both graphs look identical. Read the horizontal axis before you write anything. Distance gives the wavelength. Time gives the period.</p>")}
<h3>Which way is a particle moving?</h3>
<p>Sketch the wave a moment later, shifted slightly in the direction of travel. Then see where each particle has to go.</p>
${fig(directionFig, "P must move down to reach the dashed line. Q must move up.", 62)}
<h3>Phase difference</h3>
<p>Phase describes how far through its cycle a point is. One whole cycle is \(360^\circ\) or \(2\pi\) radians. Two points one wavelength apart are in step (<b>in phase</b>). Two points half a wavelength apart are always opposite (<b>in antiphase</b>, 180°).</p>
${fig(phaseFig, R`Two waves out of step. Wave 2 is shifted by \(x = \tfrac14\lambda\), a phase difference of 90°.`, 66)}
\[ \text{phase difference} = \frac{x}{\lambda}\times 360^\circ = \frac{t}{T}\times 360^\circ \]
${quick("Two points on a wave are 6.0 cm apart. The wavelength is 16 cm. What is their phase difference?", R`\((6.0/16)\times360^\circ = 135^\circ\)`)}

<h2>Speed, frequency and the oscilloscope</h2>
${derive("The wave equation", [
	"Speed is distance travelled per unit time.",
	R`In a time of one period \(T\), the source completes one oscillation, and the wave moves forward by one wavelength \(\lambda\).`,
	R`So \(v = \dfrac{\lambda}{T}\).`,
	R`Frequency is the number of oscillations per unit time, so \(f = \dfrac1T\). Therefore \(v = f\lambda\).`,
])}
${tip("Who sets what?", "<p>The <b>source</b> sets the frequency. The <b>medium</b> sets the speed. The wavelength is then whatever makes the equation true. When a wave enters a new medium its frequency stays the same.</p>")}
<h3>Reading a cathode-ray oscilloscope (CRO)</h3>
<p>Connect a microphone to a CRO and it draws the signal as a graph of voltage against time. Two settings turn squares into numbers: the <b>time-base</b> (time per division, horizontally) and the <b>y-gain</b> (volts per division, vertically).</p>
${fig(croFig, R`\(T = 4 \times 0.50 = 2.0\ \text{ms}\), so \(f = 1/(2.0\times10^{-3}) = 500\ \text{Hz}\). Amplitude \(= 3 \times 2.0 = 6.0\ \text{V}\).`, 82)}
${experiment("Finding the frequency of a sound", {
	method: [
		"Connect a microphone to the y-input of a CRO and place it near the source.",
		"Adjust the time-base until a few complete cycles fill the screen. Adjust the y-gain so the trace is tall.",
		"Measure the length of several cycles in divisions and divide by the number of cycles.",
		R`Multiply by the time-base setting to get \(T\), then use \(f = 1/T\).`,
	],
	accuracy: "Counting several cycles reduces the percentage uncertainty in the period.",
})}
${trap("The time-base is not the period", "<p>A setting of 0.50 ms per division means each square is 0.50 ms wide. Multiply by the number of squares in one cycle.</p>")}
${trap("A trace is not a picture of the sound wave", "<p>The horizontal axis is time, so you cannot measure a wavelength from it. Find the frequency, then use the wave speed.</p>")}

<h2>Energy and intensity</h2>
${def("Intensity", R`<p>The power transmitted per unit area, where the area is perpendicular to the direction of travel. \(\ I = \dfrac{P}{A}\), unit W m<sup>−2</sup>.</p>`)}
<p>A small source that radiates equally in all directions spreads its power over a sphere of area \(4\pi r^2\), so</p>
\[ I = \frac{P}{4\pi r^2} \qquad\text{and}\qquad I \propto \frac{1}{r^2} \]
${fig(intensityFig, "Double the distance and the same power covers four times the area. The intensity falls to a quarter.", 58)}
<p>For any progressive wave, intensity also depends on amplitude:</p>
\[ I \propto (\text{amplitude})^2 \]
<p>So if the amplitude doubles, the intensity is four times greater. If the intensity halves, the amplitude falls by a factor of \(\sqrt2\). The two rules together mean that for a point source, <b>amplitude</b> \(\propto 1/r\).</p>
${quick("The intensity of a wave falls to one ninth of its value. What happens to the amplitude?", "It falls to one third.")}

<h2>Transverse and longitudinal waves</h2>
${fig(compareFig, "Top: particles vibrate across the direction of energy transfer. Bottom: particles vibrate along it, making compressions (C) and rarefactions (R).", 80)}
${table(
	["", "Transverse", "Longitudinal"],
	[
		["Vibrations", "<b>perpendicular</b> to the direction of energy transfer", "<b>parallel</b> to the direction of energy transfer"],
		["Pattern", "crests and troughs", "compressions and rarefactions"],
		["Examples", "all electromagnetic waves, waves on a string", "sound, a push along a spring"],
		["Can be polarised?", "yes", "no"],
		["Needs a medium?", "electromagnetic waves do not", "yes, for sound"],
	],
)}
<p>A longitudinal wave can still be drawn as a sine curve. The graph shows displacement <b>along</b> the direction of travel, with positive usually meaning “to the right”.</p>
${fig(lonGraph, "Grey marks are rest positions. At a compression, particles on the left have moved right and those on the right have moved left: the displacement there is zero and the graph slopes down.", 72)}
${trap("Compressions are not at the peaks", "<p>On a displacement–distance graph, compressions and rarefactions are both at <b>zero</b> displacement. A peak is where particles have moved furthest, all by similar amounts, so they are not specially crowded.</p>")}

<h2>The Doppler effect</h2>
<p>An ambulance passes and its siren drops in pitch. The siren itself has not changed. While it approached, each new wavefront started a little closer to you than the last, so they arrived closer together.</p>
${def("Doppler effect", "<p>The change in the observed frequency of a wave when the source moves relative to the observer.</p>")}
${fig(dopplerFig, "Wavefronts from a source moving to the right. Each circle is centred on where the source was when it was emitted.", 74)}
\[ f_\text{o} = \frac{f_\text{s}\,v}{v \pm v_\text{s}} \]
<p>Here \(f_\text{s}\) is the source frequency, \(f_\text{o}\) the observed frequency, \(v\) the speed of sound and \(v_\text{s}\) the speed of the source. In this course the observer is always at rest.</p>
${table(
	["Source is…", "Sign", "Observed frequency", "Observed wavelength"],
	[
		["moving towards you", R`\(v - v_\text{s}\)`, "higher than the source", "shorter"],
		["moving away from you", R`\(v + v_\text{s}\)`, "lower than the source", "longer"],
		["moving at right angles, at that instant", "none", "equal to the source", "unchanged"],
	],
)}
${tip("Let common sense choose the sign", "<p>Towards means higher pitch, so make the denominator smaller: use minus. Then check that your answer moved the right way.</p>")}
${trap("Steady approach means a steady note", "<p>A source coming straight at you at constant speed gives a <b>constant</b>, higher frequency. The pitch only changes if the speed or direction changes. If the observed frequency keeps falling while the source moves directly away, the source must be speeding up.</p>")}
<p>What about loudness? As a source approaches, the intensity rises because it is closer. That is a separate effect from the frequency.</p>

<h2>The electromagnetic spectrum</h2>
<p>All electromagnetic waves are <b>transverse</b> and all travel at the <b>same speed in free space</b>, \(c = 3.00\times10^{8}\ \text{m s}^{-1}\). They differ only in frequency and wavelength.</p>
${fig(spectrumFig, "Approximate regions, on a logarithmic scale. Boundaries overlap, especially between X-rays and gamma rays.", 96)}
${table(
	["Region", "Approximate wavelength / m", "A size to remember it by"],
	[
		["Radio", R`greater than \(10^{-1}\)`, "a ruler to a mountain"],
		["Microwave", R`\(10^{-3}\) to \(10^{-1}\)`, "a grain of sand to a hand"],
		["Infrared", R`\(7\times10^{-7}\) to \(10^{-3}\)`, "a cell to a pinhead"],
		["Visible", R`\(4\times10^{-7}\) to \(7\times10^{-7}\)`, "bacteria"],
		["Ultraviolet", R`\(10^{-8}\) to \(4\times10^{-7}\)`, "a virus"],
		["X-ray", R`\(10^{-13}\) to \(10^{-8}\)`, "an atom"],
		["Gamma", R`less than about \(10^{-10}\)`, "a nucleus"],
	],
)}
<p>Learn the visible range exactly: <b>400 nm (violet) to 700 nm (red)</b>.</p>
${quick("A wave in free space has frequency 30 GHz. Which region is it in?", R`\(\lambda = 3.00\times10^{8}/30\times10^{9} = 0.010\ \text{m}\), so it is a microwave.`)}

<h2>Polarisation and Malus's law</h2>
<p>Shake a rope through a fence with vertical gaps. Vertical shakes pass through, horizontal ones are blocked. A polarising filter does the same to light.</p>
${def("Plane-polarised wave", "<p>A wave whose vibrations are in one plane only, a plane that contains the direction of energy transfer.</p>")}
<p>Only <b>transverse</b> waves can be polarised, because their vibrations can point in many directions across the direction of travel. A longitudinal wave vibrates along just one line. So polarisation is evidence that a wave is transverse, and sound cannot be polarised.</p>
${fig(polarFig, "The first filter produces plane-polarised light. The second transmits only the component along its own axis.", 92)}
<h3>Where the cosine squared comes from</h3>
${fig(componentFig, R`The filter transmits the component of the amplitude along its transmission axis.`, 46)}
<p>The transmitted amplitude is \(A_0\cos\theta\). Intensity is proportional to amplitude squared, so:</p>
${law("Malus's law", R`<p>\(I = I_0\cos^2\theta\), where \(I_0\) is the intensity of the plane-polarised light arriving at the filter and \(\theta\) is the angle between its plane of polarisation and the transmission axis.</p>`)}
${fig(malusFig, "Rotating a filter in plane-polarised light. There are two maxima and two zeros in each full turn.", 62)}
${trap("Light has no memory", R`<p>After a filter, the light is polarised along <b>that filter's</b> axis. The angle for the next filter is measured from there, not from the original direction. The March 2026 examiner report points out this mistake.</p>`)}
`,

	formulas: [
		{ tex: R`f = \frac{1}{T}`, says: "Frequency and period", where: "Hz, s", given: false },
		{ tex: R`v = f\lambda`, says: "The wave equation", where: R`m s<sup>−1</sup>, Hz, m`, given: false },
		{ tex: R`\Delta\phi = \frac{x}{\lambda}\times360^\circ`, says: "Phase difference between points a distance <i>x</i> apart", where: R`use \(2\pi\) for radians`, given: false },
		{ tex: R`I = \frac{P}{A}`, says: "Intensity: power per unit area", where: R`W m<sup>−2</sup>; \(A = 4\pi r^2\) for a point source`, given: false },
		{ tex: R`I \propto (\text{amplitude})^2`, says: "Intensity and amplitude of a progressive wave", where: "use it as a ratio", given: false },
		{ tex: R`f_\text{o} = \frac{f_\text{s}v}{v \pm v_\text{s}}`, says: "Doppler effect, moving source of sound", where: "minus for towards, plus for away", given: true },
		{ tex: R`I = I_0\cos^2\theta`, says: "Malus's law for plane-polarised waves", where: R`\(\theta\) from the plane of polarisation to the axis`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Reading a trace", marks: 4,
			q: R`<p>The trace is from a microphone. Each square is one division. The time-base is 0.20 ms per division and the y-gain is 0.50 V per division.</p>${fig(ex1Cro, "", 38)}<p>Determine (a) the frequency of the sound and (b) the amplitude of the signal.</p>`,
			steps: [
				R`${mk("C1")}(a) One cycle covers 5.0 divisions, so \(T = 5.0\times0.20 = 1.0\ \text{ms}\).`,
				R`${mk("A1")}\(f = \dfrac{1}{1.0\times10^{-3}} = 1000\ \text{Hz}\).`,
				R`${mk("C1 A1")}(b) The peak is 3.0 divisions above the centre line: \(3.0\times0.50 = 1.5\ \text{V}\).`,
			],
			answer: "(a) 1000 Hz (b) 1.5 V",
			note: "Measure the amplitude from the centre line. From top to bottom gives double the amplitude.",
		},
		{
			level: "easy", title: "Naming a region", marks: 3,
			q: "<p>A radar system uses electromagnetic waves of frequency 9.4 GHz. Calculate the wavelength in free space and state the region of the spectrum.</p>",
			steps: [
				R`${mk("C1")}\(\lambda = \dfrac{c}{f} = \dfrac{3.00\times10^{8}}{9.4\times10^{9}}\).`,
				R`${mk("A1")}\(\lambda = 0.032\ \text{m}\).`,
				R`${mk("B1")}This lies between \(10^{-3}\) and \(10^{-1}\ \text{m}\): microwaves.`,
			],
			answer: "0.032 m, microwave",
		},
		{
			level: "standard", title: "Phase along a sound wave", marks: 4,
			q: "<p>A loudspeaker emits sound of frequency 850 Hz. The speed of sound is 340 m s<sup>−1</sup>. Calculate (a) the phase difference between two points 0.15 m apart along the direction of travel and (b) the smallest separation of two points in antiphase.</p>",
			steps: [
				R`${mk("C1")}\(\lambda = \dfrac{340}{850} = 0.40\ \text{m}\).`,
				R`${mk("C1 A1")}(a) \(\dfrac{0.15}{0.40}\times360^\circ = 135^\circ\).`,
				R`${mk("A1")}(b) Antiphase means half a cycle: \(\tfrac12\lambda = 0.20\ \text{m}\).`,
			],
			answer: "(a) 135° (b) 0.20 m",
		},
		{
			level: "standard", title: "Walking away from a speaker", marks: 5,
			q: "<p>A small loudspeaker emits 2.4 W of sound power equally in all directions. Calculate (a) the intensity 3.0 m away and (b) the ratio (amplitude at 9.0 m) ÷ (amplitude at 3.0 m).</p>",
			steps: [
				R`${mk("C1")}(a) \(I = \dfrac{P}{4\pi r^2} = \dfrac{2.4}{4\pi(3.0)^2}\).`,
				R`${mk("A1")}\(I = 2.1\times10^{-2}\ \text{W m}^{-2}\).`,
				R`${mk("C1")}(b) The distance is 3 times greater, so the intensity ratio is \(\tfrac{1}{3^2} = \tfrac19\).`,
				R`${mk("C1 A1")}\(I \propto A^2\), so the amplitude ratio is \(\sqrt{\tfrac19} = 0.33\).`,
			],
			answer: R`(a) \(2.1\times10^{-2}\) W m<sup>−2</sup> (b) 0.33`,
		},
		{
			level: "standard", title: "Two filters", marks: 4,
			q: "<p>Vertically polarised light of intensity 12 W m<sup>−2</sup> meets a filter whose transmission axis is at 25° to the vertical. The light then meets a second filter whose axis is at 70° to the vertical, turned the same way. Calculate the final intensity.</p>",
			steps: [
				R`${mk("C1")}First filter: \(I_1 = 12\cos^2 25^\circ = 9.86\ \text{W m}^{-2}\).`,
				R`${mk("C1")}This light is now polarised at 25° to the vertical. The angle to the second axis is \(70^\circ - 25^\circ = 45^\circ\).`,
				R`${mk("C1")}\(I_2 = 9.86\cos^2 45^\circ\).`,
				R`${mk("A1")}\(I_2 = 4.9\ \text{W m}^{-2}\).`,
			],
			answer: "4.9 W m<sup>−2</sup>",
			note: "Using 70° for the second filter gives 1.2 W m<sup>−2</sup>. That is the “memory” mistake.",
		},
		{
			level: "hard", title: "The passing ambulance", marks: 6,
			q: "<p>An ambulance siren emits sound at 960 Hz. The ambulance drives at 27 m s<sup>−1</sup> along a straight road, directly towards and then away from a person at the kerb. The speed of sound is 340 m s<sup>−1</sup>. (a) Calculate the total change in the observed frequency. (b) Describe how the observed frequency changes if the ambulance brakes steadily to rest while still approaching.</p>",
			steps: [
				R`${mk("C1 A1")}Towards: \(f_\text{o} = \dfrac{960\times340}{340-27} = 1043\ \text{Hz}\).`,
				R`${mk("C1")}Away: \(f_\text{o} = \dfrac{960\times340}{340+27} = 889\ \text{Hz}\).`,
				R`${mk("A1")}Change \(= 1043 - 889 = 150\ \text{Hz}\) (2 s.f.), a decrease.`,
				R`${mk("B1")}(b) At first the observed frequency is above 960 Hz.`,
				R`${mk("B1")}As the speed falls, the observed frequency decreases to 960 Hz when the ambulance stops.`,
			],
			answer: "(a) decreases by 150 Hz (b) falls from 1043 Hz to 960 Hz",
			note: "The shifts up and down are not equal (83 Hz and 71 Hz), so you cannot calculate one and double it.",
		},
		{
			level: "hard", title: "Amplitude through a filter", marks: 5,
			q: "<p>Plane-polarised light passes through a filter. The amplitude of the transmitted light is 0.60 of the incident amplitude. (a) Calculate the angle between the plane of polarisation and the transmission axis. (b) Calculate the percentage of the incident intensity that is <b>not</b> transmitted. (c) State the smallest further rotation that gives zero transmitted intensity.</p>",
			steps: [
				R`${mk("C1 A1")}(a) Transmitted amplitude \(= A_0\cos\theta\), so \(\cos\theta = 0.60\) and \(\theta = 53^\circ\).`,
				R`${mk("C1")}(b) \(\dfrac{I}{I_0} = 0.60^2 = 0.36\), so 36% is transmitted.`,
				R`${mk("A1")}64% is not transmitted.`,
				R`${mk("A1")}(c) Zero at 90°, so a further \(90^\circ - 53^\circ = 37^\circ\).`,
			],
			answer: "(a) 53° (b) 64% (c) 37°",
		},
		{
			level: "hard", title: "Two snapshots", marks: 6,
			q: R`<p>A transverse wave travels in the positive <i>x</i> direction. The solid line shows it at time <i>t</i> = 0. The dashed line shows it at <i>t</i> = 7.5 ms, less than one period later. The crests have moved 0.030 m.</p>${fig(ex9Fig, "", 62)}<p>Calculate (a) the speed, (b) the frequency and (c) the phase difference between the two curves. (d) State the direction in which particle P is moving at <i>t</i> = 0.</p>`,
			steps: [
				R`${mk("A1")}(a) \(v = \dfrac{0.030}{7.5\times10^{-3}} = 4.0\ \text{m s}^{-1}\).`,
				R`${mk("C1 A1")}(b) From the graph \(\lambda = 0.20\ \text{m}\), so \(f = \dfrac{4.0}{0.20} = 20\ \text{Hz}\).`,
				R`${mk("C1 A1")}(c) \(\dfrac{0.030}{0.20}\times360^\circ = 54^\circ\).`,
				R`${mk("B1")}(d) A moment later the curve at P is below the axis, so P is moving downwards.`,
			],
			answer: "(a) 4.0 m s<sup>−1</sup> (b) 20 Hz (c) 54° (d) downwards",
			note: "Check: the period is 0.050 s, and 7.5 ms is 0.15 of it, which is also 54°.",
		},
		{
			level: "critical", title: "Speed of a car from its horn", marks: 6,
			q: "<p>A car sounds its horn continuously as it passes an observer at constant speed. The observer measures 525 Hz as it approaches directly and 475 Hz as it recedes directly. The speed of sound is 340 m s<sup>−1</sup>. Determine (a) the speed of the car and (b) the frequency of the horn.</p>",
			steps: [
				R`${mk("C1")}Write both equations: \(525(340 - v_\text{s}) = 340 f_\text{s}\) and \(475(340 + v_\text{s}) = 340 f_\text{s}\).`,
				R`${mk("C1")}The right-hand sides are equal: \(525(340 - v_\text{s}) = 475(340 + v_\text{s})\).`,
				R`${mk("C1")}\(340(525 - 475) = v_\text{s}(525 + 475)\).`,
				R`${mk("A1")}\(v_\text{s} = \dfrac{340\times50}{1000} = 17\ \text{m s}^{-1}\).`,
				R`${mk("C1 A1")}(b) \(f_\text{s} = \dfrac{525(340-17)}{340} = 499\ \text{Hz}\).`,
			],
			answer: "(a) 17 m s<sup>−1</sup> (b) 499 Hz",
			note: "The horn frequency is <b>not</b> the average of 525 and 475. It is close to it because the car is slow compared with sound.",
		},
		{
			level: "critical", title: "Letting light through crossed filters", marks: 7,
			q: R`<p>Two polarising filters are crossed: their transmission axes are at 90°. Plane-polarised light of intensity \(I_0\), polarised along the axis of the first filter, is incident on it. (a) State the intensity after the second filter. (b) A third filter is now placed <b>between</b> them with its axis at angle \(\theta\) to the first. Show that the final intensity is \(I_0\cos^2\theta\sin^2\theta\). (c) Calculate the final intensity for \(\theta = 30^\circ\) and \(\theta = 45^\circ\). (d) Explain how adding a filter can let more light through.</p>`,
			steps: [
				R`${mk("B1")}(a) \(I_0\cos^2 0^\circ\cos^2 90^\circ = 0\).`,
				R`${mk("C1")}(b) The first filter transmits \(I_0\). The middle filter transmits \(I_0\cos^2\theta\), now polarised at \(\theta\).`,
				R`${mk("B1")}The angle to the last filter is \(90^\circ - \theta\), and \(\cos(90^\circ - \theta) = \sin\theta\). So \(I = I_0\cos^2\theta\sin^2\theta\).`,
				R`${mk("A1")}(c) 30°: \(0.75\times0.25\,I_0 = 0.19 I_0\).`,
				R`${mk("A1")}45°: \(0.50\times0.50\,I_0 = 0.25 I_0\).`,
				R`${mk("B1 B1")}(d) The middle filter changes the plane of polarisation. The light reaching the last filter is no longer perpendicular to its axis, so it has a component along that axis, which is transmitted.`,
			],
			answer: R`(a) 0 (c) \(0.19I_0\) and \(0.25I_0\) (d) the middle filter rotates the plane of polarisation`,
			note: "You can try this with three pairs of polarising sunglasses.",
		},
	],

	exam: {
		intro: "<p>Structured questions are usually short and mixed: a definition, a CRO trace or wave graph, then a Doppler or Malus's law calculation. They often lead straight into superposition (topic 8), so revise the two together.</p>",
		patterns: [
			["Define period, amplitude, wavelength or frequency", "Precise words. “Maximum displacement”, not “height”."],
			["Derive the wave equation", "Start from the <b>definitions</b> of speed, wavelength and frequency, in words."],
			["CRO trace: find the frequency, or redraw it", "Divisions × time-base = period. A quieter sound has a smaller amplitude and the same period."],
			["Doppler: find a frequency or a speed", "Pick the sign with common sense. Rearrange before substituting."],
			["Describe a source from a changing frequency", "Two points: direction (towards or away) and whether it is speeding up, slowing down or steady."],
			["Malus's law with one or more filters", "Use the angle between the light and the next axis. Convert between amplitude and intensity with a square."],
			["Sketch intensity against angle as a filter turns", "A smooth cos² curve: two maxima and two zeros in 360°. Check whether it starts at a maximum or at zero."],
			["Name a region of the spectrum", R`Work out \(\lambda\) in metres, then compare with the table.`],
		],
		wording: [
			["State what is meant by a transverse wave", "The vibrations are perpendicular to the direction of energy transfer."],
			["Define amplitude", "Maximum displacement (of a point on the wave) from its equilibrium position."],
			["Define period", "Time taken for one complete oscillation."],
			["State what is meant by the Doppler effect", "The observed frequency differs from the source frequency when the source moves relative to the observer."],
			["Explain why sound cannot be polarised", "Sound waves are longitudinal, and only transverse waves can be polarised."],
			["State what is meant by plane polarised", "The vibrations are in one plane only, which contains the direction of energy transfer."],
		],
		mistakes: [
			"Calling the period “the time for one wave”. Say “one oscillation”.",
			"Giving a formula such as <i>T</i> = 1/<i>f</i> when asked for a definition.",
			"Forgetting that ms, µs and GHz need converting.",
			"Forgetting to square, or squaring twice, when moving between amplitude and intensity.",
			"Using the plus sign for an approaching source.",
			"Thinking the pitch keeps rising as a source approaches at constant speed. The loudness rises. The frequency does not.",
		],
	},

	practice: [
		{ level: "easy", q: "A water wave has frequency 2.5 Hz and wavelength 0.32 m. Calculate its speed.", a: R`\(v = 2.5\times0.32 = 0.80\ \text{m s}^{-1}\)` },
		{ level: "easy", q: "State two differences between a sound wave and a light wave.", a: "Sound is longitudinal, light is transverse; sound needs a medium, light does not. (Also: only light can be polarised.)" },
		{ level: "standard", q: "On a CRO, three complete cycles cover 7.5 divisions. The time-base is 20 µs per division. Calculate the frequency.", a: R`\(T = 2.5\times20 = 50\ \mu\text{s}\); \(f = 2.0\times10^{4}\ \text{Hz}\)` },
		{ level: "standard", q: "Two waves have the same frequency. Wave A has amplitude 5.0 mm and intensity 0.80 W m<sup>−2</sup>. Wave B travels in the same medium with amplitude 3.0 mm. Calculate the intensity of B.", a: R`\(0.80\times(3.0/5.0)^2 = 0.29\ \text{W m}^{-2}\)` },
		{ level: "standard", q: "A train approaches a station at 32 m s<sup>−1</sup> sounding a 420 Hz whistle. The speed of sound is 335 m s<sup>−1</sup>. Calculate the frequency heard on the platform.", a: R`\(\dfrac{420\times335}{335-32} = 464\ \text{Hz}\)` },
		{ level: "hard", q: "A buzzer is whirled in a horizontal circle. A distant observer in the plane of the circle hears a frequency that varies. Explain the variation, and state where the buzzer is when the frequency heard equals the source frequency.", a: "The buzzer alternately moves towards the observer (higher frequency) and away (lower). The frequency equals the source value when the velocity is perpendicular to the line to the observer: at the nearest and furthest points of the circle." },
		{ level: "hard", q: "Plane-polarised light of intensity 8.0 W m<sup>−2</sup> is reduced to 2.0 W m<sup>−2</sup> by a filter. Calculate the angle between the plane of polarisation and the transmission axis.", a: R`\(\cos^2\theta = 0.25\), \(\cos\theta = 0.50\), \(\theta = 60^\circ\)` },
		{ level: "critical", q: "A loudspeaker of frequency 1500 Hz is dropped from rest from a high tower and falls away from a microphone at the top. The speed of sound is 340 m s<sup>−1</sup>. Ignoring air resistance and the travel time of the sound, calculate the frequency detected 2.0 s after release.", a: R`\(v_\text{s} = 9.81\times2.0 = 19.6\ \text{m s}^{-1}\); \(f_\text{o} = \dfrac{1500\times340}{340+19.6} = 1420\ \text{Hz}\)` },
		{ level: "critical", q: "Light polarised along the vertical passes through three filters with axes at 20°, 40° and 60° to the vertical, all turned the same way. Find the fraction of the intensity transmitted, and compare it with a single filter at 60°.", a: R`\((\cos^2 20^\circ)^3 = 0.69\), compared with \(\cos^2 60^\circ = 0.25\). Small steps lose much less.` },
	],

	recap: [
		"A progressive wave transfers energy without transferring matter.",
		R`\(v = f\lambda\) and \(f = 1/T\). Distance axis gives \(\lambda\), time axis gives \(T\).`,
		R`Intensity is power per unit area, and it is proportional to amplitude squared.`,
		"Transverse: vibrations perpendicular to energy transfer. Longitudinal: parallel.",
		"Source approaching: higher frequency, minus sign. Receding: lower frequency, plus sign.",
		"All electromagnetic waves are transverse and share the same speed in free space. Visible light is 400 to 700 nm.",
		R`Only transverse waves can be polarised. \(I = I_0\cos^2\theta\), with the angle measured afresh at each filter.`,
	],

	checks: [
		["quick phase", (6 / 16) * 360, 135], ["CRO f", 1 / (4 * 0.5e-3), 500], ["CRO V", 3 * 2, 6], ["30 GHz", 3e8 / 30e9, 0.01],
		["Ex1 f", 1 / (5 * 0.2e-3), 1000], ["Ex1 V", 3 * 0.5, 1.5], ["Ex2", 3e8 / 9.4e9, 0.032],
		["Ex3 lam", 340 / 850, 0.4], ["Ex3 ph", (0.15 / 0.4) * 360, 135], ["Ex4 I", 2.4 / (4 * Math.PI * 9), 2.1e-2, 0.02], ["Ex4 A", Math.sqrt(1 / 9), 0.33, 0.02],
		["Ex5 I1", 12 * Math.cos(rad(25)) ** 2, 9.86], ["Ex5 I2", 12 * Math.cos(rad(25)) ** 2 * 0.5, 4.9], ["Ex5 wrong", 9.857 * Math.cos(rad(70)) ** 2, 1.2, 0.05],
		["Ex6 up", ov(960, 27), 1043, 0.001], ["Ex6 dn", ov(960, -27), 889, 0.001], ["Ex6 diff", ov(960, 27) - ov(960, -27), 150, 0.03], ["Ex6 +", ov(960, 27) - 960, 83], ["Ex6 -", 960 - ov(960, -27), 71],
		["Ex7 a", Math.acos(0.6) / rad(1), 53], ["Ex7 b", 100 * (1 - 0.36), 64], ["Ex7 c", 90 - Math.acos(0.6) / rad(1), 37],
		["Ex8 v", 0.03 / 7.5e-3, 4], ["Ex8 f", 4 / 0.2, 20], ["Ex8 ph", 0.15 * 360, 54], ["Ex8 T check", (7.5e-3 / 0.05) * 360, 54],
		["Ex9 v", (340 * 50) / 1000, 17], ["Ex9 f", (525 * 323) / 340, 499, 0.001], ["Ex9 consistent", (475 * 357) / 340, 499, 0.001],
		["Ex10 30", (Math.cos(rad(30)) * Math.sin(rad(30))) ** 2, 0.19, 0.02], ["Ex10 45", (Math.cos(rad(45)) * Math.sin(rad(45))) ** 2, 0.25],
		["P1", 2.5 * 0.32, 0.8], ["P3", 1 / ((7.5 / 3) * 20e-6), 2e4], ["P4", 0.8 * 0.36, 0.29], ["P5", (420 * 335) / 303, 464, 0.002], ["P7", Math.acos(0.5) / rad(1), 60],
		["P8 v", g * 2, 19.6], ["P8 f", ov(1500, -g * 2), 1420, 0.005], ["P9", Math.cos(rad(20)) ** 6, 0.69], ["P9b", Math.cos(rad(60)) ** 2, 0.25],
	],
};
