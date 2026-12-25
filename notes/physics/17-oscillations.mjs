import { arc, arrow, C, circle, curve, def, derive, dim, dot, fig, figs, ground, group, key, line, M, mk, path, plot, poly, quick, R, rect, spring, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const pi = Math.PI;

// ---------- figures ----------

const cover = (() => {
	const mid = 88;
	const out = [ground(30, 14, 110, 14, "above"), spring(70, 14, 70, 78, { n: 8, amp: 9, c: C.teal }), rect(52, 78, 36, 26, { fill: C.fillTeal, c: C.teal }), line(100, mid, 600, mid, { c: C.grey, w: 1, dash: true })];
	out.push(curve((x) => mid - 48 * Math.sin((x - 130) / 32), 130, 590, { c: C.teal, w: 2.8 }), arrow(118, mid, 118, mid - 46, { c: C.orange }), arrow(118, mid, 118, mid + 46, { c: C.orange }));
	out.push(T(350, 166, "back and forth, with the same period every time"));
	return svg(620, 176, out);
})();

const terms = plot({
	w: 470, h: 260, x: [0, 10], y: [-4, 4], xl: "t", yl: R`x`, xt: [[4, ""]], yt: [[3, "+x_0"], [-3, "-x_0"]],
	curves: [{ f: (t) => 3 * Math.sin((pi / 2) * t), to: 9.4 }],
	lines: [{ from: [0, 3], to: [9.4, 3] }, { from: [0, -3], to: [9.4, -3] }],
	arrows: [{ from: [1, 0], to: [1, 3], c: C.orange, both: true }, { from: [1, 3.45], to: [5, 3.45], c: C.purple, both: true }],
	texts: [{ at: [2.15, 1.7], s: "amplitude", c: C.orange, a: "start" }, { at: [3, 3.7], s: "period", c: C.purple }, { at: [4.42, -0.5], m: "T" }],
});

const phase = plot({
	w: 440, h: 230, x: [0, 9], y: [-2.6, 2.6], xl: "t", yl: "x",
	curves: [
		{ f: (t) => 2 * Math.sin((pi / 2) * t), to: 8.4, c: C.blue },
		{ f: (t) => 1.3 * Math.sin((pi / 2) * (t - 1)), to: 8.4, c: C.orange, dash: "7 4" },
	],
	lines: [{ from: [5, 2.05], to: [5, 2.5] }, { from: [6, 1.35], to: [6, 2.5] }],
	arrows: [{ from: [5, 2.35], to: [6, 2.35], both: true, c: C.ink }],
	texts: [{ at: [6.15, 2.2], m: R`\Delta t`, a: "start" }, { at: [0.75, 2.25], s: "A", c: C.blue }, { at: [2.15, 1.65], s: "B", c: C.orange }],
});

const axFig = plot({
	w: 340, h: 270, x: [-3, 3], y: [-3, 3], xl: "x", yl: "a", xt: [[-2.4, "-x_0"], [2.4, "+x_0"]],
	curves: [{ f: (x) => -x, from: -2.4, to: 2.4, c: C.blue }], lines: [{ from: [2.4, -0.62], to: [2.4, -2.4] }, { from: [0, -2.4], to: [2.4, -2.4] }],
	texts: [{ at: [0.35, 1.6], m: R`\text{gradient}=-\omega^2`, a: "start" }, { at: [-0.25, -2.4], m: R`-\omega^2x_0`, a: "end" }],
});

const springMass = svg(
	330, 260,
	ground(20, 16, 310, 16, "above"),
	spring(70, 16, 70, 112, { n: 8 }), rect(52, 112, 36, 28, { fill: C.fillGrey }), T(70, 236, "equilibrium"), T(70, 252, "no resultant force", { size: 12, c: C.grey }),
	line(14, 126, 316, 126, { c: C.light, dash: true }),
	spring(170, 16, 170, 154, { n: 8 }), rect(152, 154, 36, 28, { fill: C.fillBlue }), arrow(200, 126, 200, 168, { c: C.blue }), M(214, 146, "x", { c: C.blue }), arrow(142, 168, 142, 130, { c: C.orange }), M(130, 150, "F", { c: C.orange }), T(170, 236, "below"), T(170, 252, "force acts up", { size: 12, c: C.grey }),
	spring(270, 16, 270, 70, { n: 8 }), rect(252, 70, 36, 28, { fill: C.fillBlue }), arrow(300, 126, 300, 84, { c: C.blue }), M(312, 106, "x", { c: C.blue }), arrow(242, 84, 242, 122, { c: C.orange }), M(230, 104, "F", { c: C.orange }), T(270, 236, "above"), T(270, 252, "force acts down", { size: 12, c: C.grey }),
);

const circleFig = (() => {
	const cx = 100, cy = 110, r = 72, th = 0.72;
	const px = cx + r * Math.cos(th), py = cy - r * Math.sin(th);
	return svg(
		440, 220,
		circle(cx, cy, r, { c: C.grey }), line(cx - r - 10, cy, 420, cy, { c: C.light }), arrow(cx, cy, px, py, { c: C.blue }), dot(px, py, 5, C.orange), arc(cx, cy, 26, 0, (th * 180) / pi, R`\omega t`, { gap: 16 }),
		M(112, 74, "x_0", { c: C.blue }), line(px, py, 214 + (th * 180) / (2 * pi), py, { c: C.orange, dash: true, w: 1.3 }),
		curve((x) => cy - r * Math.sin(((x - 214) / 180) * 2 * pi), 214, 414, { c: C.blue, w: 2.4 }), dot(214 + (th * 180) / (2 * pi), py, 5, C.orange),
		M(324, 60, R`x = x_0\sin\omega t`), T(100, 208, "steady rotation"), T(314, 208, "simple harmonic motion"),
	);
})();

const xva = (() => {
	const mk1 = (f, yl, c, last) => plot({ w: 440, h: 128, left: 46, x: [0, 2], y: [-1.25, 1.25], xl: last ? "t" : R`\,`, yl, xt: last ? [[0.5, ""], [1, ""], [1.5, ""]] : [], texts: last ? [[0.5, R`\tfrac{T}{2}`], [1, "T"], [1.5, R`\tfrac{3T}{2}`]].map(([v, m]) => ({ at: [v, -1.75], m })) : [], curves: [{ f, c, to: 1.9 }], lines: [0.25, 0.5, 0.75, 1].map((t) => ({ from: [t, -1.2], to: [t, 1.2], c: "#c9d3d6", w: 1 })) }).replace(/<svg[^>]*>|<\/svg>/g, "");
	return svg(
		440, 372,
		group("translate(0 0)", mk1((t) => Math.sin(2 * pi * t), R`x`, C.blue)),
		group("translate(0 120)", mk1((t) => Math.cos(2 * pi * t), R`v`, C.orange)),
		group("translate(0 240)", mk1((t) => -Math.sin(2 * pi * t), R`a`, C.purple, true)),
	);
})();

const loop = plot({
	w: 320, h: 260, x: [-1.4, 1.4], y: [-1.4, 1.4], xl: "x", yl: "v",
	curves: [{ pts: Array.from({ length: 121 }, (_, i) => [Math.cos((i * pi) / 60), Math.sin((i * pi) / 60)]) }],
	arrows: [{ from: [0.62, Math.sqrt(1 - 0.62 ** 2)], to: [0.76, Math.sqrt(1 - 0.76 ** 2)], c: C.blue, w: 2.4 }, { from: [-0.62, -Math.sqrt(1 - 0.62 ** 2)], to: [-0.76, -Math.sqrt(1 - 0.76 ** 2)], c: C.blue, w: 2.4 }],
	texts: [{ at: [0.07, 1.17], m: R`v_0=\omega x_0`, a: "start" }, { at: [1.18, -0.15], m: "+x_0" }, { at: [-1.2, -0.15], m: "-x_0" }],
});

const energyX = plot({
	w: 400, h: 260, x: [-1.3, 1.3], y: [0, 1.25], xl: "x", yl: R`\text{energy}`, xt: [[-1, "-x_0"], [1, "+x_0"]],
	curves: [{ f: (x) => x * x, from: -1, to: 1, c: C.orange, label: R`E_P`, at: [0.62, 0.2] }, { f: (x) => 1 - x * x, from: -1, to: 1, c: C.blue, label: R`E_K`, at: [0.4, 0.9] }, { f: () => 1, from: -1, to: 1, c: C.ink, dash: true }],
	texts: [{ at: [0.06, 1.1], s: "total energy (constant)", a: "start" }],
});
const energyT = plot({
	w: 400, h: 230, x: [0, 1.15], y: [0, 1.25], xl: "t", yl: R`\text{energy}`, xt: [[0.5, R`\tfrac{T}{2}`], [1, "T"]],
	curves: [{ f: (t) => Math.sin(2 * pi * t) ** 2, to: 1, c: C.orange }, { f: (t) => Math.cos(2 * pi * t) ** 2, to: 1, c: C.blue }, { f: () => 1, to: 1, c: C.ink, dash: true }],
	texts: [{ at: [0.25, 1.1], s: "potential", c: C.orange }, { at: [0.5, 1.1], s: "kinetic", c: C.blue }, { at: [0.82, 1.1], s: "total" }],
});

const damping = plot({
	w: 470, h: 270, x: [0, 5], y: [-1.1, 1.2], xl: "t", yl: "x", yt: [[1, "x_0"]],
	curves: [
		{ f: (t) => Math.exp(-0.28 * t) * Math.cos(2 * pi * t), c: C.blue, to: 4.8 },
		{ f: (t) => (1 + 2 * pi * t) * Math.exp(-2 * pi * t), c: C.teal, to: 4.8, w: 2.8 },
		{ f: (t) => (39.5 * Math.exp(-t) - Math.exp(-39.5 * t)) / 38.5, c: C.orange, to: 4.8, dash: "8 4" },
	],
	texts: [{ at: [2.5, -0.85], s: "light damping", c: C.blue }, { at: [2.55, 0.8], s: "heavy damping", c: C.orange }, { at: [0.6, 1.08], s: "critical damping: back to zero soonest", c: C.teal, a: "start" }],
	lines: [{ from: [1.0, 1.0], to: [0.45, 0.24], c: C.teal, w: 1, dash: false }, { from: [2.4, 0.74], to: [1.6, 0.23], c: C.orange, w: 1, dash: false }],
});

const amp = (f, z) => 1 / Math.sqrt((1 - f * f) ** 2 + (2 * z * f) ** 2);
const resonance = plot({
	w: 460, h: 290, x: [0, 2.2], y: [0, 5.6], xl: R`\text{driving frequency}`, yl: R`\text{amplitude}`, xt: [[1, "f_0"]],
	curves: [{ f: (f) => amp(f, 0.095), c: C.blue }, { f: (f) => amp(f, 0.19), c: C.teal }, { f: (f) => amp(f, 0.42), c: C.orange }],
	lines: [{ from: [1, 0], to: [1, 5.35] }],
	texts: [{ at: [1.13, 4.6], s: "light damping", c: C.blue, a: "start" }, { at: [1.2, 2.4], s: "more damping", c: C.teal, a: "start" }, { at: [0.2, 1.95], s: "heavy damping", c: C.orange, a: "start" }],
});

const barton = svg(
	360, 210,
	line(20, 30, 340, 30, { w: 3, c: C.grey }), line(56, 30, 56, 130, { c: C.orange, w: 1.8 }), circle(56, 138, 11, { fill: C.orange, c: C.orange }), T(56, 172, "driver", { c: C.orange }),
	[[116, 52], [168, 78], [220, 100], [272, 124], [318, 148]].map(([x, l]) => line(x, 30, x, 30 + l, { c: l === 100 ? C.blue : C.grey, w: 1.4 }) + circle(x, 30 + l + 6, 6, { fill: l === 100 ? C.blue : "#fff", c: l === 100 ? C.blue : C.grey })),
	arrow(200, 160, 240, 160, { c: C.blue, both: true, head: 7 }), T(220, 184, "same length: large swing", { c: C.blue }),
);

const readX = plot({
	w: 420, h: 230, x: [0, 1.4], y: [-10, 10], xl: R`t\,/\,\text{s}`, yl: R`x\,/\,\text{cm}`, xt: [0.2, 0.4, 0.6, 0.8, 1, 1.2].map((v) => [v, ""]), yt: [-8, -4, 4, 8], grid: true,
	texts: [0.2, 0.4, 0.6, 0.8, 1, 1.2].map((v) => ({ at: [v, -11.4], s: v.toFixed(1), size: 12 })),
	curves: [{ f: (t) => 8 * Math.sin((2 * pi * t) / 0.8), to: 1.3 }],
});
const readA = plot({
	w: 360, h: 250, x: [-2.6, 2.6], y: [-6, 6], xl: R`x\,/\,\text{cm}`, yl: R`a\,/\,\text{m s}^{-2}`, xt: [-2, -1, 1, 2], yt: [-4.5, 4.5], grid: true,
	curves: [{ f: (x) => -2.25 * x, from: -2, to: 2 }],
});
const tideFig = plot({
	w: 440, h: 220, x: [0, 14], y: [0, 12], xl: R`t\,/\,\text{h}`, yl: R`\text{depth}\,/\,\text{m}`, xt: [[6.2, "6.2"], [12.4, "12.4"]], yt: [3, 5, 7, 11],
	curves: [{ f: (t) => 7 - 4 * Math.cos((2 * pi * t) / 12.4), to: 13.4 }], lines: [{ from: [0, 5], to: [13.4, 5], c: C.orange }, { from: [0, 7], to: [13.4, 7] }],
	texts: [{ at: [6.2, 5.6], s: "ship needs 5.0 m", c: C.orange }],
});
const tube = svg(
	340, 210,
	rect(40, 70, 220, 126, { fill: C.fillBlue, c: C.blue, w: 1.4 }), rect(130, 26, 36, 126, { fill: "#fff", r: 6 }), rect(133, 122, 30, 27, { fill: C.fillGrey, c: C.grey, w: 1 }), T(182, 140, "sand", { a: "start", size: 12 }), line(180, 136, 162, 136, { c: C.grey, w: 1 }),
	arrow(110, 70, 110, 100, { c: C.orange }), M(96, 86, "x", { c: C.orange }), T(272, 134, "water", { a: "start" }), arrow(148, 188, 148, 158, { c: C.blue }), T(200, 180, "extra upthrust", { c: C.blue }),
);

const w5 = (2 * pi) / 0.9;

export default {
	num: 17,
	code: "A2",
	name: "Oscillations",
	papers: "Paper 4",
	hook: "Swings, springs, tides and quartz watches all move to the same mathematical rhythm. Learn one pattern and you can describe them all.",
	cover,
	learn: [
		"use amplitude, period, frequency, angular frequency and phase difference",
		"state the two conditions for simple harmonic motion, and show that motion is simple harmonic from a graph",
		"use the equations for displacement, velocity and acceleration",
		"describe how energy moves between kinetic and potential, and calculate the total",
		"sketch light, critical and heavy damping",
		"explain resonance and sketch how it depends on damping",
	],
	need: ["Angular speed and radians (topic 12)", R`Your calculator in <b>radian mode</b> for \(\sin\omega t\)`, "Hooke's law and kinetic energy (topics 5 and 6)"],

	body: R`
<h2>Describing an oscillation</h2>
<p>An oscillation is a repeated to-and-fro motion about an <b>equilibrium position</b>, the place where the object would sit at rest.</p>
${fig(terms, "Displacement against time for one oscillating object.", 72)}
${table(
	["Term", "Meaning", "Symbol, unit"],
	[
		["Displacement", "distance from the equilibrium position in a stated direction", R`\(x\), m`],
		["Amplitude", "maximum displacement from the equilibrium position", R`\(x_0\), m`],
		["Period", "time for one complete oscillation", R`\(T\), s`],
		["Frequency", "number of oscillations per unit time", R`\(f\), Hz`],
		["Angular frequency", R`\(2\pi\) × frequency`, R`\(\omega\), \(\text{rad s}^{-1}\)`],
		["Phase difference", "how far one oscillation is ahead of or behind another, as an angle", R`\(\phi\), rad or °`],
	],
)}
\[ T = \frac1f = \frac{2\pi}{\omega} \qquad\qquad \omega = 2\pi f \]
${fig(phase, R`Same period, different phase. B reaches its peak a time \(\Delta t\) after A.`, 64)}
<p>One full oscillation is \(2\pi\) radians, so a time lag \(\Delta t\) means a phase difference of</p>
\[ \phi = \frac{\Delta t}{T}\times 2\pi \]
<p>In the graph \(\Delta t\) is a quarter of a period, so \(\phi = \pi/2\) rad, or 90°. The amplitudes are different, but that has no effect on phase.</p>
${trap("Counting the amplitude twice", "<p>Amplitude is measured from the <b>middle</b> to one extreme. If a block moves between heights of 4.0 cm and 10.0 cm, the amplitude is 3.0 cm, not 6.0 cm. In one full oscillation it travels <b>four</b> amplitudes.</p>")}

<h2>What makes it simple harmonic</h2>
<p>Pull a mass on a spring down and it is pulled up. Push it up and it is pulled down. The further you move it, the harder it is pulled back.</p>
${fig(springMass, "The resultant force always points back towards the equilibrium position.", 56)}
${def("Simple harmonic motion", "<p>Motion in which the <b>acceleration is proportional to the displacement</b> from a fixed point, and is always in the <b>opposite direction</b> to the displacement (directed towards the fixed point).</p>")}
\[ a = -\omega^2 x \]
<p>Two marks, two conditions. The minus sign is the second condition written in algebra.</p>
${fig(axFig, "The signature of simple harmonic motion: a straight line through the origin with a negative gradient.", 40)}
${key("What the a–x graph proves", R`<p><b>Straight line through the origin</b>: \(a\) is proportional to \(x\). <b>Negative gradient</b>: \(a\) is always opposite in direction to \(x\). The size of the gradient is \(\omega^2\), so the graph also gives you the period.</p>`)}
${derive("Why a mass on a spring obeys the rule", [
	R`Displace the mass by \(x\) from equilibrium. The change in the spring force is \(kx\), and it acts back towards equilibrium, so the resultant force is \(F = -kx\).`,
	R`Newton's second law: \(ma = -kx\), so \(a = -\dfrac{k}{m}x\).`,
	R`\(k\) and \(m\) are constant, so \(a \propto -x\): the motion is simple harmonic, with \(\omega^2 = k/m\).`,
])}
<p>You do not have to remember \(\omega^2=k/m\), but the method is worth owning. Critical questions give you an unfamiliar system and ask you to reach \(a = -(\text{constant})\,x\).</p>
${quick(R`An object obeys \(a = -25x\) in SI units. What is its period?`, R`\(\omega = \sqrt{25} = 5.0\ \text{rad s}^{-1}\), so \(T = 2\pi/5.0 = 1.26\ \text{s}\).`)}

