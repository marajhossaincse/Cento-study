import { arc, arrow, C, circle, curve, def, derive, dot, fig, figs, ground, key, law, line, M, mk, path, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

// ---------- figures ----------

const ball = (x, y, r, c, f, s) => circle(x, y, r, { c, fill: f, w: 2 }) + (s ? T(x, y + 5, s, { b: true }) : "");

// Cover: equal-mass elastic collision; outgoing directions are at right angles, speeds to scale.
const cover = (() => {
	const k = 26;
	const at = [330, 92];
	const v = (sp, a) => [at[0] + 70 * Math.cos(rad(a)) + sp * k * Math.cos(rad(a)), at[1] - 70 * Math.sin(rad(a)) - sp * k * Math.sin(rad(a))];
	const s = (a, r = 70) => [at[0] + r * Math.cos(rad(a)), at[1] - r * Math.sin(rad(a))];
	const a1 = 30;
	const a2 = -60;
	return svg(
		620, 196,
		line(40, 92, 318, 92, { dash: true, c: C.light }), line(...s(a1, 16), ...s(a1, 55), { dash: true, c: C.light }), line(...s(a2, 16), ...s(a2, 55), { dash: true, c: C.light }),
		arrow(96, 92, 96 + 5 * k, 92, { c: C.blue, w: 3 }), ball(80, 92, 14, C.blue, C.fillBlue, "A"), ball(at[0], at[1], 14, C.orange, C.fillOrange, "B"),
		arrow(...s(a1, 86), ...v(4.33, a1), { c: C.orange, w: 3 }), ball(...s(a1), 14, C.orange, C.fillOrange, "B"),
		arrow(...s(a2, 86), ...v(1.4, a2), { c: C.blue, w: 3 }), ball(...s(a2), 14, C.blue, C.fillBlue, "A"),
		T(150, 60, "before", { c: C.grey }), T(500, 124, "after", { c: C.grey }), T(180, 160, "total momentum before = total momentum after", { size: 14, b: true }),
	);
})();

const ptFig = plot({
	w: 330, h: 230, x: [0, 6], y: [0, 12], xl: R`t\,/\,\text{s}`, yl: R`p\,/\,\text{kg m s}^{-1}`, xt: [2, 4, 6], yt: [4, 8, 12], grid: true,
	curves: [{ pts: [[0, 2], [4, 10], [6, 10]] }],
	texts: [{ at: [1.9, 9.2], s: "gradient = 2 N", c: C.orange }, { at: [5, 8.6], s: "no force" }],
	lines: [{ from: [1, 4], to: [3, 4], c: C.orange }, { from: [3, 4], to: [3, 8], c: C.orange }],
});
const hump = (t, w) => (t > 1 && t < 1 + w ? (12 / w) * Math.sin((Math.PI * (t - 1)) / w) ** 2 : 0);
const airbag = plot({
	w: 330, h: 230, x: [0, 9], y: [0, 9], xl: R`\text{time}`, yl: R`\text{force}`, xt: [], yt: [],
	fills: [{ f: (t) => hump(t, 1.5), from: 1, to: 2.5, c: C.fillOrange }, { f: (t) => hump(t, 6), from: 1, to: 7, c: C.fillBlue }],
	curves: [{ f: (t) => hump(t, 1.5), from: 1, to: 2.5, c: C.orange }, { f: (t) => hump(t, 6), from: 1, to: 7, c: C.blue }],
	texts: [{ at: [2.7, 7], s: "hard surface", a: "start", c: C.orange }, { at: [5.6, 3.6], s: "airbag", a: "start", c: C.blue }],
});

const pairs = svg(
	460, 250,
	T(110, 20, "Forces on the book", { b: true }), T(345, 20, "Third-law pairs", { b: true }),
	rect(70, 105, 80, 24, { fill: C.fillBlue }), ground(20, 180, 200, 180), T(200, 200, "table", { a: "end", c: C.grey }),
	arrow(110, 117, 110, 172, { c: C.orange, w: 2.6 }), arrow(110, 117, 110, 62, { c: C.teal, w: 2.6 }), T(120, 160, "weight", { a: "start", c: C.orange }), T(120, 76, "contact force", { a: "start", c: C.teal }),
	rect(270, 105, 46, 18, { fill: C.fillBlue }), T(293, 97, "book", { size: 12 }), circle(293, 215, 24, { fill: C.fillGrey }), T(293, 220, "Earth", { size: 12 }),
	arrow(293, 123, 293, 152, { c: C.orange, w: 2.6 }), arrow(293, 191, 293, 162, { c: C.orange, w: 2.6 }), T(293, 58, "gravitational", { c: C.orange, size: 12.5 }),
	rect(375, 70, 46, 18, { fill: C.fillBlue }), T(398, 62, "book", { size: 12 }), ground(360, 165, 436, 165), T(398, 188, "table", { size: 12 }),
	arrow(398, 126, 398, 92, { c: C.teal, w: 2.6 }), arrow(398, 130, 398, 162, { c: C.teal, w: 2.6 }), T(398, 212, "contact", { c: C.teal, size: 12.5 }),
);

const lift = (() => {
	const one = (x, N, W, a, title, eq) => [
		rect(x, 40, 100, 120, { fill: C.fillGrey }), circle(x + 50, 84, 9, { fill: "#fff" }), line(x + 50, 93, x + 50, 126), line(x + 50, 126, x + 40, 158), line(x + 50, 126, x + 60, 158), line(x + 50, 103, x + 36, 116), line(x + 50, 103, x + 64, 116),
		arrow(x + 18, 158, x + 18, 158 - N, { c: C.teal, w: 2.6 }), arrow(x + 82, 100, x + 82, 100 + W, { c: C.orange, w: 2.6 }),
		M(x + 30, 158 - N + 6, "N", { c: C.teal }), M(x + 71, 134, "W", { c: C.orange, a: "end", size: 13 }),
		a ? arrow(x + 118, a > 0 ? 120 : 80, x + 118, a > 0 ? 80 : 120, { c: C.purple, w: 2.2 }) + M(x + 130, 100, "a", { c: C.purple }) : "",
		T(x + 50, 26, title), M(x + 50, 182, eq),
	];
	return svg(460, 200, one(10, 50, 50, 0, "steady speed or rest", "N=mg"), one(160, 74, 50, 1, "accelerating up", "N=mg+ma"), one(315, 28, 50, -1, "accelerating down", "N=mg-ma"));
})();

const vT = 55;
const tau = vT / g;
const v1 = (t) => vT * Math.tanh(t / tau);
const sky = plot({
	w: 460, h: 250, x: [0, 34], y: [0, 65], xl: R`t`, yl: R`v`, xt: [], yt: [[vT, R`v_1`], [6, R`v_2`]],
	curves: [{ f: v1, from: 0, to: 20 }, { f: (t) => 6 + (v1(20) - 6) * Math.exp(-(t - 20) * 1.5), from: 20, to: 33.4 }],
	lines: [{ from: [0, vT], to: [20, vT] }, { from: [0, 6], to: [33.4, 6] }],
	texts: [{ at: [4.4, 27], s: "speeding up, less and less", a: "start" }, { at: [14.5, 60], s: "terminal velocity" }, { at: [21.3, 42], s: "parachute opens", a: "start" }, { at: [28.5, 11], s: "new terminal velocity" }],
});
const skyF = (() => {
	const one = (x, d, cap) => [circle(x, 90, 13, { fill: C.fillBlue }), arrow(x, 103, x, 160, { c: C.orange, w: 2.6 }), d ? arrow(x, 77, x, 77 - d, { c: C.teal, w: 2.6 }) : "", T(x, 180, cap), M(x + 12, 146, "W", { a: "start", c: C.orange }), d ? M(x + 12, 77 - d + 10, "D", { a: "start", c: C.teal }) : ""];
	return svg(460, 192, one(70, 0, "just released"), one(230, 28, "falling faster"), one(390, 57, "terminal velocity"));
})();

const towed = (F, a, fa, fb, ma, mb, W = 460) =>
	svg(
		W, 130, ground(20, 96, W - 20, 96),
		rect(60, 52, 84, 44, { fill: C.fillBlue }), rect(236, 40, 104, 56, { fill: C.fillOrange }), line(144, 74, 236, 74, { w: 2 }),
		T(102, 79, ma), T(288, 73, mb), arrow(340, 74, 408, 74, { w: 2.8 }), M(416, 74, F, { a: "start" }),
		M(190, 60, "T"), fa ? arrow(60, 88, 26, 88, { c: C.teal }) + M(38, 72, fa, { c: C.teal, size: 13 }) : "", fb ? arrow(236, 88, 200, 88, { c: C.teal }) + M(182, 86, fb, { c: C.teal, size: 13 }) : "",
		a ? arrow(170, 22, 230, 22, { c: C.purple }) + M(240, 22, a, { a: "start", c: C.purple }) : "",
	);

const fPair = plot({
	w: 330, h: 220, x: [0, 10], y: [-6, 6], xl: R`\text{time}`, yl: R`\text{force}`, xt: [], yt: [],
	curves: [{ f: (t) => (t > 3 && t < 7 ? 5 * Math.sin((Math.PI * (t - 3)) / 4) ** 2 : 0), c: C.blue }, { f: (t) => (t > 3 && t < 7 ? -5 * Math.sin((Math.PI * (t - 3)) / 4) ** 2 : 0), c: C.orange }],
	texts: [{ at: [6.2, 4], s: "on B", a: "start", c: C.blue }, { at: [6.2, -4.4], s: "on A", a: "start", c: C.orange }],
});

const coll = (A, B, u1, u2, w1, w2) => {
	const row = (y, v, cap) => [
		T(6, y + 5, cap, { a: "start", c: C.grey }), line(66, y + 18, 440, y + 18, { c: C.light }),
		ball(150, y, 17, C.blue, C.fillBlue, "A"), ball(300, y, 17, C.orange, C.fillOrange, "B"),
		v.map(([x, s, l]) => (s === 0 ? T(x + 24, y + 5, l, { a: "start" }) : arrow(x + (s > 0 ? 20 : -20), y, x + (s > 0 ? 20 : -20) + s * 9, y, { w: 2.6 }) + T(x + (s > 0 ? 20 : -20) + s * 4.5, y - 10, l, { size: 12.5 }))),
	];
	return svg(450, 150, row(44, [[150, ...u1], [300, ...u2]], "before"), row(116, [[150, ...w1], [300, ...w2]], "after"), T(150, 18, A, { size: 12.5 }), T(300, 18, B, { size: 12.5 }));
};

const twoD = (() => {
	const o = [210, 110];
	const k = 26;
	const P = (s, a) => [o[0] + s * k * Math.cos(rad(a)), o[1] - s * k * Math.sin(rad(a))];
	const A = P(2.5, 60);
	const B = P(4.33, -30);
	return svg(
		420, 220, line(20, 110, 400, 110, { dash: true, c: C.light }),
		arrow(40, 110, 40 + 5 * k, 110, { c: C.blue, w: 2.8 }), ball(30, 110, 11, C.blue, C.fillBlue), M(108, 92, R`5.0\,\text{m s}^{-1}`, { c: C.blue }),
		dot(o[0], o[1], 5, C.orange), arrow(...o, ...A, { c: C.blue, w: 2.8 }), arrow(...o, ...B, { c: C.orange, w: 2.8 }),
		M(A[0] + 10, A[1], R`2.5\,\text{m s}^{-1}`, { a: "start", c: C.blue }), M(B[0] + 8, B[1] + 8, "v", { a: "start", c: C.orange }),
		arc(o[0], o[1], 30, 0, 60, R`60^\circ`, { gap: 16 }), arc(o[0], o[1], 54, -30, 0, R`\theta`),
	);
})();
const triP = svg(
	340, 170,
	arrow(40, 130, 290, 130, { w: 2.8 }), arrow(40, 130, 40 + 125 * Math.cos(rad(60)), 130 - 125 * Math.sin(rad(60)), { c: C.blue, w: 2.8 }), arrow(40 + 125 * Math.cos(rad(60)), 130 - 125 * Math.sin(rad(60)), 290, 130, { c: C.orange, w: 2.8 }),
	T(165, 150, "total momentum before"), T(58, 66, "A after", { a: "end", c: C.blue }), T(212, 66, "B after", { a: "start", c: C.orange }),
);

const jet = svg(
	420, 140,
	rect(20, 52, 70, 36, { fill: C.fillGrey }), T(55, 75, "nozzle", { size: 12.5 }), path("M90 62H340", { c: C.blue }), path("M90 78H340", { c: C.blue }),
	arrow(150, 70, 230, 70, { c: C.blue }), M(190, 46, R`18\,\text{m s}^{-1}`, { c: C.blue }), rect(340, 10, 16, 116, { fill: C.fillGrey }), T(366, 74, "wall", { a: "start" }),
	path("M340 62Q330 60 330 20", { c: C.blue }), path("M340 78Q330 80 330 118", { c: C.blue }),
);

// ---------- calculated values ----------
const k7 = (80 * g) / 52 ** 2;
const pBx = 0.3 * 5 - 0.3 * 2.5 * Math.cos(rad(60));
const pBy = 0.3 * 2.5 * Math.sin(rad(60));

export default {
	num: 3,
	code: "AS",
	name: "Dynamics",
	papers: "Papers 1 and 2",
	hook: "Kinematics described motion. Dynamics explains it: why things speed up, slow down, collide, bounce and eventually stop accelerating.",
	cover,
	learn: [
		"state Newton's three laws and use them on real situations",
		R`define momentum and force, and use \(F=\Delta p/\Delta t\) and \(F=ma\)`,
		"explain how drag leads to a terminal velocity",
		"use conservation of momentum in one and two dimensions",
		"decide, with evidence, whether a collision is elastic",
	],
	need: ["The equations of motion and motion graphs (topic 2)", "Resolving vectors (topic 1)", "Drawing the forces on an object"],

	body: R`
<h2>Mass, momentum and force</h2>
<p>Push an empty shopping trolley and it jumps forward. Push a full one just as hard and it creeps. The full one has more <b>mass</b>.</p>
${key("What mass really means", "<p>Mass is the property of an object that <b>resists change in motion</b>. More mass means a smaller acceleration for the same resultant force. It is a scalar, measured in kilograms, and it is the same everywhere in the Universe.</p>")}
<p>How hard something is to stop depends on both its mass and its velocity. That combination has a name.</p>
${def("Linear momentum", R`<p>The product of mass and velocity: \(p = mv\). It is a <b>vector</b>, in the direction of the velocity, with unit \(\text{kg m s}^{-1}\) (the same as N s).</p>`)}
${def("Force", R`<p>The rate of change of momentum: \(F = \dfrac{\Delta p}{\Delta t}\).</p>`)}
${trap("Force is not defined as mass × acceleration", R`<p>If you are asked to <b>define</b> force, write “rate of change of momentum”. The March 2026 examiner report says many candidates wrote mass × acceleration, which is an important relationship but not the definition.</p>`)}
${derive("F = ma from the definition", [
	R`Start with \(F = \dfrac{\Delta p}{\Delta t} = \dfrac{mv - mu}{t}\).`,
	R`If the mass is constant, take it out: \(F = m\,\dfrac{v-u}{t}\).`,
	R`\(\dfrac{v-u}{t}\) is the acceleration, so \(F = ma\).`,
])}
<p>Here \(F\) is always the <b>resultant</b> force, and the acceleration is always <b>in the same direction</b> as it. That direction need not be the direction of motion: a braking car moves forwards while its acceleration and resultant force point backwards.</p>
${figs([
	[ptFig, "Momentum–time graph: the gradient is the resultant force."],
	[airbag, "Same change of momentum, so the same area. A longer time means a smaller peak force."],
])}
<p>Rearranged, \(\Delta p = F\,\Delta t\). To stop you safely, a car must take away all your momentum. It cannot change \(\Delta p\), so crumple zones, seat belts and airbags increase \(\Delta t\) instead, which reduces the average force.</p>
${trap("Rebounds double the trouble", R`<p>A 0.20 kg ball hits a wall at 5.0 m s<sup>−1</sup> and bounces back at 5.0 m s<sup>−1</sup>. The change in momentum is not zero. Taking the final direction as positive: \(\Delta p = 0.20\,[5.0 - (-5.0)] = 2.0\ \text{kg m s}^{-1}\).</p>`)}
${quick(R`A resultant force of 6.0 N acts on a 1.5 kg object for 4.0 s. Find its change in momentum and its acceleration.`, R`\(\Delta p = 24\ \text{N s}\); \(a = 4.0\ \text{m s}^{-2}\).`)}

<h2>Newton's laws of motion</h2>
${law("Newton's first law", "<p>An object remains at rest or continues at <b>constant velocity</b> unless acted on by a <b>resultant force</b>.</p>")}
${law("Newton's second law", "<p>The resultant force on an object is proportional to (in SI units, equal to) the <b>rate of change of momentum</b>, and the change is in the direction of the force.</p>")}
${law("Newton's third law", "<p>When object A exerts a force on object B, object B exerts a force on object A that is <b>equal in magnitude</b> and <b>opposite in direction</b>.</p>")}
${story("The ice rink", "<p>Slide a puck across rough ground and it stops; slide it on ice and it glides on and on. We grow up thinking motion needs a force to keep it going. It does not. Motion needs a force to <b>change</b> it, and on Earth friction is usually doing the changing.</p>")}
<h3>Third-law pairs</h3>
<p>The two forces of a third-law pair always act on <b>different objects</b>, and they are always the <b>same type</b> of force.</p>
${fig(pairs, "Left: two forces on one object, balanced because the book is at rest. Right: the actual third-law pairs.", 60)}
${table(
	["", "Balanced forces (first law)", "Third-law pair"],
	[
		["Act on", "the same object", "two different objects"],
		["Type of force", "may be different", "always the same"],
		["Equal and opposite?", "only while there is no acceleration", "always, even during a crash"],
	],
)}
${trap("Weight and contact force are not a third-law pair", "<p>They act on the same book and one is gravitational while the other is a contact force. The partner of the book's weight is the gravitational pull of the <b>book on the Earth</b>. The March 2026 report notes the same confusion with weight and rope tension.</p>")}

<h2>Weight and apparent weight</h2>
${def("Weight", R`<p>The effect of a gravitational field on a mass: the force \(W = mg\), where \(g\) is the acceleration of free fall. It acts vertically downwards.</p>`)}
<p>You do not feel your weight directly. You feel the <b>contact force</b> from the floor. In an accelerating lift that force changes, although your weight does not.</p>
${fig(lift, R`Apply \(F = ma\) to the person: resultant force = ma, in the direction of \(a\).`, 68)}
${tip("What matters is the acceleration, not the direction of travel", R`<p>A lift moving <b>up</b> but <b>slowing down</b> has a downward acceleration, so \(N \lt mg\). Find the direction of \(a\) before you write any equation.</p>`)}
<h3>A routine for force problems</h3>
<ol><li>Pick <b>one</b> object and sketch only the forces acting <b>on it</b>.</li><li>Choose a positive direction, usually that of the acceleration.</li><li>Write resultant force = \(ma\) along that direction.</li><li>For connected objects, treat them as one body to find \(a\), then take one alone to find the tension.</li></ol>
${fig(towed("F", "a", "", "", "A", "B"), R`Whole system: \(F = (m_A + m_B)a\). Block A alone: \(T = m_A a\). The tension is less than \(F\).`, 74)}

<h2>Friction, drag and terminal velocity</h2>
<p><b>Friction</b> acts between surfaces in contact and opposes sliding. <b>Drag</b> (a viscous force) acts on an object moving through a liquid or gas; air resistance is one example. In our simple model:</p>
<ul><li>drag acts <b>opposite to the velocity</b></li><li>drag is zero at rest and <b>increases as speed increases</b></li></ul>
<h3>Why falling objects stop accelerating</h3>
${fig(skyF, "The weight never changes. The drag grows until it balances it.", 74)}
<ol><li>At release the speed is zero, so there is no drag. The only force is the weight, and the acceleration is \(g\).</li><li>As speed increases, drag increases, so the <b>resultant force decreases</b> and the acceleration decreases.</li><li>Eventually drag equals weight. The resultant force is zero, so the acceleration is zero and the velocity is constant: the <b>terminal velocity</b>.</li></ol>
${fig(sky, "Velocity–time graph for a skydiver. The gradient starts at g and falls to zero.", 66)}
<p>Opening the parachute makes the drag much larger than the weight. The resultant force is now <b>upwards</b>, so the skydiver slows down, but does not move upwards. As speed drops, drag drops, until a new and lower terminal velocity is reached.</p>
${tip("Chain your explanation", "<p>These answers are marked link by link: speed increases → drag increases → resultant force decreases → acceleration decreases. Skip a link and you skip a mark. “The acceleration decreases” is not the same as “the object slows down”.</p>")}
<p>In a liquid, upthrust also acts upwards, so at terminal velocity \(\text{weight} = \text{drag} + \text{upthrust}\) (see topic 4).</p>
${quick("A ball is thrown straight up. With air resistance, is its deceleration just after launch greater than, equal to or less than g?", "Greater. Weight and drag both act downwards while it rises.")}

<h2>Conservation of momentum</h2>
${law("Principle of conservation of momentum", "<p>The <b>total momentum</b> of a system of objects is constant, provided <b>no resultant external force</b> acts on it.</p>")}
<p>Both halves carry a mark. The second half is the condition, and it is the part people leave out.</p>
${derive("Why momentum is conserved", [
	R`A and B collide. By Newton's third law the forces are equal and opposite at every instant: \(F_A = -F_B\).`,
	R`They act for the same time, so \(F_A\,\Delta t = -F_B\,\Delta t\).`,
	R`Since \(F\,\Delta t = \Delta p\), this means \(\Delta p_A = -\Delta p_B\).`,
	"Whatever momentum one gains, the other loses, so the total does not change.",
])}
${fig(fPair, "The forces during a collision mirror each other exactly, whatever the masses.", 50)}
<p>It works for collisions, for objects that stick together, and for explosions. If everything starts at rest, the total momentum is zero and stays zero: a gun recoils because the bullet's forward momentum must be balanced.</p>
${key("Setting it up", R`<p>Choose a positive direction. Give velocities the other way a <b>minus sign</b>. Then</p>\[ m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2 \]<p>If an unknown velocity comes out negative, it points the other way.</p>`)}
${quick("A 60 kg skater at rest throws a 3.0 kg ball forwards at 8.0 m s<sup>−1</sup>. Find the skater's recoil speed.", R`\(0 = 3.0(8.0) + 60v\), so \(v = -0.40\ \text{m s}^{-1}\): 0.40 m s<sup>−1</sup> backwards.`)}

