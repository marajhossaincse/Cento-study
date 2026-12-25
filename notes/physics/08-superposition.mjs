import { arc, arrow, C, circle, curve, def, dim, dot, derive, experiment, fig, figs, key, law, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const TAU = 2 * Math.PI;

// ---------- figures ----------

// Two-source ripple pattern: circles of crests; dots where crests meet crests.
const ripple = (W, H, s1, s2, lam, n, x0) => {
	const p = [];
	const arcTo = (s, r) => {
		const y = (a) => s[1] - r * Math.sin(a);
		const top = Math.asin(Math.min(1, (s[1] - 6) / r));
		const bot = Math.asin(Math.min(1, (H - 6 - s[1]) / r));
		return path(`M${s[0] + r * Math.cos(top)} ${y(top)}A${r} ${r} 0 0 1 ${s[0] + r * Math.cos(bot)} ${y(-bot)}`, { c: C.blue, w: 1.3 });
	};
	for (let i = 1; i <= n; i++) p.push(arcTo(s1, i * lam), arcTo(s2, i * lam));
	for (let i = 1; i <= n; i++) {
		for (let j = 1; j <= n; j++) {
			const d = s2[1] - s1[1];
			const y = (i * i * lam * lam - j * j * lam * lam + d * d) / (2 * d);
			const x2 = i * i * lam * lam - y * y;
			if (x2 > 0 && s1[1] + y > 6 && s1[1] + y < H - 6 && Math.sqrt(x2) + s1[0] < x0) p.push(dot(s1[0] + Math.sqrt(x2), s1[1] + y, 3.2, C.orange));
		}
	}
	p.push(dot(...s1, 5), dot(...s2, 5));
	return p;
};
const cover = svg(610, 200, ripple(610, 200, [50, 75], [50, 125], 22, 22, 560), T(26, 80, "1", { b: true }), T(26, 130, "2", { b: true }));

const sumFig = (dphi, amp2, title) => {
	const f1 = (x) => 24 * Math.sin((TAU * (x - 20)) / 110);
	const f2 = (x) => amp2 * Math.sin((TAU * (x - 20)) / 110 + dphi);
	return svg(
		270, 200,
		T(135, 14, title, { b: true, size: 12.5 }),
		line(20, 48, 250, 48, { c: C.light, w: 1.2 }), curve((x) => 48 - f1(x), 20, 250, { c: C.blue }),
		line(20, 100, 250, 100, { c: C.light, w: 1.2 }), curve((x) => 100 - f2(x), 20, 250, { c: C.orange }),
		line(20, 162, 250, 162, { c: C.light, w: 1.2 }), curve((x) => 162 - f1(x) * 0.72 - f2(x) * 0.72, 20, 250, { c: C.purple, w: 2.8 }),
	);
};

// Stationary wave: 1.5 wavelengths, envelopes and snapshots
const envelope = (() => {
	const y0 = 96; const x0 = 40; const L = 420; const f = (x) => 56 * Math.sin((Math.PI * 3 * (x - x0)) / L);
	const p = [line(x0, 26, x0, 166, { w: 3 }), line(x0 + L, 26, x0 + L, 166, { w: 3 }), line(x0, y0, x0 + L, y0, { c: C.light, w: 1.2 })];
	for (const [k, o] of [[1, { c: C.blue, w: 2.6 }], [0.6, { c: C.blue, w: 1.2 }], [-0.6, { c: C.blue, w: 1.2 }], [-1, { c: C.blue, w: 2.2, dash: true }]]) p.push(curve((x) => y0 - k * f(x), x0, x0 + L, o));
	for (let i = 0; i <= 3; i++) p.push(dot(x0 + (i * L) / 3, y0, 4.5, C.orange), T(x0 + (i * L) / 3 + (i === 0 ? -14 : i === 3 ? 14 : 0), i % 3 ? y0 + 24 : y0 + 5, "N", { b: true, c: C.orange }));
	for (let i = 0; i < 3; i++) p.push(T(x0 + ((i + 0.5) * L) / 3, 28, "A", { b: true, c: C.purple }));
	p.push(dim(x0, 180, x0 + L / 3, 180, R`\tfrac12\lambda`, { dy: 16 }), dim(x0 + L / 3, 180, x0 + L, 180, R`\lambda`, { dy: 14 }));
	return svg(500, 206, p);
})();

const formation = (() => {
	const col = (x0, k, title) => {
		const L = 150; const p = [T(x0 + L / 2, 14, title, { b: true, size: 12.5 })];
		const ph = (TAU * k) / 4; // fraction of period
		const u = (x) => (TAU * (x - x0)) / 100;
		for (const [y, fn, c, w] of [[44, (x) => 18 * Math.sin(u(x) - ph), C.blue, 2], [92, (x) => 18 * Math.sin(u(x) + ph), C.orange, 2], [154, (x) => 18 * (Math.sin(u(x) - ph) + Math.sin(u(x) + ph)), C.purple, 2.8]]) {
			p.push(line(x0, y, x0 + L, y, { c: C.light, w: 1.1 }), curve((x) => y - fn(x), x0, x0 + L, { c, w }));
		}
		for (let n = 0; n <= 3; n++) p.push(dot(x0 + n * 50, 154, 3.2, C.ink));
		return p;
	};
	return svg(
		600, 200, T(88, 40, "wave going right", { a: "end", c: C.blue, size: 12 }), T(88, 96, "wave going left", { a: "end", c: C.orange, size: 12 }), T(88, 158, "resultant", { a: "end", c: C.purple, size: 12 }),
		col(110, 0, "start"), col(280, 1, "a quarter period later"), col(450, 2, "half a period later"),
	);
})();

const harmonics = svg(
	500, 180,
	...[1, 2, 3].flatMap((n, i) => {
		const y = 34 + i * 56; const f = (x) => 19 * Math.sin((n * Math.PI * (x - 40)) / 260);
		return [line(40, y - 20, 40, y + 20, { w: 3 }), line(300, y - 20, 300, y + 20, { w: 3 }), curve((x) => y - f(x), 40, 300, { c: C.blue }), curve((x) => y + f(x), 40, 300, { c: C.blue, dash: true, w: 1.6 }), M(320, y, [R`L = \tfrac12\lambda,\quad f_1`, R`L = \lambda,\quad 2f_1`, R`L = \tfrac32\lambda,\quad 3f_1`][i], { a: "start" })];
	}),
);

const pipes = (() => {
	const p = [T(130, 16, "closed at one end", { b: true }), T(420, 16, "open at both ends", { b: true })];
	const pipe = (x, y, closed) => [line(x, y - 17, x + 210, y - 17, { w: 2.4 }), line(x, y + 17, x + 210, y + 17, { w: 2.4 }), closed ? line(x + 210, y - 17, x + 210, y + 17, { w: 2.4 }) : ""];
	[0, 1].forEach((i) => {
		const y = 52 + i * 66; const q = 2 * i + 1;
		const f = (x) => 14 * Math.cos((q * Math.PI * (x - 25)) / 420);
		p.push(pipe(25, y, true), curve((x) => y - f(x), 25, 235, { c: C.blue }), curve((x) => y + f(x), 25, 235, { c: C.blue, dash: true, w: 1.5 }), M(130, y + 32, [R`L = \tfrac14\lambda`, R`L = \tfrac34\lambda`][i]));
		const h = (x) => 14 * Math.cos(((i + 1) * Math.PI * (x - 315)) / 210);
		p.push(pipe(315, y, false), curve((x) => y - h(x), 315, 525, { c: C.blue }), curve((x) => y + h(x), 315, 525, { c: C.blue, dash: true, w: 1.5 }), M(420, y + 32, [R`L = \tfrac12\lambda`, R`L = \lambda`][i]));
	});
	return svg(550, 166, p);
})();

const microwave = (() => {
	const p = [rect(20, 58, 54, 40, { fill: C.fillBlue }), poly([[74, 66], [96, 52], [96, 104], [74, 90]], { close: true, fill: C.fillBlue }), T(54, 122, "transmitter"), rect(478, 24, 8, 108, { fill: C.light }), T(482, 150, "metal sheet")];
	const f = (x) => 24 * Math.sin((TAU * (478 - x)) / 110);
	p.push(curve((x) => 78 - f(x), 110, 478, { c: C.purple }), curve((x) => 78 + f(x), 110, 478, { c: C.purple, dash: true, w: 1.5 }));
	for (let n = 0; n < 7; n++) p.push(dot(478 - n * 55, 78, 3.4, C.orange));
	p.push(rect(251, 112, 14, 26, { fill: C.fillOrange, c: C.orange }), line(258, 82, 258, 112, { c: C.orange, w: 1.4 }), T(258, 154, "detector probe", { c: C.orange }), arrow(272, 125, 312, 125, { c: C.orange, w: 1.4, head: 7 }), arrow(244, 125, 204, 125, { c: C.orange, w: 1.4, head: 7 }));
	p.push(dim(313, 38, 368, 38, R`\tfrac12\lambda`, { dy: -15 }));
	return svg(520, 164, p);
})();

const gaps = (() => {
	const one = (x0, gap, title, note) => {
		const cy = 92; const p = [T(x0 + 80, 14, title, { b: true, size: 12.5 })]; const lam = 14;
		for (let i = 0; i < 4; i++) p.push(line(x0 + 8 + i * lam, 34, x0 + 8 + i * lam, 150, { c: C.blue, w: 1.6 }));
		p.push(line(x0 + 64, 28, x0 + 64, cy - gap / 2, { w: 4 }), line(x0 + 64, cy + gap / 2, x0 + 64, 156, { w: 4 }));
		for (let i = 1; i <= 5; i++) {
			const r = i * lam; const h = gap / 2;
			if (gap <= lam * 1.2) p.push(path(`M${x0 + 64 + r * Math.cos(1.35)} ${cy - r * Math.sin(1.35)}A${r} ${r} 0 0 1 ${x0 + 64 + r * Math.cos(1.35)} ${cy + r * Math.sin(1.35)}`, { c: C.orange, w: 1.6 }));
			else { const s = 0.55; const flat = h - 2; p.push(path(`M${x0 + 64 + r * Math.cos(s * 1.3)} ${cy - flat - r * Math.sin(s)}Q${x0 + 64 + r} ${cy - flat - r * 0.25} ${x0 + 64 + r} ${cy - flat + 4}L${x0 + 64 + r} ${cy + flat - 4}Q${x0 + 64 + r} ${cy + flat + r * 0.25} ${x0 + 64 + r * Math.cos(s * 1.3)} ${cy + flat + r * Math.sin(s)}`, { c: C.orange, w: 1.6 })); }
		}
		p.push(T(x0 + 80, 176, note, { size: 12 }));
		return p;
	};
	return svg(530, 184, one(10, 64, "wide gap", "slight spreading at edges"), one(190, 30, "narrower gap", "more spreading"), one(370, 14, "gap about one wavelength", "strong spreading"));
})();

const youngs = (() => {
	const p = [];
	p.push(T(30, 122, "laser", { c: C.ink }), rect(12, 88, 40, 18, { fill: C.fillOrange, c: C.orange }), line(52, 97, 150, 97, { c: C.orange, w: 2 }));
	p.push(line(150, 30, 150, 78, { w: 4 }), line(150, 86, 150, 108, { w: 4 }), line(150, 116, 150, 164, { w: 4 }), T(150, 22, "double slit"));
	p.push(line(460, 16, 460, 178, { w: 3 }), T(440, 20, "screen", { a: "end" }));
	for (let n = -3; n <= 3; n++) p.push(rect(463, 97 + n * 24 - 6, 12, 12, { fill: C.orange, c: C.orange, w: 0.5, r: 1 }));
	p.push(line(150, 82, 460, 73, { c: C.blue, w: 1.2 }), line(150, 112, 460, 73, { c: C.blue, w: 1.2 }), line(150, 82, 460, 97, { c: C.grey, w: 1, dash: true }), line(150, 112, 460, 97, { c: C.grey, w: 1, dash: true }));
	p.push(dim(134, 82, 134, 112, "a", { dx: 0, dy: -26 }), dim(150, 190, 460, 190, "D", { dy: 13 }), dim(490, 73, 490, 97, "x", { dx: 13, dy: 0 }));
	return svg(520, 210, p);
})();

const pathDiff = (() => {
	const S1 = [60, 90]; const S2 = [60, 160]; const P = [330, 16];
	const d1 = Math.hypot(P[0] - S1[0], P[1] - S1[1]); const d2 = Math.hypot(P[0] - S2[0], P[1] - S2[1]);
	const k = (d2 - d1) / d2; const N = [S2[0] + (P[0] - S2[0]) * k, S2[1] + (P[1] - S2[1]) * k];
	return svg(
		440, 196,
		line(...S1, ...P, { c: C.blue, w: 2 }), line(...N, ...P, { c: C.blue, w: 2 }), line(...S2, ...N, { c: C.orange, w: 4 }), line(...S1, ...N, { c: C.grey, w: 1.2, dash: true }),
		dot(...S1, 5), dot(...S2, 5), dot(...P, 5), M(42, 90, R`S_1`), M(42, 160, R`S_2`), T(342, 20, "P", { a: "start", b: true }), T(88, 176, "path difference", { a: "start", c: C.orange }),
	);
})();

const fringes = plot({
	w: 440, h: 190, x: [-3.5, 3.5], y: [0, 1.15], left: 24, xl: R`\text{position}`, yl: R`\text{intensity}`, xt: [], yt: [],
	curves: [{ f: (x) => Math.cos(Math.PI * x) ** 2, c: C.orange, n: 400 }],
	arrows: [{ from: [1, 1.08], to: [2, 1.08], both: true }], texts: [{ at: [1.5, 1.16], m: "x" }, { at: [-2, -0.13], s: "bright" }, { at: [-1.5, 0.12], s: "" }, { at: [0, -0.13], s: "central bright" }, { at: [2.5, -0.13], s: "dark" }],
});

const gratingFig = (() => {
	const cx = 150; const cy = 120; const R0 = 200; const p = [];
	for (let i = 0; i < 4; i++) p.push(line(40, 84 + i * 24, 138, 84 + i * 24, { c: C.orange, w: 1.4 }));
	for (let y = 60; y < 182; y += 8) p.push(line(cx, y, cx, y + 4.5, { w: 3.4 }));
	const s = [0, 0.27, 0.54];
	s.forEach((v, n) => [1, -1].forEach((sg) => {
		if (n || sg > 0) {
			const a = Math.asin(v) * sg; const x = cx + R0 * Math.cos(a) * 1.02; const y = cy - R0 * Math.sin(a) * 1.02;
			p.push(line(cx, cy, x, y, { c: C.orange, w: n ? 1.8 : 2.6 }), M(x + 10, y, `n = ${n}`, { a: "start" }));
		}
	}));
	p.push(arc(cx, cy, 70, 0, deg(Math.asin(0.27)), R`\theta_1`, { gap: 15 }), T(84, 70, "light, one wavelength", { size: 12.5 }), T(150, 204, "grating"));
	return svg(430, 246, p);
})();

const gratingGeom = (() => {
	const th = 28; const d = 78; const A = [130, 40]; const B = [130, 40 + d]; const L = 170;
	const u = [Math.cos(rad(th)), -Math.sin(rad(th))];
	const e = d * Math.sin(rad(th)); const F = [B[0] + u[0] * e, B[1] + u[1] * e];
	return svg(
		380, 200,
		line(130, 6, 130, 32, { w: 4 }), line(130, 48, 130, 110, { w: 4 }), line(130, 126, 130, 190, { w: 4 }),
		line(40, 40, 130, 40, { c: C.orange }), line(40, 118, 130, 118, { c: C.orange }),
		line(...A, A[0] + u[0] * 74, A[1] + u[1] * 74, { c: C.orange }), line(...B, B[0] + u[0] * (L + 20), B[1] + u[1] * (L + 20), { c: C.orange }), line(...B, ...F, { c: C.purple, w: 4 }), line(...A, ...F, { c: C.grey, w: 1.3, dash: true }),
		line(130, 118, 250, 118, { c: C.light, w: 1.2 }), arc(130, 118, 62, 0, th, R`\theta`), arc(130, 40, 34, -90, -90 + th, R`\theta`, { gap: 11 }),
		dim(108, 40, 108, 118, "d", { dx: -12, dy: 0 }), M(172, 142, R`d\sin\theta`, { c: C.purple }), line(168, 131, 152, 111, { c: C.purple, w: 1 }),
	);
})();

const gratingRig = svg(
	440, 200,
	rect(14, 90, 54, 20, { fill: C.fillOrange, c: C.orange }), T(41, 82, "laser"), line(68, 100, 400, 100, { c: C.orange, w: 1.8 }), rect(126, 62, 7, 76, { fill: C.fillBlue }), T(130, 158, "grating"),
	line(400, 14, 400, 186, { w: 3 }), T(390, 194, "screen", { a: "end" }), line(130, 100, 400, 34, { c: C.orange, w: 1.6 }), line(130, 100, 400, 166, { c: C.orange, w: 1.6 }),
	dim(133, 128, 400, 128, "D", { dy: 13, dx: -70 }), dim(420, 100, 420, 34, "h", { dx: 11, dy: 0 }), arc(130, 100, 90, 0, deg(Math.atan(66 / 270)), R`\theta`),
);

const ex2Fig = svg(
	400, 90, line(30, 12, 30, 78, { w: 3 }), line(370, 12, 370, 78, { w: 3 }),
	curve((x) => 45 - 24 * Math.sin((3 * Math.PI * (x - 30)) / 340), 30, 370, { c: C.blue }), curve((x) => 45 + 24 * Math.sin((3 * Math.PI * (x - 30)) / 340), 30, 370, { c: C.blue, dash: true, w: 1.6 }),
);


export default {
	num: 8,
	code: "AS",
	name: "Superposition",
	papers: "Papers 1 and 2",
	hook: "When waves meet they add up. That one rule explains guitar notes, noise-cancelling headphones and the colours on the back of a CD.",
	cover,
	learn: [
		"state and use the principle of superposition",
		"explain how stationary waves form, and find nodes, antinodes and wavelengths",
		"describe experiments with strings, air columns and microwaves",
		"describe diffraction and how it depends on gap width",
		"explain interference, coherence and the conditions for visible fringes",
		"use the double-slit and diffraction grating equations",
	],
	need: ["Wavelength, phase difference and the wave equation (topic 7)", "Intensity is proportional to amplitude squared (topic 7)", "Sine and tangent, and nanometres to metres"],

	body: R`
<h2>When waves meet</h2>
<p>Two cars that meet at a crossroads crash. Two waves that meet pass straight through each other and carry on as if nothing had happened. But <b>while they overlap</b>, their displacements add.</p>
${law("Principle of superposition", "<p>When two or more waves meet at a point, the resultant displacement is the sum of the displacements of the individual waves.</p>")}
<p>Displacement has a direction, so add with signs: +3 mm and −2 mm make +1 mm.</p>
${figs([
	[sumFig(0, 24, "in phase"), "Constructive: crest meets crest. The amplitude doubles, so the intensity is four times that of one wave."],
	[sumFig(Math.PI, 24, "in antiphase"), "Destructive: crest meets trough. The displacements cancel at every moment."],
	[sumFig(Math.PI, 12, "unequal, in antiphase"), "Unequal amplitudes: only partial cancellation. The amplitudes subtract."],
])}
${trap("Displacement, not amplitude", "<p>The principle is about <b>displacements</b> at a point and an instant. Amplitudes only add directly if the waves are in phase. “The amplitudes add up” does not earn the mark.</p>")}

<h2>Stationary waves</h2>
${story("A skipping rope that stands still", "<p>Shake one end of a rope tied to a wall. Send waves in steadily and they bounce back into the ones still arriving. At most frequencies you get a mess. At certain frequencies the rope settles into neat loops that swing up and down without going anywhere. That is a stationary wave.</p>")}
${def("Stationary wave", "<p>A wave formed when two progressive waves of the same type and frequency (or wavelength), travelling in opposite directions, superpose. It has nodes and antinodes and does not transfer energy.</p>")}
<ul><li><b>Node (N):</b> a point where the amplitude is always zero.</li><li><b>Antinode (A):</b> a point where the amplitude is a maximum.</li></ul>
<h3>How it forms, in pictures</h3>
${fig(formation, "In each quarter period the blue wave moves right and the orange wave moves left by a quarter wavelength. Add them at each instant. The dots never move: they are nodes. Between them the string swings from one extreme, through flat, to the other.", 94)}
${fig(envelope, "The same wave seen over a full cycle. Solid and dashed lines show the two extremes.", 78)}
${key("Half a wavelength", R`<p>The distance between neighbouring nodes, or neighbouring antinodes, is \(\tfrac12\lambda\). From a node to the next antinode is \(\tfrac14\lambda\). To measure \(\lambda\), measure across several nodes and divide.</p>`)}
${table(
	["", "Progressive wave", "Stationary wave"],
	[
		["Energy", "transferred along the wave", "not transferred"],
		["Amplitude", "the same for all points (if no energy is lost)", "varies from zero at nodes to a maximum at antinodes"],
		["Phase", "changes steadily along the wave", "all points between two neighbouring nodes are in phase; points either side of a node are in antiphase"],
		["Wavelength", "distance between neighbouring points in phase", "twice the distance between neighbouring nodes"],
	],
)}
${trap("Phase in a stationary wave", "<p>The phase difference between two points is only ever 0° or 180°. Do not use the progressive wave rule. The March 2026 examiner report notes that candidates confuse the two.</p>")}
<h3>On a stretched string</h3>
<p>Both ends are fixed, so both must be nodes. Only whole numbers of loops fit: \(L = \dfrac{n\lambda}{2}\).</p>
${fig(harmonics, R`The first three stationary waves on a string. \(f_1\) is the lowest frequency.`, 72)}
<p>The wave speed on the string stays the same, so fitting in more loops needs a shorter wavelength and a higher frequency. If the frequency does not make \(L\) a whole number of half-wavelengths, no stationary wave forms.</p>
${experiment("Stationary waves on a string", {
	setup: "Attach one end of a string to a vibration generator driven by a signal generator. Pass the other end over a pulley to a hanging mass that keeps the string tight.",
	method: ["Increase the frequency from zero until one clear loop appears, then two, then three.", "Measure the distance between several nodes with a metre rule.", R`Wavelength \(= 2 \times\) the distance between neighbouring nodes. Then \(v = f\lambda\).`],
	accuracy: "Measure across as many loops as possible and divide. A strobe light set near the frequency of vibration makes the shape easier to see.",
})}
<h3>In a column of air</h3>
<p>Sound makes stationary waves in pipes. Air at a <b>closed end</b> cannot move, so it is a node. Air at an <b>open end</b> moves most, so it is an antinode. (In this course, assume the antinode is exactly at the open end.)</p>
${fig(pipes, "The curves show the amplitude of vibration of the air. The air itself moves along the pipe, not across it.", 82)}
${experiment("Stationary waves in an air column", {
	setup: "Hold a vibrating tuning fork, or a small loudspeaker, over a tube whose lower end stands in water. Raising the tube makes the air column longer.",
	method: ["Start with a very short air column and lengthen it slowly.", R`The sound becomes loud when a stationary wave forms. The first time, \(L_1 = \tfrac14\lambda\).`, R`Keep going to the next loud position, where \(L_2 = \tfrac34\lambda\).`, R`Subtract: \(L_2 - L_1 = \tfrac12\lambda\). Then \(v = f\lambda\).`],
})}
<h3>With microwaves</h3>
${fig(microwave, "The reflected wave superposes on the incident wave. The probe finds minima at the nodes, half a wavelength apart.", 80)}
${tip("The four-step explanation", R`<p>“Explain how the stationary wave forms” is a common exam request. Say: (1) the wave travels to the end and is <b>reflected</b>; (2) the <b>incident and reflected waves superpose</b>; (3) they have the same frequency and travel in opposite directions; (4) nodes form where the amplitude is zero and antinodes where it is a maximum. Name the actual surface: metal sheet, fixed end, water.</p>`)}
${quick("Six neighbouring nodes on a string span 1.5 m from first to last. What is the wavelength?", R`Six nodes make 5 half-wavelengths: \(\tfrac12\lambda = 0.30\ \text{m}\), so \(\lambda = 0.60\ \text{m}\).`)}

<h2>Diffraction</h2>
${def("Diffraction", "<p>The spreading of a wave as it passes through a gap or past an edge.</p>")}
${fig(gaps, "Plane water waves meeting three gaps. The wavelength is the same before and after.", 88)}
<p>In a <b>ripple tank</b>, a vibrating bar makes straight ripples and two barriers make the gap. Closing the gap shows that spreading is greatest when the gap is <b>about the same size as the wavelength</b>. With a gap much wider than the wavelength, the wave mostly goes straight on.</p>
<p>That is why you can hear someone round a doorway but not see them. Sound has a wavelength close to the width of a door. The wavelength of light is about a million times smaller.</p>
${trap("What changes and what does not", "<p>Diffraction changes the direction and shape of the wavefronts. The wavelength, frequency and speed stay the same. Keep the spacing equal in your drawings.</p>")}

<h2>Interference and coherence</h2>
${def("Interference", "<p>The superposition of waves from two (or more) coherent sources, producing a steady pattern of maxima and minima.</p>")}
${def("Coherent", "<p>Having a constant phase difference. (This requires the same frequency.)</p>")}
<p>Coherent does <b>not</b> mean in phase. Two sources always 90° out of step are coherent.</p>
<h3>Path difference decides everything</h3>
${fig(pathDiff, R`The wave from \(S_2\) travels further to reach P. The extra distance is the path difference.`, 60)}
${table(
	["At the point P (sources in phase)", "Path difference", "Phase difference"],
	[
		["Maximum: constructive interference", R`\(0,\ \lambda,\ 2\lambda \ldots\ = n\lambda\)`, R`\(0^\circ\), or a multiple of \(360^\circ\)`],
		["Minimum: destructive interference", R`\(\tfrac12\lambda,\ \tfrac32\lambda \ldots\ = (n+\tfrac12)\lambda\)`, R`\(180^\circ\), or an odd multiple of it`],
	],
)}
${trap("Path difference is a length, phase difference is an angle", "<p>Path difference goes in metres or wavelengths. Phase difference goes in degrees or radians. Mixing the words costs marks.</p>")}
<h3>Seeing it with different waves</h3>
${table(
	["Wave", "Two coherent sources", "How the pattern is detected"],
	[
		["Water", "two dippers on one vibrating bar in a ripple tank", "lines of calm water between lines of large ripples"],
		["Sound", "two loudspeakers on one signal generator", "walk across, or use a microphone: loud, quiet, loud"],
		["Microwaves", "one transmitter and a metal sheet with two slits", "move a probe across: high, low, high readings"],
		["Light", "one laser and a double slit", "bright and dark fringes on a screen"],
	],
)}
<p>In every case both waves come from <b>one</b> original source. That is what makes them coherent.</p>
${key("Conditions for a visible fringe pattern", "<ul><li>The waves are the same type and overlap.</li><li>The sources are coherent: constant phase difference.</li><li>The amplitudes are similar, so the minima are nearly zero.</li><li>If transverse waves are polarised, they are polarised in the same plane.</li></ul>")}
<p>Two lamps never produce fringes. Each emits light in short random bursts, so the phase difference keeps jumping and the pattern is blurred away.</p>

<h2>Double-slit interference with light</h2>
${fig(youngs, "Not to scale. In a real set-up the slits are under a millimetre apart and the screen is metres away.", 80)}
<p>The light <b>diffracts</b> at each slit, the two spreading beams <b>overlap</b>, and they interfere. Bright fringes appear where the path difference is a whole number of wavelengths, dark ones where it is an odd number of half-wavelengths.</p>
\[ \lambda = \frac{ax}{D} \]
<p>Here \(a\) is the slit separation (centre to centre), \(x\) is the fringe separation (centre of one bright fringe to the next) and \(D\) is the distance from slits to screen.</p>
${fig(fringes, "Ideal double-slit pattern: equally spaced fringes. (With real slits the outer ones are dimmer.)", 60)}
${table(
	["Change", R`Effect on \(x = \lambda D/a\)`],
	[
		["Longer wavelength (blue to red)", "fringes further apart"],
		["Screen further away", "fringes further apart, and dimmer"],
		["Slits closer together", "fringes further apart"],
		["Narrower slits, same separation", "same spacing; more diffraction, so more fringes seen, each dimmer"],
		["One slit made dimmer", "same spacing; bright fringes less bright, dark fringes no longer fully dark"],
		["White light", "white central fringe, with coloured edges on the fringes either side"],
	],
)}
${trap("Counting fringes", R`<p>From the first to the ninth bright fringe there are <b>eight</b> gaps, not nine. Measure across many fringes and divide by the number of gaps.</p>`)}
${tip("Safety and accuracy", "<p>Never look into a laser beam or its reflection. A larger <i>D</i> gives a larger <i>x</i>, so a smaller percentage uncertainty. A dark room makes the fringes easier to see.</p>")}
${quick(R`Light of wavelength 600 nm passes through slits 0.40 mm apart. The screen is 2.0 m away. Find the fringe separation.`, R`\(x = \dfrac{\lambda D}{a} = \dfrac{600\times10^{-9}\times2.0}{0.40\times10^{-3}} = 3.0\ \text{mm}\)`)}

<h2>The diffraction grating</h2>
<p>Replace two slits with thousands and the pattern sharpens into narrow, bright, widely spaced lines. In between, waves from so many slits cancel almost perfectly.</p>
\[ d\sin\theta = n\lambda \]
<p>Here \(d\) is the spacing of neighbouring slits, \(\theta\) is the angle from the straight-through direction, and \(n\) is the <b>order</b>: 0, 1, 2 and so on.</p>
${figs([
	[gratingFig, R`Orders on both sides of the central maximum.`],
	[gratingGeom, R`Neighbouring slits: the path difference is \(d\sin\theta\).`],
])}
${derive("The grating equation", [
	R`Light from one slit travels further than light from its neighbour by \(d\sin\theta\) (the purple side of the small right-angled triangle).`,
	R`For a maximum, light from every slit must arrive in phase, so this path difference must be a whole number of wavelengths.`,
	R`Therefore \(d\sin\theta = n\lambda\).`,
])}
${trap("Lines per metre is not the spacing", R`<p>A grating with 300 lines per mm has \(3.00\times10^{5}\) lines per metre, so \(d = \dfrac{1}{3.00\times10^{5}} = 3.33\times10^{-6}\ \text{m}\). An absurdly large order means you used the number of lines as \(d\).</p>`)}
<h3>How many orders?</h3>
<p>\(\sin\theta\) cannot exceed 1, so \(n \le d/\lambda\). <b>Round down</b> to a whole number. The total number of bright spots is \(2n + 1\): both sides, plus the centre.</p>
<h3>White light</h3>
<p>The central maximum is white because the path difference is zero for every colour. Each other order is a spectrum, with violet nearest the centre and red furthest out, since a longer wavelength needs a larger angle.</p>
${experiment("Measuring the wavelength of light with a grating", {
	method: [
		"Shine a laser normally (at 90°) through a grating whose number of lines per mm is known.",
		"Place a screen parallel to the grating at a measured distance <i>D</i> of 1 m or more.",
		R`Measure the distance between the two first-order spots and halve it to get \(h\).`,
		R`Calculate the angle from \(\tan\theta = h/D\).`,
		R`Use \(\lambda = \dfrac{d\sin\theta}{n}\). Repeat for higher orders and average.`,
	],
	accuracy: "Measuring between the spots on both sides cancels any error in locating the centre. Higher orders give larger angles, so smaller percentage uncertainties.",
})}
${fig(gratingRig, "Two sides of a right-angled triangle give the angle: use the tangent, not the grating equation, for this step.", 66)}
${trap("Double-slit equation used for a grating", R`<p>\(\lambda = ax/D\) only works for small angles. Grating angles are large. The March 2026 report names this mistake, and also forgetting to halve the distance between the two first-order spots.</p>`)}
`,

	formulas: [
		{ tex: R`\text{node to node} = \tfrac12\lambda`, says: "Stationary wave spacing", where: R`node to antinode is \(\tfrac14\lambda\)`, given: false },
		{ tex: R`L = \tfrac{n}{2}\lambda`, says: "String fixed at both ends, or pipe open at both ends", where: R`\(n = 1, 2, 3 \ldots\)`, given: false },
		{ tex: R`L = \tfrac14\lambda,\ \tfrac34\lambda,\ \tfrac54\lambda \ldots`, says: "Pipe closed at one end", where: "odd quarters only", given: false },
		{ tex: R`\lambda = \frac{ax}{D}`, says: "Double-slit interference of light", where: R`all lengths in m; \(D \gg a\)`, given: false },
		{ tex: R`d\sin\theta = n\lambda`, says: "Diffraction grating maxima", where: R`\(d = 1/(\text{lines per metre})\)`, given: false },
		{ tex: R`v = f\lambda`, says: "The wave equation (needed in most questions)", where: R`m s<sup>−1</sup>, Hz, m`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Wavelength from fringes", marks: 3,
			q: "<p>Laser light falls on two slits 0.50 mm apart. On a screen 1.00 m away, 11 neighbouring bright fringes cover 11.8 mm from the centre of the first to the centre of the last. Calculate the wavelength.</p>",
			steps: [
				R`${mk("C1")}11 fringes have 10 gaps: \(x = \dfrac{11.8}{10} = 1.18\ \text{mm}\).`,
				R`${mk("C1")}\(\lambda = \dfrac{ax}{D} = \dfrac{0.50\times10^{-3}\times1.18\times10^{-3}}{1.00}\).`,
				R`${mk("A1")}\(\lambda = 5.9\times10^{-7}\ \text{m}\).`,
			],
			answer: R`\(5.9\times10^{-7}\) m (590 nm)`,
			note: "Check: between 400 and 700 nm, so it is visible light. If your answer is outside that range, look for a power of ten.",
		},
		{
			level: "easy", title: "Loops on a string", marks: 3,
			q: R`<p>A string 0.90 m long vibrates at 50 Hz in the stationary wave shown.</p>${fig(ex2Fig, "", 52)}<p>Calculate the speed of the waves on the string.</p>`,
			steps: [
				R`${mk("C1")}Three loops: \(0.90 = 3\times\tfrac12\lambda\), so \(\lambda = 0.60\ \text{m}\).`,
				R`${mk("C1 A1")}\(v = f\lambda = 50\times0.60 = 30\ \text{m s}^{-1}\).`,
			],
			answer: "30 m s<sup>−1</sup>",
		},
		{
			level: "standard", title: "How many spots?", marks: 5,
			q: "<p>Light of wavelength 633 nm is incident normally on a grating with 400 lines per mm. Calculate (a) the angle of the first-order maximum and (b) the total number of maxima that can be seen.</p>",
			steps: [
				R`${mk("C1")}\(d = \dfrac{1}{4.00\times10^{5}} = 2.50\times10^{-6}\ \text{m}\).`,
				R`${mk("A1")}(a) \(\sin\theta = \dfrac{633\times10^{-9}}{2.50\times10^{-6}} = 0.253\), so \(\theta = 14.7^\circ\).`,
				R`${mk("C1")}(b) Put \(\sin\theta = 1\): \(n = \dfrac{d}{\lambda} = 3.95\).`,
				R`${mk("C1")}The highest order is 3. (Order 4 would need \(\sin\theta > 1\).)`,
				R`${mk("A1")}Total \(= 2(3) + 1 = 7\).`,
			],
			answer: "(a) 14.7° (b) 7",
			note: "3.95 still rounds <b>down</b> to 3.",
		},
		{
			level: "standard", title: "Microwaves and a metal sheet", marks: 5,
			q: "<p>A microwave transmitter points at a metal sheet. A probe moved along the line between them detects a series of minima. The distance from the first minimum to the eighth is 98 mm. (a) Explain why there are minima. (b) Calculate the frequency.</p>",
			steps: [
				R`${mk("B1")}(a) The microwaves reflect from the metal sheet, and the incident and reflected waves superpose to form a stationary wave.`,
				R`${mk("B1")}The minima are at nodes, where the amplitude is zero (or a minimum).`,
				R`${mk("C1")}(b) Eight nodes span 7 half-wavelengths: \(\tfrac12\lambda = 98/7 = 14\ \text{mm}\), so \(\lambda = 28\ \text{mm}\).`,
				R`${mk("C1 A1")}\(f = \dfrac{c}{\lambda} = \dfrac{3.00\times10^{8}}{0.028} = 1.1\times10^{10}\ \text{Hz}\).`,
			],
			answer: R`(b) \(1.1\times10^{10}\) Hz (11 GHz)`,
		},
		{
			level: "standard", title: "Changing the double slit", marks: 5,
			q: "<p>Red light of wavelength 650 nm passes through two slits 0.25 mm apart, onto a screen 2.4 m away. (a) Calculate the fringe separation. (b) The light is replaced by blue light of wavelength 450 nm. Calculate the new separation. (c) State the effect on the pattern of covering one slit.</p>",
			steps: [
				R`${mk("C1 A1")}(a) \(x = \dfrac{\lambda D}{a} = \dfrac{650\times10^{-9}\times2.4}{0.25\times10^{-3}} = 6.2\ \text{mm}\).`,
				R`${mk("C1 A1")}(b) \(x \propto \lambda\), so \(x = 6.24\times\dfrac{450}{650} = 4.3\ \text{mm}\).`,
				R`${mk("B1")}(c) The interference fringes disappear, because there is no second wave to superpose with. Only a single spread-out patch of light remains.`,
			],
			answer: "(a) 6.2 mm (b) 4.3 mm (c) the fringes disappear",
		},
		{
			level: "hard", title: "Speed of sound from a tube", marks: 5,
			q: "<p>A 512 Hz tuning fork is held over a tube, closed at its lower end by water. As the air column is lengthened from zero, the sound is first loud at a length of 0.166 m and next at 0.498 m. (a) Calculate the speed of sound. (b) State the next length at which the sound is loud. (c) Describe the motion of the air at the water surface.</p>",
			steps: [
				R`${mk("C1")}(a) From \(\tfrac14\lambda\) to \(\tfrac34\lambda\) is half a wavelength: \(\tfrac12\lambda = 0.498 - 0.166 = 0.332\ \text{m}\).`,
				R`${mk("C1 A1")}\(\lambda = 0.664\ \text{m}\), so \(v = 512\times0.664 = 340\ \text{m s}^{-1}\).`,
				R`${mk("A1")}(b) Next is \(\tfrac54\lambda = 0.830\ \text{m}\).`,
				R`${mk("B1")}(c) The closed end is a node, so the air there does not vibrate (its amplitude is zero).`,
			],
			answer: "(a) 340 m s<sup>−1</sup> (b) 0.830 m (c) at rest: a node",
		},
		{
			level: "hard", title: "Two loudspeakers", marks: 6,
			q: "<p>Two loudspeakers connected to the same signal generator emit sound in phase at 1000 Hz. A microphone is 2.40 m from one and 2.91 m from the other. The speed of sound is 340 m s<sup>−1</sup>. (a) Explain why the sources are coherent. (b) Determine whether the microphone detects a maximum or a minimum. (c) The frequency is doubled. Determine what happens.</p>",
			steps: [
				R`${mk("B1")}(a) They are driven by the same signal, so they have a constant phase difference (zero).`,
				R`${mk("C1")}(b) \(\lambda = \dfrac{340}{1000} = 0.340\ \text{m}\). Path difference \(= 2.91 - 2.40 = 0.51\ \text{m}\).`,
				R`${mk("C1")}\(\dfrac{0.51}{0.340} = 1.5\) wavelengths.`,
				R`${mk("A1")}An odd number of half-wavelengths: the waves arrive in antiphase and interfere destructively. It is a minimum.`,
				R`${mk("C1 A1")}(c) The wavelength halves to 0.170 m. The path difference is now 3.0 wavelengths, so the microphone detects a maximum.`,
			],
			answer: "(b) minimum (c) becomes a maximum",
			note: "The minimum is not perfectly silent. The nearer speaker's wave has a slightly larger amplitude there.",
		},
		{
			level: "hard", title: "Overlapping spectra", marks: 5,
			q: "<p>White light (400 nm to 700 nm) is incident normally on a grating with 300 lines per mm. Show, by calculation, whether the second-order and third-order spectra overlap.</p>",
			steps: [
				R`${mk("C1")}\(d = \dfrac{1}{3.00\times10^{5}} = 3.33\times10^{-6}\ \text{m}\).`,
				R`${mk("C1")}The far edge of the second order is red: \(\sin\theta = \dfrac{2\times700\times10^{-9}}{3.33\times10^{-6}} = 0.42\), so \(\theta = 24.8^\circ\).`,
				R`${mk("C1")}The near edge of the third order is violet: \(\sin\theta = \dfrac{3\times400\times10^{-9}}{3.33\times10^{-6}} = 0.36\).`,
				R`${mk("A1")}\(\theta = 21.1^\circ\).`,
				R`${mk("B1")}The third order begins (21.1°) before the second order ends (24.8°), so they overlap.`,
			],
			answer: "They overlap between 21.1° and 24.8°",
			note: R`A quick test for any grating: compare \(2\times700 = 1400\) with \(3\times400 = 1200\). The grating spacing cancels out.`,
		},
		{
			level: "critical", title: "Unequal slits", marks: 7,
			q: R`<p>In a double-slit experiment, the light from slit 1 alone has intensity \(I\) at the screen, and from slit 2 alone it has intensity \(\tfrac19 I\). (a) Determine, in terms of \(I\), the intensity at the centre of a bright fringe and of a dark fringe. (b) Slit 2 is now adjusted so that it also gives intensity \(I\). Describe and explain the changes to the pattern.</p>`,
			steps: [
				R`${mk("C1")}(a) Intensity \(\propto\) amplitude², so if slit 1 gives amplitude \(A\), slit 2 gives \(\tfrac13 A\).`,
				R`${mk("C1 A1")}Bright: in phase, amplitude \(\tfrac43 A\), so the intensity is \(\left(\tfrac43\right)^2 I = \tfrac{16}{9}I = 1.8I\).`,
				R`${mk("A1")}Dark: in antiphase, amplitude \(\tfrac23 A\), so the intensity is \(\tfrac49 I = 0.44I\).`,
				R`${mk("B1")}(b) Bright fringes: amplitude \(2A\), intensity \(4I\). They become brighter.`,
				R`${mk("B1")}Dark fringes: the amplitudes are now equal and cancel completely, so they become fully dark.`,
				R`${mk("B1")}The fringe separation does not change, because \(\lambda\), \(a\) and \(D\) are unchanged.`,
			],
			answer: R`(a) \(1.8I\) and \(0.44I\) (b) brighter maxima, zero minima, same spacing`,
			note: R`Never add the intensities directly. Add amplitudes, then square.`,
		},
		{
			level: "critical", title: "Will it stand?", marks: 7,
			q: "<p>Waves travel at 48 m s<sup>−1</sup> along a string 1.20 m long, fixed at both ends. (a) Calculate the lowest frequency at which a stationary wave forms. (b) Determine whether a stationary wave forms at 70 Hz. (c) The string vibrates at 60 Hz. Points P and Q are 0.10 m and 0.30 m from one end, and R is 0.50 m from the same end. State, with a reason, the phase difference between P and Q, and between P and R.</p>",
			steps: [
				R`${mk("C1 A1")}(a) One loop: \(\lambda = 2(1.20) = 2.40\ \text{m}\), so \(f = 48/2.40 = 20\ \text{Hz}\).`,
				R`${mk("C1")}(b) \(\lambda = 48/70 = 0.686\ \text{m}\), so \(\tfrac12\lambda = 0.343\ \text{m}\).`,
				R`${mk("A1")}\(1.20/0.343 = 3.5\). The string is not a whole number of half-wavelengths, so no stationary wave forms.`,
				R`${mk("C1")}(c) At 60 Hz, \(\lambda = 0.80\ \text{m}\), so the nodes are at 0, 0.40, 0.80 and 1.20 m.`,
				R`${mk("B1")}P and Q lie between the same two neighbouring nodes, so their phase difference is 0.`,
				R`${mk("B1")}P and R are on opposite sides of one node, so their phase difference is 180°.`,
			],
			answer: "(a) 20 Hz (b) no (c) 0 and 180°",
			note: "In (b), the reason must mention the length of the string and half-wavelengths. “The frequency is wrong” is not enough.",
		},
	],

	exam: {
		intro: "<p>This topic is a regular source of written explanations. Expect to state a definition, explain how a pattern forms, and then calculate with <i>λ = ax/D</i> or <i>d</i> sin <i>θ</i> = <i>nλ</i>. Some questions add polarisation, a CRO trace or the wave equation from topic 7.</p>",
		patterns: [
			["State the principle of superposition", "Two marks: waves meet at a point; resultant displacement is the sum of the individual displacements."],
			["Explain the formation of a stationary wave", "Reflect, superpose, then what happens at nodes and antinodes. Name the surface."],
			["Mark nodes and antinodes, or draw the string later", R`After half a period the string is a mirror image. After a quarter it is flat.`],
			["Explain how bright and dark fringes form", "Diffract at the slits, overlap, then phase or path difference for bright and dark."],
			["Fringe spacing: calculate, or say what changes", R`Rearrange to \(x = \lambda D/a\) and see which quantity changed.`],
			["Grating: angle, order, lines per metre, number of maxima", R`Find \(d\) first. Halve an angle given between the two sides.`],
			["Same position, two wavelengths", R`\(n_1\lambda_1 = n_2\lambda_2\), because \(d\sin\theta\) is the same.`],
			["Source given a phase difference", "The central maximum moves. Work out how far a crest from each source has to travel."],
		],
		wording: [
			["State what is meant by diffraction", "The spreading of a wave when it passes through a gap or past an edge."],
			["State what is meant by coherent", "The waves have a constant phase difference."],
			["Explain why no fringes are seen with two lasers of different frequency", "The phase difference between the waves is not constant, so they are not coherent."],
			["Define a node", "A point on a stationary wave where the amplitude is zero."],
			["Explain a bright fringe", "The waves arrive in phase: the path difference is a whole number of wavelengths."],
			["Explain why only certain frequencies work on a string", "The ends must be nodes, so the length must be a whole number of half-wavelengths."],
		],
		mistakes: [
			"Defining an antinode by “maximum displacement”. Say <b>maximum amplitude</b>.",
			"Explaining a stationary wave without mentioning reflection or two waves.",
			"Counting fringes or nodes instead of the gaps between them.",
			"Using the total angle between the two first-order beams in the grating equation. Halve it.",
			"Rounding the highest order up.",
			"Saying “coherent means in phase”, or “same frequency” alone.",
			"Describing diffraction as “bending”. That sounds like refraction. Say “spreading”.",
		],
	},

	practice: [
		{ level: "easy", q: "On a stationary wave, a node and the nearest antinode are 7.0 cm apart. State the wavelength.", a: R`\(4\times7.0 = 28\ \text{cm}\)` },
		{ level: "easy", q: "Two waves of amplitude 4.0 mm and 1.5 mm meet at a point in antiphase. State the resultant amplitude.", a: "2.5 mm" },
		{ level: "standard", q: "Sound of wavelength 0.68 m makes the lowest-frequency stationary wave in a pipe open at both ends. Calculate the length of the pipe, and the length of a pipe closed at one end that would sound the same note.", a: R`Open: \(\tfrac12\lambda = 0.34\ \text{m}\). Closed: \(\tfrac14\lambda = 0.17\ \text{m}\)` },
		{ level: "standard", q: "Two radio transmitters 60 m apart emit coherent waves of wavelength 3.0 m. Estimate the separation of the maxima along a road 4.0 km away, parallel to the line joining them.", a: R`\(x = \dfrac{\lambda D}{a} = \dfrac{3.0\times4000}{60} = 200\ \text{m}\)` },
		{ level: "standard", q: "Light of wavelength 589 nm gives a second-order maximum at 36.1° with a grating. Calculate the number of lines per mm.", a: R`\(d = \dfrac{2\times589\times10^{-9}}{\sin36.1^\circ} = 2.00\times10^{-6}\ \text{m}\), so 500 lines per mm` },
		{ level: "hard", q: "A laser of wavelength 532 nm shines through a grating with 200 lines per mm onto a screen 1.50 m away. Calculate the distance on the screen between the two second-order spots.", a: R`\(\sin\theta = \dfrac{2\times532\times10^{-9}}{5.00\times10^{-6}} = 0.213\), \(\theta = 12.3^\circ\); \(2\times1.50\tan\theta = 0.65\ \text{m}\)` },
		{ level: "hard", q: "A ripple tank has two dippers vibrating in phase, making waves of wavelength 1.6 cm. Point P is 11.2 cm from one dipper and 15.2 cm from the other. State and explain what is seen at P.", a: R`Path difference \(= 4.0\ \text{cm} = 2.5\lambda\), so the waves arrive in antiphase: destructive interference, and the water is nearly still.` },
		{ level: "critical", q: "A string fixed at both ends forms stationary waves at 75 Hz and at 100 Hz, and at no frequency in between. It is 0.80 m long. Find the lowest frequency and the wave speed.", a: R`Neighbouring frequencies differ by \(f_1 = 25\ \text{Hz}\). Then \(\lambda_1 = 1.60\ \text{m}\) and \(v = 25\times1.60 = 40\ \text{m s}^{-1}\)` },
		{ level: "critical", q: "Two coherent sources emit in antiphase. State the condition on the path difference for a maximum, and what is found at a point the same distance from both.", a: R`Maximum when the path difference is \((n+\tfrac12)\lambda\). At the equidistant point the path difference is zero, so the waves are in antiphase there: a minimum.` },
	],

	recap: [
		"Superposition: the resultant displacement is the sum of the individual displacements.",
		R`A stationary wave comes from two equal waves travelling in opposite directions. Nodes are \(\tfrac12\lambda\) apart.`,
		"Fixed or closed ends are nodes. Open ends are antinodes.",
		"Diffraction is the spreading of waves, greatest when the gap is about one wavelength.",
		"Coherent means a constant phase difference. Fringes need coherent waves of similar amplitude.",
		R`Path difference \(n\lambda\): maximum. Path difference \((n+\tfrac12)\lambda\): minimum (sources in phase).`,
		R`Double slit: \(\lambda = ax/D\). Grating: \(d\sin\theta = n\lambda\) with \(d = 1/(\text{lines per metre})\).`,
	],

	checks: [
		["quick nodes", (2 * 1.5) / 5, 0.6], ["quick fringe", (600e-9 * 2) / 0.4e-3, 3e-3], ["300 lines", 1 / 3e5, 3.33e-6],
		["Ex1", (0.5e-3 * (11.8e-3 / 10)) / 1, 5.9e-7], ["Ex2", 50 * ((2 * 0.9) / 3), 30],
		["Ex3 a", deg(Math.asin(633e-9 * 4e5)), 14.7], ["Ex3 n", 1 / 4e5 / 633e-9, 3.95], ["Ex3 N", 2 * Math.floor(1 / 4e5 / 633e-9) + 1, 7],
		["Ex4", 3e8 / ((2 * 0.098) / 7), 1.1e10, 0.03], ["Ex5 a", (650e-9 * 2.4) / 0.25e-3, 6.24e-3], ["Ex5 b", (450e-9 * 2.4) / 0.25e-3, 4.3e-3],
		["Ex6 v", 512 * 2 * (0.498 - 0.166), 340], ["Ex6 L3", 1.25 * 0.664, 0.83], ["Ex6 first", 0.664 / 4, 0.166],
		["Ex7 b", 0.51 / 0.34, 1.5], ["Ex7 c", 0.51 / 0.17, 3],
		["Ex8 red", deg(Math.asin(2 * 700e-9 * 3e5)), 24.8], ["Ex8 violet", deg(Math.asin(3 * 400e-9 * 3e5)), 21.1],
		["Ex9 max", (1 + Math.sqrt(1 / 9)) ** 2, 1.8, 0.02], ["Ex9 min", (1 - Math.sqrt(1 / 9)) ** 2, 0.44, 0.02],
		["Ex10 f1", 48 / 2.4, 20], ["Ex10 b", 1.2 / (48 / 70 / 2), 3.5], ["Ex10 half", 48 / 70 / 2, 0.343], ["Ex10 lam", 48 / 60, 0.8],
		["P1", 4 * 7, 28], ["P2", 4 - 1.5, 2.5], ["P3", 0.68 / 2, 0.34], ["P3b", 0.68 / 4, 0.17], ["P4", (3 * 4000) / 60, 200], ["P5", Math.sin(rad(36.1)) / (2 * 589e-9) / 1000, 500],
		["P6 ang", deg(Math.asin(2 * 532e-9 * 2e5)), 12.3], ["P6", 2 * 1.5 * Math.tan(Math.asin(2 * 532e-9 * 2e5)), 0.65], ["P7", (15.2 - 11.2) / 1.6, 2.5], ["P8", 25 * 1.6, 40],
	],
};