<h2>The equations of motion</h2>
${story("The shadow of a turntable", R`<p>Stick a pencil upright near the edge of a turntable and shine a torch at it from the side. The pencil goes round in a circle at a steady rate, but its shadow on the wall moves to and fro in simple harmonic motion. That is why angles, radians and \(\omega\) turn up in motion that goes nowhere near a circle.</p>`)}
${fig(circleFig, R`The height of a point moving steadily round a circle follows \(x = x_0\sin\omega t\).`, 66)}
${table(
	["Quantity", "Equation", "Largest value", "Where"],
	[
		["Displacement", R`\(x = x_0\sin\omega t\)`, R`\(x_0\)`, "at the ends"],
		["Velocity", R`\(v = v_0\cos\omega t\)`, R`\(v_0 = \omega x_0\)`, "at the equilibrium position"],
		["Velocity (no time needed)", R`\(v = \pm\omega\sqrt{x_0^2 - x^2}\)`, R`\(v_0 = \omega x_0\)`, "at the equilibrium position"],
		["Acceleration", R`\(a = -\omega^2x\)`, R`\(a_0 = \omega^2x_0\)`, "at the ends"],
	],
)}
<p>The sine form assumes that timing starts as the object passes through equilibrium. If it is <b>released from an extreme</b> at \(t=0\), use \(x = x_0\cos\omega t\) instead.</p>
${trap("Calculator in degrees", R`<p>\(\omega t\) is in <b>radians</b>. If \(\omega = 5.0\ \text{rad s}^{-1}\) and \(t = 0.20\ \text{s}\), then \(\sin(1.0) = 0.84\). In degree mode you would get 0.017. If your displacement comes out absurdly small, check the mode.</p>`)}

