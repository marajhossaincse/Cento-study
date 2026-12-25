import { arrow, C, circle, def, derive, dim, dot, ellipse, fig, group, key, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const h = 6.63e-34;
const c = 3.0e8;
const e = 1.6e-19;
const me = 9.11e-31;
const alpha = (a, b) => ((a - b) / (a + b)) ** 2;

// ---------- figures ----------

const photon = (x1, y1, x2, y2, { c: col = C.purple, n = 5, amp = 4, w = 1.8 } = {}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / len;
	const uy = (y2 - y1) / len;
	const body = len - 12;
	const pts = Array.from({ length: 121 }, (_, i) => {
		const d = (body * i) / 120;
		const s = amp * Math.sin((2 * Math.PI * n * i) / 120);
		return [x1 + ux * d - uy * s, y1 + uy * d + ux * s];
	});
	return poly(pts, { c: col, w }) + arrow(x1 + ux * body, y1 + uy * body, x2, y2, { c: col, w, head: 8 });
};
/** Short wavefront bars along a horizontal path. */
const pulse = (x, y, dir, col = C.blue) => [0, 6, 12].map((d, i) => line(x + d, y - 9 + i * (dir > 0 ? -2 : 2), x + d, y + 9 - i * (dir > 0 ? -2 : 2), { c: col, w: 2 })) .join("") + (dir > 0 ? arrow(x + 18, y, x + 40, y, { c: col }) : arrow(x - 6, y, x - 28, y, { c: col }));

const cover = svg(
	620, 178,
	// ultrasound
	rect(40, 66, 34, 50, { fill: C.fillBlue, c: C.blue }), [0, 1, 2, 3].map((i) => path(`M${88 + i * 16},${70 - i * 5}Q${98 + i * 18},91,${88 + i * 16},${112 + i * 5}`, { c: C.blue })), T(100, 160, "ultrasound: echoes", { c: C.blue }),
	// x-ray
	[0, 1, 2, 3, 4].map((i) => arrow(226, 50 + i * 20, 268, 50 + i * 20, { c: C.orange, w: 1.6, head: 7 })), ellipse(306, 90, 32, 54, { fill: "#fdf3ed", c: C.orange }), rect(298, 60, 16, 60, { fill: "#fff", c: C.ink, w: 1.4, r: 6 }), line(356, 36, 356, 76, { w: 5, c: C.ink }), line(356, 76, 356, 104, { w: 5, c: C.light }), line(356, 104, 356, 144, { w: 5, c: C.ink }), T(300, 166, "X-rays: shadows", { c: C.orange }),
	// PET
	circle(520, 84, 62, { c: C.purple, w: 9 }), circle(520, 84, 62, { c: "#fff", w: 1.2, dash: "2 14" }), dot(532, 92, 5, C.purple), arrow(528, 90, 470, 58, { c: C.purple }), arrow(536, 94, 572, 114, { c: C.purple }), T(520, 170, "PET: gamma photons in pairs", { c: C.purple }),
);

const crystal = (() => {
	const one = (x, w, hh, lab, signs) => [
		rect(x - w / 2, 80 - hh / 2, w, hh, { fill: C.fillBlue, c: C.blue }), line(x - w / 2 - 4, 80 - hh / 2, x - w / 2 - 4, 80 + hh / 2, { w: 3.4, c: C.grey }), line(x + w / 2 + 4, 80 - hh / 2, x + w / 2 + 4, 80 + hh / 2, { w: 3.4, c: C.grey }),
		signs ? T(x - w / 2 - 17, 85, signs[0], { size: 17, b: true }) + T(x + w / 2 + 17, 85, signs[1], { size: 17, b: true }) : "", T(x, 146, lab),
	];
	return svg(460, 158, one(80, 34, 80, "no p.d."), one(230, 48, 68, "p.d. one way: thicker", ["+", "−"]), one(385, 22, 92, "p.d. reversed: thinner", ["−", "+"]));
})();

const pulseEcho = svg(
	480, 210,
	group("translate(8 0)",
	rect(22, 60, 40, 60, { fill: C.fillBlue, c: C.blue }), T(34, 48, "transducer", { size: 12.5 }), rect(62, 60, 10, 60, { fill: "#fff3c4", c: "#b58900", w: 1.2 }), T(56, 138, "gel", { size: 12.5 }),
	rect(72, 30, 150, 120, { fill: "#fbeee7", c: C.light, r: 0 }), rect(222, 30, 90, 120, { fill: "#f4d5c5", c: C.light, r: 0 }), rect(312, 30, 150, 120, { fill: "#fbeee7", c: C.light, r: 0 }),
	T(146, 46, "tissue", { size: 12.5 }), T(267, 46, "organ", { size: 12.5 }), T(386, 46, "tissue", { size: 12.5 }),
	arrow(76, 72, 218, 72, { c: C.blue }), arrow(218, 84, 76, 84, { c: C.orange, dash: true }), arrow(226, 72, 308, 72, { c: C.blue }), arrow(308, 112, 76, 112, { c: C.orange, dash: true }), arrow(316, 72, 440, 72, { c: C.blue }),
	T(150, 100, "echo 1", { size: 12.5, c: C.orange }), T(196, 130, "echo 2", { size: 12.5, c: C.orange }),
	dim(72, 172, 222, 172, "d", { dy: 14 }), line(222, 152, 222, 178, { c: C.grey, w: 1, dash: true }), line(72, 152, 72, 178, { c: C.grey, w: 1, dash: true }),
	),
);

const trace = plot({
	w: 440, h: 200, x: [0, 60], y: [0, 1.15], xl: R`\text{time after pulse is sent / }\mu\text{s}`, yl: R`\text{signal}`, xt: [10, 20, 30, 40, 50], yt: [],
	curves: [{ f: (t) => Math.exp(-((t - 2) ** 2) / 0.9) + 0.42 * Math.exp(-((t - 26) ** 2) / 0.9) + 0.22 * Math.exp(-((t - 39) ** 2) / 0.9), c: C.blue, w: 2, n: 600 }],
	texts: [{ at: [4.5, 0.95], s: "pulse sent", a: "start" }, { at: [26, 0.53], s: "front of organ" }, { at: [41, 0.33], s: "back of organ", a: "start" }],
});

const boundary = svg(
	440, 170,
	rect(20, 20, 200, 126, { fill: "#fbeee7", c: "none", r: 0 }), rect(220, 20, 200, 126, { fill: "#e9e4dc", c: "none", r: 0 }), line(220, 20, 220, 146),
	T(110, 40, "medium 1"), M(110, 136, R`Z_1=\rho_1c_1`), T(330, 40, "medium 2"), M(330, 136, R`Z_2=\rho_2c_2`),
	arrow(40, 68, 214, 68, { c: C.blue, w: 5, head: 14 }), M(66, 54, "I_0", { c: C.blue }), arrow(214, 100, 110, 100, { c: C.orange, w: 2.4 }), M(96, 100, "I_R", { c: C.orange }), arrow(226, 82, 380, 82, { c: C.teal, w: 4, head: 12 }), M(396, 82, "I_T", { c: C.teal }),
);

const atten = plot({
	w: 440, h: 250, x: [0, 10], y: [0, 1.08], xl: R`\text{thickness } x\,/\,\text{cm}`, yl: R`I/I_0`, xt: [2, 4, 6, 8, 10], yt: [0.25, 0.5, 0.75, 1], grid: true,
	curves: [{ f: (x) => Math.exp(-0.35 * x), c: C.blue }, { f: (x) => Math.exp(-1.6 * x), c: C.orange }],
	texts: [{ at: [4.4, 0.33], m: R`\mu = 0.35\ \text{cm}^{-1}\ \text{(soft tissue)}`, a: "start", c: C.blue }, { at: [2.3, 0.1], m: R`\mu = 1.6\ \text{cm}^{-1}\ \text{(bone)}`, a: "start", c: C.orange }],
});

const xtube = svg(
	510, 230,
	path("M70,50H330Q392,50,392,112Q392,174,330,174H70Z", { c: C.grey, fill: "#fbfcfc" }),
	path("M52,96H92Q104,100,92,106Q104,112,92,118Q104,124,92,130H52", { c: C.orange, w: 2.2 }), T(92, 76, "heated filament", { a: "start", size: 12.5 }), T(92, 158, "cathode (−)", { a: "start", size: 12.5 }),
	[104, 113, 122].map((y) => arrow(110, y, 296, y, { c: C.blue, w: 1.6, head: 7 })), T(200, 96, "electrons", { c: C.blue, size: 12.5 }),
	poly([[300, 86], [336, 132], [300, 132]], { close: true, fill: "#8d9aa0" }), rect(336, 106, 92, 18, { fill: "#d9b38c", c: C.ink }), T(434, 120, "anode (+)", { a: "start", size: 12.5 }), T(400, 78, "metal target", { a: "start", size: 12.5 }), line(398, 76, 326, 108, { c: C.grey, w: 1 }),
	[[-22, 0], [0, 0], [22, 0]].map(([d], i) => photon(306 + i * 3, 118, 268 + i * 26 + d * 0.4, 206, { n: 6 })), T(338, 204, "X-rays", { a: "start", c: C.purple }), T(170, 194, "vacuum tube", { size: 12.5, c: C.grey }),
);

const xSpec = (() => {
	const lm = 0.25;
	const base = (l) => (l <= lm ? 0 : 2.9 * ((l - lm) / lm) * Math.exp(-(l - lm) / 0.28) * 0.95);
	const peak = (l) => 2.4 * Math.exp(-(((l - 0.63) / 0.012) ** 2)) + 1.3 * Math.exp(-(((l - 0.71) / 0.012) ** 2));
	return plot({
		w: 440, h: 250, x: [0, 1.6], y: [0, 5.6], xl: R`\text{wavelength}`, yl: R`\text{intensity}`, xt: [[lm, R`\lambda_{\min}`]], yt: [],
		curves: [{ f: (l) => base(l) + peak(l), c: C.blue, n: 900 }],
		texts: [{ at: [0.8, 4.9], s: "sharp lines: electrons falling between", a: "start" }, { at: [0.8, 4.45], s: "energy levels in target atoms", a: "start" }, { at: [1.02, 2.1], s: "continuous background:", a: "start" }, { at: [1.02, 1.65], s: "electrons decelerating", a: "start" }],
	});
})();

const xrayShadow = svg(
	490, 200,
	[36, 60, 84, 108, 132, 156].map((y) => arrow(20, y, 92, y, { c: C.orange, w: 1.8, head: 8 })), T(56, 184, "uniform beam", { size: 12.5 }),
	rect(100, 22, 160, 148, { fill: "#fbeee7", c: C.light, r: 10 }), rect(150, 72, 60, 48, { fill: "#fff", c: C.ink, r: 6 }), T(180, 101, "bone"), T(180, 44, "soft tissue", { size: 12.5 }),
	[36, 60, 132, 156].map((y) => arrow(268, y, 334, y, { c: C.orange, w: 1.8, head: 8 })), [84, 108].map((y) => arrow(268, y, 334, y, { c: C.orange, w: 0.6, head: 5 })),
	rect(344, 22, 12, 50, { fill: "#263238", c: "none", r: 0 }), rect(344, 72, 12, 48, { fill: "#e8edef", c: C.light, r: 0 }), rect(344, 120, 12, 50, { fill: "#263238", c: "none", r: 0 }),
	T(366, 52, "dark: high intensity", { a: "start", size: 12 }), T(366, 100, "light: low", { a: "start", size: 12 }), T(366, 150, "dark", { a: "start", size: 12 }),
);

const ct = (() => {
	const beam = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${rect(x - 15, y - 78, 30, 14, { fill: C.fillOrange, c: C.orange })}${[-20, -10, 0, 10, 20].map((d) => line(x + d * 0.3, y - 62, x + d * 1.6, y + 58, { c: "#e0a98f", w: 1 })).join("")}${rect(x - 38, y + 60, 76, 8, { fill: C.fillGrey })}</g>`;
	const body = (x, y) => ellipse(x, y, 36, 27, { fill: "#fbeee7", c: C.ink }) + ellipse(x - 10, y + 2, 8, 11, { fill: "#e6b9a4", c: C.grey }) + circle(x + 14, y - 5, 6, { fill: "#fff", c: C.grey });
	const slice = (x, y) => ellipse(x, y, 34, 13, { fill: "#fbeee7", c: C.ink, w: 1.4 });
	return svg(
		560, 220,
		beam(80, 96, 0), body(80, 96), beam(205, 96, 50), body(205, 96), T(142, 206, "1  one section, many angles", { size: 13 }),
		arrow(278, 96, 312, 96), rect(322, 62, 76, 66, { fill: "#263238", c: "none" }), ellipse(360, 95, 28, 21, { fill: "#90a4ae", c: "#cfd8dc" }), ellipse(352, 97, 6, 9, { fill: "#546e7a", c: "none" }), circle(371, 91, 5, { fill: "#fff", c: "none" }), T(360, 206, "2  2D image", { size: 13 }),
		arrow(410, 96, 444, 96), [150, 134, 118, 102, 86, 70, 54].map((y) => slice(500, y)), T(500, 206, "3  stack for 3D", { size: 13 }),
	);
})();

const annih = svg(
	440, 170,
	circle(40, 86, 14, { fill: C.fillTeal, c: C.teal }), T(40, 122, "tracer nucleus", { size: 12.5 }), path("M56,84C80,60,98,110,122,84S160,72,184,84", { c: C.orange, w: 1.8 }), M(112, 54, "e^+", { c: C.orange }),
	circle(202, 86, 8, { fill: C.fillOrange, c: C.orange }), circle(218, 86, 8, { fill: C.fillBlue, c: C.blue }), T(222, 122, "positron meets electron", { a: "start", size: 12.5 }),
	photon(228, 76, 330, 26, { n: 8 }), photon(192, 96, 90, 146, { n: 8 }), M(350, 24, R`\gamma`, { c: C.purple }), M(74, 150, R`\gamma`, { c: C.purple }), T(362, 78, "two photons, equal energy,", { size: 12.5 }), T(362, 94, "opposite directions", { size: 12.5 }),
);

const pet = (() => {
	const cx = 150;
	const cy = 108;
	const seg = Array.from({ length: 24 }, (_, i) => `<g transform="rotate(${i * 15} ${cx} ${cy})">${rect(cx - 10, cy - 98, 20, 13, { fill: C.fillPurple, c: C.purple, w: 1.2 })}</g>`);
	const a = (25 * Math.PI) / 180;
	const px = cx + 26;
	const py = cy - 12;
	const hit = (s) => {
		// distance along direction s*(cos a, -sin a) from (px,py) to the ring radius 84
		const dx = s * Math.cos(a);
		const dy = -s * Math.sin(a);
		const b = (px - cx) * dx + (py - cy) * dy;
		const q = (px - cx) ** 2 + (py - cy) ** 2 - 84 ** 2;
		const t = -b + Math.sqrt(b * b - q);
		return [px + dx * t, py + dy * t];
	};
	const A = hit(1);
	const B = hit(-1);
	return svg(
		480, 220, seg, ellipse(cx, cy, 52, 40, { fill: "#fbeee7", c: C.grey }), dot(px, py, 6, C.orange), arrow(px, py, A[0], A[1], { c: C.purple }), arrow(px, py, B[0], B[1], { c: C.purple }),
		T(270, 48, "near detector: photon arrives first", { a: "start", size: 12.5 }), T(270, 108, "annihilation happened on this line,", { a: "start", size: 12.5 }), T(270, 125, "closer to the first detector", { a: "start", size: 12.5 }), T(270, 185, "far detector: photon arrives later", { a: "start", size: 12.5 }),
	);
})();

export default {
	num: 24,
	code: "A2",
	name: "Medical physics",
	papers: "Paper 4",
	hook: "Three ways to see inside a living person without opening them up: listen for echoes, look at shadows, or let the light come from within.",
	cover,
	learn: [
		"explain how a piezoelectric transducer generates and detects ultrasound",
		"use acoustic impedance and the intensity reflection coefficient",
		"explain X-ray production and calculate the minimum wavelength",
		"use exponential attenuation for both ultrasound and X-rays, and discuss contrast",
		"explain how CT scanning builds a 3D image",
		"explain PET scanning and calculate the energy of the photons",
	],
	need: [R`Waves: speed, frequency, intensity (topic 7)`, R`Photon energy \(E = hf = hc/\lambda\) (topic 22)`, R`Mass–energy \(E = mc^2\), β<sup>+</sup> decay and half-life (topics 11 and 23)`, "Exponentials and natural logs"],

	body: R`
<h2>Making and detecting ultrasound</h2>
<p><b>Ultrasound</b> is sound with a frequency above 20 kHz, the upper limit of human hearing. Medical imaging uses frequencies of several MHz. High frequency means short wavelength, and a short wavelength shows finer detail.</p>
<p>The key component is a <b>piezoelectric crystal</b>, such as quartz. It works both ways round:</p>
<ul><li>apply a <b>p.d.</b> across it and it <b>changes shape</b></li><li>change its <b>shape</b> and it generates an <b>e.m.f.</b></li></ul>
${fig(crystal, "A piezoelectric crystal between two electrodes (distortion exaggerated). Reversing the p.d. reverses the change in shape.", 70)}
${table(
	["Generating ultrasound", "Detecting ultrasound"],
	[
		["An alternating p.d. is applied across the crystal.", "The returning ultrasound wave arrives at the crystal."],
		["The crystal repeatedly expands and contracts: it vibrates.", "The wave makes the crystal vibrate (change shape repeatedly)."],
		["If the frequency matches the crystal's natural frequency, resonance gives a large amplitude.", "The changing shape generates an alternating e.m.f. across the crystal."],
		["The vibrations produce ultrasound waves in the surrounding medium.", "The e.m.f. is detected and processed."],
	],
)}
<p>One device, the <b>transducer</b>, does both jobs. It sends a short <b>pulse</b>, then stops and listens for echoes.</p>
${trap("Answer the question that was asked", "<p>If asked how ultrasound is <b>detected</b>, do not describe how it is produced. The March 2026 examiner report noted exactly this. It also noted that “stress” does not describe a change of shape: say vibration, or repeated expansion and contraction.</p>")}

<h2>Images from echoes</h2>
<p>When a pulse meets a <b>boundary</b> between two tissues, some of it is reflected and the rest carries on to deeper boundaries.</p>
${fig(pulseEcho, "Each boundary sends back an echo. Deeper boundaries reply later.", 74)}
${fig(trace, "The signal at the transducer. Time gives depth. Height gives information about the type of boundary.", 66)}
<ul><li>The <b>time delay</b> between sending a pulse and receiving its echo gives the <b>depth</b> of the boundary.</li><li>The <b>intensity</b> of the echo gives information about the <b>nature</b> of the boundary (which tissues are there).</li></ul>
\[ d = \frac{ct}{2} \]
<p>The factor of 2 is there because the pulse travels to the boundary <b>and back</b>. Here \(c\) is the speed of ultrasound in the tissue.</p>
${quick(R`An echo returns after 40 μs in tissue where the speed is 1500 m s<sup>−1</sup>. How deep is the boundary?`, R`\(1500\times40\times10^{-6}/2 = 0.030\ \text{m} = 3.0\ \text{cm}\).`)}

<h2>Acoustic impedance and reflection</h2>
<p>How much is reflected depends on how different the two media are, measured by one quantity.</p>
${def("Specific acoustic impedance Z", "<p>The <b>product</b> of the <b>density</b> of the medium and the <b>speed of sound in the medium</b>.</p>")}
\[ Z = \rho c \qquad \text{unit: kg m}^{-2}\,\text{s}^{-1} \]
<p>For normal incidence, the fraction of the intensity that is reflected is the <b>intensity reflection coefficient</b>:</p>
\[ \frac{I_R}{I_0} = \frac{(Z_1 - Z_2)^2}{(Z_1 + Z_2)^2} \]
${fig(boundary, "At a boundary the incident intensity is shared between the reflected and transmitted waves.", 64)}
${table(
	["Boundary", R`\(Z_1\) and \(Z_2\) / \(10^6\ \text{kg m}^{-2}\,\text{s}^{-1}\)`, "Fraction reflected", "What it means"],
	[
		["fat to muscle", "1.4 and 1.7", "0.009", "weak echo; most passes through"],
		["muscle to bone", "1.7 and 6.5", "0.34", "strong echo"],
		["air to skin", "0.00043 and 1.6", "0.999", "almost nothing gets in"],
	],
)}
<p>The impedances in this table are typical values.</p>
${key("What matters is the difference", "<p>If the two impedances are <b>similar</b>, the coefficient is close to 0 and almost all the ultrasound is transmitted. If they are <b>very different</b>, it is close to 1 and almost all is reflected. It makes no difference which one is larger.</p>")}
<h3>Why the gel?</h3>
<p>Without gel there is a thin layer of air between the transducer and the skin. Air and skin have very different impedances, so almost all the ultrasound would be reflected before entering the body. The gel has an impedance close to that of skin and replaces the air, so almost all the ultrasound is transmitted.</p>
${story("Shouting at a swimmer", "<p>Shout at someone whose head is under water and they barely hear you. The sound is not weak: it bounces off the surface, because air and water have very different impedances.</p>")}

<h2>Attenuation: losing intensity on the way</h2>
<p>As ultrasound or X-rays pass through matter, energy is absorbed and scattered, so the intensity falls. This is <b>attenuation</b>. For a parallel beam, each equal thickness removes the same <b>fraction</b> of what is left, which gives an exponential:</p>
\[ I = I_0 e^{-\mu x} \]
<p>\(\mu\) is the <b>(linear) attenuation coefficient</b>. Its unit is m<sup>−1</sup> or cm<sup>−1</sup>, and it must match the unit of \(x\) so that \(\mu x\) has no unit.</p>
${fig(atten, "Attenuation of X-rays, using illustrative coefficients. A larger coefficient gives a steeper fall.", 66)}
${derive("Several layers, one after another", [
	R`The intensity leaving layer 1 is \(I_1 = I_0e^{-\mu_1x_1}\). This is what enters layer 2.`,
	R`So \(I_2 = I_1e^{-\mu_2x_2} = I_0e^{-\mu_1x_1}e^{-\mu_2x_2}\).`,
	R`Add the exponents: \(I = I_0e^{-(\mu_1x_1 + \mu_2x_2)}\).`,
])}
${tip("Transmitted or absorbed?", R`<p>\(e^{-\mu x}\) is the fraction <b>transmitted</b>. If the question asks for the percentage absorbed, or the percentage attenuation, subtract from 100%. For a graph, \(\ln(I/I_0)\) against \(x\) is a straight line with gradient \(-\mu\).</p>`)}

<h2>Producing X-rays</h2>
${fig(xtube, "An X-ray tube. The target gets very hot, so it is made of a metal with a high melting point, such as tungsten.", 72)}
<ol><li>A heated filament emits electrons.</li><li>A high p.d. accelerates the electrons through a vacuum towards a metal target.</li><li>The electrons hit the target and <b>decelerate</b> rapidly. Their lost kinetic energy is emitted as <b>X-ray photons</b> (most of it becomes thermal energy in the target).</li></ol>
${fig(xSpec, "A typical X-ray spectrum (sketch, not measured data).", 66)}
<p><b>Why is there a continuous range?</b> Electrons lose different amounts of energy in each collision, so photons of many energies are produced.</p>
<p><b>Why is there a minimum wavelength?</b> The most energy a photon can have is <b>all</b> the kinetic energy of one electron, which is \(eV\). Maximum photon energy means minimum wavelength:</p>
\[ eV = \frac{hc}{\lambda_{\min}} \qquad\Rightarrow\qquad \lambda_{\min} = \frac{hc}{eV} \]
${table(
	["To change…", "Adjust…", "Because…"],
	[
		["the intensity of the beam", "the filament current", "a hotter filament emits more electrons per second, so more photons per second"],
		["the penetration of the beam (its hardness)", "the accelerating p.d.", "a higher p.d. gives photons of greater maximum energy, which are more penetrating"],
	],
)}
${quick("The accelerating p.d. is doubled. What happens to the minimum wavelength?", R`It halves, because \(\lambda_{\min} \propto 1/V\).`)}

<h2>X-ray images and contrast</h2>
<p>An X-ray image is a <b>shadow</b>. The detector records the X-rays that are <b>transmitted</b>.</p>
${fig(xrayShadow, "Bone attenuates X-rays much more than soft tissue, so less intensity reaches the detector behind it.", 74)}
${def("Contrast", "<p>The <b>difference in degrees of blackening</b> between different regions of the image.</p>")}
<p><b>Good contrast</b> needs very different transmitted intensities, which happens when the attenuation coefficients are very different. Bone against muscle gives good contrast. Blood against muscle does not, because their coefficients are similar.</p>
<p>To show soft structures, doctors use a <b>contrast medium</b> with a high attenuation coefficient. A patient may swallow a barium compound to show the gut, or be injected with an iodine compound to show blood vessels.</p>
${trap("Contrast is not sharpness", "<p><b>Sharpness</b> is how clearly the <b>edges</b> of a structure can be seen. <b>Contrast</b> is the difference in blackening between regions. A blurred image can still have good contrast.</p>")}

<h2>Computed tomography (CT)</h2>
<p>An ordinary X-ray image squashes a 3D body onto a flat picture, so structures at different depths overlap. A CT scan solves this.</p>
${fig(ct, "From many views to a 3D image.", 88)}
<ol><li>X-ray images of <b>one section</b> (slice) are taken from <b>many different angles</b>.</li><li>A computer combines these to form a <b>2D image of that section</b>.</li><li>The process is <b>repeated</b> for many sections along an axis.</li><li>The 2D images are <b>combined to form a 3D image</b>.</li></ol>
<p>The 3D image can be viewed from any angle and shows depth. The cost is a <b>much greater radiation dose</b> than one ordinary X-ray, because so many images are taken.</p>

<h2>PET scanning</h2>
<p>Ultrasound and X-rays show <b>structure</b>. Positron emission tomography (PET) shows <b>activity</b>: where a substance is being used in the body.</p>
${def("Tracer", R`<p>A substance containing <b>radioactive nuclei</b> that is introduced into the body and is absorbed by the tissue being studied. For PET, the nuclei decay by <b>β<sup>+</sup> emission</b>.</p>`)}
${def("Annihilation", "<p>What happens when a particle interacts with its <b>antiparticle</b>: their mass is converted into energy. Mass–energy and momentum are both conserved.</p>")}
${fig(annih, "The positron travels only a very short distance in tissue before it meets an electron.", 68)}
<p><b>Why two photons, not one?</b> The total momentum before annihilation is about zero, so it must be zero afterwards. One photon would carry momentum away. Two photons of equal energy travelling in <b>opposite directions</b> have a total momentum of zero.</p>
${derive("Energy and wavelength of each photon", [
	R`Two particles of mass \(m_e\) become two photons, so each photon has the energy of one electron mass (ignoring kinetic energy).`,
	R`\(E = m_ec^2 = 9.11\times10^{-31}\times(3.00\times10^{8})^2 = 8.2\times10^{-14}\ \text{J}\).`,
	R`In MeV: \(\dfrac{8.2\times10^{-14}}{1.60\times10^{-13}} = 0.51\ \text{MeV}\).`,
	R`\(\lambda = \dfrac{hc}{E} = 2.4\times10^{-12}\ \text{m}\): a gamma-ray photon.`,
])}
<h3>From photons to a picture</h3>
${fig(pet, "A ring of detectors surrounds the patient. The two photons of a pair arrive at slightly different times.", 74)}
<ol><li>The gamma photons pass out of the body and are detected by the ring.</li><li>A pair arriving almost together shows that an annihilation occurred on the line between those two detectors.</li><li>The <b>difference in arrival times</b> shows where on that line.</li><li>A computer processes many such events to build an image of the <b>tracer concentration</b> in the tissue.</li></ol>
<p>The tracer's half-life must be long enough to complete the scan, but short enough that the patient is not exposed to radiation for longer than necessary.</p>

<h2>Comparing the methods</h2>
${table(
	["", "Ultrasound", "X-ray and CT", "PET"],
	[
		["Source", "vibrating piezoelectric crystal", "electrons striking a metal target", "β<sup>+</sup> tracer inside the body"],
		["Wave detected", "reflected", "transmitted", "gamma photons emitted from within"],
		["Image shows", "boundaries between tissues", "differences in attenuation", "concentration of tracer"],
		["Ionising?", "no", "yes; CT gives a higher dose", "yes"],
		["Limitation", "cannot see past air or bone easily", "poor soft-tissue contrast without a contrast medium", "needs a short-lived radioactive tracer"],
	],
)}
`,

	formulas: [
		{ tex: R`Z = \rho c`, says: "Specific acoustic impedance = density × speed of sound in the medium", where: R`\(Z\) in kg m<sup>−2</sup> s<sup>−1</sup>`, given: false },
		{ tex: R`\frac{I_R}{I_0} = \frac{(Z_1-Z_2)^2}{(Z_1+Z_2)^2}`, says: "Intensity reflection coefficient at a boundary", where: "no unit; between 0 and 1", given: true },
		{ tex: R`I = I_0e^{-\mu x}`, says: "Attenuation of ultrasound or X-rays", where: R`\(\mu\) in m<sup>−1</sup> with \(x\) in m, or cm<sup>−1</sup> with cm`, given: false },
		{ tex: R`d = \tfrac12 ct`, says: "Depth of a boundary from the echo time", where: R`\(c\) = speed of ultrasound in the tissue`, given: false },
		{ tex: R`\lambda_{\min} = \frac{hc}{eV}`, says: "Minimum X-ray wavelength", where: R`\(V\) = accelerating p.d. in V`, given: false },
		{ tex: R`E = m_ec^2`, says: "Energy of each photon in electron–positron annihilation", where: R`\(m_e = 9.11\times10^{-31}\ \text{kg}\)`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Impedance of fat", marks: 2,
			q: "<p>The density of fat is 950 kg m<sup>−3</sup> and the speed of ultrasound in fat is 1450 m s<sup>−1</sup>. Calculate the specific acoustic impedance of fat.</p>",
			steps: [R`${mk("C1")}\(Z = \rho c = 950\times1450\).`, R`${mk("A1")}\(Z = 1.38\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\).`],
			answer: R`\(1.38\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\)`,
		},
		{
			level: "easy", title: "Shortest wavelength", marks: 3,
			q: "<p>Electrons in an X-ray tube are accelerated through a p.d. of 60 kV. Calculate the minimum wavelength of the X-rays produced.</p>",
			steps: [
				R`${mk("C1")}Maximum photon energy \(= eV = 1.60\times10^{-19}\times60\times10^{3} = 9.6\times10^{-15}\ \text{J}\).`,
				R`${mk("C1")}\(\lambda = \dfrac{hc}{E} = \dfrac{6.63\times10^{-34}\times3.00\times10^{8}}{9.6\times10^{-15}}\).`,
				R`${mk("A1")}\(\lambda = 2.1\times10^{-11}\ \text{m}\).`,
			],
			answer: R`\(2.1\times10^{-11}\ \text{m}\)`,
		},
		{
			level: "standard", title: "How thick is the organ?", marks: 4,
			q: "<p>An ultrasound pulse is sent into the body. Echoes from the front and back surfaces of an organ return after 26 μs and 39 μs. The speed of ultrasound in all the tissues is 1540 m s<sup>−1</sup>. Calculate (a) the depth of the front surface and (b) the thickness of the organ.</p>",
			steps: [
				R`${mk("C1")}The pulse travels there and back: \(d = \tfrac12ct = \tfrac12\times1540\times26\times10^{-6}\).`,
				R`${mk("A1")}\(d = 0.020\ \text{m} = 2.0\ \text{cm}\).`,
				R`${mk("C1")}(b) The extra time is \(39 - 26 = 13\ \mu\text{s}\). Thickness \(= \tfrac12\times1540\times13\times10^{-6}\).`,
				R`${mk("A1")}Thickness \(= 0.010\ \text{m} = 1.0\ \text{cm}\).`,
			],
			answer: "(a) 2.0 cm (b) 1.0 cm",
		},
		{
			level: "standard", title: "Getting past bone", marks: 4,
			q: R`<p>The specific acoustic impedance of soft tissue is \(1.63\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\) and of bone is \(6.50\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\). (a) Calculate the percentage of the incident intensity transmitted from soft tissue into bone. (b) Suggest why it is difficult to image structures behind bone using ultrasound.</p>`,
			steps: [
				R`${mk("C1")}\(\dfrac{I_R}{I_0} = \dfrac{(6.50-1.63)^2}{(6.50+1.63)^2} = \left(\dfrac{4.87}{8.13}\right)^2\).`,
				R`${mk("C1")}\(= 0.359\).`,
				R`${mk("A1")}Transmitted \(= 1 - 0.359 = 0.641\), which is 64%.`,
				R`${mk("B1")}(b) Ultrasound is reflected when it enters the bone, and again when it leaves, on the way in and on the way back. Very little returns to the transducer.`,
			],
			answer: "(a) 64%",
			note: "The factors of 10<sup>6</sup> cancel. Remember to square the bracket: the March 2026 examiner report mentions answers where this was missed.",
		},
		{
			level: "standard", title: "Attenuation coefficient", marks: 4,
			q: "<p>A parallel X-ray beam passes through 4.5 cm of a material. The transmitted intensity is 18% of the incident intensity. Calculate (a) the linear attenuation coefficient and (b) the thickness that would transmit 50%.</p>",
			steps: [
				R`${mk("C1")}\(0.18 = e^{-4.5\mu}\), so \(\ln 0.18 = -4.5\mu\).`,
				R`${mk("A1")}\(\mu = \dfrac{1.715}{4.5} = 0.38\ \text{cm}^{-1}\).`,
				R`${mk("C1")}(b) \(0.50 = e^{-0.381x}\), so \(x = \dfrac{0.693}{0.381}\).`,
				R`${mk("A1")}\(x = 1.8\ \text{cm}\).`,
			],
			answer: "(a) 0.38 cm<sup>−1</sup> (b) 1.8 cm",
		},
		{
			level: "hard", title: "Judging contrast", marks: 6,
			q: "<p>X-rays of intensity <i>I</i><sub>0</sub> are incident on a limb 8.0 cm thick. Beam A passes through soft tissue only. Beam B passes through 6.0 cm of soft tissue and 2.0 cm of bone. The attenuation coefficients are 0.35 cm<sup>−1</sup> for soft tissue and 1.6 cm<sup>−1</sup> for bone. (a) Calculate the transmitted intensity of each beam in terms of <i>I</i><sub>0</sub>. (b) Comment on the contrast of the image.</p>",
			steps: [
				R`${mk("C1")}A: \(I = I_0e^{-0.35\times8.0} = I_0e^{-2.8}\).`,
				R`${mk("A1")}\(I_A = 0.061\,I_0\).`,
				R`${mk("C1")}B: \(I = I_0e^{-(0.35\times6.0 + 1.6\times2.0)} = I_0e^{-5.3}\).`,
				R`${mk("A1")}\(I_B = 5.0\times10^{-3}\,I_0\).`,
				R`${mk("B1")}(b) Ratio \(I_A/I_B = 12\), so the transmitted intensities are very different.`,
				R`${mk("B1")}The degrees of blackening are very different, so the contrast is good.`,
			],
			answer: R`(a) \(0.061I_0\) and \(5.0\times10^{-3}I_0\) (b) good contrast`,
			note: "Your comment must refer to the values you calculated.",
		},
		{
			level: "hard", title: "The hot target", marks: 6,
			q: "<p>An X-ray tube operates at 90 kV with an electron beam current of 25 mA. Only 0.80% of the electrical power becomes X-rays. (a) Calculate the number of electrons hitting the target per second. (b) Calculate the power of the X-ray beam. (c) The target has mass 0.12 kg and specific heat capacity 134 J kg<sup>−1</sup> K<sup>−1</sup>. Estimate its temperature rise during a 0.30 s exposure, and state an assumption.</p>",
			steps: [
				R`${mk("A1")}Number per second \(= \dfrac{I}{e} = \dfrac{0.025}{1.60\times10^{-19}} = 1.6\times10^{17}\ \text{s}^{-1}\).`,
				R`${mk("C1")}(b) Input power \(= VI = 90\times10^{3}\times0.025 = 2250\ \text{W}\).`,
				R`${mk("A1")}X-ray power \(= 0.0080\times2250 = 18\ \text{W}\).`,
				R`${mk("C1")}(c) Thermal energy \(= (2250 - 18)\times0.30 = 670\ \text{J}\).`,
				R`${mk("A1")}\(\Delta T = \dfrac{Q}{mc} = \dfrac{670}{0.12\times134} = 42\ \text{K}\).`,
				R`${mk("B1")}Assumption: no thermal energy is lost from the target during the exposure.`,
			],
			answer: R`(a) \(1.6\times10^{17}\ \text{s}^{-1}\) (b) 18 W (c) 42 K`,
			note: "This is an average for the whole target. The spot where the beam lands gets far hotter, so real targets rotate and use tungsten.",
		},
		{
			level: "hard", title: "Locating an annihilation", marks: 6,
			q: "<p>In a PET scanner, an electron and a positron, both effectively at rest, annihilate. (a) Calculate the momentum of each photon produced. (b) The two photons are detected 0.40 ns apart. Calculate how far the annihilation was from the midpoint between the two detectors. (c) State the assumption you made about the speed of the photons.</p>",
			steps: [
				R`${mk("C1")}\(E = m_ec^2 = 8.20\times10^{-14}\ \text{J}\) for each photon.`,
				R`${mk("A1")}\(p = \dfrac{E}{c} = \dfrac{8.20\times10^{-14}}{3.00\times10^{8}} = 2.7\times10^{-22}\ \text{N s}\).`,
				R`${mk("C1")}(b) One photon travels further by \(c\,\Delta t = 3.00\times10^{8}\times0.40\times10^{-9} = 0.12\ \text{m}\).`,
				R`${mk("C1 A1")}Moving a distance \(x\) from the midpoint makes one path longer by \(x\) and the other shorter by \(x\), so the difference is \(2x\). \(x = 0.060\ \text{m}\).`,
				R`${mk("B1")}(c) The photons travel at \(c\), the speed in free space, all the way.`,
			],
			answer: R`(a) \(2.7\times10^{-22}\ \text{N s}\) (b) 6.0 cm`,
		},
		{
			level: "critical", title: "Following a pulse", marks: 7,
			q: R`<p>An ultrasound pulse of intensity \(I_0\) enters soft tissue, travels 5.0 cm to a boundary, is partly reflected and returns to the surface. The attenuation coefficient of the tissue is 0.15 cm<sup>−1</sup>. (a) The boundary is with bone, and the intensity reflection coefficient is 0.36. Calculate the intensity of the returning pulse at the surface in terms of \(I_0\). (b) Repeat for a boundary with muscle, where the coefficient is 0.0094. (c) Suggest why the signals from deeper boundaries are amplified more before an image is formed.</p>`,
			steps: [
				R`${mk("C1")}The pulse passes through the tissue twice, a total of 10.0 cm: factor \(e^{-0.15\times10.0} = e^{-1.5} = 0.223\).`,
				R`${mk("C1")}Multiply by the reflection coefficient: \(0.223\times0.36\).`,
				R`${mk("A1")}\(I = 0.080\,I_0\).`,
				R`${mk("C1 A1")}(b) \(0.223\times0.0094 = 2.1\times10^{-3}\), so \(I = 2.1\times10^{-3}\,I_0\).`,
				R`${mk("B1")}(c) Echoes from deeper boundaries have travelled through more tissue, so they are attenuated more.`,
				R`${mk("B1")}Without extra amplification, similar boundaries at different depths would look different.`,
			],
			answer: R`(a) \(0.080I_0\) (b) \(2.1\times10^{-3}I_0\)`,
			note: "The trap is attenuating over 5.0 cm instead of 10.0 cm.",
		},
		{
			level: "critical", title: "Finding a hidden thickness", marks: 5,
			q: "<p>An X-ray beam passes through a limb of total thickness 10.0 cm, made of soft tissue (0.35 cm<sup>−1</sup>) with a layer of bone (1.6 cm<sup>−1</sup>) of unknown thickness <i>t</i>. The transmitted intensity is 0.0040 of the incident intensity. Calculate <i>t</i>.</p>",
			steps: [
				R`${mk("C1")}Soft tissue thickness is \((10.0 - t)\): \(0.0040 = e^{-[0.35(10.0-t) + 1.6t]}\).`,
				R`${mk("C1")}Take logs: \(5.521 = 0.35(10.0 - t) + 1.6t\).`,
				R`${mk("C1")}\(5.521 = 3.5 + 1.25t\).`,
				R`${mk("C1")}\(t = \dfrac{2.021}{1.25}\).`,
				R`${mk("A1")}\(t = 1.6\ \text{cm}\).`,
			],
			answer: "1.6 cm",
			note: "Sense check: with no bone, the fraction transmitted would be e<sup>−3.5</sup> = 0.030. The actual value is lower, so there must be some bone.",
		},
	],

	exam: {
		intro: "<p>Medical physics is examined in Paper 4. Questions mix short explanations worth two to four marks with straightforward calculations, so the marks are very learnable. Definitions of specific acoustic impedance and of contrast, explanations of CT and PET, and attenuation through one or two layers all appear in recent papers.</p>",
		patterns: [
			["Explain how ultrasound is generated, or how it is detected", "Three linked steps. Check which direction is asked for."],
			["Calculate an intensity reflection coefficient, then comment", "Square the bracket. Then say almost all is reflected, or almost all is transmitted."],
			["Explain the use of gel", "Compare with and without. Mention impedance."],
			["Attenuation through one or more layers", "Add the exponents. Watch for “absorbed” against “transmitted”."],
			["Explain X-ray production, and find the minimum wavelength", R`Electrons decelerate at the target. \(eV = hc/\lambda\).`],
			["Outline how a CT image is formed", "Section, many angles, 2D image, repeat, combine to 3D."],
			["Explain how PET produces an image; calculate photon energy", R`Annihilation, two photons, opposite directions, arrival times. \(E = mc^2\).`],
		],
		wording: [
			["Define specific acoustic impedance", "The product of the density of the medium and the speed of sound in the medium."],
			["Explain how ultrasound is detected", "The ultrasound wave makes the piezoelectric crystal vibrate; the vibrations generate an e.m.f. across the crystal."],
			["Explain how reflected pulses give diagnostic information", "The time delay gives the depth of the boundary; the intensity gives information about the nature of the boundary."],
			["State what is meant by contrast", "The difference in degrees of blackening."],
			["Explain why an image has good contrast", "The attenuation coefficients are very different, so the transmitted intensities are very different."],
			["Explain why two photons are produced, in opposite directions", "To conserve momentum: the total momentum before annihilation is (about) zero."],
			["Explain why a tracer needs a suitable half-life", "Long enough for the scan to be completed; short enough that the patient is not exposed to radiation unnecessarily."],
		],
		mistakes: [
			"Saying “more” ultrasound is reflected when impedances are very different. Say <b>almost all</b>.",
			"Defining impedance as “density × speed” without saying it is the speed of <b>sound in the medium</b>.",
			"Using the speed of ultrasound in the wrong medium.",
			"Forgetting to square in the reflection formula, or forgetting to halve the echo distance.",
			"Mixing cm and m in μ<i>x</i>.",
			"Rounding to two figures when the question asks for three, or the reverse. The March 2026 report mentions both.",
			"Saying the tracer emits gamma rays. It emits positrons; the gamma photons come from annihilation.",
		],
	},

	practice: [
		{ level: "easy", q: "State what happens to a piezoelectric crystal when an alternating p.d. is applied across it.", a: "It changes shape repeatedly (expands and contracts), so it vibrates at the frequency of the p.d." },
		{ level: "easy", q: R`X-rays with a minimum wavelength of \(2.5\times10^{-11}\ \text{m}\) are needed. Calculate the accelerating p.d.`, a: R`\(V = hc/(e\lambda) = 5.0\times10^{4}\ \text{V}\)` },
		{ level: "standard", q: R`Calculate the percentage of ultrasound intensity transmitted from fat (\(Z = 1.38\times10^{6}\)) into muscle (\(Z = 1.70\times10^{6}\)), both in kg m<sup>−2</sup> s<sup>−1</sup>.`, a: R`\((0.32/3.08)^2 = 0.011\) reflected, so 98.9% transmitted` },
		{ level: "standard", q: "The thickness of a metal that halves the intensity of an X-ray beam is 1.2 mm. State the fraction transmitted by 3.6 mm, and calculate the attenuation coefficient.", a: R`\((1/2)^3 = 1/8\); \(\mu = 0.693/1.2 = 0.58\ \text{mm}^{-1}\)` },
		{ level: "standard", q: "Explain why a patient may be asked to swallow a barium compound before an X-ray of the stomach.", a: "Soft tissues have similar attenuation coefficients, so contrast is poor. Barium has a high attenuation coefficient, so much less intensity is transmitted through the stomach, giving good contrast." },
		{ level: "hard", q: R`Ultrasound in medium 1 (\(Z_1 = 1.5\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\)) meets medium 2, which has a greater impedance. 25% of the intensity is reflected. Calculate \(Z_2\).`, a: R`\(\dfrac{Z_2-Z_1}{Z_2+Z_1} = \sqrt{0.25} = 0.50\), so \(Z_2 = 3Z_1 = 4.5\times10^{6}\ \text{kg m}^{-2}\,\text{s}^{-1}\)` },
		{ level: "hard", q: "A tracer containing fluorine-18 (half-life 110 minutes) has an activity of 400 MBq when injected. Calculate the activity after 4.0 hours, assuming none leaves the body.", a: R`\(400\,e^{-0.693\times240/110} = 88\ \text{MBq}\)` },
		{ level: "critical", q: "An electron and a positron each have kinetic energy 0.20 MeV and are travelling in opposite directions when they annihilate. Calculate the wavelength of each photon.", a: R`Each photon has \(8.20\times10^{-14} + 0.20\times1.60\times10^{-13} = 1.14\times10^{-13}\ \text{J}\); \(\lambda = hc/E = 1.7\times10^{-12}\ \text{m}\)` },
		{ level: "critical", q: "Two X-ray beams of equal incident intensity pass through the same total thickness of a limb. Beam A meets only soft tissue. Beam B meets some bone as well. Show that the ratio of the transmitted intensities depends only on the bone thickness and the difference between the two attenuation coefficients.", a: R`For total thickness \(L\) and bone thickness \(t\): \(I_A = I_0e^{-\mu_sL}\) and \(I_B = I_0e^{-\mu_s(L-t)-\mu_bt}\). So \(I_A/I_B = e^{(\mu_b-\mu_s)t}\), with no \(L\).` },
	],

	recap: [
		"Piezoelectric crystal: p.d. changes its shape; changing its shape generates an e.m.f.",
		R`Echo time gives depth (\(d = \tfrac12ct\)). Echo intensity gives the nature of the boundary.`,
		R`\(Z = \rho c\). Similar impedances: almost all transmitted. Very different: almost all reflected. Gel removes the air gap.`,
		R`\(I = I_0e^{-\mu x}\) for ultrasound and X-rays. For layers, add the exponents.`,
		R`X-rays: electrons decelerate at a metal target. \(\lambda_{\min} = hc/eV\).`,
		"CT: one section from many angles gives a 2D image; repeat and combine for 3D.",
		R`PET: β<sup>+</sup> tracer, annihilation, two 0.51 MeV photons in opposite directions, arrival times give position.`,
	],

	checks: [
		["quick echo", (1500 * 40e-6) / 2, 0.03],
		["fat muscle", alpha(1.4, 1.7), 0.009, 0.05], ["muscle bone", alpha(1.7, 6.5), 0.34, 0.02], ["air skin", alpha(0.00043, 1.6), 0.999],
		["annih J", me * c * c, 8.2e-14], ["annih MeV", (me * c * c) / 1.6e-13, 0.51], ["annih l", h / (me * c), 2.4e-12, 0.02],
		["Ex1", 950 * 1450, 1.38e6], ["Ex2 E", e * 6e4, 9.6e-15], ["Ex2", (h * c) / (e * 6e4), 2.1e-11, 0.02],
		["Ex3 a", 0.5 * 1540 * 26e-6, 0.02], ["Ex3 b", 0.5 * 1540 * 13e-6, 0.01],
		["Ex4", alpha(6.5, 1.63), 0.359], ["Ex4 T", 1 - alpha(6.5, 1.63), 0.641],
		["Ex5 mu", -Math.log(0.18) / 4.5, 0.38], ["Ex5 half", Math.LN2 / (-Math.log(0.18) / 4.5), 1.8, 0.02],
		["Ex6 A", Math.exp(-2.8), 0.061], ["Ex6 B", Math.exp(-5.3), 5.0e-3], ["Ex6 ratio", Math.exp(2.5), 12, 0.02],
		["Ex7 n", 0.025 / e, 1.6e17, 0.03], ["Ex7 P", 9e4 * 0.025, 2250], ["Ex7 X", 0.008 * 2250, 18], ["Ex7 Q", 2232 * 0.3, 670], ["Ex7 T", (2232 * 0.3) / (0.12 * 134), 42],
		["Ex8 p", me * c, 2.7e-22, 0.02], ["Ex8 x", (c * 0.4e-9) / 2, 0.06],
		["Ex9 f", Math.exp(-1.5), 0.223], ["Ex9 a", Math.exp(-1.5) * 0.36, 0.08], ["Ex9 b", Math.exp(-1.5) * 0.0094, 2.1e-3],
		["Ex10", (-Math.log(0.004) - 3.5) / 1.25, 1.6, 0.02], ["Ex10 ln", -Math.log(0.004), 5.521], ["Ex10 note", Math.exp(-3.5), 0.03],
		["P2", (h * c) / (e * 2.5e-11), 5e4], ["P3", 100 * (1 - alpha(1.38, 1.7)), 98.9], ["P4", Math.LN2 / 1.2, 0.58], ["P6", alpha(1.5, 4.5), 0.25],
		["P7", 400 * 2 ** (-240 / 110), 88], ["P8 E", me * c * c + 0.2 * 1.6e-13, 1.14e-13], ["P8", (h * c) / (me * c * c + 0.2 * 1.6e-13), 1.7e-12, 0.03],
	],
};