<h2>Elastic and inelastic collisions</h2>
<p>Momentum is <b>always</b> conserved when no external force acts. Kinetic energy is not.</p>
${table(
	["", "Elastic", "Inelastic"],
	[
		["Total momentum", "conserved", "conserved"],
		["Total kinetic energy", "conserved", "changes (usually some becomes thermal energy, sound, or work done in deforming)"],
		["Relative speeds", "speed of approach = speed of separation", "speed of approach ≠ speed of separation"],
		["Example", "collisions between ideal gas molecules", "cars that crumple; anything that sticks together"],
	],
)}
${fig(coll("2.0 kg", "1.0 kg", [6, "6.0"], [0, "at rest"], [2, "2.0"], [8, "8.0"]), R`Speeds in m s<sup>−1</sup>. Approach: 6.0. Separation: 8.0 − 2.0 = 6.0. Equal, so this collision is elastic.`, 72)}
${trap("Bouncing apart does not prove it is elastic", "<p>Most real bounces lose some kinetic energy. Compare the <b>total</b> kinetic energy before and after, or the relative speeds. The March 2026 report says “sticking” or “not sticking” is not a sufficient reason, and that the word <b>total</b> is needed.</p>")}
${tip("Relative speed", R`<p>Moving towards each other: <b>add</b> the speeds. Moving the same way: <b>subtract</b>. For elastic collisions this gives a second equation without any squares: \(u_1 - u_2 = v_2 - v_1\).</p>`)}

