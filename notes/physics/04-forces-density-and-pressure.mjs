import { arc, arrow, C, circle, curve, def, derive, dim, dot, fig, figs, ground, group, key, law, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const water = (x, y, w, h) => rect(x, y, w, h, { fill: C.fillBlue, c: "none", w: 0, r: 0 }) + line(x, y, x + w, y, { c: C.blue, w: 1.6 });

// ---------- figures ----------

// Cover: a balanced beam. Moments are equal: 3 blocks at 2 units, 2 blocks at 3 units.
const cover = (() => {
	const px = 310;
	const u = 72;
	const y = 118;
	const blk = (x, n, f, c) => Array.from({ length: n }, (_, i) => rect(x - 15, y - 8 - 26 * (i + 1), 30, 24, { fill: f, c, w: 2 })).join("");
	return svg(
		620, 196, rect(60, y - 6, 500, 9, { fill: C.fillGrey }), poly([[px, y + 4], [px - 20, y + 42], [px + 20, y + 42]], { close: true, fill: C.ink }), ground(200, y + 43, 420, y + 43),
		blk(px - 2 * u, 3, C.fillBlue, C.blue), blk(px + 3 * u, 2, C.fillOrange, C.orange),
		dim(px - 2 * u, y + 18, px - 4, y + 18, "2d", { dy: 14 }), dim(px + 4, y + 18, px + 3 * u, y + 18, "3d", { dy: 14 }),
		T(110, 60, "3W × 2d", { c: C.blue, b: true, size: 15 }), T(590, 40, "2W × 3d", { c: C.orange, b: true, size: 15, a: "end" }), T(310, 40, "balanced: equal moments", { size: 14 }),
	);
})();

const spanner = (() => {
	const a = 60;
	const L = 210;
	const Fx = 70 + L;
	const f = 84;
	const ex = Fx - f * Math.cos(rad(a));
	const ey = 60 + f * Math.sin(rad(a));
	// line of action through (Fx,60) with direction (-cos a, sin a)
	const t = -((Fx - 70) * -Math.cos(rad(a)));
	const nx = Fx - t * Math.cos(rad(a));
	const ny = 60 + t * Math.sin(rad(a));
	const mx = (70 + nx) / 2;
	const my = (60 + ny) / 2;
	return svg(
		400, 190, rect(56, 50, L + 24, 20, { fill: C.fillGrey, r: 8 }), circle(70, 60, 9, { fill: "#fff" }), dot(70, 60, 3),
		line(Fx + 26 * Math.cos(rad(a)), 60 - 26 * Math.sin(rad(a)), nx, ny, { dash: true, c: C.grey, w: 1.3 }),
		arrow(Fx, 60, ex, ey, { c: C.orange, w: 3 }), M(ex + 18, ey - 2, "F", { a: "start", c: C.orange }),
		line(70, 60, nx, ny, { c: C.blue, w: 2.2 }), M(mx - 14, my + 10, "d", { c: C.blue }),
		poly([[nx - 9 * Math.cos(rad(30)), ny - 9 * Math.sin(rad(30))], [nx - 9 * Math.cos(rad(30)) + 9 * Math.cos(rad(a)), ny - 9 * Math.sin(rad(30)) - 9 * Math.sin(rad(a))], [nx + 9 * Math.cos(rad(a)), ny - 9 * Math.sin(rad(a))]], { c: C.grey, w: 1.2 }),
		T(50, 64, "pivot", { a: "end" }), T(274, 98, "line of action", { c: C.grey, a: "start", size: 12 }), dim(70, 30, Fx, 30, "L", { dy: -10 }),
	);
})();

const couple = svg(
	300, 210, circle(150, 105, 66, { fill: C.fillGrey }), circle(150, 105, 52, { fill: "#fff" }), dot(150, 105, 4),
	arrow(84, 105, 84, 40, { c: C.orange, w: 3 }), arrow(216, 105, 216, 170, { c: C.orange, w: 3 }), M(70, 62, "F", { c: C.orange }), M(230, 150, "F", { c: C.orange }), dim(88, 105, 212, 105, "d", { dx: 28 }),
);
const notCouple = svg(
	300, 210, rect(70, 90, 160, 30, { fill: C.fillGrey }), arrow(90, 90, 90, 40, { c: C.orange, w: 3 }), arrow(210, 90, 210, 40, { c: C.orange, w: 3 }), M(76, 58, "F", { c: C.orange }), M(224, 58, "F", { c: C.orange }),
	T(150, 150, "Same direction:"), T(150, 168, "resultant 2F, no turning"), T(150, 186, "effect about the centre"),
);

const topple = (() => {
	const box = (x, a, cap) => {
		const w = 56;
		const h = 100;
		const r = rad(a);
		// rotate about bottom-right corner (px,150)
		const px = x + w;
		const P = (dx, dy) => [px + dx * Math.cos(r) - dy * Math.sin(r), 150 + dx * Math.sin(r) + dy * Math.cos(r)];
		const G = P(-w / 2, -h / 2);
		return [poly([P(0, 0), P(-w, 0), P(-w, -h), P(0, -h)], { close: true, fill: C.fillBlue }), dot(G[0], G[1], 4), arrow(G[0], G[1], G[0], G[1] + 82 + 0 * a, { c: C.orange, w: 2.4 }), dot(px, 150, 3.5, C.purple), T(x + 28, 194, cap)];
	};
	return svg(460, 206, ground(20, 150, 440, 150), box(50, 0, "stable"), box(190, 16, "falls back"), box(330, 38, "topples"));
})();

const beamFig = svg(
	440, 180,
	rect(40, 78, 360, 12, { fill: C.fillGrey }), poly([[40, 92], [28, 114], [52, 114]], { close: true, fill: "#fff" }), poly([[400, 92], [388, 114], [412, 114]], { close: true, fill: "#fff" }),
	arrow(40, 78, 40, 22, { c: C.teal, w: 2.6 }), arrow(400, 78, 400, 40, { c: C.teal, w: 2.6 }), M(52, 30, R`R_A`, { a: "start", c: C.teal }), M(390, 46, R`R_B`, { a: "end", c: C.teal }),
	arrow(130, 84, 130, 142, { c: C.orange, w: 2.6 }), arrow(220, 84, 220, 122, { c: C.orange, w: 2.6 }), M(140, 132, R`640\,\text{N}`, { a: "start", c: C.orange }), M(230, 114, R`180\,\text{N}`, { a: "start", c: C.orange }),
	dim(40, 64, 130, 64, R`1.0\,\text{m}`), dim(40, 162, 400, 162, R`4.0\,\text{m}`, { dy: 12 }), T(28, 88, "A", { b: true, a: "end" }), T(412, 88, "B", { b: true, a: "start" }),
);

// Lamp held by a wire at 50 degrees and a horizontal string, 60 N
const lampT1 = 60 / Math.sin(rad(50));
const lampT2 = 60 / Math.tan(rad(50));
const lamp = svg(
	320, 220, ground(200 + 84 * 1, 20, 40, 20, "above"), ground(40, 20, 40, 160, "left"),
	line(170, 120, 170 + 100 / Math.tan(rad(50)), 20, { w: 2.2 }), line(40, 120, 170, 120, { w: 2.2 }), line(170, 120, 170, 156, { w: 2.2 }), circle(170, 172, 16, { fill: C.fillPurple }),
	arc(170, 120, 34, 0, 50, R`50^\circ`, { gap: 17 }), line(170, 120, 230, 120, { dash: true, c: C.grey, w: 1.2 }), M(196, 66, R`T_1`, { a: "end" }), M(106, 106, R`T_2`), M(198, 176, R`60\,\text{N}`, { a: "start" }),
);
const lampTri = (() => {
	const k = 1.9;
	const x = 200;
	const y = 34;
	return svg(
		320, 220,
		arrow(x, y, x, y + 60 * k, { c: C.orange, w: 2.8 }), arrow(x, y + 60 * k, x - 0 + -lampT2 * k, y + 60 * k, { c: C.blue, w: 2.8 }), arrow(x - lampT2 * k, y + 60 * k, x, y, { c: C.teal, w: 2.8 }),
		M(x + 10, y + 56, R`60\,\text{N}`, { a: "start", c: C.orange }), M(x - 46, y + 60 * k + 18, R`T_2`, { c: C.blue }), M(x - 62, y + 48, R`T_1`, { c: C.teal, a: "end" }), arc(x - lampT2 * k, y + 60 * k, 24, 0, 50, R`50^\circ`, { gap: 17, size: 12.5 }),
		T(160, 196, "arrows follow each other round"),
	);
})();

const column = svg(
	320, 230, rect(90, 30, 150, 180, { c: C.grey, w: 1.6 }), water(91, 50, 148, 159),
	rect(140, 50, 50, 120, { fill: "#bcd2f2", c: C.blue, w: 1.6, r: 0 }), dim(128, 50, 128, 170, R`\Delta h`, { dx: -15, dy: 0 }), T(165, 190, "area A"), arrow(165, 90, 165, 146, { c: C.orange, w: 2.6 }), M(174, 118, "W", { a: "start", c: C.orange, size: 13 }), T(250, 54, "surface", { a: "start" }), T(250, 130, "liquid,", { a: "start" }), T(250, 146, "density ρ", { a: "start" }),
);
const phFig = plot({
	w: 330, h: 235, x: [0, 10], y: [0, 220], xl: R`\text{depth}\,/\,\text{m}`, yl: R`p\,/\,\text{kPa}`, xt: [2, 4, 6, 8, 10], yt: [50, 100, 150, 200], grid: true,
	curves: [{ f: (h) => 101 + g * h, c: C.blue }, { f: (h) => g * h, c: C.orange }],
	texts: [{ at: [3.2, 172], s: "total", c: C.blue }, { at: [6.2, 28], s: "due to the water only", c: C.orange }],
});

const upFig = svg(
	400, 230, rect(60, 20, 200, 195, { c: C.grey, w: 1.6 }), water(61, 36, 198, 178),
	rect(120, 90, 80, 70, { fill: C.fillOrange, r: 0 }),
	arrow(160, 58, 160, 88, { c: C.blue, w: 2.8 }), arrow(160, 208, 160, 162, { c: C.blue, w: 2.8 }), arrow(94, 125, 118, 125, { c: C.grey }), arrow(226, 125, 202, 125, { c: C.grey }),
	T(172, 72, "small force", { a: "start", size: 12 }), T(172, 194, "larger force", { a: "start", size: 12 }), T(272, 80, "lower pressure", { a: "start" }), T(272, 96, "at the top", { a: "start" }), T(272, 166, "higher pressure", { a: "start" }), T(272, 182, "at the bottom", { a: "start" }),
);

const states = (() => {
	const one = (x, y, U, W, cap) => [circle(x, y, 20, { fill: C.fillOrange }), arrow(x - 7, y, x - 7, y - U, { c: C.blue, w: 2.6 }), arrow(x + 7, y, x + 7, y + W, { c: C.orange, w: 2.6 }), T(x, 204, cap)];
	return svg(460, 214, water(20, 60, 420, 126), one(90, 62, 48, 48, "floats: U = W"), one(230, 124, 72, 46, "rises: U > W"), one(370, 108, 34, 62, "sinks: U < W"));
})();

const weigh = svg(
	420, 220,
	line(60, 14, 360, 14, { w: 3 }), rect(98, 26, 24, 52, { fill: C.fillGrey }), line(110, 14, 110, 26), line(110, 78, 110, 124), circle(110, 142, 18, { fill: C.fillOrange }), M(134, 52, R`5.6\,\text{N}`, { a: "start" }), T(110, 206, "in air"),
	rect(288, 26, 24, 52, { fill: C.fillGrey }), line(300, 14, 300, 26), line(300, 78, 300, 124), rect(250, 96, 100, 88, { c: C.grey, w: 1.6 }), water(251, 108, 98, 75), circle(300, 142, 18, { fill: C.fillOrange }), line(300, 108, 300, 124), M(324, 52, R`3.4\,\text{N}`, { a: "start" }), T(300, 206, "in water"),
);

const hinge = (() => {
	const k = 58;
	const x0 = 70;
	const y0 = 160;
	const L = 3 * k;
	const hh = L * Math.tan(rad(40));
	return svg(
		340, 235, ground(x0, 2, x0, 225, "left"), rect(x0, y0 - 5, L, 10, { fill: C.fillGrey }), dot(x0, y0, 5, C.purple),
		line(x0 + L, y0 - 5, x0, y0 - 5 - hh, { w: 2 }), arrow(x0 + L, y0, x0 + L, y0 + 62, { c: C.orange, w: 2.6 }), arrow(x0 + L / 2, y0, x0 + L / 2, y0 + 40, { c: C.orange, w: 2.6 }),
		M(x0 + L + 10, y0 + 48, R`200\,\text{N}`, { a: "start", c: C.orange }), M(x0 + L / 2 + 10, y0 + 30, R`120\,\text{N}`, { a: "start", c: C.orange }), M(x0 + L / 2 + 14, 70, "T"), T(x0 + 6, y0 + 24, "hinge", { a: "start", c: C.purple }), T(x0 - 16, 60, "wall", { a: "end" }),
		path(`M${x0 + L - 46} ${y0 - 5}A46 46 0 0 1 ${x0 + L - 46 * Math.cos(rad(40))} ${y0 - 5 - 46 * Math.sin(rad(40))}`, { w: 1.4 }), M(x0 + L - 68, y0 - 24, R`40^\circ`),
	);
})();

const raft = svg(
	420, 170, water(20, 70, 380, 90), rect(110, 44, 200, 60, { fill: C.fillOrange, r: 0 }), dim(330, 44, 330, 104, R`0.30\,\text{m}`, { dx: 32, dy: 14 }), dim(92, 70, 92, 104, "d", { dx: -12, dy: 0 }), T(210, 78, "wood"), T(50, 140, "water", { c: C.blue }),
);

const ladder = (() => {
	const L = 190;
	const a = 65;
	const fx = 120;
	const fy = 210;
	const tx = fx + L * Math.cos(rad(a));
	const ty = fy - L * Math.sin(rad(a));
	const gx = (fx + tx) / 2;
	const gy = (fy + ty) / 2;
	return svg(
		360, 250, ground(40, fy, tx + 2, fy), line(tx + 2, 16, tx + 2, fy, { w: 2 }), line(fx, fy, tx, ty, { w: 5, c: C.teal }),
		arrow(gx, gy, gx, gy + 44, { c: C.orange, w: 2.6 }), M(gx + 8, gy + 30, R`200\,\text{N}`, { a: "start", c: C.orange, size: 10.5 }), arrow(tx, ty, tx - 60, ty, { c: C.blue, w: 2.6 }), M(tx - 72, ty, "P", { c: C.blue }),
		arrow(fx, fy, fx + 72 * Math.cos(Math.atan(200 / 46.6)), fy - 72 * Math.sin(Math.atan(200 / 46.6)) + 0, { c: C.purple, w: 2.6 }), M(fx + 4, fy - 68, "R", { a: "end", c: C.purple }), arc(fx, fy, 30, 0, 65, R`65^\circ`, { gap: 18, size: 12.5 }),
		T(tx + 12, 60, "smooth wall", { a: "start" }), T(86, 236, "rough ground"),
	);
})();

// ---------- calculated values ----------
const T7 = (120 * 1.5 + 200 * 3) / (3 * Math.sin(rad(40)));
const H7 = T7 * Math.cos(rad(40));
const V7 = 320 - T7 * Math.sin(rad(40));
const P10 = 100 / Math.tan(rad(65));

export default {
	num: 4,
	code: "AS",
	name: "Forces, density and pressure",
	papers: "Papers 1 and 2",
	hook: "How to keep a bridge up, a crane from toppling and a ship afloat. Everything here comes down to forces that balance, and moments that balance too.",
	cover,
	learn: [
		"define and calculate moments and the torque of a couple",
		"state and apply the principle of moments",
		"state both conditions for equilibrium",
		"use a vector triangle for three forces in equilibrium",
		R`derive and use \(\Delta p = \rho g\Delta h\)`,
		R`explain the origin of upthrust and calculate it with \(F=\rho gV\)`,
	],
	need: ["Resolving vectors and adding them tip to tail (topic 1)", "Weight and resultant force (topic 3)"],

	body: R`
<h2>Centre of gravity and moments</h2>
<p>Every particle of an object has weight. Rather than dealing with billions of tiny forces, we replace them with one.</p>
${def("Centre of gravity", "<p>The single point at which the whole weight of an object may be taken to act.</p>")}
<p>For a <b>uniform</b> object it is at the geometrical centre. When a question says “uniform beam”, it is telling you to draw the weight at the midpoint.</p>
<p>A force can make things turn. How well it does so depends on its size and on how far its line of action passes from the pivot.</p>
${def("Moment of a force about a point", R`<p>The product of the force and the <b>perpendicular distance</b> from the point to the <b>line of action</b> of the force. Unit: N m.</p>`)}
\[ \text{moment} = Fd \]
${fig(spanner, R`Extend the force into its line of action, then drop a perpendicular from the pivot. That distance is \(d\), not the length \(L\) of the spanner.`, 58)}
<p>There are two equivalent ways to handle a slanted force at angle \(\theta\) to the rod: use the full force with \(d = L\sin\theta\), or use the component \(F\sin\theta\) with the full length \(L\). Both give \(FL\sin\theta\).</p>
${trap("The missing words", R`<p>“Force × distance” scores nothing. You need <b>perpendicular</b> distance to the <b>line of action</b>. A line of action that passes through the pivot has zero moment, however large the force. The March 2026 report notes answers that said the distance was “perpendicular to the point”, which has no meaning.</p>`)}
${tip("Joules and newton metres", "<p>Both are N × m, but a moment is never given in joules. In a moment, the force and distance are perpendicular. In work done, they are parallel.</p>")}
${quick(R`A door handle is 0.80 m from the hinge. You push with 25 N at 90° to the door. Find the moment.`, R`\(25\times0.80 = 20\ \text{N m}\).`)}

<h2>Couples and torque</h2>
${def("Couple", "<p>A pair of forces that acts to produce <b>rotation only</b>. The two forces are equal in magnitude, opposite in direction, parallel, and do not act along the same line.</p>")}
${def("Torque of a couple", R`<p>The product of <b>one</b> of the forces and the <b>perpendicular distance between</b> the forces: \(\tau = Fd\).</p>`)}
${figs([
	[couple, "A couple on a steering wheel. The resultant force is zero, so it only rotates."],
	[notCouple, "Not a couple: the forces are in the same direction."],
])}
<p>Turning a tap, a screwdriver or a steering wheel with two hands applies a couple. Because the forces cancel, there is a torque but <b>no linear acceleration</b>.</p>
${trap("Counting the force twice", R`<p>The torque is \(Fd\), where \(d\) is the full separation. Taking moments about the centre gives \(F\frac d2 + F\frac d2 = Fd\) as well. \(2Fd\) is wrong.</p>`)}

<h2>Equilibrium</h2>
${key("Two conditions, both needed", "<p>A system is in equilibrium when there is <b>no resultant force</b> (in any direction) and <b>no resultant torque</b> (about any point).</p>")}
${law("Principle of moments", "<p>For an object in (rotational) equilibrium, the <b>sum of the clockwise moments</b> about a point equals the <b>sum of the anticlockwise moments</b> about the <b>same point</b>.</p>")}
<h3>Solving beam problems</h3>
<ol><li>Draw every force, including the beam's weight at its centre of gravity.</li><li>Take moments about a point where an <b>unknown force acts</b>. Its moment is zero, so it vanishes from the equation.</li><li>Write clockwise = anticlockwise and solve.</li><li>Use “upward forces = downward forces” to find the last unknown.</li></ol>
${tip("Choosing the pivot is your decision", "<p>Equilibrium holds about <b>every</b> point, so you may take moments anywhere, even where there is no pivot. A hinge is the usual choice because the hinge force is awkward and unknown.</p>")}
<h3>Why things topple</h3>
<p>Tilt a box and its weight has a moment about the bottom edge. While the line of action of the weight falls inside the base, that moment turns the box back. Once it passes outside the edge, the moment tips it over.</p>
${fig(topple, "The dot at the corner is the pivot. Follow the line of the weight from the centre of gravity.", 70)}
<p>A low centre of gravity and a wide base make an object more stable, which is why racing cars are low and wide.</p>

<h2>Three forces: the vector triangle</h2>
<p>If <b>three coplanar forces</b> keep an object in equilibrium, their resultant is zero. Drawn tip to tail, they must bring you back to where you started: a <b>closed triangle</b>.</p>
${figs([
	[lamp, "A 60 N lamp held by a sloping wire and a horizontal string."],
	[lampTri, "The same three forces, to scale, as a closed triangle."],
])}
<p>You can solve the triangle by scale drawing, by trigonometry, or by resolving. For the lamp, vertically: \(T_1\sin50^\circ = 60\), so \(T_1 = 78\ \text{N}\). Horizontally: \(T_2 = T_1\cos50^\circ = 50\ \text{N}\).</p>
${trap("Arrows going the wrong way", "<p>In an equilibrium triangle all the arrows run the same way round. If one runs against the others, you have drawn a resultant, not a balance.</p>")}
${tip("Three forces meet at a point", "<p>If three non-parallel forces are in equilibrium, their lines of action all pass through one point. That is a quick way to find the direction of an unknown hinge or ground force.</p>")}

<h2>Density and pressure</h2>
${def("Density", R`<p>Mass per unit volume: \(\rho = \dfrac{m}{V}\). Unit: \(\text{kg m}^{-3}\).</p>`)}
${def("Pressure", R`<p>(Normal) force per unit area: \(p = \dfrac{F}{A}\), where the force is perpendicular to the area. Unit: pascal, \(1\ \text{Pa} = 1\ \text{N m}^{-2}\).</p>`)}
${table(
	["Material", R`Density / kg m<sup>−3</sup>`, "Material", R`Density / kg m<sup>−3</sup>`],
	[
		["Air (room conditions)", "about 1.2", "Aluminium", "2700"],
		["Ice", "920", "Steel", "about 7800"],
		["Water", "1000", "Mercury", "13 600"],
	],
)}
<p>Pressure explains snowshoes (large area, small pressure) and drawing pins (tiny area, huge pressure). It is a <b>scalar</b>: at a point in a fluid it acts equally in all directions.</p>
<h3>Pressure in a liquid</h3>
<p>Picture a vertical column of liquid of depth \(\Delta h\) and cross-sectional area \(A\).</p>
${derive("Hydrostatic pressure, from the definitions", [
	R`Volume of the column: \(V = A\,\Delta h\).`,
	R`From the definition of density, its mass is \(m = \rho V = \rho A\,\Delta h\).`,
	R`The force on the base is the weight of the column: \(F = mg = \rho A\,\Delta h\,g\).`,
	R`From the definition of pressure: \(\Delta p = \dfrac{F}{A} = \dfrac{\rho A\,\Delta h\,g}{A}\).`,
	R`The area cancels: \(\Delta p = \rho g\,\Delta h\).`,
])}
${figs([
	[column, R`A column of liquid of depth \(\Delta h\) and cross-sectional area \(A\).`],
	[phFig, "Pressure in water increases in proportion to depth. The total includes the atmosphere above."],
])}
<p>Because \(A\) cancels, the shape and width of the container do not matter. Only the <b>vertical depth</b> does.</p>
${trap("Total pressure or pressure due to the liquid?", R`<p>\(\rho g\Delta h\) is the pressure <b>difference</b>. The total pressure at depth \(h\) below an open surface is atmospheric pressure + \(\rho gh\). So a graph of total pressure against depth does not pass through the origin.</p>`)}
${quick(R`Roughly what depth of water adds one atmosphere (\(1.01\times10^5\) Pa)?`, R`\(h = \dfrac{1.01\times10^5}{1000\times9.81} = 10.3\ \text{m}\).`)}

<h2>Upthrust and Archimedes' principle</h2>
${story("Push a ball under water", "<p>Hold a football under the surface of a pool and it fights back. Nothing is pulling it up. The water below it is simply pushing harder than the water above it.</p>")}
${fig(upFig, "The sideways forces cancel. The vertical ones do not, because the bottom is deeper.", 60)}
${key("Where upthrust comes from", "<p>Pressure increases with depth, so the pressure at the bottom of the object is greater than at the top. The upward force on the bottom is therefore greater than the downward force on the top. The difference is the upthrust.</p>")}
${derive("Upthrust on a block of height Δh and area A", [
	R`Difference in pressure between bottom and top: \(\Delta p = \rho g\,\Delta h\), where \(\rho\) is the density of the <b>fluid</b>.`,
	R`Difference in force: \(F = \Delta p\times A = \rho g\,\Delta h\,A\).`,
	R`\(A\,\Delta h\) is the volume of the block, so \(F = \rho gV\).`,
])}
${law("Archimedes' principle", R`<p>The upthrust on an object in a fluid equals the <b>weight of the fluid it displaces</b>: \(F = \rho gV\).</p>`)}
${trap("Whose density, which volume?", R`<p>\(\rho\) is the density of the <b>fluid</b>, not the object. \(V\) is the volume of fluid <b>displaced</b>, which is only the submerged part if the object floats.</p>`)}
<h3>Float, rise or sink?</h3>
${fig(states, "Compare upthrust U with weight W.", 54)}
<p>For a <b>floating</b> object, upthrust = weight, so \(\rho_{\text{fluid}}\,g\,V_{\text{submerged}} = \rho_{\text{object}}\,g\,V_{\text{total}}\). This gives a neat result:</p>
\[ \frac{V_{\text{submerged}}}{V_{\text{total}}} = \frac{\rho_{\text{object}}}{\rho_{\text{fluid}}} \]
<p>Ice (920 kg m<sup>−3</sup>) floating in sea water (1030 kg m<sup>−3</sup>) has 89% of its volume below the surface.</p>
<p>Upthrust does <b>not</b> depend on depth for a fully submerged solid object. The pressures at the top and bottom both rise, but their difference stays the same.</p>
${quick(R`A 0.0020 m<sup>3</sup> rock is fully submerged in water. Find the upthrust.`, R`\(1000\times9.81\times0.0020 = 20\ \text{N}\) (19.6 N).`)}
`,

	formulas: [
		{ tex: R`\text{moment} = Fd`, says: "Turning effect of a force", where: R`\(d\): perpendicular distance to the line of action; N m`, given: false },
		{ tex: R`\tau = Fd`, says: "Torque of a couple", where: R`\(F\): one force; \(d\): distance between the forces`, given: false },
		{ tex: R`\rho = \frac{m}{V}`, says: "Density is mass per unit volume", where: R`\(\text{kg m}^{-3}\)`, given: false },
		{ tex: R`p = \frac{F}{A}`, says: "Pressure is normal force per unit area", where: R`Pa (\(\text{N m}^{-2}\))`, given: false },
		{ tex: R`\Delta p = \rho g\,\Delta h`, says: "Pressure difference in a fluid", where: R`\(\Delta h\): vertical height difference`, given: true },
		{ tex: R`F = \rho gV`, says: "Upthrust (Archimedes' principle)", where: R`\(\rho\) of fluid, \(V\) displaced`, given: true },
	],

	examples: [
		{
			level: "easy", title: "Tightening a nut", marks: 3,
			q: R`<p>A force of 45 N is applied to a spanner 0.28 m from the nut. Calculate the moment about the nut when the force is (a) perpendicular to the spanner and (b) at 60° to the spanner.</p>`,
			steps: [
				R`${mk("A1")}(a) \(45\times0.28 = 12.6\ \text{N m}\).`,
				R`${mk("C1")}(b) Perpendicular distance \(= 0.28\sin60^\circ = 0.242\ \text{m}\).`,
				R`${mk("A1")}\(45\times0.242 = 11\ \text{N m}\).`,
			],
			answer: "(a) 13 N m (b) 11 N m",
		},
		{
			level: "easy", title: "A metal block", marks: 4,
			q: R`<p>A block measures 0.20 m × 0.10 m × 0.050 m and has mass 2.7 kg. Calculate (a) its density and (b) the greatest pressure it can exert on a table when resting on one face.</p>`,
			steps: [
				R`${mk("C1")}(a) \(V = 0.20\times0.10\times0.050 = 1.0\times10^{-3}\ \text{m}^3\).`,
				R`${mk("A1")}\(\rho = \dfrac{2.7}{1.0\times10^{-3}} = 2700\ \text{kg m}^{-3}\).`,
				R`${mk("C1")}(b) Greatest pressure means smallest face: \(0.10\times0.050 = 5.0\times10^{-3}\ \text{m}^2\).`,
				R`${mk("A1")}\(p = \dfrac{2.7\times9.81}{5.0\times10^{-3}} = 5300\ \text{Pa}\).`,
			],
			answer: R`(a) 2700 kg m<sup>−3</sup> (b) 5300 Pa`,
		},
		{
			level: "standard", title: "A painter on a plank", marks: 4,
			q: R`<p>A uniform plank of length 4.0 m and weight 180 N rests on supports at its ends, A and B. A painter of weight 640 N stands 1.0 m from A. Calculate the force from each support.</p>${fig(beamFig, "", 60)}`,
			steps: [
				R`${mk("C1")}Take moments about A, so that \(R_A\) disappears. Clockwise: \((640\times1.0) + (180\times2.0)\).`,
				R`${mk("C1")}Anticlockwise: \(R_B\times4.0\).`,
				R`${mk("A1")}\(R_B = \dfrac{640 + 360}{4.0} = 250\ \text{N}\).`,
				R`${mk("A1")}Vertical forces balance: \(R_A = 640 + 180 - 250 = 570\ \text{N}\).`,
			],
			answer: R`\(R_A = 570\ \text{N}\), \(R_B = 250\ \text{N}\)`,
			note: "Sense check: the painter is nearer A, so A should carry more. It does.",
		},
		{
			level: "standard", title: "Two hands on a wheel", marks: 4,
			q: R`<p>A driver applies a force of 15 N with each hand at opposite ends of a diameter of a steering wheel. The forces are tangential and in opposite directions. The wheel has diameter 0.38 m. (a) Calculate the torque. (b) Explain why the forces do not accelerate the wheel sideways. (c) State the single tangential force that would give the same torque about the centre.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) \(\tau = Fd = 15\times0.38 = 5.7\ \text{N m}\).`,
				R`${mk("B1")}(b) The forces are equal and opposite, so the resultant force is zero.`,
				R`${mk("B1")}(c) \(F\times0.19 = 5.7\), so \(F = 30\ \text{N}\).`,
			],
			answer: "(a) 5.7 N m (b) zero resultant force (c) 30 N",
			note: "One hand could give the same torque, but it would also push on the axle. A couple does not.",
		},
		{
			level: "standard", title: "A diver's gauge", marks: 4,
			q: R`<p>A diver is 18 m below the surface of the sea. The density of sea water is 1030 kg m<sup>−3</sup> and atmospheric pressure is \(1.01\times10^5\) Pa. Calculate (a) the total pressure on the diver and (b) the force due to this pressure on a mask window of area \(9.0\times10^{-3}\) m<sup>2</sup>.</p>`,
			steps: [
				R`${mk("C1")}(a) Due to the water: \(\Delta p = \rho g\Delta h = 1030\times9.81\times18 = 1.82\times10^5\ \text{Pa}\).`,
				R`${mk("A1")}Total \(= 1.82\times10^5 + 1.01\times10^5 = 2.83\times10^5\ \text{Pa}\).`,
				R`${mk("C1")}(b) \(F = pA = 2.83\times10^5\times9.0\times10^{-3}\).`,
				R`${mk("A1")}\(F = 2500\ \text{N}\).`,
			],
			answer: R`(a) \(2.83\times10^5\) Pa (b) 2500 N`,
			note: "The window survives because the air inside the mask is at almost the same pressure and pushes back.",
		},
		{
			level: "hard", title: "Weighing a stone in water", marks: 5,
			q: R`<p>A stone hangs from a newton meter, which reads 5.6 N in air and 3.4 N when the stone is fully submerged in water of density 1000 kg m<sup>−3</sup>. Determine the density of the stone.</p>${fig(weigh, "", 52)}`,
			steps: [
				R`${mk("C1")}In water, meter reading + upthrust = weight, so upthrust \(= 5.6 - 3.4 = 2.2\ \text{N}\).`,
				R`${mk("C1")}\(F = \rho gV\) gives the volume: \(V = \dfrac{2.2}{1000\times9.81} = 2.24\times10^{-4}\ \text{m}^3\).`,
				R`${mk("C1")}Mass of stone \(= \dfrac{5.6}{9.81} = 0.571\ \text{kg}\).`,
				R`${mk("C1")}\(\rho = \dfrac{0.571}{2.24\times10^{-4}}\).`,
				R`${mk("A1")}\(\rho = 2500\ \text{kg m}^{-3}\).`,
			],
			answer: R`2500 kg m<sup>−3</sup>`,
			note: R`Shortcut: \(\dfrac{\text{weight}}{\text{upthrust}} = \dfrac{\rho_{\text{stone}}}{\rho_{\text{water}}} = \dfrac{5.6}{2.2} = 2.5\).`,
		},
		{
			level: "hard", title: "Loading a raft", marks: 6,
			q: R`<p>A solid wooden raft measures 2.0 m × 1.5 m × 0.30 m. The density of the wood is 620 kg m<sup>−3</sup>. It floats in water of density 1000 kg m<sup>−3</sup>. Calculate (a) the depth \(d\) of raft below the surface and (b) the greatest load it can carry without its top surface going under.</p>${fig(raft, "Side view, not to scale.", 54)}`,
			steps: [
				R`${mk("C1")}(a) Floating: upthrust = weight. \(1000\times g\times(2.0\times1.5\times d) = 620\times g\times(2.0\times1.5\times0.30)\).`,
				R`${mk("C1")}\(g\) and the area cancel: \(1000\,d = 620\times0.30\).`,
				R`${mk("A1")}\(d = 0.19\ \text{m}\).`,
				R`${mk("C1")}(b) At the limit all \(0.90\ \text{m}^3\) is submerged. Greatest upthrust supports \(1000\times0.90 = 900\ \text{kg}\).`,
				R`${mk("C1")}Mass of raft \(= 620\times0.90 = 558\ \text{kg}\).`,
				R`${mk("A1")}Greatest load \(= 900 - 558 = 340\ \text{kg}\).`,
			],
			answer: "(a) 0.19 m (b) 340 kg",
		},
		{
			level: "hard", title: "A sign on a hinged beam", marks: 7,
			q: R`<p>A uniform horizontal beam of length 3.0 m and weight 120 N is hinged to a wall. A sign of weight 200 N hangs from the free end. A cable from the free end to the wall makes 40° with the beam. Calculate (a) the tension \(T\) in the cable and (b) the magnitude of the force from the hinge.</p>${fig(hinge, "Not to scale.", 50)}`,
			steps: [
				R`${mk("C1")}(a) Moments about the hinge remove its unknown force. Clockwise: \((120\times1.5) + (200\times3.0) = 780\ \text{N m}\).`,
				R`${mk("C1")}Only the vertical component of \(T\) turns the beam: \(T\sin40^\circ\times3.0 = 780\).`,
				R`${mk("A1")}\(T = 404\ \text{N}\).`,
				R`${mk("C1")}(b) Horizontally: hinge force \(H = T\cos40^\circ = 310\ \text{N}\), away from the wall.`,
				R`${mk("C1")}Vertically: \(V + T\sin40^\circ = 320\), so \(V = 320 - 260 = 60\ \text{N}\) upwards.`,
				R`${mk("C1 A1")}Resultant \(= \sqrt{310^2 + 60^2} = 320\ \text{N}\).`,
			],
			answer: "(a) 400 N (b) 320 N",
			note: "The cable pulls the beam towards the wall, so the hinge must push it away. Working out which way a hinge pushes is worth a moment's thought.",
		},
		{
			level: "critical", title: "The ladder", marks: 7,
			q: R`<p>A uniform ladder of weight 200 N leans at 65° to rough horizontal ground against a smooth vertical wall. (a) State why the force \(P\) from the wall is horizontal. (b) Calculate \(P\). (c) Determine the magnitude and direction of the force \(R\) from the ground.</p>${fig(ladder, "Forces on the ladder.", 48)}`,
			steps: [
				R`${mk("B1")}(a) A smooth wall gives no friction, so its force is at right angles to the wall.`,
				R`${mk("C1")}(b) Let the length be \(L\). Moments about the foot remove \(R\). Weight: \(200\times\tfrac L2\cos65^\circ\).`,
				R`${mk("C1")}Wall: \(P\times L\sin65^\circ\). The perpendicular distance to a horizontal force is a vertical height.`,
				R`${mk("A1")}\(L\) cancels: \(P = \dfrac{100\cos65^\circ}{\sin65^\circ} = 47\ \text{N}\).`,
				R`${mk("C1")}(c) \(R\) must balance 200 N down and 47 N away from the wall, so its components are 200 N up and 47 N towards the wall.`,
				R`${mk("A1")}\(R = \sqrt{200^2 + 46.6^2} = 205\ \text{N}\).`,
				R`${mk("A1")}\(\tan^{-1}(200/46.6) = 77^\circ\) to the horizontal.`,
			],
			answer: "(b) 47 N (c) 205 N at 77° to the ground",
			note: "R does not point along the ladder (65°). It passes through the point where the lines of P and the weight cross.",
		},
		{
			level: "critical", title: "A sphere falling through oil", marks: 7,
			q: R`<p>A sphere of radius 6.0 mm and density 2600 kg m<sup>−3</sup> is released in oil of density 900 kg m<sup>−3</sup>. The drag force at speed \(v\) is \(D = bv\), where \(b = 0.12\ \text{N s m}^{-1}\). Calculate (a) its initial acceleration and (b) its terminal velocity. (c) State and explain how the upthrust changes as it falls.</p>`,
			steps: [
				R`${mk("C1")}(a) \(V = \tfrac43\pi(6.0\times10^{-3})^3 = 9.05\times10^{-7}\ \text{m}^3\).`,
				R`${mk("C1")}Weight \(= 2600\,gV = 0.0231\ \text{N}\). Upthrust \(= 900\,gV = 0.0080\ \text{N}\).`,
				R`${mk("C1")}At release \(v = 0\), so there is no drag. Resultant \(= 0.0151\ \text{N}\), and mass \(= 2600V = 2.35\times10^{-3}\ \text{kg}\).`,
				R`${mk("A1")}\(a = 6.4\ \text{m s}^{-2}\) downwards.`,
				R`${mk("C1 A1")}(b) At terminal velocity, weight = upthrust + drag: \(0.12v = 0.0151\), so \(v = 0.13\ \text{m s}^{-1}\).`,
				R`${mk("B1")}(c) It does not change. The volume displaced and the density of the oil are constant.`,
			],
			answer: R`(a) 6.4 m s<sup>−2</sup> (b) 0.13 m s<sup>−1</sup> (c) constant`,
			note: "Drag depends on speed. Upthrust does not. Keep the two apart in any question about falling through a liquid.",
		},
	],

	exam: {
		intro: "<p>Expect a one- or two-mark statement (moment, principle of moments, pressure), then a beam, a floating object or something falling through a liquid. Explaining the origin of upthrust and taking moments about a hinge both appear in recent papers. Be ready for links to topic 3 (forces and motion) and topic 6 (springs and wires).</p>",
		patterns: [
			["State the principle of moments", "Two ideas: rotational equilibrium, and clockwise sum = anticlockwise sum about the same point."],
			["Beam with supports, loads, a cable or a spring", "Take moments about the hinge or an unknown force."],
			["Explain the origin of upthrust", "Pressure difference first, then the difference in forces."],
			["Draw labelled forces on a sphere falling in a liquid", "Weight down; upthrust and drag up. All arrows from the object, vertical and labelled."],
			["Draw a vector triangle", "Closed, tip to tail, arrows all the same way round. Use a ruler and protractor."],
			["Why are these two forces not a couple?", "Say which condition fails: not equal, not opposite, not parallel, or in the same line."],
			["Derive the hydrostatic pressure equation", "Start from the definitions of density and pressure and show the area cancelling."],
		],
		wording: [
			["Define the moment of a force about a point", "The product of the force and the perpendicular distance from the point to the line of action of the force."],
			["State the conditions for equilibrium", "The resultant force is zero in any direction, and the resultant moment about any point is zero."],
			["Explain how an upthrust arises", "The pressure at the bottom of the object is greater than at the top because it is deeper. So the upward force on the bottom is greater than the downward force on the top."],
			["Explain why the weight has no moment about P", "The line of action of the weight passes through P, so its perpendicular distance from P is zero."],
			["Show that an object is floating in equilibrium", "The upthrust is equal to the weight (state it), then calculate."],
		],
		mistakes: [
			"Forgetting the weight of the beam, or putting it somewhere other than the centre.",
			"Using the length of a sloping rod instead of the perpendicular distance.",
			"Mixing masses and weights in one moments equation. Use one or the other throughout.",
			"Putting the density of the object into the upthrust formula.",
			R`Converting \(\text{cm}^3\) to \(\text{m}^3\) with \(10^{-2}\). It is \(10^{-6}\).`,
			"Leaving atmospheric pressure out of a total pressure, or adding it when only the pressure due to the liquid is wanted.",
			"Using diameter as radius when finding an area or volume.",
		],
	},

	practice: [
		{ level: "easy", q: R`A child of weight 300 N sits 1.6 m from the pivot of a see-saw. How far from the pivot must a 400 N child sit on the other side to balance?`, a: R`\(300\times1.6/400 = 1.2\ \text{m}\)` },
		{ level: "easy", q: R`Calculate the pressure due to the water at the bottom of a pool 2.5 m deep.`, a: R`\(1000\times9.81\times2.5 = 2.5\times10^4\ \text{Pa}\)` },
		{ level: "standard", q: R`Two forces of 8.0 N form a couple. The lines of action are 0.15 m apart. Calculate the torque.`, a: R`\(1.2\ \text{N m}\)` },
		{ level: "standard", q: R`A picture of weight 24 N hangs from two cords, each at 30° to the horizontal. Calculate the tension in each cord.`, a: R`\(2T\sin30^\circ = 24\), so \(T = 24\ \text{N}\)` },
		{ level: "standard", q: R`A balloon of volume 0.015 m<sup>3</sup> floats at rest in air of density 1.2 kg m<sup>−3</sup>, tied to a string. The balloon and its gas have a weight of 0.10 N. Calculate the tension in the string.`, a: R`\(U = 1.2\times9.81\times0.015 = 0.177\ \text{N}\); \(T = 0.177 - 0.10 = 0.077\ \text{N}\)` },
		{ level: "standard", q: R`A U-tube contains water. Oil of density 800 kg m<sup>−3</sup> is poured into one side to form a column 10 cm high. Find the height of water in the other side above the level of the boundary.`, a: R`Equal pressures at the boundary level: \(800\times10 = 1000h\), so \(h = 8.0\ \text{cm}\)` },
		{ level: "hard", q: R`A uniform 6.0 m beam of weight 300 N rests on supports 1.0 m from the left end and at the right end. How far from the left end, on the overhang, can a 900 N person stand before the beam tips?`, a: R`About the left support, the beam's moment is \(300\times2.0 = 600\ \text{N m}\). \(900y = 600\) gives \(y = 0.67\ \text{m}\) beyond the support, which is 0.33 m from the left end` },
		{ level: "hard", q: R`A cube of side 0.10 m floats with 7.0 cm below the surface of water. Calculate its density and the extra downward force needed to just submerge it.`, a: R`\(700\ \text{kg m}^{-3}\); extra upthrust \(= 1000\times9.81\times(0.10^2\times0.030) = 2.9\ \text{N}\)` },
		{ level: "critical", q: R`A uniform trapdoor of weight 90 N is hinged along one edge and held open at 35° above the horizontal by a rope at the opposite edge. The rope is perpendicular to the trapdoor. Calculate the tension.`, a: R`\(T\times L = 90\times\tfrac L2\cos35^\circ\), so \(T = 37\ \text{N}\)` },
		{ level: "critical", q: R`A block floats with 60% of its volume in water. It is moved to a liquid where 75% is submerged. Determine the density of the liquid.`, a: R`\(\rho_{\text{block}} = 600\ \text{kg m}^{-3}\); \(600/0.75 = 800\ \text{kg m}^{-3}\)` },
	],

	recap: [
		"Moment = force × perpendicular distance from the point to the line of action.",
		"A couple gives rotation only. Torque = one force × distance between them.",
		"Equilibrium: no resultant force and no resultant torque.",
		"Take moments about an unknown force to remove it.",
		R`\(\Delta p = \rho g\Delta h\) depends on vertical depth only, not on the shape of the container.`,
		"Upthrust = weight of fluid displaced. Floating means upthrust = weight.",
	],

	checks: [
		["cover balance", 3 * 2, 2 * 3],
		["door", 25 * 0.8, 20],
		["lamp T1", lampT1, 78],
		["lamp T2", lampT2, 50],
		["10 m water", 1.01e5 / (1000 * g), 10.3],
		["iceberg", (920 / 1030) * 100, 89],
		["rock", 1000 * g * 0.002, 19.6],
		["Ex1a", 45 * 0.28, 12.6],
		["Ex1b", 45 * 0.28 * Math.sin(rad(60)), 11, 0.02],
		["Ex2 rho", 2.7 / 1e-3, 2700],
		["Ex2 p", (2.7 * g) / 5e-3, 5300],
		["Ex3 RB", (640 + 360) / 4, 250],
		["Ex3 RA", 820 - 250, 570],
		["Ex4", 15 * 0.38, 5.7],
		["Ex4c", 5.7 / 0.19, 30],
		["Ex5 water", 1030 * g * 18, 1.82e5],
		["Ex5 total", 1030 * g * 18 + 1.01e5, 2.83e5],
		["Ex5 F", (1030 * g * 18 + 1.01e5) * 9e-3, 2500, 0.02],
		["Ex6 V", 2.2 / (1000 * g), 2.24e-4],
		["Ex6 rho", (5.6 / 2.2) * 1000, 2500, 0.02],
		["Ex7 d", 0.62 * 0.3, 0.19, 0.03],
		["Ex7 load", 380 * 0.9, 340],
		["Ex8 T", T7, 404],
		["Ex8 H", H7, 310],
		["Ex8 V", V7, 60],
		["Ex8 R", Math.hypot(H7, V7), 320, 0.02],
		["Ex9 P", P10, 46.6],
		["Ex9 R", Math.hypot(200, P10), 205],
		["Ex9 angle", deg(Math.atan(200 / P10)), 77],
		["Ex10 V", (4 / 3) * Math.PI * 6e-3 ** 3, 9.05e-7],
		["Ex10 W", 2600 * g * (4 / 3) * Math.PI * 6e-3 ** 3, 0.0231],
		["Ex10 U", 900 * g * (4 / 3) * Math.PI * 6e-3 ** 3, 0.008],
		["Ex10 a", (g * 1700) / 2600, 6.4],
		["Ex10 v", (1700 * g * (4 / 3) * Math.PI * 6e-3 ** 3) / 0.12, 0.13, 0.04],
		["P1", 480 / 400, 1.2],
		["P2", 1000 * g * 2.5, 2.5e4, 0.02],
		["P4", 24 / (2 * Math.sin(rad(30))), 24],
		["P5", 1.2 * g * 0.015 - 0.1, 0.077],
		["P7", 1 - 600 / 900, 0.33, 0.02],
		["P8", 1000 * g * 0.01 * 0.03, 2.9, 0.02],
		["P9", 45 * Math.cos(rad(35)), 37],
		["P10", 600 / 0.75, 800],
	],
};