<h2>Reading the graphs</h2>
<p>Velocity is the gradient of displacement–time. Acceleration is the gradient of velocity–time. That is all you need to draw these three in the right order.</p>
${fig(xva, "Displacement, velocity and acceleration on the same time axis.", 54)}
${table(
	["", "At the equilibrium position", "At an extreme"],
	[
		["Displacement", "zero", R`maximum, \(\pm x_0\)`],
		["Speed", R`maximum, \(\omega x_0\)`, "zero"],
		["Acceleration", "zero", R`maximum, \(\omega^2x_0\), towards the centre`],
		["Kinetic energy", "maximum", "zero"],
		["Potential energy", "minimum", "maximum"],
	],
)}
<p>Velocity is a quarter of a cycle (\(\pi/2\)) ahead of displacement. Acceleration is half a cycle (\(\pi\)) out of phase with displacement, which is the minus sign again.</p>
${fig(loop, R`Velocity against displacement is a closed loop. It crosses the axes at \(\pm x_0\) and \(\pm\omega x_0\).`, 44)}

<h2>Energy in simple harmonic motion</h2>
<p>As the object swings, energy passes back and forth between kinetic and potential. With no damping the total never changes.</p>
${figs([[energyX, "Energy against displacement."], [energyT, "Energy against time. Each energy peaks twice per oscillation."]])}
${derive("Total energy", [
	R`At the equilibrium position, taking the potential energy there as zero, all the energy is kinetic: \(E = \tfrac12mv_0^2\).`,
	R`The maximum speed is \(v_0 = \omega x_0\).`,
	R`So \(E = \tfrac12 m\omega^2x_0^2\).`,
])}
<p>At any other displacement:</p>
\[ E_K = \tfrac12 m\omega^2(x_0^2 - x^2) \qquad\qquad E_P = \tfrac12 m\omega^2x^2 \]
${key("Energy depends on amplitude squared", "<p>Double the amplitude and the energy is four times as large. If the amplitude falls to half, only a quarter of the energy is left.</p>")}
${quick("At what fraction of the amplitude are kinetic and potential energy equal?", R`\(x^2 = \tfrac12x_0^2\), so \(x = 0.71x_0\). Not half way.`)}