<h2>Collisions in two dimensions</h2>
<p>Momentum is a vector, so it is conserved separately in <b>any two perpendicular directions</b>. Choose one axis along the original motion.</p>
<ul><li><b>Along</b> the original direction: total before = sum of the components after.</li><li><b>Perpendicular</b> to it: total before is zero, so the components after must cancel.</li></ul>
${fig(triP, "The same idea as a vector triangle: the momenta after the collision add, tip to tail, to the momentum before.", 56)}
`,

	formulas: [
		{ tex: R`p = mv`, says: "Momentum is mass × velocity", where: R`\(p\) in \(\text{kg m s}^{-1}\) or N s`, given: false },
		{ tex: R`F = \frac{\Delta p}{\Delta t}`, says: "Force is the rate of change of momentum", where: R`\(F\) in N, resultant force`, given: false },
		{ tex: R`F = ma`, says: "Resultant force = mass × acceleration", where: "constant mass", given: false },
		{ tex: R`W = mg`, says: "Weight of an object", where: R`\(g = 9.81\ \text{m s}^{-2}\) (value given)`, given: false },
		{ tex: R`m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2`, says: "Total momentum is conserved", where: "no resultant external force", given: false },
		{ tex: R`u_1 - u_2 = v_2 - v_1`, says: "Speed of approach = speed of separation", where: "elastic collisions only", given: false },
		{ tex: R`E_K = \tfrac12 mv^2`, says: "Used to test whether a collision is elastic", where: "add for all objects", given: false },
	],

	examples: [
		{
			level: "easy", title: "Resultant force on a car", marks: 2,
			q: R`<p>A car of mass 1200 kg has a driving force of 3000 N. The total resistive force is 900 N. Calculate its acceleration.</p>`,
			steps: [
				R`${mk("C1")}Resultant force \(= 3000 - 900 = 2100\ \text{N}\).`,
				R`${mk("A1")}\(a = \dfrac{F}{m} = \dfrac{2100}{1200} = 1.8\ \text{m s}^{-2}\).`,
			],
			answer: R`1.8 m s<sup>−2</sup> forwards`,
		},
		{
			level: "easy", title: "Weight on the Moon", marks: 3,
			q: R`<p>An astronaut has mass 75 kg. The acceleration of free fall on the Moon is 1.62 m s<sup>−2</sup>. Calculate the astronaut's weight (a) on Earth and (b) on the Moon, and (c) state their mass on the Moon.</p>`,
			steps: [
				R`${mk("A1")}(a) \(W = mg = 75\times9.81 = 740\ \text{N}\).`,
				R`${mk("A1")}(b) \(W = 75\times1.62 = 120\ \text{N}\).`,
				R`${mk("B1")}(c) Mass does not depend on the gravitational field: 75 kg.`,
			],
			answer: "(a) 740 N (b) 120 N (c) 75 kg",
		},
		{
			level: "standard", title: "Returning a serve", marks: 4,
			q: R`<p>A tennis ball of mass 0.058 kg arrives at a racket at 32 m s<sup>−1</sup> and leaves in the opposite direction at 41 m s<sup>−1</sup>. The contact time is 5.0 ms. Calculate (a) the change in momentum of the ball and (b) the average force on it.</p>`,
			steps: [
				R`${mk("C1")}Take the final direction as positive: \(v = +41\), \(u = -32\).`,
				R`${mk("A1")}\(\Delta p = 0.058\,[41 - (-32)] = 0.058\times73 = 4.2\ \text{kg m s}^{-1}\).`,
				R`${mk("C1")}\(F = \dfrac{\Delta p}{\Delta t} = \dfrac{4.23}{5.0\times10^{-3}}\).`,
				R`${mk("A1")}\(F = 850\ \text{N}\), in the direction the ball leaves.`,
			],
			answer: R`(a) 4.2 kg m s<sup>−1</sup> (b) 850 N`,
			note: "That is about 1500 times the weight of the ball, which is why its weight can be ignored during the hit.",
		},
		{
			level: "standard", title: "Standing in a lift", marks: 4,
			q: R`<p>A person of mass 62 kg stands on scales in a lift. Calculate the force on the person from the scales when the lift (a) accelerates downwards at 1.4 m s<sup>−2</sup> and (b) moves downwards while slowing at 1.4 m s<sup>−2</sup>.</p>`,
			steps: [
				R`${mk("C1")}(a) Down is positive (the direction of \(a\)): \(mg - N = ma\).`,
				R`${mk("A1")}\(N = 62(9.81 - 1.4) = 520\ \text{N}\).`,
				R`${mk("C1")}(b) Slowing while moving down means the acceleration is <b>upwards</b>: \(N - mg = ma\).`,
				R`${mk("A1")}\(N = 62(9.81 + 1.4) = 700\ \text{N}\).`,
			],
			answer: "(a) 520 N (b) 700 N",
			note: "The person's weight is 610 N throughout. The lift moves downwards in both parts; only the acceleration differs.",
		},
		{
			level: "standard", title: "Railway trucks couple", marks: 6,
			q: R`<p>A model railway truck of mass 3.0 kg moving at 4.0 m s<sup>−1</sup> collides with a stationary truck of mass 5.0 kg. They join and move off together. (a) Calculate their common speed. (b) Show whether the collision is elastic.</p>`,
			steps: [
				R`${mk("C1")}(a) Conservation of momentum: \(3.0\times4.0 = (3.0 + 5.0)v\).`,
				R`${mk("A1")}\(v = 1.5\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) Total kinetic energy before: \(\tfrac12(3.0)(4.0)^2 = 24\ \text{J}\).`,
				R`${mk("C1")}Total kinetic energy after: \(\tfrac12(8.0)(1.5)^2 = 9.0\ \text{J}\).`,
				R`${mk("M1 A1")}The total kinetic energy has decreased (by 15 J), so the collision is inelastic.`,
			],
			answer: R`(a) 1.5 m s<sup>−1</sup> (b) inelastic: 24 J falls to 9.0 J`,
			note: "Quicker: speed of approach 4.0, speed of separation 0. Not equal, so inelastic.",
		},
		{
			level: "hard", title: "Two blocks and a rope", marks: 5,
			q: R`<p>Block A (4.0 kg) is joined by a light rope to block B (6.0 kg). B is pulled along a horizontal surface by a 35 N force. Friction is 3.0 N on A and 5.0 N on B. Calculate (a) the acceleration and (b) the tension \(T\) in the rope.</p>${fig(towed(R`35\,\text{N}`, "a", R`3.0\,\text{N}`, R`5.0\,\text{N}`, "4.0 kg", "6.0 kg"), "", 70)}`,
			steps: [
				R`${mk("C1")}(a) Treat both blocks as one: resultant \(= 35 - 3.0 - 5.0 = 27\ \text{N}\).`,
				R`${mk("A1")}\(a = \dfrac{27}{10.0} = 2.7\ \text{m s}^{-2}\).`,
				R`${mk("C1")}(b) Now block A alone. It has the same acceleration: \(T - 3.0 = 4.0\times2.7\).`,
				R`${mk("A1")}\(T = 10.8 + 3.0 = 14\ \text{N}\).`,
				R`${mk("B1")}Check with B: \(35 - 13.8 - 5.0 = 16.2\ \text{N}\), and \(6.0\times2.7 = 16.2\ \text{N}\). They agree.`,
			],
			answer: R`(a) 2.7 m s<sup>−2</sup> (b) 14 N`,
			note: "The March 2026 report describes candidates treating one block as if it were in equilibrium. If the system accelerates, every part of it does.",
		},
		{
			level: "hard", title: "Drag on a skydiver", marks: 7,
			q: R`<p>A skydiver of mass 80 kg reaches a terminal velocity of 52 m s<sup>−1</sup>. The drag force is \(D = kv^2\). Upthrust is negligible. (a) Calculate \(k\). (b) Calculate the acceleration when the speed was 30 m s<sup>−1</sup>. (c) The parachute then opens and the drag becomes 1500 N. Determine the acceleration at that instant.</p>`,
			steps: [
				R`${mk("C1")}(a) At terminal velocity, drag = weight: \(k\times52^2 = 80\times9.81 = 785\ \text{N}\).`,
				R`${mk("A1")}\(k = 0.29\ \text{kg m}^{-1}\).`,
				R`${mk("C1")}(b) At 30 m s<sup>−1</sup>: \(D = 0.290\times30^2 = 261\ \text{N}\).`,
				R`${mk("C1 A1")}\(a = \dfrac{785 - 261}{80} = 6.5\ \text{m s}^{-2}\) downwards.`,
				R`${mk("C1")}(c) Resultant \(= 1500 - 785 = 715\ \text{N}\) upwards.`,
				R`${mk("A1")}\(a = \dfrac{715}{80} = 8.9\ \text{m s}^{-2}\) upwards.`,
			],
			answer: R`(a) 0.29 kg m<sup>−1</sup> (b) 6.5 m s<sup>−2</sup> down (c) 8.9 m s<sup>−2</sup> up`,
			note: "An upward acceleration on a falling skydiver means slowing down.",
		},
		{
			level: "hard", title: "A perfectly elastic collision", marks: 5,
			q: R`<p>A trolley of mass 1.5 kg moving at 4.0 m s<sup>−1</sup> makes a head-on elastic collision with a stationary trolley of mass 0.50 kg. Determine the velocity of each trolley after the collision.</p>`,
			steps: [
				R`${mk("C1")}Momentum: \(1.5(4.0) = 1.5v_1 + 0.50v_2\), so \(12 = 3v_1 + v_2\).`,
				R`${mk("C1")}Elastic, so speed of approach = speed of separation: \(4.0 = v_2 - v_1\).`,
				R`${mk("C1")}Substitute \(v_2 = v_1 + 4.0\): \(12 = 4v_1 + 4.0\).`,
				R`${mk("A1")}\(v_1 = 2.0\ \text{m s}^{-1}\).`,
				R`${mk("A1")}\(v_2 = 6.0\ \text{m s}^{-1}\). Both are in the original direction.`,
			],
			answer: R`2.0 m s<sup>−1</sup> and 6.0 m s<sup>−1</sup>, both forwards`,
			note: R`Check the energy: before \(12\ \text{J}\); after \(3.0 + 9.0 = 12\ \text{J}\). Using relative speeds avoided a quadratic.`,
		},
		{
			level: "critical", title: "A glancing collision", marks: 7,
			q: R`<p>Puck A slides at 5.0 m s<sup>−1</sup> on frictionless ice and hits an identical stationary puck B. Each has mass 0.30 kg. Afterwards A moves at 2.5 m s<sup>−1</sup> at 60° to its original direction. (a) Determine the speed \(v\) and direction \(\theta\) of B. (b) Show whether the collision is elastic.</p>${fig(twoD, "Seen from above, speeds to scale.", 60)}`,
			steps: [
				R`${mk("C1")}(a) Perpendicular to the original motion, the total is zero: \(0.30v\sin\theta = 0.30(2.5)\sin60^\circ\), so \(v\sin\theta = 2.17\).`,
				R`${mk("C1")}Along the original motion: \(0.30(5.0) = 0.30(2.5)\cos60^\circ + 0.30v\cos\theta\), so \(v\cos\theta = 3.75\).`,
				R`${mk("A1")}Square and add: \(v = \sqrt{2.17^2 + 3.75^2} = 4.3\ \text{m s}^{-1}\).`,
				R`${mk("A1")}Divide: \(\tan\theta = \dfrac{2.17}{3.75}\), so \(\theta = 30^\circ\), on the other side of the original line.`,
				R`${mk("C1")}(b) Before: \(\tfrac12(0.30)(5.0)^2 = 3.75\ \text{J}\).`,
				R`${mk("C1")}After: \(\tfrac12(0.30)(2.5)^2 + \tfrac12(0.30)(4.33)^2 = 0.94 + 2.81 = 3.75\ \text{J}\).`,
				R`${mk("A1")}The total kinetic energy is unchanged, so the collision is elastic.`,
			],
			answer: R`(a) 4.3 m s<sup>−1</sup> at 30° (b) elastic`,
			note: "After an elastic glancing collision between equal masses, with one at rest, the two always separate at 90°. Snooker players rely on it.",
		},
		{
			level: "critical", title: "A water jet on a wall", marks: 6,
			q: R`<p>Water of density 1000 kg m<sup>−3</sup> leaves a nozzle of cross-sectional area \(6.0\times10^{-4}\) m<sup>2</sup> at 18 m s<sup>−1</sup>. It hits a vertical wall at right angles and runs down the wall without rebounding. (a) Calculate the mass of water hitting the wall per second. (b) Calculate the force of the water on the wall. (c) State and explain the effect on the force if the water rebounded.</p>${fig(jet, "", 58)}`,
			steps: [
				R`${mk("C1")}(a) In one second an 18 m length of jet arrives: volume \(= 6.0\times10^{-4}\times18\).`,
				R`${mk("A1")}Mass per second \(= 1000\times6.0\times10^{-4}\times18 = 10.8\ \text{kg s}^{-1}\).`,
				R`${mk("C1")}(b) Each second, 10.8 kg loses all its horizontal velocity: \(F = \dfrac{\Delta p}{\Delta t} = 10.8\times18\).`,
				R`${mk("A1")}\(F = 190\ \text{N}\). By Newton's third law the water exerts the same size of force on the wall.`,
				R`${mk("B1")}(c) The change in momentum per second would be larger, because the velocity reverses instead of falling to zero.`,
				R`${mk("B1")}So the force would be greater.`,
			],
			answer: R`(a) 11 kg s<sup>−1</sup> (b) 190 N (c) greater`,
			note: "When mass flows, think per second. The same reasoning explains rockets, fans and helicopters.",
		},
	],

	exam: {
		intro: "<p>Paper 2 uses this topic to string ideas together: a definition or law, a momentum calculation, then a link to energy, drag or motion graphs. Statements of the principle of conservation of momentum are usually worth two marks, one for the statement and one for the condition.</p>",
		patterns: [
			["State the principle of conservation of momentum", "Total momentum constant, and no resultant external force (or: an isolated system)."],
			["Average force in a bounce or collision", R`\(\Delta p/\Delta t\), with opposite signs for opposite directions.`],
			["Is the collision elastic?", "Compare total kinetic energy before and after, or relative speeds. Then conclude."],
			["Collision at angles", "Two equations: along and perpendicular to the original direction."],
			["Object falling through air or liquid", "Label the forces, then weight = drag (+ upthrust) at terminal velocity."],
			["Force from a momentum–time graph", "Gradient. A straight line means a constant resultant force."],
			["Sketch force, velocity or acceleration against time", "Find the constant sections first. Sudden force changes give steps in the acceleration, but velocity has no jumps."],
		],
		wording: [
			["Define force", "Rate of change of momentum."],
			["Define linear momentum", "The product of mass and velocity. (Say “product of”, not “mass into velocity” or “mass by velocity”.)"],
			["Compare the forces two colliding objects exert", "They are equal in magnitude and opposite in direction."],
			["Explain why a collision is inelastic", "The total kinetic energy after the collision is less than the total kinetic energy before."],
			["Explain why acceleration decreases as an object falls", "As speed increases, drag increases, so the resultant force decreases, so the acceleration decreases."],
			["Explain why a velocity is constant", "The resultant force is zero, so there is no acceleration."],
		],
		mistakes: [
			"Leaving out the minus sign when a velocity reverses, so that the change in momentum comes out too small.",
			"Saying that the heavier object exerts the larger force in a collision. The forces are equal; the accelerations differ.",
			"Giving weight and contact force as a third-law pair.",
			R`Using the driving force in \(F = ma\) instead of the resultant force.`,
			"Leaving the mass of a passenger or added object out of the total after a collision.",
			"Saying “kinetic energy is conserved” without “total”.",
			"Drawing a terminal velocity graph with a gradient that jumps suddenly to zero. It flattens gradually.",
		],
	},

	practice: [
		{ level: "easy", q: R`A resultant force of 480 N acts on a 60 kg skater. Calculate the acceleration.`, a: R`\(8.0\ \text{m s}^{-2}\)` },
		{ level: "easy", q: R`Calculate the momentum of a 7.0 kg bowling ball moving at 6.5 m s<sup>−1</sup>.`, a: R`\(46\ \text{kg m s}^{-1}\) (45.5)` },
		{ level: "standard", q: R`An empty 900 kg lift cage is raised with an upward acceleration of 1.2 m s<sup>−2</sup>. Calculate the tension in the cable.`, a: R`\(T = 900(9.81 + 1.2) = 9900\ \text{N}\)` },
		{ level: "standard", q: R`A 0.45 kg football at rest is kicked and leaves at 24 m s<sup>−1</sup>. The average force is 900 N. Calculate the contact time.`, a: R`\(0.45\times24/900 = 0.012\ \text{s}\)` },
		{ level: "standard", q: R`A 2.5 kg rifle fires a 0.010 kg bullet at 600 m s<sup>−1</sup>. Calculate the recoil speed of the rifle.`, a: R`\(0.010\times600/2.5 = 2.4\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "A book rests on a desk. State the force that forms a third-law pair with the desk's push on the book.", a: "The push (contact force) of the book on the desk, downwards" },
		{ level: "hard", q: R`Ball A (0.20 kg) moving at 3.0 m s<sup>−1</sup> meets ball B (0.10 kg) moving towards it at 2.0 m s<sup>−1</sup>. After the collision A moves at 0.50 m s<sup>−1</sup> in its original direction. Find B's velocity and show whether the collision is elastic.`, a: R`\(0.60 - 0.20 = 0.10 + 0.10v\), so \(v = 3.0\ \text{m s}^{-1}\) in A's original direction. Approach 5.0, separation 2.5 m s<sup>−1</sup>: not equal, so inelastic` },
		{ level: "hard", q: R`A block of mass 5.0 kg slides down a slope at 25° to the horizontal against a friction force of 8.0 N. Calculate its acceleration.`, a: R`\((5.0\times9.81\sin25^\circ - 8.0)/5.0 = 2.5\ \text{m s}^{-2}\)` },
		{ level: "critical", q: R`A stationary object explodes into three pieces. A 2.0 kg piece moves north at 6.0 m s<sup>−1</sup> and a 1.0 kg piece moves east at 9.0 m s<sup>−1</sup>. The third piece has mass 3.0 kg. Determine its velocity.`, a: R`Its momentum must cancel 12 north and 9.0 east: \(15\ \text{kg m s}^{-1}\), so \(5.0\ \text{m s}^{-1}\) at 53° south of west` },
		{ level: "critical", q: R`A 0.50 kg ball falls from rest from 1.8 m, is in contact with the floor for 0.040 s, and rebounds to 1.2 m. Calculate the average force of the floor on the ball.`, a: R`Speeds 5.94 down and 4.85 up. Resultant \(= 0.50\times10.8/0.040 = 135\ \text{N}\). Floor force \(= 135 + 4.9 = 140\ \text{N}\)` },
	],

	recap: [
		"Momentum = mass × velocity, a vector. Force = rate of change of momentum.",
		R`\(F = ma\) uses the resultant force, and the acceleration is in the same direction.`,
		"Third-law pairs act on different objects and are the same type of force.",
		"Terminal velocity: drag grows with speed until the resultant force is zero.",
		"Total momentum is constant if no resultant external force acts, in one or two dimensions.",
		"Elastic: total kinetic energy conserved, and speed of approach = speed of separation.",
	],

	checks: [
		["rebound", 0.2 * 10, 2],
		["quick p", 6 * 4, 24],
		["quick a", 6 / 1.5, 4],
		["skater", (3 * 8) / 60, 0.4],
		["Ex1", 2100 / 1200, 1.8, 0.03],
		["Ex2 earth", 75 * g, 740],
		["Ex2 moon", 75 * 1.62, 120, 0.02],
		["Ex3 dp", 0.058 * 73, 4.23],
		["Ex3 F", (0.058 * 73) / 5e-3, 850],
		["Ex3 ratio", (0.058 * 73) / 5e-3 / (0.058 * g), 1500, 0.02],
		["Ex4a", 62 * (g - 1.4), 520],
		["Ex4b", 62 * (g + 1.4), 700, 0.01],
		["Ex4 W", 62 * g, 610],
		["Ex5 v", 12 / 8, 1.5],
		["Ex5 KE", 0.5 * 3 * 16 - 0.5 * 8 * 1.5 ** 2, 15],
		["Ex6 a", 27 / 10, 2.7],
		["Ex6 T", 4 * 2.7 + 3, 13.8],
		["Ex7 k", k7, 0.29],
		["Ex7 a", (80 * g - k7 * 900) / 80, 6.5],
		["Ex7 c", (1500 - 80 * g) / 80, 8.9],
		["Ex8 mom", 1.5 * 2 + 0.5 * 6, 6],
		["Ex8 KE", 0.5 * 1.5 * 4 + 0.5 * 0.5 * 36, 12],
		["Ex9 v", Math.hypot(pBx, pBy) / 0.3, 4.33],
		["Ex9 angle", deg(Math.atan2(pBy, pBx)), 30],
		["Ex9 KE", 0.5 * 0.3 * (2.5 ** 2 + (pBx / 0.3) ** 2 + (pBy / 0.3) ** 2), 3.75],
		["Ex10 rate", 1000 * 6e-4 * 18, 10.8],
		["Ex10 F", 1000 * 6e-4 * 18 ** 2, 190, 0.03],
		["fig momentum", 2 * 2 + 8, 12],
		["P2", 7 * 6.5, 45.5],
		["P3", 900 * (g + 1.2), 9900],
		["P4", (0.45 * 24) / 900, 0.012],
		["P5", 6 / 2.5, 2.4],
		["P7", (0.2 * 3 - 0.1 * 2 - 0.2 * 0.5) / 0.1, 3],
		["P8", (5 * g * Math.sin(rad(25)) - 8) / 5, 2.5, 0.02],
		["P9", Math.hypot(12, 9) / 3, 5],
		["P9 angle", deg(Math.atan(12 / 9)), 53],
		["P10", (0.5 * (Math.sqrt(2 * g * 1.8) + Math.sqrt(2 * g * 1.2))) / 0.04 + 0.5 * g, 140],
	],
};
