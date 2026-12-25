import { arc, arrow, C, circle, curve, def, derive, dim, dot, ellipse, fig, figs, ground, key, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;
/** Point on a circle, angle in degrees anticlockwise from +x (screen y is flipped). */
const on = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];

// ---------- figures ----------

const cover = (() => {
	const [cx, cy, r] = [215, 118, 82];
	const parts = [circle(cx, cy, r, { c: C.teal, w: 2.2, dash: "7 6" }), dot(cx, cy, 3)];
	for (const d of [20, 92, 164, 236, 308]) {
		const [x, y] = on(cx, cy, r, d);
		const [tx, ty] = on(0, 0, 44, d + 90);
		const [ix, iy] = on(0, 0, 40, d + 180);
		parts.push(arrow(x, y, x + tx, y + ty, { c: C.blue }), arrow(x, y, x + ix, y + iy, { c: C.orange }), circle(x, y, 7, { fill: "#fff", w: 2 }));
	}
	parts.push(
		T(370, 84, "velocity: along the tangent", { a: "start", c: C.blue, size: 14 }),
		T(370, 108, "acceleration: towards the centre", { a: "start", c: C.orange, size: 14 }),
		T(370, 140, "Both keep the same size.", { a: "start", size: 14 }),
		T(370, 160, "Both keep changing direction.", { a: "start", size: 14 }),
	);
	return svg(620, 236, parts);
})();

const radianFig = (() => {
	const [cx, cy, r] = [110, 172, 128];
	const deg = 180 / Math.PI;
	const [ex, ey] = on(cx, cy, r, deg);
	const [mx, my] = on(cx, cy, r + 16, deg / 2);
	return svg(
		300, 200,
		path(`M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 0 ${ex} ${ey}Z`, { fill: C.fillTeal, c: "none", w: 0 }),
		line(cx, cy, cx + r, cy), line(cx, cy, ex, ey),
		arc(cx, cy, r, 0, deg, "", { c: C.orange, w: 3.4 }),
		arc(cx, cy, 30, 0, deg, R`1\ \text{rad}`, { gap: 30 }),
		M(cx + r / 2, cy + 16, "r"), M((cx + ex) / 2 - 12, (cy + ey) / 2 - 4, "r"), M(mx, my, R`\text{arc} = r`, { a: "start", c: C.orange }),
	);
})();

const angleFig = (() => {
	const [cx, cy, r] = [120, 165, 120];
	const [ex, ey] = on(cx, cy, r, 75);
	const [mx, my] = on(cx, cy, r + 13, 40);
	return svg(
		300, 200,
		line(cx, cy, cx + r, cy), line(cx, cy, ex, ey), arc(cx, cy, r, 0, 75, "", { c: C.blue, w: 3 }), arc(cx, cy, 32, 0, 75, R`\theta`),
		M(cx + r / 2, cy + 16, "r"), M(mx, my, R`\text{arc length } s`, { a: "start", c: C.blue }), dot(cx + r, cy, 4), dot(ex, ey, 4),
	);
})();

const discFig = (() => {
	const [cx, cy] = [120, 112];
	const parts = [circle(cx, cy, 92, { fill: C.fillGrey }), dot(cx, cy, 4)];
	const [ax, ay] = on(cx, cy, 40, 0);
	const [bx, by] = on(cx, cy, 82, 0);
	parts.push(line(cx, cy, bx, by, { c: C.grey, dash: true, w: 1.2 }));
	parts.push(arrow(ax, ay, ax, ay - 34, { c: C.blue }), arrow(bx, by, bx, by - 69.7, { c: C.blue }), dot(ax, ay, 5, C.orange), dot(bx, by, 5, C.orange));
	parts.push(T(ax, ay + 19, "A", { b: true }), T(bx - 2, by + 19, "B", { b: true }), M(ax - 14, ay - 24, "v_A", { c: C.blue }), M(bx + 24, by - 60, "v_B", { c: C.blue }));
	parts.push(arc(cx, cy, 62, 150, 215, "", { c: C.teal, w: 2 }));
	const [hx, hy] = on(cx, cy, 62, 215);
	parts.push(arrow(hx - 3, hy - 4.5, hx + 1.5, hy + 2, { c: C.teal, head: 9 }), M(cx - 42, cy + 2, R`\omega`, { c: C.teal }));
	return svg(260, 220, parts);
})();

const vrGraph = plot({
	w: 300, h: 220, x: [0, 5], y: [0, 5], xl: "r", yl: R`v \text{ or } a`, xt: [], yt: [],
	curves: [{ f: (x) => 0.9 * x, label: R`v = r\omega`, at: [2.5, 3.6], a: "end" }, { f: (x) => 0.42 * x, c: C.orange, label: R`a = r\omega^2`, at: [3.1, 0.75] }],
});
const avGraph = plot({
	w: 300, h: 220, x: [0, 5], y: [0, 5], xl: "r", yl: "a", xt: [], yt: [],
	curves: [{ f: (x) => 3 / x, from: 0.6, to: 5, c: C.orange, label: R`a = \dfrac{v^2}{r}`, at: [2, 3] }],
});

// Velocity-change triangle: true vectors, 40 degrees apart.
const deltaV = (() => {
	const [cx, cy, r] = [120, 190, 140];
	const a1 = 110;
	const a2 = 70;
	const p1 = on(cx, cy, r, a1);
	const p2 = on(cx, cy, r, a2);
	const L = 78;
	const v = (a) => on(0, 0, L, a - 90);
	const parts = [arc(cx, cy, r, 40, 140, "", { c: C.light, w: 2 }), line(cx, cy, ...p1, { c: C.grey, w: 1.2 }), line(cx, cy, ...p2, { c: C.grey, w: 1.2 }), arc(cx, cy, 40, a2, a1, R`\Delta\theta`, { gap: 16 }), dot(cx, cy)];
	const [v1x, v1y] = v(a1);
	const [v2x, v2y] = v(a2);
	parts.push(arrow(...p1, p1[0] + v1x, p1[1] + v1y, { c: C.blue }), arrow(...p2, p2[0] + v2x, p2[1] + v2y, { c: C.purple }), dot(...p1, 5), dot(...p2, 5));
	parts.push(M(p1[0] + 24, p1[1] - 26, "v_1", { c: C.blue }), M(p2[0] + 72, p2[1] + 6, "v_2", { c: C.purple }), T(p1[0] - 14, p1[1], "A"), T(p2[0] + 4, p2[1] + 21, "B"), M(cx - 40, cy - 60, "r"));
	const o = [310, 98];
	const s = 1.45;
	parts.push(arrow(...o, o[0] + v1x * s, o[1] + v1y * s, { c: C.blue }), arrow(...o, o[0] + v2x * s, o[1] + v2y * s, { c: C.purple }), arrow(o[0] + v1x * s, o[1] + v1y * s, o[0] + v2x * s, o[1] + v2y * s, { c: C.orange, w: 2.6 }));
	parts.push(M(o[0] + 44, o[1] - 34, "v_1", { c: C.blue }), M(o[0] + 44, o[1] + 34, "v_2", { c: C.purple }), M(o[0] + v1x * s + 12, o[1], R`\Delta v \text{ (towards centre)}`, { c: C.orange, a: "start" }), arc(o[0], o[1], 34, -20, 20, R`\Delta\theta`, { gap: 18, size: 12 }));
	return svg(560, 215, parts);
})();

