import { arc, arrow, C, circle, curve, def, derive, dim, dot, experiment, fig, figs, ground, key, line, M, mk, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const g = 9.81;
const rad = (d) => (d * Math.PI) / 180;

// ---------- figures ----------

// Cover: true parabola with velocity arrows, launched at 55 degrees.
const cover = (() => {
	const W = 620;
	const x0 = 60;
	const y0 = 170;
	const range = 500;
	const H = 135;
	const y = (x) => y0 - (4 * H * (x - x0) * (range - (x - x0))) / range ** 2;
	const parts = [ground(20, y0, 600, y0), curve(y, x0, x0 + range, { c: C.teal, w: 2.6, dash: "7 6" })];
	for (const f of [0.04, 0.26, 0.5, 0.74, 0.92]) {
		const px = x0 + range * f;
		const vx = 46;
		const vy = (4 * H * (range - 2 * (px - x0))) / range ** 2;
		parts.push(arrow(px, y(px), px + vx, y(px), { c: C.blue }), Math.abs(vy) > 0.05 ? arrow(px, y(px), px, y(px) - vy * 34, { c: C.orange }) : "", circle(px, y(px), 7, { fill: "#fff", c: C.ink, w: 2 }));
	}
	parts.push(T(W - 118, 26, "horizontal velocity: never changes", { c: C.blue }), T(W - 118, 44, "vertical velocity: changes at g", { c: C.orange }));
	return svg(W, 186, parts);
})();

const pathFig = svg(
	440,
	180,
	curve((x) => 130 - 62 * Math.sin((x - 60) / 48) - (x - 60) * 0.18, 60, 370, { c: C.blue, w: 2.4 }),
	arrow(60, 130, 370, 130 - 62 * Math.sin(310 / 48) - 310 * 0.18, { c: C.orange, w: 2.6 }),
	dot(60, 130, 5),
	dot(370, 130 - 62 * Math.sin(310 / 48) - 310 * 0.18, 5),
	T(48, 150, "start"),
	T(392, 52, "finish"),
	T(140, 40, "distance: along the path", { c: C.blue }),
	T(206, 172, "displacement: straight line, with a direction", { c: C.orange }),
);

const stFig = plot({
	w: 330, h: 230, x: [0, 6], y: [0, 20], xl: R`t\,/\,\text{s}`, yl: R`s\,/\,\text{m}`, xt: [2, 4, 6], yt: [5, 10, 15, 20], grid: true,
	curves: [{ f: (t) => 0.5 * t * t, c: C.blue }, { f: (t) => 4 * t - 8, from: 2, to: 6, c: C.orange, dash: true, w: 1.8 }],
	points: [{ at: [4, 8], label: "P", dx: 8, dy: 10 }],
	texts: [{ at: [2.9, 15.5], s: "tangent at P", c: C.orange, a: "middle" }],
});
const vtFig = plot({
	w: 330, h: 230, x: [0, 6], y: [0, 10], xl: R`t\,/\,\text{s}`, yl: R`v\,/\,\text{m s}^{-1}`, xt: [2, 4, 6], yt: [2, 4, 6, 8, 10], grid: true,
	fills: [{ f: (t) => 2 + t, from: 0, to: 6, c: C.fillBlue }],
	curves: [{ f: (t) => 2 + t, c: C.blue }],
	lines: [{ from: [2, 4], to: [5, 4], c: C.orange }, { from: [5, 4], to: [5, 7], c: C.orange }],
	texts: [{ at: [3.6, 1.4], s: "area = displacement" }, { at: [5.12, 5.2], m: R`\Delta v`, a: "start", c: C.orange }, { at: [3.5, 3.4], m: R`\Delta t`, c: C.orange }],
});

const suvatFig = plot({
	w: 420, h: 250, x: [0, 10], y: [0, 10], xl: R`\text{time}`, yl: R`\text{velocity}`, xt: [[8, "t"]], yt: [[3, "u"], [8, "v"]],
	fills: [{ f: (t) => 3 + (5 * t) / 8, from: 0, to: 8, base: 3, c: C.fillOrange }, { f: () => 3, from: 0, to: 8, c: C.fillBlue }],
	curves: [{ f: (t) => 3 + (5 * t) / 8, from: 0, to: 8 }],
	lines: [{ from: [0, 3], to: [8, 3] }, { from: [8, 0], to: [8, 8] }],
	arrows: [{ from: [8.6, 3], to: [8.6, 8], both: true }],
	texts: [{ at: [4, 1.5], m: R`\text{rectangle: } ut` }, { at: [5.6, 4.3], m: R`\text{triangle: } \tfrac12 (at)t` }, { at: [8.8, 5.5], m: "at", a: "start" }],
});

const signFig = plot({
	w: 400, h: 230, x: [0, 4], y: [-20, 20], xl: R`t\,/\,\text{s}`, yl: R`v\,/\,\text{m s}^{-1}`, xt: [1, 3], yt: [-20, -10, 10, 20],
	fills: [{ f: (t) => 19.62 - g * t, from: 0, to: 2, c: C.fillBlue }, { f: (t) => 19.62 - g * t, from: 2, to: 4, c: C.fillOrange }],
	curves: [{ f: (t) => 19.62 - g * t }],
	texts: [{ at: [0.62, 4], s: "going up" }, { at: [3.42, -7], s: "coming down" }, { at: [2.1, 5], s: "v = 0 at the top", a: "start" }],
});

const freeFallRig = svg(
	330, 250,
	line(60, 20, 60, 235, { w: 4, c: C.light }), line(60, 30, 130, 30, { w: 3, c: C.grey }),
	rect(118, 30, 34, 18, { fill: C.fillBlue }), T(166, 36, "electromagnet", { a: "start" }), circle(135, 57, 8, { fill: C.ink }), T(166, 60, "steel ball", { a: "start" }),
	line(135, 70, 135, 198, { dash: true, c: C.grey, w: 1.2 }),
	rect(108, 200, 54, 9, { fill: C.fillOrange }), T(172, 210, "trapdoor", { a: "start" }), ground(40, 236, 200, 236),
	dim(90, 65, 90, 200, "h", { dx: -12, dy: 0 }),
	rect(246, 112, 72, 44, { fill: C.fillGrey, r: 5 }), T(282, 132, "timer"), T(282, 148, "0.452 s", { size: 12 }),
	line(152, 38, 160, 48, { c: C.grey, w: 1 }), line(160, 48, 160, 88, { c: C.grey, w: 1 }), line(160, 88, 262, 88, { c: C.grey, w: 1 }), line(262, 88, 262, 112, { c: C.grey, w: 1 }), T(214, 82, "starts", { size: 11.5, c: C.grey }),
	line(162, 222, 282, 222, { c: C.grey, w: 1 }), line(162, 222, 150, 209, { c: C.grey, w: 1 }), line(282, 222, 282, 156, { c: C.grey, w: 1 }), T(222, 236, "stops", { size: 11.5, c: C.grey }),
);
const hGraph = plot({
	w: 300, h: 230, x: [0, 0.3], y: [0, 1.5], xl: R`t^2\,/\,\text{s}^2`, yl: R`h\,/\,\text{m}`, xt: [0.1, 0.2, 0.3], yt: [0.5, 1, 1.5], grid: true,
	curves: [{ f: (x) => (g / 2) * x, to: 0.29 }],
	points: [0.06, 0.11, 0.16, 0.21, 0.26].map((x, i) => ({ at: [x, (g / 2) * x + [0.012, -0.015, 0.01, 0.012, -0.012][i]], cross: true, c: C.orange })),
	texts: [{ at: [0.115, 1.2], m: R`\text{gradient}=\tfrac{g}{2}` }],
});

const strobe = (() => {
	const out = [];
	for (let i = 0; i <= 4; i++) {
		const y = 24 + i * i * 11;
		out.push(line(50, y, 103 + i * 60, y, { c: C.light, w: 1.2, dash: "3 4" }), circle(50, y, 7, { fill: C.fillOrange, c: C.orange }), circle(110 + i * 60, y, 7, { fill: C.fillBlue, c: C.blue }));
	}
	out.push(curve((x) => 24 + ((x - 110) / 60) ** 2 * 11, 110, 350, { c: C.blue, w: 1.2, dash: true }), ground(20, 210, 390, 210), T(50, 238, "dropped", { c: C.orange }), T(300, 238, "thrown sideways", { c: C.blue }));
	return svg(410, 246, out);
})();

const resolveFig = svg(
	300, 190,
	arrow(40, 150, 220, 150, { c: C.blue, w: 2.4 }), arrow(220, 150, 220, 46, { c: C.orange, w: 2.4 }), arrow(40, 150, 220, 46, { w: 2.8 }),
	arc(40, 150, 46, 0, 30, R`\theta`), M(116, 84, "u"), M(130, 168, R`u\cos\theta`, { c: C.blue }), M(230, 98, R`u\sin\theta`, { a: "start", c: C.orange }),
);

const ex4 = (() => {
	const pts = [[0, 0], [4, 12], [10, 12], [16, -6]];
	return plot({
		w: 420, h: 240, x: [0, 16], y: [-8, 14], xl: R`t\,/\,\text{s}`, yl: R`v\,/\,\text{m s}^{-1}`, xt: [4, 10, 16], yt: [-6, 6, 12], grid: true,
		curves: [{ pts, c: C.blue }],
	});
})();

const wallFig = svg(
	440, 220,
	ground(20, 176, 420, 176), curve((x) => 150 - (x - 50) * 1.02 + ((x - 50) ** 2) * 0.00262, 50, 400, { c: C.blue, dash: true, w: 2 }),
	dot(50, 150, 5), arrow(50, 150, 110, 89, { c: C.orange }), line(50, 150, 130, 150, { c: C.grey, w: 1, dash: true }), arc(50, 150, 34, 0, 45, R`45^\circ`, { gap: 17 }),
	M(86, 84, R`18\,\text{m s}^{-1}`, { c: C.orange, a: "end" }), rect(330, 88, 10, 88, { fill: C.fillGrey }), T(348, 150, "fence", { size: 12.5, a: "start" }), dim(50, 200, 330, 200, R`25\,\text{m}`, { dy: 12 }), dim(30, 150, 30, 176, R`1.5\,\text{m}`, { dx: -4, dy: -24 }),
);

// ---------- numbers used below, calculated ----------

const ex7t = 25 / (18 * Math.cos(rad(45)));
const ex7h = 18 * Math.sin(rad(45)) * ex7t - 0.5 * g * ex7t ** 2 + 1.5;
const ex9t = Math.sqrt((2 * 20) / g);

export default {
	num: 2,
	code: "AS",
	name: "Kinematics",
	papers: "Papers 1 and 2",
	hook: "How to describe motion precisely enough to predict it: where something will be, how fast it will be moving, and when it will land.",
	cover,
	learn: [
		"define displacement, speed, velocity and acceleration in words that earn the mark",
		"read gradients and areas from motion graphs",
		"derive and use the four equations of uniformly accelerated motion",
		"describe an experiment to measure the acceleration of free fall",
		"solve projectile problems by splitting them into two simple ones",
	],
	need: ["Rearranging formulas and solving simple quadratics", "Sine, cosine and tangent in a right-angled triangle", "Resolving a vector into components (topic 1)"],

	body: R`
<h2>Describing motion</h2>
<p>Walk 3 km east, then 4 km north. Your legs say you have gone 7 km. A bird flying straight from your start to your finish says 5 km. You are both right, because you are measuring different things: <b>distance</b> and <b>displacement</b>.</p>
${fig(pathFig, "Distance follows the path. Displacement is the straight line from start to finish, and it has a direction.", 66)}
${table(
	["Quantity", "Definition to learn", "Type", "SI unit"],
	[
		["Distance", "length of the path travelled", "scalar", R`\(\text{m}\)`],
		["Displacement", "distance in a straight line in a specified direction (from a fixed point)", "vector", R`\(\text{m}\)`],
		["Speed", "distance travelled per unit time", "scalar", R`\(\text{m s}^{-1}\)`],
		["Velocity", "rate of change of displacement", "vector", R`\(\text{m s}^{-1}\)`],
		["Acceleration", "rate of change of velocity", "vector", R`\(\text{m s}^{-2}\)`],
	],
)}
<p>In symbols, for a change that happens over a time \(\Delta t\):</p>
\[ v = \frac{\Delta s}{\Delta t} \qquad\qquad a = \frac{\Delta v}{\Delta t} \]
<p>Two words matter. <b>Average</b> velocity uses the whole journey: total displacement ÷ total time. <b>Instantaneous</b> velocity is the value at one moment, like a speedometer reading with a direction attached.</p>
${trap("Average speed is not average velocity", R`<p>A runner completes one 400 m lap in 50 s. Average speed = 400 ÷ 50 = 8.0 m s<sup>−1</sup>. Average velocity = 0, because the displacement is zero. If a question says velocity, find the displacement first.</p>`)}
${key("Acceleration is about change, not speed", R`<p>Something can be fast with zero acceleration (a plane cruising) or stationary with a large one (a ball at the top of its flight, where \(v=0\) but \(a=9.81\ \text{m s}^{-2}\) downwards). A negative acceleration means it points in the negative direction. It does not always mean slowing down: if the velocity is also negative, the object is speeding up.</p>`)}
${quick("A car goes round a bend at a steady 15 m s<sup>−1</sup>. Is it accelerating?", "Yes. Its direction changes, so its velocity changes, so it has an acceleration.")}

<h2>Motion graphs</h2>
<p>Almost every graph question comes down to two moves: find a <b>gradient</b>, or find an <b>area</b>. Check the axis label first, then pick the move.</p>
${table(
	["Graph", "Gradient gives", "Area under it gives"],
	[
		["displacement–time", "velocity", "nothing useful"],
		["velocity–time", "acceleration", "displacement"],
		["acceleration–time", "nothing you need", "change in velocity"],
	],
)}
${figs([
	[stFig, "Displacement–time. The curve gets steeper, so the object speeds up. Gradient of the tangent at P = 4 m s<sup>−1</sup>, the velocity at 4 s."],
	[vtFig, "Velocity–time. Constant gradient, so constant acceleration (1 m s<sup>−2</sup>). The shaded area is the displacement."],
])}
<h3>Curves need tangents</h3>
<p>If the line is curved, the gradient keeps changing. To find it at one instant, draw a tangent with a ruler, then use a <b>large triangle</b>: at least half the length of your tangent. Read the coordinates from the tangent, not from the curve.</p>
<h3>Below the axis means backwards</h3>
<p>For a ball thrown straight up at 19.6 m s<sup>−1</sup>, taking up as positive, the velocity–time graph is one straight line that crosses the axis.</p>
${fig(signFig, "One constant acceleration (gradient −9.81 m s<sup>−2</sup>) for the whole flight. The areas above and below the axis cancel at 4 s: the ball is back in your hand.", 62)}
<p>Areas <b>above</b> the axis count as positive displacement, areas <b>below</b> as negative. Add them with signs for displacement. Add their sizes, ignoring signs, for distance.</p>
${trap("The gradient does not change at the top", "<p>Many sketches show the acceleration becoming zero at the highest point. Gravity never switches off. Only the velocity is zero there, for an instant.</p>")}
${quick("On a displacement–time graph, what does a horizontal line mean?", "The object is at rest. (On a velocity–time graph it would mean constant velocity.)")}

<h2>The equations of uniformly accelerated motion</h2>
<p>When acceleration is <b>constant</b> and motion is in a <b>straight line</b>, five quantities describe everything: \(s\) (displacement), \(u\) (initial velocity), \(v\) (final velocity), \(a\) (acceleration) and \(t\) (time). Know any three and you can find the other two.</p>
${table(
	["Equation", "Leaves out", "Use it when"],
	[
		[R`\(v = u + at\)`, R`\(s\)`, "displacement is neither given nor wanted"],
		[R`\(s = \tfrac12 (u+v)t\)`, R`\(a\)`, "acceleration is neither given nor wanted"],
		[R`\(s = ut + \tfrac12 at^2\)`, R`\(v\)`, "final velocity is neither given nor wanted"],
		[R`\(v^2 = u^2 + 2as\)`, R`\(t\)`, "time is neither given nor wanted"],
	],
)}
${fig(suvatFig, "Every equation in the table is hiding in this one graph.", 62)}
${derive("The four equations, from the definitions", [
	R`Acceleration is the rate of change of velocity, so \(a = \dfrac{v-u}{t}\). Rearrange: \(v = u + at\).`,
	R`Displacement is the area under the velocity–time graph. The area of the trapezium is \(s = \tfrac12 (u+v)t\).`,
	R`Substitute \(v = u + at\) into step 2: \(s = \tfrac12 (u + u + at)t\), which gives \(s = ut + \tfrac12 at^2\).`,
	R`From step 1, \(t = \dfrac{v-u}{a}\). Substitute into step 2: \(s = \dfrac{(v+u)(v-u)}{2a}\), so \(v^2 = u^2 + 2as\).`,
])}
${key("A routine that works every time", R`<ol><li>Choose a positive direction and say so.</li><li>List \(s, u, v, a, t\) with signs. Write “?” beside the one you want.</li><li>Look for hidden values: “from rest” means \(u=0\); “maximum height” means \(v=0\); “returns to its start” means \(s=0\).</li><li>Pick the equation that leaves out the quantity you neither know nor want.</li></ol>`)}
${trap("Using these equations when acceleration is changing", "<p>They fail for a skydiver with air resistance, a ball during a bounce, or a car whose engine force changes. In those cases use the graph: gradient and area always work.</p>")}

<h2>Free fall and measuring g</h2>
<p>Drop a hammer and a feather on the Moon and they land together, as Apollo 15 astronaut David Scott showed in 1971. With no air resistance, <b>every object falls with the same acceleration</b>, whatever its mass. Near the Earth's surface this acceleration of free fall is \(g = 9.81\ \text{m s}^{-2}\) downwards.</p>
<p>So a freely falling object is just a constant-acceleration problem with \(a = 9.81\ \text{m s}^{-2}\). After each second it is 9.81 m s<sup>−1</sup> faster, and the distance fallen from rest grows as \(t^2\).</p>
${experiment("Finding g with a falling ball", {
	setup: "A steel ball hangs from an electromagnet above a trapdoor. Switching off the magnet starts an electronic timer. The ball hitting the trapdoor stops it.",
	method: [
		"Measure the height <i>h</i> from the <b>bottom of the ball</b> to the trapdoor with a metre rule.",
		"Switch off the electromagnet and record the time of fall <i>t</i>. Repeat and find the mean.",
		"Change <i>h</i> and repeat for at least six different heights.",
		R`Plot \(h\) against \(t^2\) and draw the line of best fit.`,
	],
	analysis: R`The ball starts from rest, so \(h = \tfrac12 g t^2\). Compare with \(y = mx + c\): a graph of \(h\) against \(t^2\) is a straight line through the origin with gradient \(\tfrac12 g\). So \(g = 2 \times \text{gradient}\).`,
	accuracy: "Use a small, dense ball so air resistance is negligible. Use large heights to reduce the percentage uncertainty in <i>t</i>. A line that misses the origin reveals a systematic error, such as the magnet taking a moment to release the ball.",
})}
${figs([
	[freeFallRig, "The electromagnet and trapdoor method."],
	[hGraph, R`A straight line through the origin shows \(h \propto t^2\).`],
])}

<h2>Projectiles: two problems in one</h2>
${story("Two coins", "<p>Put one coin on the edge of a table and flick a second one so that it knocks the first straight down while the second flies out sideways. Listen. You hear one click, not two. The sideways coin travels further, but both fall the same height in the same time.</p>")}
${fig(strobe, "Positions at equal time intervals. At each instant both balls are at the same height. The sideways ball also moves equal distances to the right.", 60)}
${key("Horizontal and vertical motion are independent", R`<p>With no air resistance the only force is the weight, and it acts vertically.</p>`)}
${table(
	["", "Horizontal", "Vertical"],
	[
		["Force", "none", "weight"],
		["Acceleration", "0", R`\(9.81\ \text{m s}^{-2}\) downwards`],
		["Velocity", "constant", "changes uniformly"],
		["Equation", R`\(x = u_x t\)`, "the four equations above"],
		["What links them", R`the same time \(t\)`, R`the same time \(t\)`],
	],
)}
<h3>Launched at an angle</h3>
<p>Resolve the launch velocity first, before you do anything else.</p>
${fig(resolveFig, R`Splitting the launch velocity \(u\). The side next to the angle takes the cosine.`, 44)}
<p>At the highest point the <b>vertical</b> velocity is zero but the horizontal velocity is still \(u\cos\theta\). The speed there is a minimum, not zero. To get the speed at any other point, recombine the components:</p>
\[ v = \sqrt{v_x^2 + v_y^2} \qquad\qquad \tan\alpha = \frac{v_y}{v_x} \]
<p>Here \(\alpha\) is the angle between the velocity and the horizontal.</p>
${tip("Let energy check your answer", R`<p>With no air resistance, \(\tfrac12 mv^2 = \tfrac12 mu^2 + mgh\), where \(h\) is the height dropped. The landing speed depends on the launch speed and the height, <b>not on the launch angle</b>. Recent Paper 2 questions ask you to explain exactly this.</p>`)}
<h3>What if there is air resistance?</h3>
<p>Drag acts opposite to the velocity. The horizontal velocity falls, the maximum height and range are both smaller, and the path loses its symmetry: it comes down more steeply than it went up.</p>
${quick(R`A ball is kicked at \(20\ \text{m s}^{-1}\) at \(60^\circ\) to the horizontal. What is its speed at the top?`, R`\(20\cos 60^\circ = 10\ \text{m s}^{-1}\), horizontally.`)}
`,

	formulas: [
		{ tex: R`v = \frac{\Delta s}{\Delta t}`, says: "Velocity is the rate of change of displacement", where: R`\(v\) in \(\text{m s}^{-1}\), \(s\) in m, \(t\) in s`, given: false },
		{ tex: R`a = \frac{\Delta v}{\Delta t}`, says: "Acceleration is the rate of change of velocity", where: R`\(a\) in \(\text{m s}^{-2}\)`, given: false },
		{ tex: R`v = u + at`, says: "Final velocity after constant acceleration", where: R`\(u\) initial, \(v\) final velocity`, given: false },
		{ tex: R`s = \tfrac12(u+v)t`, says: "Average velocity × time", where: "constant acceleration only", given: false },
		{ tex: R`s = ut + \tfrac12 at^2`, says: "Displacement after time <i>t</i>", where: "constant acceleration only", given: true },
		{ tex: R`v^2 = u^2 + 2as`, says: "Links velocity and displacement without time", where: "constant acceleration only", given: true },
		{ tex: R`u_x = u\cos\theta,\ \ u_y = u\sin\theta`, says: "Components of a launch velocity", where: R`\(\theta\) measured from the horizontal`, given: false },
	],

	examples: [
		{
			level: "easy", title: "A car pulls away", marks: 3,
			q: R`<p>A car accelerates uniformly from rest to 27 m s<sup>−1</sup> in 9.0 s. Calculate (a) its acceleration and (b) the distance it travels.</p>`,
			steps: [
				R`${mk("A1")}List: \(u = 0\), \(v = 27\), \(t = 9.0\). For (a): \(a = \dfrac{v-u}{t} = \dfrac{27}{9.0} = 3.0\ \text{m s}^{-2}\).`,
				R`${mk("C1")}For (b), use the given values, so an error in (a) cannot spread: \(s = \tfrac12 (u+v)t\).`,
				R`${mk("A1")}\(s = \tfrac12 (0 + 27)(9.0) = 121.5\ \text{m}\).`,
			],
			answer: R`(a) 3.0 m s<sup>−2</sup> (b) 120 m (2 s.f.)`,
		},
		{
			level: "easy", title: "Down a well", marks: 2,
			q: R`<p>A stone is dropped from rest into a dry well and lands 2.4 s later. Air resistance is negligible. Calculate the depth of the well.</p>`,
			steps: [
				R`${mk("C1")}Take down as positive: \(u=0\), \(a = 9.81\), \(t = 2.4\). Use \(s = ut + \tfrac12 at^2\).`,
				R`${mk("A1")}\(s = \tfrac12 \times 9.81 \times 2.4^2 = 28\ \text{m}\).`,
			],
			answer: "28 m",
			note: "Use 9.81, never 10. The data page gives 9.81 and answers based on 10 lose the mark.",
		},
		{
			level: "standard", title: "Thrown up from a balcony", marks: 5,
			q: R`<p>A ball is thrown vertically upwards at 8.0 m s<sup>−1</sup> from a balcony 12 m above the ground. Air resistance is negligible. Calculate (a) the maximum height above the ground and (b) the time until it hits the ground.</p>`,
			steps: [
				R`${mk("C1")}Take up as positive, so \(a = -9.81\). At the top \(v = 0\): \(0 = 8.0^2 + 2(-9.81)s\).`,
				R`${mk("A1")}\(s = \dfrac{64}{19.62} = 3.26\ \text{m}\), so the height above the ground is \(12 + 3.26 = 15.3\ \text{m}\).`,
				R`${mk("C1")}At the ground \(s = -12\). First find \(v\): \(v^2 = 8.0^2 + 2(-9.81)(-12) = 299.4\), so \(v = -17.3\ \text{m s}^{-1}\) (negative because it is moving down).`,
				R`${mk("C1")}\(v = u + at\) gives \(t = \dfrac{-17.3 - 8.0}{-9.81}\).`,
				R`${mk("A1")}\(t = 2.6\ \text{s}\).`,
			],
			answer: "(a) 15 m (b) 2.6 s",
			note: "One set of equations covers the whole flight, up and down. Finding <i>v</i> first avoids solving a quadratic.",
		},
		{
			level: "standard", title: "Reading a velocity–time graph", marks: 6,
			q: R`<p>The graph shows the motion of a toy train on a straight track.</p>${fig(ex4, "", 58)}<p>Determine (a) the acceleration between 10 s and 16 s, (b) the time at which the train reverses, and (c) its displacement from the start at 16 s.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) Gradient \(= \dfrac{-6 - 12}{16 - 10} = -3.0\ \text{m s}^{-2}\).`,
				R`${mk("A1")}(b) It reverses when \(v = 0\): \(t = 10 + \dfrac{12}{3.0} = 14\ \text{s}\).`,
				R`${mk("C1")}(c) Area above the axis: \(\tfrac12(4)(12) + (6)(12) + \tfrac12(4)(12) = 24 + 72 + 24 = 120\ \text{m}\).`,
				R`${mk("C1")}Area below the axis: \(\tfrac12(2)(6) = 6\ \text{m}\), which counts as negative.`,
				R`${mk("A1")}Displacement \(= 120 - 6 = 114\ \text{m}\).`,
			],
			answer: R`(a) −3.0 m s<sup>−2</sup> (b) 14 s (c) 114 m`,
			note: "The distance travelled would be 120 + 6 = 126 m. Read the question for which one it wants.",
		},
		{
			level: "standard", title: "A parcel from a drone", marks: 6,
			q: R`<p>A delivery drone flies horizontally at 14 m s<sup>−1</sup>, 45 m above level ground, and releases a parcel. Air resistance is negligible. Calculate (a) the time the parcel takes to land, (b) the horizontal distance it travels and (c) its speed just before landing.</p>`,
			steps: [
				R`${mk("C1")}(a) Vertically \(u_y = 0\), even though the drone is moving: \(45 = \tfrac12 (9.81)t^2\).`,
				R`${mk("A1")}\(t = 3.03\ \text{s}\).`,
				R`${mk("A1")}(b) Horizontally the velocity is constant: \(x = 14 \times 3.03 = 42\ \text{m}\).`,
				R`${mk("C1")}(c) \(v_y = 9.81 \times 3.03 = 29.7\ \text{m s}^{-1}\).`,
				R`${mk("C1 A1")}\(v = \sqrt{14^2 + 29.7^2} = 33\ \text{m s}^{-1}\).`,
			],
			answer: R`(a) 3.0 s (b) 42 m (c) 33 m s<sup>−1</sup>`,
		},
		{
			level: "hard", title: "Braking with a reaction time", marks: 5,
			q: R`<p>A driver travelling at 24 m s<sup>−1</sup> sees an obstacle 70 m ahead. The driver's reaction time is 0.60 s, and the brakes then produce a constant deceleration of 5.5 m s<sup>−2</sup>. Determine whether the car stops in time.</p>`,
			steps: [
				R`${mk("C1")}Two stages, so treat them separately. While reacting, the speed is constant: \(s_1 = 24 \times 0.60 = 14.4\ \text{m}\).`,
				R`${mk("C1")}While braking: \(0 = 24^2 + 2(-5.5)s_2\).`,
				R`${mk("C1")}\(s_2 = \dfrac{576}{11} = 52.4\ \text{m}\).`,
				R`${mk("C1")}Total stopping distance \(= 14.4 + 52.4 = 66.8\ \text{m}\).`,
				R`${mk("A1")}\(66.8\ \text{m} < 70\ \text{m}\), so the car stops in time, with about 3 m to spare.`,
			],
			answer: "Yes: it stops after 67 m",
			note: "A “determine whether” question needs a number, a comparison and a conclusion. Leave out the comparison and the last mark goes.",
		},
		{
			level: "hard", title: "Over the fence", marks: 6,
			q: R`<p>A ball is hit from a height of 1.5 m at 18 m s<sup>−1</sup>, at 45° above the horizontal. It just clears a fence 25 m away. Air resistance is negligible. Calculate the height of the fence.</p>${fig(wallFig, "Not to scale.", 60)}`,
			steps: [
				R`${mk("C1")}Resolve: \(u_x = u_y = 18\cos 45^\circ = 12.73\ \text{m s}^{-1}\).`,
				R`${mk("C1 A1")}Horizontal motion gives the time: \(t = \dfrac{25}{12.73} = 1.964\ \text{s}\).`,
				R`${mk("C1")}Vertical motion, up positive: \(s = 12.73(1.964) + \tfrac12(-9.81)(1.964)^2\).`,
				R`${mk("C1")}\(s = 25.0 - 18.9 = 6.1\ \text{m}\) above the launch point.`,
				R`${mk("A1")}Height of fence \(= 6.1 + 1.5 = 7.6\ \text{m}\).`,
			],
			answer: "7.6 m",
			note: "The last step is the one people forget: add the launch height.",
		},
		{
			level: "critical", title: "Two stones meet", marks: 6,
			q: R`<p>Stone A is dropped from the top of a cliff 30 m high. At the same instant, stone B is thrown vertically upwards from the base at 20 m s<sup>−1</sup>. Air resistance is negligible. (a) Calculate the time at which they are at the same height. (b) Calculate that height. (c) State and explain whether B is moving up or down at that moment.</p>`,
			steps: [
				R`${mk("C1")}Measure height from the base, up positive. A: \(h_A = 30 - \tfrac12 gt^2\). B: \(h_B = 20t - \tfrac12 gt^2\).`,
				R`${mk("C1")}Set them equal. The \(\tfrac12 gt^2\) terms cancel, because both stones have the same acceleration: \(30 = 20t\).`,
				R`${mk("A1")}\(t = 1.5\ \text{s}\).`,
				R`${mk("A1")}(b) \(h = 30 - \tfrac12(9.81)(1.5)^2 = 19\ \text{m}\).`,
				R`${mk("C1")}(c) \(v_B = 20 - 9.81(1.5) = +5.3\ \text{m s}^{-1}\).`,
				R`${mk("A1")}The velocity is still positive, so B is moving upwards.`,
			],
			answer: "(a) 1.5 s (b) 19 m (c) upwards",
			note: "Seen from A, stone B approaches at a steady 20 m s<sup>−1</sup>. Relative to each other, two freely falling objects do not accelerate. That idea turns a messy problem into 30 ÷ 20.",
		},
		{
			level: "critical", title: "Same speed, different angle", marks: 7,
			q: R`<p>From a window 20 m above level ground, ball P is thrown horizontally at 12 m s<sup>−1</sup>, and ball Q is thrown at 12 m s<sup>−1</sup> at 40° above the horizontal. Air resistance is negligible. (a) Calculate the time of flight of each ball. (b) Without further calculation, explain why they hit the ground at the same speed.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) P: \(u_y = 0\), so \(20 = \tfrac12(9.81)t^2\) and \(t = 2.0\ \text{s}\).`,
				R`${mk("C1")}Q: \(u_y = 12\sin 40^\circ = 7.71\ \text{m s}^{-1}\) upwards. At the ground, \(v_y^2 = 7.71^2 + 2(9.81)(20) = 451.9\), so \(v_y = 21.3\ \text{m s}^{-1}\) downwards.`,
				R`${mk("C1 A1")}\(t = \dfrac{21.3 + 7.71}{9.81} = 3.0\ \text{s}\).`,
				R`${mk("B1")}(b) Both start with the same speed and height, so the same total energy (per unit mass).`,
				R`${mk("B1")}Both lose the same gravitational potential energy, so they gain the same kinetic energy and reach the ground at the same speed.`,
			],
			answer: "(a) P: 2.0 s, Q: 3.0 s (b) same initial energy and same loss of potential energy",
			note: "The <i>directions</i> on landing are different. Only the speeds match.",
		},
	],

	exam: {
		intro: "<p>Kinematics is nearly always in Paper 1, and it often opens Paper 2. It rarely stays alone: recent questions carry on into energy, forces, drag or density using the same object. A typical Paper 2 question starts with a one-mark definition and ends with a “state and explain”.</p>",
		patterns: [
			["Define velocity, acceleration or displacement", "One mark, learned word for word. Use “rate of change of”."],
			["Find an acceleration or displacement from a velocity–time graph", "Gradient or area. Curved line: draw a tangent and use a large triangle."],
			["Object thrown or dropped from a height; two objects landing together", "Choose a positive direction, list the five quantities, and use the shared time."],
			["Projectile hits a wall, slope or the ground", "Resolve first. Horizontal gives <i>t</i>, vertical gives the height."],
			["Change the launch angle: does the time or the speed change?", "Time depends on the initial <b>vertical</b> component. Landing speed depends on energy."],
			["Sketch a graph for a falling or bouncing object", "Free-fall sections of a <i>v</i>–<i>t</i> graph are parallel straight lines with gradient <i>g</i>."],
		],
		wording: [
			["Define acceleration", "Rate of change of velocity. (“Change in velocity” without the rate gets nothing.)"],
			["Define displacement from a point", "Distance in a straight line from the point in a specified direction."],
			["Explain why two projectiles take the same time to land", "The initial vertical component of velocity is the same, and so is the vertical displacement and acceleration."],
			["Explain why the landing speed is unchanged", "The total initial energy is the same and the change in gravitational potential energy is the same, so the final kinetic energy is the same."],
			["Suggest why a measured fall time gives an inaccurate height", "Reaction time when starting or stopping the stop-watch; for a sound cue, the sound takes time to travel."],
		],
		mistakes: [
			R`Mixing signs: using \(+9.81\) with an upward \(u\). Decide on a positive direction and write it down.`,
			"Confusing displacement–time with velocity–time graphs. The March 2026 examiner report picked this out in Paper 1. Read the axis label twice.",
			"Saying the speed at the top of a projectile's path is zero. The horizontal component is still there.",
			R`Using the full launch speed in a vertical equation instead of \(u\sin\theta\).`,
			"Leaving km h<sup>−1</sup> unconverted. Divide by 3.6 to get m s<sup>−1</sup>.",
			"Rounding halfway through. Keep at least three figures until the last line, then give 2 or 3 significant figures.",
		],
	},

	practice: [
		{ level: "easy", q: R`A cyclist slows uniformly from 11 m s<sup>−1</sup> to 5.0 m s<sup>−1</sup> in 4.0 s. Calculate the acceleration.`, a: R`\(a = (5.0 - 11)/4.0 = -1.5\ \text{m s}^{-2}\)` },
		{ level: "easy", q: "A swimmer completes two lengths of a 50 m pool, finishing where they started, in 80 s. State the average speed and the average velocity.", a: R`Speed \(= 100/80 = 1.25\ \text{m s}^{-1}\); velocity \(= 0\)` },
		{ level: "standard", q: R`A plane needs 65 m s<sup>−1</sup> to take off and accelerates uniformly at 2.8 m s<sup>−2</sup> from rest. Calculate the minimum runway length.`, a: R`\(s = 65^2/(2\times2.8) = 750\ \text{m}\) (754 m)` },
		{ level: "standard", q: R`A ball thrown vertically upwards returns to the thrower's hand after 3.2 s. Calculate its launch speed.`, a: R`Time to the top is 1.6 s, so \(u = 9.81\times1.6 = 16\ \text{m s}^{-1}\)` },
		{ level: "standard", q: R`In a free-fall experiment, a graph of \(h\) against \(t^2\) has gradient 4.83 m s<sup>−2</sup>. Find \(g\), and the percentage difference from 9.81 m s<sup>−2</sup>.`, a: R`\(g = 9.66\ \text{m s}^{-2}\), which is 1.5% low` },
		{ level: "hard", q: R`A ball rolls off a horizontal table 0.85 m high and lands 1.3 m from the edge. Calculate its speed as it left the table.`, a: R`\(t = \sqrt{2(0.85)/9.81} = 0.416\ \text{s}\); \(u = 1.3/0.416 = 3.1\ \text{m s}^{-1}\)` },
		{ level: "hard", q: R`A ball is kicked from level ground at 22 m s<sup>−1</sup> at 35° to the horizontal. Calculate its range.`, a: R`\(t = 2(22\sin35^\circ)/9.81 = 2.57\ \text{s}\); range \(= 22\cos35^\circ\times2.57 = 46\ \text{m}\)` },
		{ level: "critical", q: R`A train passes three posts, A, B and C, that are 100 m apart. It takes 8.0 s from A to B and 6.0 s from B to C. Assuming uniform acceleration, calculate the acceleration.`, a: R`Average velocities are 12.5 and 16.67 m s<sup>−1</sup>, which equal the instantaneous velocities at \(t = 4.0\) s and \(t = 11.0\) s. So \(a = 4.17/7.0 = 0.60\ \text{m s}^{-2}\)` },
	],

	recap: [
		"Velocity is the rate of change of displacement; acceleration is the rate of change of velocity.",
		R`Gradient of \(s\)–\(t\) is velocity. Gradient of \(v\)–\(t\) is acceleration. Area under \(v\)–\(t\) is displacement, with signs.`,
		"The four equations need constant acceleration in a straight line. Choose a positive direction first.",
		R`Free fall: \(a = 9.81\ \text{m s}^{-2}\) downwards the whole time, including at the top.`,
		"Projectiles: constant velocity horizontally, constant acceleration vertically, linked by the same time.",
		"Speed at a point: recombine components with Pythagoras, or use energy.",
	],

	checks: [
		["Ex1 a", 27 / 9, 3.0],
		["Ex1 s", 0.5 * 27 * 9, 121.5],
		["Ex2", 0.5 * g * 2.4 ** 2, 28, 0.02],
		["Ex3 height", 12 + 64 / (2 * g), 15.3],
		["Ex3 v", Math.sqrt(64 + 2 * g * 12), 17.3],
		["Ex3 t", (Math.sqrt(64 + 2 * g * 12) + 8) / g, 2.6, 0.02],
		["Ex4 area", 0.5 * 4 * 12 + 72 + 0.5 * 4 * 12 - 6, 114],
		["Ex5 t", Math.sqrt(90 / g), 3.03],
		["Ex5 x", 14 * Math.sqrt(90 / g), 42, 0.02],
		["Ex5 v", Math.hypot(14, g * Math.sqrt(90 / g)), 33, 0.02],
		["Ex6", 24 * 0.6 + 576 / 11, 66.8],
		["Ex7 t", ex7t, 1.964],
		["Ex7 h", ex7h, 7.6],
		["Ex8 h", 30 - 0.5 * g * 1.5 ** 2, 19, 0.02],
		["Ex8 v", 20 - g * 1.5, 5.3],
		["Ex9 P", ex9t, 2.0, 0.02],
		["Ex9 Q vy", Math.sqrt((12 * Math.sin(rad(40))) ** 2 + 2 * g * 20), 21.3],
		["Ex9 Q t", (Math.sqrt((12 * Math.sin(rad(40))) ** 2 + 2 * g * 20) + 12 * Math.sin(rad(40))) / g, 3.0, 0.02],
		["P3", 65 ** 2 / 5.6, 754],
		["P4", g * 1.6, 16, 0.02],
		["P5", ((9.81 - 9.66) / 9.81) * 100, 1.5, 0.03],
		["P6", 1.3 / Math.sqrt(1.7 / g), 3.1, 0.02],
		["P7", (22 * Math.cos(rad(35)) * 2 * 22 * Math.sin(rad(35))) / g, 46, 0.02],
		["P8", (100 / 6 - 100 / 8) / 7, 0.6],
		["meet time sanity", 30 / 20, 1.5],
	],
};