<h2>Damping</h2>
<p>Real oscillations die away. <b>Damping</b> is the loss of energy from an oscillating system due to a <b>resistive force</b>, such as air resistance or friction, which always acts opposite to the velocity.</p>
${fig(damping, R`The same system released from \(x_0\) with three amounts of damping.`, 60)}
${table(
	["Type", "What you see", "Example"],
	[
		["Light", "oscillates; amplitude decreases gradually; period almost constant", "a pendulum in air"],
		["Critical", "returns to equilibrium in the shortest time, without oscillating", "car suspension is designed to be close to this"],
		["Heavy", "returns slowly to equilibrium, without oscillating", "a pendulum in thick oil"],
	],
)}
${tip("Sketching damping", "<p>Start at the given displacement with a <b>horizontal</b> tangent if the object is released from rest. For light damping keep the zero-crossings evenly spaced and make each peak lower than the last. For critical and heavy damping the line must not cross the time axis.</p>")}

<h2>Forced oscillations and resonance</h2>
<p>Leave a system alone after a push and it oscillates at its own <b>natural frequency</b>, \(f_0\). If a periodic driving force acts on it, it is <b>forced</b> to oscillate at the <b>driving frequency</b> instead.</p>
<p>Think of pushing a child on a swing. Push at random and little happens. Push once per swing, in time with the motion, and each push adds energy until the swing goes high.</p>
${def("Resonance", "<p>When the <b>driving frequency equals the natural frequency</b> of the system, the oscillations have <b>maximum amplitude</b>.</p>")}
${figs([[resonance, "Response curves for different amounts of damping."], [barton, "Barton's pendulums. The heavy driver makes them all swing; the one with the matching length responds most."]])}
<p>As damping increases:</p>
<ul><li>the amplitude is smaller, most noticeably near the natural frequency</li><li>the peak becomes lower and broader</li><li>the peak moves to a slightly lower frequency.</li></ul>
${table(
	["Resonance is useful", "Resonance is a problem"],
	[
		["Microwave circuits and radio tuning: one frequency is picked out", "Bridges and tall buildings driven by wind or footsteps"],
		["Quartz crystals in watches and ultrasound transducers", "Panels in a car or bus that rattle at one engine speed"],
		["Musical instruments: the air column or body responds strongly", "Machinery that shakes itself loose. The cure is more damping, or a different natural frequency"],
	],
)}
${trap("Forgetting which frequency is which", "<p>Once it has settled, a forced system oscillates at the <b>driving</b> frequency. The natural frequency only decides <b>how large</b> the response is.</p>")}
`,

	formulas: [
		{ tex: R`T = \frac1f = \frac{2\pi}{\omega}`, says: "Period, frequency and angular frequency", where: R`\(T\) in s, \(f\) in Hz, \(\omega\) in \(\text{rad s}^{-1}\)`, given: false },
		{ tex: R`a = -\omega^2x`, says: "Condition for simple harmonic motion", where: R`\(a\) in \(\text{m s}^{-2}\), \(x\) in m from equilibrium`, given: true },
		{ tex: R`x = x_0\sin\omega t`, says: R`Displacement, with \(x=0\) at \(t=0\)`, where: R`\(x_0\) amplitude; \(\omega t\) in radians. Printed under alternating current`, given: true },
		{ tex: R`v = v_0\cos\omega t`, says: "Velocity at a given time", where: R`\(v_0\) maximum speed`, given: true },
		{ tex: R`v = \pm\omega\sqrt{x_0^2 - x^2}`, says: "Velocity at a given displacement", where: "± because it passes each point in both directions", given: true },
		{ tex: R`v_0 = \omega x_0`, says: "Maximum speed", where: "at the equilibrium position", given: false },
		{ tex: R`E = \tfrac12m\omega^2x_0^2`, says: "Total energy of the oscillation", where: R`\(m\) in kg, \(E\) in J`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Timing a pendulum", marks: 3,
			q: "<p>A pendulum completes 20 oscillations in 16.0 s. Calculate its period, frequency and angular frequency.</p>",
			steps: [R`${mk("A1")}\(T = \dfrac{16.0}{20} = 0.800\ \text{s}\).`, R`${mk("A1")}\(f = \dfrac1T = 1.25\ \text{Hz}\).`, R`${mk("A1")}\(\omega = 2\pi f = 7.85\ \text{rad s}^{-1}\).`],
			answer: R`0.800 s, 1.25 Hz, 7.85 rad s<sup>−1</sup>`,
		},
		{
			level: "easy", title: "Maximum speed and acceleration", marks: 4,
			q: "<p>A platform in a test rig oscillates with simple harmonic motion of amplitude 5.0 cm and frequency 2.0 Hz. Calculate (a) its maximum speed and (b) its maximum acceleration.</p>",
			steps: [
				R`${mk("C1")}\(\omega = 2\pi\times2.0 = 12.57\ \text{rad s}^{-1}\).`,
				R`${mk("A1")}(a) \(v_0 = \omega x_0 = 12.57\times0.050 = 0.63\ \text{m s}^{-1}\).`,
				R`${mk("C1 A1")}(b) \(a_0 = \omega^2x_0 = 12.57^2\times0.050 = 7.9\ \text{m s}^{-2}\).`,
			],
			answer: R`(a) 0.63 m s<sup>−1</sup> (b) 7.9 m s<sup>−2</sup>`,
			note: "Square the angular frequency, not the frequency.",
		},
		{
			level: "standard", title: "Using the time equations", marks: 5,
			q: R`<p>The displacement of an oscillating ball is \(x = 0.040\sin(5.0t)\), with \(x\) in metres and \(t\) in seconds. Calculate (a) the period, (b) the displacement at \(t = 0.20\) s and (c) the velocity at \(t = 0.20\) s.</p>`,
			steps: [
				R`${mk("A1")}(a) Compare with \(x_0\sin\omega t\): \(\omega = 5.0\ \text{rad s}^{-1}\), so \(T = 2\pi/5.0 = 1.26\ \text{s}\).`,
				R`${mk("C1 A1")}(b) \(\omega t = 1.0\ \text{rad}\). \(x = 0.040\sin(1.0) = 0.034\ \text{m}\).`,
				R`${mk("C1")}(c) \(v_0 = \omega x_0 = 5.0\times0.040 = 0.20\ \text{m s}^{-1}\).`,
				R`${mk("A1")}\(v = 0.20\cos(1.0) = 0.11\ \text{m s}^{-1}\).`,
			],
			answer: R`(a) 1.3 s (b) 0.034 m (c) 0.11 m s<sup>−1</sup>`,
		},
		{
			level: "standard", title: "From a displacement–time graph", marks: 6,
			q: `<p>The graph shows the displacement of a 0.15 kg mass.</p>${fig(readX, "", 58)}<p>Determine (a) the angular frequency, (b) the total energy of the oscillations and (c) one time at which the mass has maximum speed in the negative direction.</p>`,
			steps: [
				R`${mk("C1")}(a) One full cycle takes 0.80 s, so \(\omega = 2\pi/0.80\).`,
				R`${mk("A1")}\(\omega = 7.85\ \text{rad s}^{-1}\).`,
				R`${mk("C1")}(b) \(E = \tfrac12m\omega^2x_0^2\) with \(x_0 = 8.0\ \text{cm} = 0.080\ \text{m}\).`,
				R`${mk("C1 A1")}\(E = \tfrac12(0.15)(7.85)^2(0.080)^2 = 0.030\ \text{J}\).`,
				R`${mk("B1")}(c) The gradient is steepest and negative as the line crosses zero going down: \(t = 0.40\ \text{s}\) (or 1.2 s).`,
			],
			answer: R`(a) 7.9 rad s<sup>−1</sup> (b) 0.030 J (c) 0.40 s`,
		},
		{
			level: "standard", title: "Proof from a graph", marks: 5,
			q: `<p>The graph shows how the acceleration of a trolley between two springs varies with displacement.</p>${fig(readA, "", 46)}<p>(a) Explain how the graph shows that the motion is simple harmonic. (b) Determine the period.</p>`,
			steps: [
				R`${mk("B1")}(a) The line is straight and passes through the origin, so \(a\) is proportional to \(x\).`,
				R`${mk("B1")}The gradient is negative, so \(a\) is always in the opposite direction to \(x\).`,
				R`${mk("C1")}(b) \(\omega^2 = -\text{gradient} = \dfrac{4.5}{0.020} = 225\ \text{s}^{-2}\).`,
				R`${mk("C1")}\(\omega = 15\ \text{rad s}^{-1}\).`,
				R`${mk("A1")}\(T = 2\pi/15 = 0.42\ \text{s}\).`,
			],
			answer: "(b) 0.42 s",
			note: "The displacement axis is in cm and the acceleration in m s<sup>−2</sup>. Convert before finding the gradient.",
		},
		{
			level: "hard", title: "Speed part of the way", marks: 6,
			q: "<p>A 0.25 kg mass oscillates with amplitude 8.0 cm and period 0.90 s. When it is 5.0 cm from equilibrium, calculate (a) its speed, (b) its kinetic energy and (c) its potential energy due to the oscillation.</p>",
			steps: [
				R`${mk("C1")}\(\omega = 2\pi/0.90 = 6.98\ \text{rad s}^{-1}\).`,
				R`${mk("C1 A1")}(a) \(v = \omega\sqrt{x_0^2-x^2} = 6.98\sqrt{0.080^2-0.050^2} = 0.436\ \text{m s}^{-1}\).`,
				R`${mk("A1")}(b) \(E_K = \tfrac12(0.25)(0.436)^2 = 0.024\ \text{J}\).`,
				R`${mk("C1")}(c) Total \(E = \tfrac12(0.25)(6.98)^2(0.080)^2 = 0.039\ \text{J}\).`,
				R`${mk("A1")}\(E_P = 0.0390 - 0.0238 = 0.015\ \text{J}\).`,
			],
			answer: R`(a) 0.44 m s<sup>−1</sup> (b) 0.024 J (c) 0.015 J`,
		},
		{
			level: "hard", title: "A coin on a shaking plate", marks: 5,
			q: "<p>A coin rests on a horizontal plate that oscillates vertically with simple harmonic motion at 4.0 Hz. The amplitude is slowly increased from zero. (a) Calculate the amplitude at which the coin first loses contact with the plate. (b) State where in the motion this happens, and explain why.</p>",
			steps: [
				R`${mk("C1")}(a) The only downward force that can act on the coin is its weight, so its downward acceleration cannot be more than \(g\).`,
				R`${mk("C1")}Contact is lost when \(\omega^2x_0 = 9.81\), with \(\omega = 2\pi\times4.0 = 25.1\ \text{rad s}^{-1}\).`,
				R`${mk("A1")}\(x_0 = \dfrac{9.81}{25.1^2} = 0.016\ \text{m}\).`,
				R`${mk("B1")}(b) At the highest point.`,
				R`${mk("B1")}This is where the plate's downward acceleration is greatest, so it is where the acceleration first exceeds \(g\) and the contact force falls to zero.`,
			],
			answer: "(a) 1.6 cm (b) at the top",
		},
		{
			level: "hard", title: "Energy lost to damping", marks: 4,
			q: "<p>A lightly damped pendulum loses 10% of its amplitude in each oscillation. Calculate the percentage of its energy that remains after 5 oscillations.</p>",
			steps: [
				R`${mk("C1")}After each oscillation the amplitude is multiplied by 0.90, so after five it is \(0.90^5 = 0.590\) of the original.`,
				R`${mk("C1")}Energy is proportional to amplitude squared.`,
				R`${mk("C1 A1")}\(0.590^2 = 0.349\), so 35% remains.`,
			],
			answer: "35%",
			note: "More than 40% of the amplitude has gone, but almost two thirds of the energy.",
		},
		{
			level: "critical", title: "Waiting for the tide", marks: 7,
			q: R`<p>The depth of water in a harbour varies with simple harmonic motion between 3.0 m and 11.0 m, with a period of 12.4 hours. Low tide is at \(t=0\). A ship needs a depth of at least 5.0 m.</p>${fig(tideFig, "", 58)}<p>(a) Write an equation for the depth \(h\) in terms of \(t\). (b) Calculate how long after low tide the ship can first enter. (c) Calculate the length of time in each cycle for which it can stay.</p>`,
			steps: [
				R`${mk("C1")}(a) Mean depth \(= (11.0+3.0)/2 = 7.0\ \text{m}\). Amplitude \(= (11.0-3.0)/2 = 4.0\ \text{m}\).`,
				R`${mk("A1")}It starts at its lowest value, so \(h = 7.0 - 4.0\cos\omega t\), with \(\omega = 2\pi/12.4 = 0.507\ \text{rad h}^{-1}\).`,
				R`${mk("C1")}(b) Set \(h = 5.0\): \(\cos\omega t = \dfrac{7.0-5.0}{4.0} = 0.50\).`,
				R`${mk("C1")}\(\omega t = \cos^{-1}(0.50) = 1.047\ \text{rad}\).`,
				R`${mk("A1")}\(t = 1.047/0.507 = 2.07\ \text{h}\).`,
				R`${mk("C1 A1")}(c) By symmetry the depth is too small for 2.07 h before low tide as well: \(12.4 - 2(2.07) = 8.3\ \text{h}\).`,
			],
			answer: R`(a) \(h = 7.0 - 4.0\cos(0.507t)\) (b) 2.1 h (c) 8.3 h`,
			note: "You can keep hours as the time unit throughout, as long as the angular frequency is also per hour.",
		},
		{
			level: "critical", title: "A bobbing test tube", marks: 8,
			q: R`<p>A test tube weighted with sand has total mass 0.030 kg and a uniform cross-sectional area of 3.0 × 10<sup>−4</sup> m². It floats upright in water of density 1000 kg m<sup>−3</sup>. It is pushed down a small distance and released.</p>${fig(tube, "", 48)}<p>(a) Show that it oscillates with simple harmonic motion. (b) Calculate the frequency. (c) Suggest why the amplitude decreases quickly.</p>`,
			steps: [
				R`${mk("B1")}(a) At equilibrium the upthrust equals the weight.`,
				R`${mk("C1")}Pushed down by \(x\), the tube displaces an extra volume \(Ax\), so there is an extra upthrust \(\rho gAx\).`,
				R`${mk("C1")}This is the resultant force, and it acts opposite to \(x\): \(ma = -\rho gAx\).`,
				R`${mk("A1")}\(a = -\left(\dfrac{\rho gA}{m}\right)x\). The bracket is constant, so \(a\) is proportional to \(x\) and in the opposite direction.`,
				R`${mk("C1")}(b) \(\omega^2 = \dfrac{1000\times9.81\times3.0\times10^{-4}}{0.030} = 98.1\ \text{s}^{-2}\).`,
				R`${mk("C1 A1")}\(\omega = 9.90\ \text{rad s}^{-1}\), so \(f = \omega/2\pi = 1.6\ \text{Hz}\).`,
				R`${mk("B1")}(c) Viscous (drag) forces from the water act against the motion, so energy is lost from the oscillations.`,
			],
			answer: "(b) 1.6 Hz",
			note: "The recipe for any “show that it is simple harmonic” question: displace by <i>x</i>, find the resultant force, divide by the mass, identify the constant.",
		},
	],

	exam: {
		intro: "<p>Oscillations is a Paper 4 topic. Recent questions usually give you a graph, and the graph is often an unfamiliar one: acceleration against displacement, velocity against height, or energy against displacement. The physics is always the same few equations, so the skill is reading off the amplitude and the angular frequency. (The two multiple-choice questions counted above come from the older 2016 to 2021 papers.)</p>",
		patterns: [
			["State what is meant by simple harmonic motion", "Two marks, two conditions: proportional, and opposite in direction."],
			["Explain how a graph shows simple harmonic motion", "Straight line through the origin; negative gradient. Link each feature to one condition."],
			["Find ω, T or f from a graph", R`Read the period, or use \(a_0/x_0 = \omega^2\), or \(v_0/x_0 = \omega\).`],
			["Calculate the total or maximum kinetic energy", R`\(\tfrac12m\omega^2x_0^2\). Square both \(\omega\) and \(x_0\), and convert to metres.`],
			["Sketch energy, velocity or displacement graphs", "Mark the intercepts with values. Velocity–displacement is a closed loop."],
			["Sketch or name a type of damping", "Look for oscillation (light) or no oscillation (critical or heavy)."],
			["State what is meant by resonance, or sketch a response curve", "Maximum amplitude when driving frequency equals natural frequency. Mark the peak at the natural frequency."],
		],
		wording: [
			["State what is meant by simple harmonic motion", "Motion in which the acceleration is directly proportional to displacement from a fixed point and always in the opposite direction to the displacement."],
			["Explain how the graph shows this", "The line is straight and through the origin, so acceleration is proportional to displacement. The gradient is negative, so they are in opposite directions."],
			["State what is meant by damping", "Loss of energy of the oscillations due to resistive forces."],
			["State what is meant by resonance", "The oscillations have maximum amplitude when the driving frequency equals the natural frequency."],
			["Describe light damping", "The amplitude of the oscillations gradually decreases while the period stays (almost) constant."],
		],
		mistakes: [
			"Giving only one of the two conditions for simple harmonic motion.",
			"Using peak-to-peak distance as the amplitude.",
			"Leaving the calculator in degree mode.",
			R`Forgetting to square \(\omega\) in \(\omega^2x_0\) or in the energy equation.`,
			R`Using the general velocity equation for the maximum speed but putting \(x=x_0\). The maximum is at \(x=0\).`,
			"Saying the acceleration is zero at the ends because the object stops. That is where it is largest.",
			"Drawing critical damping as if it crossed the axis. It does not oscillate at all.",
		],
	},

	practice: [
		{ level: "easy", q: R`A wing beats at 25 Hz. Calculate its period and angular frequency.`, a: R`\(T = 0.040\ \text{s}\); \(\omega = 157\ \text{rad s}^{-1}\)` },
		{ level: "easy", q: "State where, in simple harmonic motion, (a) the speed and (b) the acceleration is greatest.", a: "(a) At the equilibrium position. (b) At the maximum displacement." },
		{ level: "standard", q: R`A block's motion is described by \(a = -64x\) in SI units, with amplitude 0.15 m. Calculate the period and the maximum speed.`, a: R`\(\omega = 8.0\ \text{rad s}^{-1}\); \(T = 0.79\ \text{s}\); \(v_0 = 1.2\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "Two pendulums have the same period of 1.6 s. One reaches its maximum 0.20 s after the other. Calculate the phase difference in radians.", a: R`\(2\pi\times0.20/1.6 = 0.79\ \text{rad}\) (\(\pi/4\))` },
		{ level: "standard", q: "A 0.40 kg mass has a total oscillation energy of 0.050 J and a period of 1.2 s. Calculate its amplitude.", a: R`\(\omega = 5.24\ \text{rad s}^{-1}\); \(x_0 = \sqrt{2E/(m\omega^2)} = 0.095\ \text{m}\)` },
		{ level: "hard", q: "An object oscillates with amplitude 6.0 cm and period 1.5 s. Calculate its speed when it is 4.0 cm from equilibrium.", a: R`\(\omega = 4.19\ \text{rad s}^{-1}\); \(v = 4.19\sqrt{6.0^2-4.0^2} = 19\ \text{cm s}^{-1}\)` },
		{ level: "hard", q: "A bus window vibrates strongly at one engine speed only. Explain why, and suggest one way to reduce the vibration.", a: "At that speed the frequency of the engine vibration (the driving frequency) equals the natural frequency of the window, so resonance occurs and the amplitude is a maximum. Add damping, for example a rubber seal, or change the natural frequency by changing the window's mass or stiffness." },
		{ level: "critical", q: R`A mass is released from rest at \(x = +0.12\) m and has a period of 2.0 s. Calculate the time it takes to first reach \(x = -0.060\) m.`, a: R`\(-0.060 = 0.12\cos\omega t\), so \(\omega t = 2.09\ \text{rad}\); \(\omega = \pi\ \text{rad s}^{-1}\); \(t = 0.67\ \text{s}\)` },
		{ level: "critical", q: "In an oscillation of amplitude <i>A</i>, find the displacement at which the kinetic energy is three times the potential energy.", a: R`\(E_P = \tfrac14E\), so \(x^2 = \tfrac14A^2\) and \(x = \pm\tfrac12A\)` },
	],

	recap: [
		R`Simple harmonic motion: \(a\) proportional to \(x\) and in the opposite direction, \(a = -\omega^2x\).`,
		R`\(\omega = 2\pi f = 2\pi/T\). Keep the calculator in radians.`,
		R`Maximum speed \(\omega x_0\) in the middle. Maximum acceleration \(\omega^2x_0\) at the ends.`,
		R`Total energy \(\tfrac12m\omega^2x_0^2\), proportional to amplitude squared.`,
		"Damping removes energy through resistive forces. Critical damping returns to equilibrium fastest without oscillating.",
		"Resonance: driving frequency equals natural frequency, giving maximum amplitude. More damping gives a lower, broader peak.",
	],

	checks: [
		["quick T", (2 * pi) / 5, 1.26],
		["trap sin rad", Math.sin(1), 0.84],
		["trap sin deg", Math.sin(pi / 180), 0.017, 0.03],
		["quick 0.71", Math.sqrt(0.5), 0.71],
		["Ex1 w", (2 * pi) / 0.8, 7.85],
		["Ex2 v", 4 * pi * 0.05, 0.63],
		["Ex2 a", (4 * pi) ** 2 * 0.05, 7.9],
		["Ex3 x", 0.04 * Math.sin(1), 0.034, 0.02],
		["Ex3 v", 0.2 * Math.cos(1), 0.11, 0.03],
		["Ex4 E", 0.5 * 0.15 * ((2 * pi) / 0.8) ** 2 * 0.08 ** 2, 0.03, 0.02],
		["Ex5 w2", 4.5 / 0.02, 225],
		["Ex5 T", (2 * pi) / 15, 0.42],
		["Ex6 v", w5 * Math.sqrt(0.08 ** 2 - 0.05 ** 2), 0.436],
		["Ex6 K", 0.5 * 0.25 * w5 ** 2 * (0.08 ** 2 - 0.05 ** 2), 0.0238],
		["Ex6 E", 0.5 * 0.25 * w5 ** 2 * 0.08 ** 2, 0.039],
		["Ex6 P", 0.5 * 0.25 * w5 ** 2 * 0.05 ** 2, 0.015, 0.02],
		["Ex7", g / (8 * pi) ** 2, 0.016, 0.04],
		["Ex8", 0.9 ** 10, 0.349],
		["Ex9 w", (2 * pi) / 12.4, 0.507],
		["Ex9 t", Math.acos(0.5) / ((2 * pi) / 12.4), 2.07],
		["Ex9 stay", 12.4 - (2 * 12.4) / 6, 8.3],
		["Ex10 w2", (1000 * g * 3e-4) / 0.03, 98.1],
		["Ex10 f", Math.sqrt(98.1) / (2 * pi), 1.6, 0.02],
		["P1", 50 * pi, 157],
		["P3 T", (2 * pi) / 8, 0.79],
		["P3 v", 8 * 0.15, 1.2],
		["P4", (2 * pi * 0.2) / 1.6, 0.79],
		["P5", Math.sqrt((2 * 0.05) / (0.4 * ((2 * pi) / 1.2) ** 2)), 0.095, 0.02],
		["P6", ((2 * pi) / 1.5) * Math.sqrt(36 - 16), 19, 0.02],
		["P8", Math.acos(-0.5) / pi, 0.67],
	],
};