const carFig = svg(
	200, 170,
	arc(100, 150, 110, 40, 140, "", { c: C.light, w: 24 }), dot(100, 150, 3),
	arrow(100, 40, 164, 40, { c: C.blue }), arrow(100, 40, 100, 96, { c: C.orange }), rect(86, 33, 28, 14, { fill: "#fff", r: 4 }),
	M(150, 24, "v", { c: C.blue }), T(108, 90, "friction", { a: "start", c: C.orange }), T(100, 166, "centre", { size: 12 }),
);
const satFig = (() => {
	const [sx, sy] = on(100, 92, 70, 60);
	const [vx, vy] = on(0, 0, 46, 150);
	const [ix, iy] = on(0, 0, 36, 240);
	return svg(215, 170, circle(100, 92, 70, { c: C.grey, dash: true, w: 1.3 }), circle(100, 92, 24, { fill: C.fillBlue }), arrow(sx, sy, sx + vx, sy + vy, { c: C.blue }), arrow(sx, sy, sx + ix, sy + iy, { c: C.orange }), dot(sx, sy, 5), M(sx - 34, sy - 28, "v", { c: C.blue }), T(sx + 32, sy + 10, "gravity", { a: "start", c: C.orange }));
})();
const stringFig = (() => {
	const [bx, by] = on(100, 92, 70, 0);
	return svg(200, 170, circle(100, 92, 70, { c: C.grey, dash: true, w: 1.3 }), line(100, 92, bx, by, { w: 1.2 }), dot(100, 92, 4), arrow(bx, by, bx - 44, by, { c: C.orange }), arrow(bx, by, bx, by - 46, { c: C.blue }), dot(bx, by, 6), T(138, 112, "tension", { c: C.orange }), M(bx + 14, by - 36, "v", { c: C.blue }));
})();

const conical = (() => {
	const L = 150;
	const th = 35;
	const [x0, y0] = [150, 30];
	const x = x0 + L * Math.sin(rad(th));
	const y = y0 + L * Math.cos(rad(th));
	const W = 58;
	const Te = W / Math.cos(rad(th));
	const tx = -Te * Math.sin(rad(th));
	const ty = -Te * Math.cos(rad(th));
	return svg(
		430, 230,
		ground(110, 30, 190, 30, "above"), line(x0, y0, x, y, { w: 1.4 }), line(x0, y0, x0, y, { c: C.grey, w: 1.2, dash: true }), ellipse(x0, y, x - x0, 17, { c: C.grey, w: 1.3, dash: true }),
		arc(x0, y0, 44, 270, 270 + th, R`\theta`, { gap: 14 }), M((x0 + x) / 2 + 14, (y0 + y) / 2 - 12, "L"), dim(x0, y + 34, x, y + 34, R`r = L\sin\theta`, { dy: 14 }),
		dot(x, y, 7), arrow(x, y, x, y + W, { c: C.purple }), M(x + 20, y + 50, "mg", { c: C.purple }), arrow(x, y, x + tx, y + ty, { c: C.orange, w: 2.6 }), M(x + tx + 24, y + ty + 6, "T", { c: C.orange }),
		// force triangle
		arrow(370, 160, 370, 160 - 100, { c: C.blue }), arrow(370, 60, 370 - 100 * Math.tan(rad(th)), 60, { c: C.teal }), arrow(370, 160, 370 - 100 * Math.tan(rad(th)), 60, { c: C.orange, w: 2.6 }),
		M(378, 112, R`T\cos\theta`, { a: "start", c: C.blue }), M(335, 44, R`T\sin\theta`, { c: C.teal }), M(322, 118, "T", { c: C.orange }), arc(370, 160, 36, 90, 90 + th, R`\theta`, { gap: 12 }),
	);
})();

const coneFig = (() => {
	// Cone wall at 50 degrees to the horizontal, ball resting on the right-hand wall.
	const b = 50;
	const [ax, ay] = [150, 200];
	const len = 190;
	const rx = ax + len * Math.cos(rad(b));
	const ry = ay - len * Math.sin(rad(b));
	const lx = ax - len * Math.cos(rad(b));
	const d = 120;
	const px = ax + d * Math.cos(rad(b));
	const py = ay - d * Math.sin(rad(b));
	const nx = -Math.sin(rad(b));
	const ny = -Math.cos(rad(b));
	const bx = px + nx * 9;
	const by = py + ny * 9;
	const W = 44;
	const N = W / Math.cos(rad(b));
	return svg(
		330, 215,
		line(ax, ay, rx, ry, { w: 2.6 }), line(ax, ay, lx, ry, { w: 2.6 }), line(ax, ay, ax + 90, ay, { c: C.grey, w: 1.1, dash: true }), arc(ax, ay, 34, 0, b, R`\beta`, { gap: 12 }),
		circle(bx, by, 9, { fill: C.fillOrange }), arrow(bx, by, bx, by + W, { c: C.purple }), arrow(bx, by, bx + nx * N, by + ny * N, { c: C.orange, w: 2.6 }),
		M(bx + 20, by + 40, "mg", { c: C.purple }), M(bx + nx * N + 4, by + ny * N - 12, "N", { c: C.orange }), line(ax, 40, ax, ay, { c: C.light, w: 1.2, dash: true }),
	);
})();

const loopFig = (() => {
	const [cx, cy, r] = [130, 118, 84];
	return svg(
		400, 240,
		circle(cx, cy, r, { c: C.grey, w: 1.4, dash: true }), dot(cx, cy, 4),
		// top: weight and tension both down
		dot(cx, cy - r, 7), arrow(cx - 5, cy - r, cx - 5, cy - r + 34, { c: C.purple }), arrow(cx + 5, cy - r, cx + 5, cy - r + 22, { c: C.orange }),
		M(cx - 24, cy - r + 26, "mg", { c: C.purple }), M(cx + 24, cy - r + 20, R`F_\text{top}`, { c: C.orange, a: "middle" }),
		// bottom: tension up, weight down
		dot(cx, cy + r, 7), arrow(cx, cy + r, cx, cy + r - 66, { c: C.orange }), arrow(cx, cy + r, cx, cy + r + 34, { c: C.purple }),
		M(cx + 24, cy + r - 50, R`F_\text{bot}`, { c: C.orange }), M(cx + 20, cy + r + 26, "mg", { c: C.purple }),
		T(250, 40, "Top", { a: "start", b: true }), M(250, 64, R`mg + F_\text{top} = \dfrac{mv^2}{r}`, { a: "start" }),
		T(250, 176, "Bottom", { a: "start", b: true }), M(250, 200, R`F_\text{bot} - mg = \dfrac{mv^2}{r}`, { a: "start" }),
	);
})();

const pulleys = (() => {
	const [x1, y1, r1] = [80, 90, 16];
	const [x2, y2, r2] = [270, 90, 64];
	const d = x2 - x1;
	const a = Math.acos((r2 - r1) / d); // angle of tangent contact, measured from the +x direction away from small wheel
	const deg = 180 - (a * 180) / Math.PI;
	const t1 = on(x1, y1, r1, deg);
	const t2 = on(x2, y2, r2, deg);
	return svg(
		400, 190,
		circle(x2, y2, 84, { fill: C.fillGrey, w: 1.4 }), circle(x2, y2, r2, { fill: C.fillBlue }), circle(x1, y1, r1, { fill: C.fillOrange }), dot(x1, y1, 3), dot(x2, y2, 3),
		line(t1[0], t1[1], t2[0], t2[1], { w: 2.4 }), line(t1[0], 2 * y1 - t1[1], t2[0], 2 * y2 - t2[1], { w: 2.4 }),
		T(80, 134, "motor pulley"), T(80, 150, "radius 2.5 cm", { size: 12, c: C.grey }), T(270, 82, "drum pulley"), T(270, 112, "radius 15 cm", { size: 12 }), T(364, 40, "drum", { a: "start" }), T(158, 40, "belt"),
	);
})();

const trackFig = (() => {
	const [cx, cy, r] = [300, 120, 60];
	return svg(
		430, 205,
		path(`M30 30C90 60 130 180 300 180`, { w: 2.6 }), circle(cx, cy, r, { w: 2.6 }), line(300, 180, 410, 180, { w: 2.6 }),
		circle(33, 24, 6, { fill: C.fillOrange }), dim(200, 60, 200, 180, "2r", { dx: -12, dy: 0 }), line(196, 60, 300, 60, { c: C.grey, w: 1, dash: true }), line(20, 180, 236, 180, { c: C.light, w: 1.2, dash: true }), dim(12, 30, 12, 180, "h", { dx: 12, dy: 20 }), dim(cx, cy, cx + r, cy, "r", { dy: -10 }), T(300, 50, "top"),
	);
})();

// ---------- numbers ----------
const w1 = (150 * 2 * Math.PI) / 60;
const wc = (4000 * 2 * Math.PI) / 60;
const wE = (2 * Math.PI) / 86400;
const r6 = 0.8 * Math.sin(rad(35));
const a6 = g * Math.tan(rad(35));

export default {
	num: 12,
	code: "A2",
	name: "Motion in a circle",
	papers: "Paper 4",
	hook: "Why something moving at a perfectly steady speed can still be accelerating, and how to find the force that turns it.",
	cover,
	learn: [
		"define the radian and measure angles with it",
		R`use angular speed: \(\omega = 2\pi/T\) and \(v = r\omega\)`,
		"explain why circular motion needs a force at right angles to the velocity",
		R`use \(a = r\omega^2 = v^2/r\) and \(F = mr\omega^2 = mv^2/r\)`,
		"identify the real force, or component of a force, that points to the centre",
	],
	need: ["Newton's laws and resolving forces (topics 3 and 4)", "Kinetic and gravitational potential energy (topic 5)", "Your calculator's radian mode"],

	body: R`
<h2>Measuring angles in radians</h2>
<p>Why are there 360 degrees in a circle? Because people long ago picked a convenient number. Physics prefers a unit that comes from the circle itself. Take the radius, bend it round the edge, and look at the angle it covers. That is one <b>radian</b>.</p>
${def("The radian", "<p>The angle subtended at the centre of a circle by an arc equal in length to the radius.</p>")}
${figs([
	[radianFig, "One radian, drawn to scale: about 57.3°."],
	[angleFig, R`Any angle in radians is arc length ÷ radius.`],
])}
\[ \theta = \frac{s}{r} \]
<p>A full circle has an arc of \(2\pi r\), so a full turn is \(2\pi\) radians. To convert, use \(360^\circ = 2\pi\ \text{rad}\):</p>
${table(
	["Degrees", "360°", "180°", "90°", "60°", "57.3°", "1°"],
	[["Radians", R`\(2\pi\)`, R`\(\pi\)`, R`\(\pi/2\)`, R`\(\pi/3\)`, "1.00", "0.0175"]],
)}
<p>The angle turned through by a moving object is its <b>angular displacement</b>. A radian is one length divided by another, so it has no SI base units. That is why “rad” can appear or vanish from units without breaking them.</p>
${trap("Calculator mode", R`<p>\(\sin 1.2\) means 1.2 radians. If your calculator is in degree mode it gives the wrong answer without any warning. Conical pendulum questions usually give angles in degrees, so check the mode every time you switch.</p>`)}
${quick("An ant walks 9.0 cm around the rim of a plate of radius 12 cm. What is its angular displacement?", R`\(9.0/12 = 0.75\ \text{rad}\), which is 43°.`)}

<h2>Angular speed</h2>
<p>Two children sit on a roundabout, one near the middle and one at the edge. They complete each turn together, but the one at the edge covers far more ground. We need two kinds of speed to describe that.</p>
${def("Angular speed", R`<p>The rate of change of angular displacement (the angle swept out per unit time). Symbol \(\omega\), unit \(\text{rad s}^{-1}\).</p>`)}
\[ \omega = \frac{\Delta\theta}{\Delta t} = \frac{2\pi}{T} \]
<p>Here \(T\) is the <b>period</b>, the time for one complete revolution. One revolution is \(2\pi\) radians, which is where the second form comes from. Since frequency \(f = 1/T\), you can also write \(\omega = 2\pi f\).</p>
${derive("Linking the two speeds", [
	R`In a time \(\Delta t\) the object moves along an arc of length \(\Delta s = r\,\Delta\theta\).`,
	R`Divide both sides by \(\Delta t\): \(\dfrac{\Delta s}{\Delta t} = r\,\dfrac{\Delta\theta}{\Delta t}\).`,
	R`The left side is the speed \(v\) and the fraction on the right is \(\omega\), so \(v = r\omega\).`,
])}
${fig(discFig, R`Two points on one rigid disc. Same \(\omega\) and same period, but B is about twice as far out, so it moves about twice as fast.`, 40)}
${key("What a rigid object shares", R`<p>Every point on a rotating rigid object has the <b>same angular speed</b>. The <b>linear speed</b> increases with distance from the centre. For two wheels joined by a belt or chain it is the other way round: the <b>rims</b> share the same linear speed, and the smaller wheel has the larger angular speed.</p>`)}
${tip("Revolutions per minute", R`<p>Convert before anything else: multiply by \(2\pi\) to turn revolutions into radians, then divide by 60 to turn minutes into seconds. So 300 revolutions per minute is \(300 \times 2\pi/60 = 31.4\ \text{rad s}^{-1}\).</p>`)}
${quick("What is the angular speed of the hour hand of a clock?", R`\(T = 12 \times 3600 = 43\,200\ \text{s}\), so \(\omega = 2\pi/43\,200 = 1.45\times10^{-4}\ \text{rad s}^{-1}\).`)}

<h2>Centripetal acceleration</h2>
${story("Turning a corner in a bus", "<p>You are standing in a bus that turns left at steady speed. You feel thrown to the right. Nothing is pushing you right. Your body is trying to carry on in a straight line while the bus turns underneath you. To take you round the corner, something must push you <b>left</b>, towards the centre of the bend: a handrail, a seat, or friction on your shoes.</p>")}
<p>Velocity is a vector. In uniform circular motion its size stays constant but its direction changes all the time, so the <b>velocity changes</b>, so there is an <b>acceleration</b>. It points towards the centre and is called the <b>centripetal acceleration</b>.</p>
${fig(deltaV, R`Left: the velocity at A and, a moment later, at B. Right: the same two velocities drawn from one point. The change \(\Delta v\) points towards the centre of the circle.`, 88)}
${derive("Where the formula comes from (for understanding)", [
	R`The two velocity arrows have the same length \(v\) and are separated by the angle \(\Delta\theta\) that the object has moved through.`,
	R`When \(\Delta\theta\) is small, the short side of the triangle is close to an arc of radius \(v\), so \(\Delta v = v\,\Delta\theta\).`,
	R`Acceleration is \(\dfrac{\Delta v}{\Delta t} = v\,\dfrac{\Delta\theta}{\Delta t} = v\omega\).`,
	R`Substitute \(v = r\omega\) to get \(a = r\omega^2\), or \(\omega = v/r\) to get \(a = \dfrac{v^2}{r}\).`,
])}
\[ a = r\omega^2 = \frac{v^2}{r} \]
${key("Why the speed does not change", "<p>The force is always <b>perpendicular to the velocity</b>. There is no displacement in the direction of the force, so it does no work, so the kinetic energy stays constant. The force changes the direction of motion and nothing else.</p>")}
<h3>Bigger radius: more acceleration or less?</h3>
<p>The two formulas seem to disagree. One has \(r\) on top, the other has \(r\) underneath. The answer depends on what is being kept constant.</p>
${figs([
	[vrGraph, R`Same \(\omega\) (points on one disc): \(v\) and \(a\) are both proportional to \(r\).`],
	[avGraph, R`Same \(v\) (cars taking different bends at one speed): \(a\) is inversely proportional to \(r\).`],
])}
${quick("Point B is three times as far from the axis of a spinning disc as point A. Compare their accelerations.", R`Same \(\omega\), so \(a \propto r\): B has three times the acceleration of A.`)}

<h2>Centripetal force</h2>
<p>By Newton's second law, the resultant force on the object is \(F = ma\), towards the centre:</p>
\[ F = mr\omega^2 = \frac{mv^2}{r} \]
${key("Centripetal force is a job, not a new force", "<p>“Centripetal” means “towards the centre”. It is the name of the <b>resultant</b> force, and some real force has to supply it: tension, gravity, friction, a normal contact force, an electric or a magnetic force. Never add an extra arrow labelled “centripetal force” to a free-body diagram.</p>")}
${figs([
	[carFig, "Car on a flat bend: friction between tyres and road."],
	[satFig, "Satellite: gravitational force."],
	[stringFig, "Mass on a string: tension."],
])}
${trap("There is no outward force", "<p>If the string breaks, the mass does not fly outwards along the radius. It leaves along the <b>tangent</b>, in the direction it was already moving. With no resultant force it carries on in a straight line, as Newton's first law says.</p>")}
${tip("A four-step method", R`<ol><li>Draw the real forces on the object.</li><li>Find the centre of the circle and mark the direction towards it.</li><li>Resultant force towards the centre \(= mv^2/r\) or \(mr\omega^2\).</li><li>At right angles to that, in a horizontal circle, the forces balance.</li></ol>`)}

<h2>Tilted forces: pendulums, cones and banked tracks</h2>
<p>Swing a mass round on a string so that it moves in a <b>horizontal circle</b> while the string sweeps out a cone. Only two forces act: the weight and the tension. Neither points at the centre, but the horizontal part of the tension does.</p>
${fig(conical, R`A conical pendulum. The centre of the circle is level with the bob, directly under the support.`, 86)}
${table(
	["Direction", "What is happening", "Equation"],
	[
		["Vertical", "no vertical acceleration, so forces balance", R`\(T\cos\theta = mg\)`],
		["Horizontal", "resultant force towards the centre", R`\(T\sin\theta = \dfrac{mv^2}{r}\)`],
		["Divide the two", "tension and mass both cancel", R`\(\tan\theta = \dfrac{v^2}{rg}\), so \(a = g\tan\theta\)`],
	],
)}
<p>Three results fall out of that. The angle does not depend on the mass. A faster bob swings out to a larger angle. And the tension is always greater than the weight, which is why a spring stretches further when the mass on it is swung in a circle.</p>
<h3>The same idea in disguise</h3>
<p>Swap the tension for a <b>normal contact force</b> and you have a ball circling inside a smooth cone, or a car on a banked track with no friction. The surface is tilted at \(\beta\) to the horizontal, so the normal force is tilted at \(\beta\) to the vertical, and the equations are identical: \(N\cos\beta = mg\) and \(N\sin\beta = mv^2/r\).</p>
${fig(coneFig, R`A ball moving in a horizontal circle inside a smooth cone. The contact force is perpendicular to the wall. Its horizontal part points to the centre.`, 48)}
${quick("A ball circles inside a smooth cone. It is given a faster speed. What happens to the radius of its circle?", R`The angle is fixed, so \(a = g\tan\beta\) is fixed, so \(v^2 \propto r\). A faster ball moves in a larger circle, higher up the cone.`)}

<h2>Vertical circles</h2>
<p>When the circle is vertical, gravity helps at the top and opposes at the bottom. The speed also changes, because kinetic energy turns into potential energy on the way up. At the very top and the very bottom, though, the acceleration is still exactly \(v^2/r\) towards the centre, and that is where exam questions look.</p>
${fig(loopFig, R`Forces on a mass whirled in a vertical circle. \(F\) is the tension, or the contact force from a track or a bucket.`, 78)}
<p>At the bottom the supporting force must be <b>greater</b> than the weight. At the top the weight supplies some of what is needed, so \(F_\text{top}\) is smaller.</p>
${key("The slowest it can go", R`<p>Slow down and \(F_\text{top}\) shrinks. When it reaches zero, the weight alone provides the centripetal force: \(mg = mv^2/r\), so \(v = \sqrt{gr}\). Any slower and the object needs <b>less</b> force than its weight to stay on the circle, so it falls away from the track or the string goes slack. The mass cancels, so a full bucket and an empty one have the same minimum speed.</p>`)}
${trap("Saying the forces balance at the top", "<p>“The water stays in the bucket because the forces are balanced” scores nothing. The water <b>is</b> accelerating downwards. It stays in because the acceleration needed to follow the circle is at least <i>g</i>, so the bucket has to push down on the water as well.</p>")}
`,

	formulas: [
		{ tex: R`\theta = \frac{s}{r}`, says: "Angle in radians is arc length ÷ radius", where: R`\(\theta\) in rad, \(s\) and \(r\) in m`, given: false },
		{ tex: R`\omega = \frac{\Delta\theta}{\Delta t}`, says: "Angular speed is the rate of change of angular displacement", where: R`\(\omega\) in \(\text{rad s}^{-1}\)`, given: false },
		{ tex: R`\omega = \frac{2\pi}{T} = 2\pi f`, says: "One revolution takes one period", where: R`\(T\) in s, \(f\) in Hz`, given: false },
		{ tex: R`v = r\omega`, says: "Linear speed grows with distance from the centre", where: R`\(v\) in \(\text{m s}^{-1}\)`, given: false },
		{ tex: R`a = r\omega^2 = \frac{v^2}{r}`, says: "Centripetal acceleration, towards the centre", where: R`\(a\) in \(\text{m s}^{-2}\)`, given: false },
		{ tex: R`F = mr\omega^2 = \frac{mv^2}{r}`, says: "Resultant force needed, towards the centre", where: R`\(F\) in N, \(m\) in kg`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Ceiling fan", marks: 4,
			q: "<p>A ceiling fan turns at 150 revolutions per minute. The tip of each blade is 0.60 m from the axis. Calculate (a) the angular speed of the fan and (b) the speed of a blade tip.</p>",
			steps: [
				R`${mk("C1")}(a) Convert: \(\omega = 150 \times \dfrac{2\pi}{60}\).`,
				R`${mk("A1")}\(\omega = 15.7\ \text{rad s}^{-1}\).`,
				R`${mk("C1")}(b) \(v = r\omega = 0.60 \times 15.7\).`,
				R`${mk("A1")}\(v = 9.4\ \text{m s}^{-1}\).`,
			],
			answer: "(a) 15.7 rad s<sup>−1</sup> (b) 9.4 m s<sup>−1</sup>",
		},
		{
			level: "easy", title: "Model train", marks: 3,
			q: "<p>A model train moves at constant speed on a circular track of radius 0.45 m. It travels 1.2 m along the track in 3.0 s. Calculate (a) its angular displacement and (b) its angular speed.</p>",
			steps: [
				R`${mk("A1")}(a) \(\theta = \dfrac{s}{r} = \dfrac{1.2}{0.45} = 2.67\ \text{rad}\).`,
				R`${mk("C1")}(b) \(\omega = \dfrac{\Delta\theta}{\Delta t} = \dfrac{2.67}{3.0}\).`,
				R`${mk("A1")}\(\omega = 0.89\ \text{rad s}^{-1}\).`,
			],
			answer: "(a) 2.7 rad (b) 0.89 rad s<sup>−1</sup>",
			note: "The answer to (a) comes out in radians automatically. No conversion is needed.",
		},
		{
			level: "standard", title: "Car on a roundabout", marks: 5,
			q: "<p>A car of mass 1200 kg drives round a flat, circular roundabout of radius 35 m at a constant speed of 13 m s<sup>−1</sup>. (a) Calculate the acceleration of the car. (b) Calculate the resultant force on the car. (c) State what provides this force and its direction.</p>",
			steps: [
				R`${mk("C1")}(a) \(a = \dfrac{v^2}{r} = \dfrac{13^2}{35}\).`,
				R`${mk("A1")}\(a = 4.83\ \text{m s}^{-2}\).`,
				R`${mk("A1")}(b) \(F = ma = 1200 \times 4.83 = 5800\ \text{N}\).`,
				R`${mk("B1 B1")}(c) Friction between the tyres and the road, directed towards the centre of the roundabout.`,
			],
			answer: "(a) 4.8 m s<sup>−2</sup> (b) 5800 N (c) friction, towards the centre",
			note: "“Centripetal force” is not an answer to (c). Name the real force.",
		},
		{
			level: "standard", title: "Laboratory centrifuge", marks: 4,
			q: "<p>A centrifuge spins a sample tube at 4000 revolutions per minute. The bottom of the tube is 8.2 cm from the axis. Calculate the centripetal acceleration at the bottom of the tube, and express it as a multiple of <i>g</i>.</p>",
			steps: [
				R`${mk("C1")}\(\omega = 4000 \times \dfrac{2\pi}{60} = 419\ \text{rad s}^{-1}\).`,
				R`${mk("C1")}\(a = r\omega^2 = 0.082 \times 419^2\).`,
				R`${mk("A1")}\(a = 1.44\times10^{4}\ \text{m s}^{-2}\).`,
				R`${mk("A1")}\(\dfrac{1.44\times10^{4}}{9.81} = 1470\), so the acceleration is about 1500\(g\).`,
			],
			answer: R`1.4 × 10<sup>4</sup> m s<sup>−2</sup>, about 1500<i>g</i>`,
			note: R`Square \(\omega\), not the whole of \(r\omega\). Writing the formula first protects you.`,
		},
		{
			level: "standard", title: "Weighing yourself at the Equator", marks: 6,
			q: R`<p>A student of mass 60.0 kg stands on bathroom scales at the Equator. The radius of the Earth is \(6.37\times10^{6}\ \text{m}\). The gravitational force on the student is 589 N. (a) Calculate the centripetal acceleration of the student due to the Earth's rotation. (b) Determine the difference between the gravitational force on the student and the contact force from the scales.</p>`,
			steps: [
				R`${mk("C1")}(a) \(\omega = \dfrac{2\pi}{24\times3600} = 7.27\times10^{-5}\ \text{rad s}^{-1}\).`,
				R`${mk("C1")}\(a = r\omega^2 = 6.37\times10^{6} \times (7.27\times10^{-5})^2\).`,
				R`${mk("A1")}\(a = 0.0337\ \text{m s}^{-2}\).`,
				R`${mk("B1")}(b) The resultant of gravity (towards the centre) and the contact force (away from it) is the centripetal force: \(mg - N = ma\).`,
				R`${mk("C1 A1")}\(mg - N = 60.0 \times 0.0337 = 2.0\ \text{N}\).`,
			],
			answer: "(a) 0.034 m s<sup>−2</sup> (b) 2.0 N, with the contact force the smaller",
			note: "The scales read about 0.3% less than they would if the Earth did not rotate.",
		},
		{
			level: "hard", title: "Conical pendulum", marks: 8,
			q: "<p>A small ball of mass 0.15 kg hangs from a string of length 0.80 m. It moves in a horizontal circle at constant speed with the string at 35° to the vertical. Calculate (a) the tension in the string, (b) the centripetal acceleration and (c) the period of the motion.</p>",
			steps: [
				R`${mk("C1")}(a) Vertically the forces balance: \(T\cos 35^\circ = 0.15 \times 9.81\).`,
				R`${mk("A1")}\(T = \dfrac{1.472}{0.819} = 1.80\ \text{N}\).`,
				R`${mk("C1")}(b) Horizontally: \(a = \dfrac{T\sin 35^\circ}{m} = \dfrac{1.80 \times 0.574}{0.15}\).`,
				R`${mk("A1")}\(a = 6.87\ \text{m s}^{-2}\) (check: \(g\tan 35^\circ = 6.87\)).`,
				R`${mk("C1")}(c) The radius is not the string length: \(r = 0.80\sin 35^\circ = 0.459\ \text{m}\).`,
				R`${mk("C1")}\(\omega = \sqrt{\dfrac{a}{r}} = \sqrt{\dfrac{6.87}{0.459}} = 3.87\ \text{rad s}^{-1}\).`,
				R`${mk("C1 A1")}\(\text{Period} = \dfrac{2\pi}{3.87} = 1.6\ \text{s}\).`,
			],
			answer: "(a) 1.8 N (b) 6.9 m s<sup>−2</sup> (c) 1.6 s",
			note: "Tension and period both use the letter <i>T</i>. Write “period” in words when both appear.",
		},
		{
			level: "hard", title: "Ball on a string in a vertical circle", marks: 7,
			q: "<p>A ball of mass 0.20 kg on a light string is whirled in a vertical circle of radius 0.75 m. Its speed at the lowest point is 6.5 m s<sup>−1</sup>. Air resistance is negligible. Calculate the tension in the string (a) at the lowest point and (b) at the highest point.</p>",
			steps: [
				R`${mk("C1")}(a) At the bottom, up is towards the centre: \(T - mg = \dfrac{mv^2}{r}\).`,
				R`${mk("C1")}\(T = 0.20\times9.81 + \dfrac{0.20\times6.5^2}{0.75} = 1.96 + 11.27\).`,
				R`${mk("A1")}\(T = 13.2\ \text{N}\).`,
				R`${mk("C1")}(b) The ball rises \(2r = 1.50\ \text{m}\), so by energy conservation \(v^2 = 6.5^2 - 2(9.81)(1.50)\).`,
				R`${mk("C1")}\(v^2 = 12.8\ \text{m}^2\,\text{s}^{-2}\).`,
				R`${mk("C1")}At the top, down is towards the centre: \(T + mg = \dfrac{mv^2}{r}\), so \(T = \dfrac{0.20\times12.8}{0.75} - 1.96\).`,
				R`${mk("A1")}\(T = 1.5\ \text{N}\).`,
			],
			answer: "(a) 13 N (b) 1.5 N",
			note: R`You need \(v^2\), so there is no point taking the square root in step 5.`,
		},
		{
			level: "hard", title: "Washing machine drive", marks: 6,
			q: `<p>In a washing machine, a motor turns a small pulley of radius 2.5 cm at 90 rad s<sup>−1</sup>. A belt connects it, without slipping, to a pulley of radius 15 cm fixed to the back of the drum. The drum has radius 24 cm.</p>${fig(pulleys, "Not to scale.", 62)}<p>Calculate (a) the speed of the belt, (b) the angular speed of the drum and (c) the acceleration of a sock at the wall of the drum.</p>`,
			steps: [
				R`${mk("C1")}(a) The belt moves at the speed of the pulley rim: \(v = r\omega = 0.025 \times 90\).`,
				R`${mk("A1")}\(v = 2.25\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) The rim of the large pulley has the same speed: \(\omega = \dfrac{2.25}{0.15}\).`,
				R`${mk("A1")}\(\omega = 15\ \text{rad s}^{-1}\). The drum is fixed to this pulley, so it shares this angular speed.`,
				R`${mk("C1 A1")}(c) Use the radius of the drum, not the pulley: \(a = 0.24 \times 15^2 = 54\ \text{m s}^{-2}\).`,
			],
			answer: "(a) 2.3 m s<sup>−1</sup> (b) 15 rad s<sup>−1</sup> (c) 54 m s<sup>−2</sup>",
			note: "Joined by a belt: same linear speed at the rims. Fixed to the same axle: same angular speed. Decide which link you are using at each step.",
		},
		{
			level: "critical", title: "Banked bend on a wet day", marks: 8,
			q: "<p>A bend on a road has radius 90 m and is banked at 18° to the horizontal. On a wet day the friction up or down the slope can be taken as zero. (a) Show that a car can take the bend only at one particular speed, given by <i>v</i><sup>2</sup> = <i>rg</i> tan 18°. (b) Calculate this speed. (c) Explain whether a lorry of ten times the mass needs a different speed. (d) Describe what happens if the car goes faster than this.</p>",
			steps: [
				R`${mk("B1")}(a) The only forces are the weight and the normal contact force \(N\), which is at 18° to the vertical. Vertically: \(N\cos 18^\circ = mg\).`,
				R`${mk("B1")}Horizontally, towards the centre: \(N\sin 18^\circ = \dfrac{mv^2}{r}\).`,
				R`${mk("A1")}Divide: \(\tan 18^\circ = \dfrac{v^2}{rg}\), so \(v^2 = rg\tan 18^\circ\). For a fixed \(r\) and angle there is one value of \(v\).`,
				R`${mk("C1 A1")}(b) \(v = \sqrt{90\times9.81\times0.325} = 17\ \text{m s}^{-1}\).`,
				R`${mk("B1")}(c) No. The mass cancels, so the speed is the same.`,
				R`${mk("B1")}(d) The centripetal force needed for a radius of 90 m is now greater than the horizontal component of the contact force.`,
				R`${mk("B1")}The car cannot follow the circle, so it moves to a larger radius: it slides up the slope, towards the outside of the bend.`,
			],
			answer: "(b) 17 m s<sup>−1</sup> (c) no, the mass cancels (d) it slides outwards, up the slope",
			note: "In (a), do not resolve along the slope. The acceleration is horizontal, so resolve horizontally and vertically.",
		},
		{
			level: "critical", title: "Loop-the-loop", marks: 9,
			q: `<p>A small marble of mass 0.050 kg slides from rest down a smooth track and round a vertical circular loop of radius 0.30 m.</p>${fig(trackFig, "Not to scale. Ignore friction, rolling and the size of the marble.", 62)}<p>(a) Show that the marble just stays on the track at the top of the loop if its speed there is 1.7 m s<sup>−1</sup>. (b) Calculate the minimum height <i>h</i> from which it must be released. (c) For this release height, calculate the contact force from the track as the marble enters the bottom of the loop.</p>`,
			steps: [
				R`${mk("C1")}(a) “Just stays on” means the contact force at the top is zero, so the weight alone is the centripetal force: \(mg = \dfrac{mv^2}{r}\).`,
				R`${mk("A1")}\(v = \sqrt{gr} = \sqrt{9.81\times0.30} = 1.72\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) Energy from release to the top of the loop, which is \(2r\) above the bottom: \(mgh = mg(2r) + \tfrac12 mv^2\).`,
				R`${mk("C1")}Substitute \(v^2 = gr\): \(h = 2r + \tfrac12 r = 2.5r\).`,
				R`${mk("A1")}\(h = 2.5\times0.30 = 0.75\ \text{m}\).`,
				R`${mk("C1")}(c) At the bottom \(\tfrac12 mv^2 = mgh\), so \(v^2 = 2(9.81)(0.75) = 14.7\ \text{m}^2\,\text{s}^{-2}\).`,
				R`${mk("C1")}\(N - mg = \dfrac{mv^2}{r}\), so \(N = 0.050\left(9.81 + \dfrac{14.7}{0.30}\right)\).`,
				R`${mk("C1 A1")}\(N = 2.9\ \text{N}\), which is six times the weight.`,
			],
			answer: "(b) 0.75 m (c) 2.9 N",
			note: R`Algebra first, numbers last. \(h = 2.5r\) shows that neither the mass nor \(g\) matters.`,
		},
	],

	exam: {
		intro: "<p>Circular motion is a small topic. In your question bank it was question 1 in 7 of the 20 Paper 4s set from 2022 to 2025. The ideas come back in orbits, in charged particles moving in magnetic fields and in simple harmonic motion. A question usually starts with a definition or a description, moves through short calculations, and ends with a comparison or an explanation about forces.</p>",
		patterns: [
			["Define the radian", "One mark. Mention the centre, the arc and the radius."],
			["Describe uniform circular motion in terms of velocity and acceleration", "Two facts: both have constant magnitude, and they are always perpendicular to each other."],
			["Wheels, cogs, discs, clock hands", R`\(v = r\omega\), \(\omega = 2\pi/T\) and \(\theta = s/r\). Watch which radius applies to the point in question.`],
			["Something on a string, a spring, in a cone or on the Earth's surface", "Draw the real forces, balance the vertical ones, and set the horizontal resultant equal to the centripetal force."],
			["Vertical loops", "Use energy to link the speeds, then compare the acceleration needed with <i>g</i>."],
			["Change one thing: compare the angular speed, linear speed and acceleration", R`Decide what stays constant first, then use the formula that contains it.`],
		],
		wording: [
			["Define the radian", "Angle subtended at the centre of a circle when the arc length is equal to the radius."],
			["Explain why the path is circular", "The resultant force has constant magnitude and is always perpendicular to the velocity (the direction of motion), so it provides a centripetal acceleration."],
			["Describe how the forces on a ball in a cone make its acceleration centripetal", "The vertical component of the contact force is equal to the weight. The horizontal component of the contact force is the resultant force, towards the centre of the circle."],
			["Explain why an object stays in contact at the top of a loop", "The centripetal acceleration is greater than <i>g</i>, so the centripetal force is greater than the weight. This requires a contact force from the track."],
			["Explain why a spring extends more when the mass on it is swung round", "The tension now has to balance the weight vertically and also provide the centripetal force horizontally, so it is larger, so the extension is larger."],
		],
		mistakes: [
			"Defining the radian as “57.3 degrees” or “arc length over radius”. The first is a conversion and the second is a formula for any angle.",
			"Using a diameter, or a distance measured from the rim, as the radius. Read where the distance is measured from.",
			"Drawing “centripetal force” as an extra force on a diagram.",
			"Using the string length instead of <i>L</i> sin <i>θ</i> for the radius of a conical pendulum.",
			"Saying linear speed is the same everywhere on a spinning disc. The angular speed is the same; the March 2026 examiner report noted that some candidates needed to realise this.",
			"Forgetting to square: ω in <i>r</i>ω<sup>2</sup> or <i>v</i> in <i>v</i><sup>2</sup>/<i>r</i>.",
		],
	},

	practice: [
		{ level: "easy", q: "Convert 75° to radians, and 2.0 rad to degrees.", a: R`\(75\times\pi/180 = 1.31\ \text{rad}\); \(2.0\times180/\pi = 115^\circ\)` },
		{ level: "easy", q: "Calculate the angular speed of the second hand of a clock.", a: R`\(2\pi/60 = 0.105\ \text{rad s}^{-1}\)` },
		{ level: "standard", q: R`A satellite moves at \(7.5\times10^{3}\ \text{m s}^{-1}\) in a circular orbit of radius \(7.0\times10^{6}\ \text{m}\). Calculate its period in minutes and its centripetal acceleration.`, a: R`\(T = 2\pi r/v = 5860\ \text{s} = 98\ \text{min}\); \(a = v^2/r = 8.0\ \text{m s}^{-2}\)` },
		{ level: "standard", q: "A hammer thrower swings a 7.3 kg hammer in a circle of radius 1.8 m at 26 m s<sup>−1</sup>. Calculate the centripetal force.", a: R`\(F = 7.3\times26^2/1.8 = 2700\ \text{N}\)` },
		{ level: "standard", q: "Two coins sit on a turntable at distances <i>r</i> and 3<i>r</i> from the centre. State the ratio (outer ÷ inner) of their (a) angular speeds, (b) linear speeds, (c) accelerations.", a: "(a) 1 (b) 3 (c) 3" },
		{ level: "hard", q: "A car drives over a hump-backed bridge that is an arc of a vertical circle of radius 40 m. Calculate the greatest speed at which it stays in contact with the road at the top.", a: R`Contact force \(=0\): \(v = \sqrt{gr} = \sqrt{9.81\times40} = 20\ \text{m s}^{-1}\)` },
		{ level: "hard", q: "The largest frictional force a turntable can exert on a coin is 0.35 times the coin's weight. The coin is 0.12 m from the axis. Calculate the greatest angular speed before it slips.", a: R`\(0.35mg = mr\omega^2\), so \(\omega = \sqrt{0.35\times9.81/0.12} = 5.3\ \text{rad s}^{-1}\)` },
		{ level: "critical", q: "In a fairground ride, chairs hang on 6.0 m chains from the edge of a horizontal disc of radius 4.0 m. When the disc turns steadily the chains hang at 30° to the vertical. Calculate the speed of a chair and the period of the ride.", a: R`\(r = 4.0 + 6.0\sin30^\circ = 7.0\ \text{m}\); \(a = g\tan30^\circ = 5.66\ \text{m s}^{-2}\); \(v = \sqrt{ar} = 6.3\ \text{m s}^{-1}\); \(T = 2\pi r/v = 7.0\ \text{s}\)` },
		{ level: "critical", q: "A space station is a rotating ring of radius 110 m. People stand on the inside of the outer wall. (a) Calculate the period that makes their acceleration 9.81 m s<sup>−2</sup>. (b) By what percentage is the acceleration smaller at head height, 1.8 m closer to the axis?", a: R`(a) \(\omega = \sqrt{9.81/110} = 0.299\ \text{rad s}^{-1}\), \(T = 21\ \text{s}\). (b) \(a\propto r\) at constant \(\omega\), so \(1.8/110 = 1.6\%\) smaller` },
	],

	recap: [
		"One radian: the angle at the centre when the arc length equals the radius. A full turn is 2π rad.",
		R`\(\omega = 2\pi/T\) and \(v = r\omega\). Points on one rigid object share \(\omega\); belts and chains share \(v\).`,
		"Uniform circular motion: constant speed, changing velocity, acceleration towards the centre.",
		R`\(a = r\omega^2 = v^2/r\) and \(F = mr\omega^2 = mv^2/r\).`,
		"The centripetal force is the resultant of real forces, perpendicular to the velocity. It does no work.",
		R`Horizontal circle with a tilted force: balance vertically, centripetal horizontally, and \(a = g\tan\theta\).`,
		R`Top of a vertical circle at minimum speed: \(v = \sqrt{gr}\).`,
	],

	checks: [
		["1 rad in deg", 180 / Math.PI, 57.3], ["1 deg", Math.PI / 180, 0.0175], ["ant", 9 / 12, 0.75], ["ant deg", (0.75 * 180) / Math.PI, 43], ["300 rpm", (300 * 2 * Math.PI) / 60, 31.4], ["hour hand", (2 * Math.PI) / 43200, 1.45e-4],
		["Ex1 w", w1, 15.7], ["Ex1 v", 0.6 * w1, 9.4],
		["Ex2 th", 1.2 / 0.45, 2.67], ["Ex2 w", 1.2 / 0.45 / 3, 0.89],
		["Ex3 a", 169 / 35, 4.83], ["Ex3 F", (1200 * 169) / 35, 5800],
		["Ex4 w", wc, 419], ["Ex4 a", 0.082 * wc ** 2, 1.44e4], ["Ex4 ratio", (0.082 * wc ** 2) / g, 1470],
		["Ex5 w", wE, 7.27e-5], ["Ex5 a", 6.37e6 * wE ** 2, 0.0337], ["Ex5 F", 60 * 6.37e6 * wE ** 2, 2.0, 0.02], ["Ex5 weight", 60 * g, 589], ["Ex5 pct", (100 * 2.02) / 589, 0.3, 0.15],
		["Ex6 T", (0.15 * g) / Math.cos(rad(35)), 1.8], ["Ex6 a", a6, 6.87], ["Ex6 r", r6, 0.459], ["Ex6 w", Math.sqrt(a6 / r6), 3.87], ["Ex6 period", (2 * Math.PI) / Math.sqrt(a6 / r6), 1.6, 0.02],
		["Ex7 bottom", 0.2 * g + (0.2 * 42.25) / 0.75, 13.2], ["Ex7 v2", 42.25 - 2 * g * 1.5, 12.8], ["Ex7 top", (0.2 * (42.25 - 3 * g)) / 0.75 - 0.2 * g, 1.5, 0.03],
		["Ex8 v", 0.025 * 90, 2.25], ["Ex8 w", 2.25 / 0.15, 15], ["Ex8 a", 0.24 * 225, 54],
		["Ex9 v", Math.sqrt(90 * g * Math.tan(rad(18))), 17],
		["Ex10 v", Math.sqrt(g * 0.3), 1.72], ["Ex10 v2", 2 * g * 0.75, 14.7], ["Ex10 N", 0.05 * (g + (2 * g * 0.75) / 0.3), 2.9, 0.02], ["Ex10 ratio", (g + (2 * g * 0.75) / 0.3) / g, 6],
		["P1", rad(75), 1.31], ["P1b", 360 / Math.PI, 115], ["P2", Math.PI / 30, 0.105], ["P3 T", (2 * Math.PI * 7e6) / 7500, 5860], ["P3 min", (2 * Math.PI * 7e6) / 7500 / 60, 98], ["P3 a", 7500 ** 2 / 7e6, 8.0], ["P4", (7.3 * 676) / 1.8, 2700, 0.02],
		["P6", Math.sqrt(40 * g), 20, 0.011], ["P7", Math.sqrt((0.35 * g) / 0.12), 5.3, 0.011], ["P8 a", g * Math.tan(rad(30)), 5.66], ["P8 v", Math.sqrt(7 * g * Math.tan(rad(30))), 6.3], ["P8 T", (14 * Math.PI) / Math.sqrt(7 * g * Math.tan(rad(30))), 7.0], ["P9 w", Math.sqrt(g / 110), 0.299], ["P9 T", (2 * Math.PI) / Math.sqrt(g / 110), 21, 0.011], ["P9 pct", 180 / 110, 1.6, 0.03],
	],
};
