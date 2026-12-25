import { arc, arrow, C, circle, def, derive, dim, dot, ellipse, fig, figs, ground, key, law, line, M, midArrow, mk, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const G = 6.67e-11;
const ME = 5.97e24;
const RE = 6.37e6;
const rad = (d) => (d * Math.PI) / 180;
const on = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];

// ---------- figures ----------

// Newton's cannon: true conic orbits with the Earth's centre at one focus, launched horizontally from the top.
const cover = (() => {
	const [cx, cy, Re, r0] = [190, 128, 66, 80];
	const orbit = (e, c, w = 2.2) => {
		const pts = [];
		for (let t = 0; t <= 360; t += 2) {
			const r = (r0 * (1 - e)) / (1 - e * Math.cos(rad(t)));
			if (r < Re) {
				break;
			}
			pts.push([cx + r * Math.sin(rad(t)), cy - r * Math.cos(rad(t))]);
		}
		return poly(pts, { c, w });
	};
	return svg(
		620, 250,
		circle(cx, cy, Re, { fill: C.fillBlue, c: C.blue }), T(cx, cy + 5, "Earth"),
		poly([[cx - 12, cy - 63], [cx, cy - r0], [cx + 12, cy - 63]], { fill: C.light, c: C.grey, w: 1.2, close: true }),
		orbit(0.45, C.orange), orbit(0.27, C.orange), orbit(0, C.teal, 2.8), orbit(-0.2, C.purple),
		T(350, 60, "Too slow: it falls back to the ground", { a: "start", c: C.orange, size: 14 }), T(350, 90, "Just right: it falls round the Earth in a circle", { a: "start", c: C.teal, size: 14 }), T(350, 120, "Faster: a longer, stretched orbit", { a: "start", c: C.purple, size: 14 }),
		T(350, 158, "An orbit is falling, with enough sideways", { a: "start", size: 14 }), T(350, 177, "speed to keep missing the ground.", { a: "start", size: 14 }),
	);
})();

const radial = (() => {
	const p = [circle(120, 105, 34, { fill: C.fillBlue, c: C.blue })];
	for (let d = 0; d < 360; d += 45) {
		const a = on(120, 105, 98, d);
		const b = on(120, 105, 34, d);
		p.push(midArrow(...a, ...b, { c: C.teal, at: 0.5 }));
	}
	return svg(240, 210, p);
})();
const uniform = (() => {
	const p = [ground(20, 175, 220, 175)];
	for (let x = 45; x <= 195; x += 30) {
		p.push(midArrow(x, 30, x, 173, { c: C.teal, at: 0.5 }));
	}
	return svg(240, 210, p);
})();

const twoMass = svg(
	440, 150,
	circle(90, 65, 34, { fill: C.fillBlue, c: C.blue }), circle(350, 65, 22, { fill: C.fillOrange, c: C.orange }), dot(90, 65, 3), dot(350, 65, 3),
	arrow(126, 65, 186, 65, { c: C.purple }), arrow(326, 65, 266, 65, { c: C.purple }), M(156, 48, "F", { c: C.purple }), M(296, 48, "F", { c: C.purple }),
	M(90, 50, "m_1"), M(350, 54, "m_2", { size: 13 }), dim(90, 122, 350, 122, "r", { dy: 13 }), line(90, 104, 90, 128, { c: C.light, w: 1 }), line(350, 92, 350, 128, { c: C.light, w: 1 }),
);

const gGraph = plot({
	w: 430, h: 260, x: [0, 5], y: [0, 1.1], xl: "x", yl: "g", xt: [[1, "R"], [2, "2R"], [3, "3R"], [4, "4R"], [5, "5R"]], yt: [[1 / 9, R`\tfrac19 g_0`], [0.25, R`\tfrac14 g_0`], [1, "g_0"]], grid: true,
	curves: [{ f: (x) => 1 / x ** 2, from: 1, to: 5 }], lines: [{ from: [1, 0], to: [1, 1] }],
	points: [{ at: [1, 1] }, { at: [2, 0.25] }, { at: [3, 1 / 9] }], texts: [{ at: [2.1, 0.62], m: R`g = \dfrac{GM}{x^2} \propto \dfrac{1}{x^2}`, a: "start" }, { at: [0.5, 0.45], s: "inside the" }, { at: [0.5, 0.37], s: "planet" }],
});
const phiGraph = plot({
	w: 430, h: 260, x: [0, 5], y: [-1.1, 0], xl: "x", yl: R`\phi`, xt: [[1, "R"], [2, "2R"], [3, "3R"], [4, "4R"], [5, "5R"]], yt: [[-1, R`-\phi_0`], [-0.5, R`-\tfrac12\phi_0`], [-0.25, R`-\tfrac14\phi_0`]], grid: true,
	curves: [{ f: (x) => -1 / x, from: 1, to: 5, c: C.orange }], lines: [{ from: [1, -0.15], to: [1, -1] }],
	points: [{ at: [1, -1], c: C.blue }, { at: [2, -0.5], c: C.blue }, { at: [4, -0.25], c: C.blue }], texts: [{ at: [2.4, -0.75], m: R`\phi = -\dfrac{GM}{x} \propto -\dfrac{1}{x}`, a: "start" }],
});

const orbitFig = (() => {
	const [cx, cy, r] = [130, 110, 84];
	const [sx, sy] = on(cx, cy, r, 35);
	const [vx, vy] = on(0, 0, 52, 125);
	const [fx, fy] = on(0, 0, 40, 215);
	return svg(
		280, 220, circle(cx, cy, r, { c: C.grey, dash: true, w: 1.4 }), circle(cx, cy, 30, { fill: C.fillBlue, c: C.blue }), M(cx, cy, "M"),
		arrow(sx, sy, sx + vx, sy + vy, { c: C.blue }), arrow(sx, sy, sx + fx, sy + fy, { c: C.orange }), dot(sx, sy, 6), M(sx + 18, sy + 4, "m"), M(sx - 10, sy - 42, "v", { c: C.blue }), M(sx - 16, sy + 34, "F", { c: C.orange }),
		line(cx, cy + 30, cx, cy + r, { c: C.grey, w: 1.1, dash: true }), M(cx + 12, cy + 56, "r"),
	);
})();
const keplerGraph = plot({ w: 300, h: 220, x: [0, 5], y: [0, 5], xl: "r^3", yl: "T^2", xt: [], yt: [], curves: [{ f: (x) => 0.9 * x }], texts: [{ at: [1.9, 3.6], m: R`\text{gradient} = \dfrac{4\pi^2}{GM}` }] });

const geo = (() => {
	const view = (cx, d) => {
		const [px, py] = on(cx, 105, 26, d);
		const [sx, sy] = on(cx, 105, 84, d);
		const [ax, ay] = on(cx, 105, 84, d + 28);
		const [bx, by] = on(cx, 105, 84, d + 32);
		return [circle(cx, 105, 84, { c: C.grey, dash: true, w: 1.3 }), circle(cx, 105, 26, { fill: C.fillBlue, c: C.blue }), line(px, py, sx, sy, { c: C.light, w: 1.4 }), dot(px, py, 4.5, C.orange), rect(sx - 6, sy - 6, 12, 12, { fill: C.fillPurple, c: C.purple }), arrow(ax, ay, bx, by, { c: C.grey, head: 9 }), arc(cx, 105, 14, 20, 200, "", { c: C.blue, w: 1.6 }), T(cx, 210, d === 20 ? "now" : "6 hours later")];
	};
	return svg(460, 220, view(110, 20), view(340, 110), T(110, 45, "satellite", { size: 12, c: C.purple }), T(110, 60, "orbit", { size: 12, c: C.grey }));
})();

const wellFig = (() => {
	const f = (x) => 46 + 3000 / Math.max(x, 22);
	const pts = [];
	for (let x = -200; x <= 200; x += 2) {
		pts.push([230 + x, f(Math.abs(x))]);
	}
	return svg(
		460, 215,
		line(20, 40, 440, 40, { c: C.grey, dash: true, w: 1.2 }), T(438, 30, "zero potential, at infinity", { a: "end", c: C.grey }), poly(pts, { c: C.blue, w: 2.6 }),
		circle(230, 196, 14, { fill: C.fillBlue, c: C.blue }), dot(262, f(32) - 7, 6, C.orange), arrow(272, f(32) - 18, 336, 62, { c: C.orange }), T(300, 128, "work must be done on a mass", { a: "start", c: C.orange }), T(300, 145, "to lift it out", { a: "start", c: C.orange }),
	);
})();

const energyGraph = plot({
	w: 430, h: 270, x: [0, 5], y: [-1.1, 0.65], xl: "r", yl: R`\text{energy}`, xt: [], yt: [],
	curves: [{ f: (x) => 0.5 / x, from: 1, to: 5, c: C.teal, label: R`E_\text{K} = +\dfrac{GMm}{2r}`, at: [1.5, 0.52] }, { f: (x) => -1 / x, from: 1, to: 5, c: C.orange, label: R`E_\text{P} = -\dfrac{GMm}{r}`, at: [1.9, -0.8] }, { f: (x) => -0.5 / x, from: 1, to: 5, c: C.purple, dash: true }],
	texts: [{ at: [4.2, -0.38], m: R`\text{total} = -\dfrac{GMm}{2r}`, c: C.purple }],
});

const neutral = svg(
	440, 150,
	line(101, 65, 352, 65, { c: C.grey, w: 1.1, dash: true }), circle(70, 65, 30, { fill: C.fillBlue, c: C.blue }), circle(370, 65, 17, { fill: C.fillOrange, c: C.orange }), M(70, 65, "4M"), M(370, 65, "M", { size: 13 }),
	dot(270, 65, 5, C.purple), T(270, 38, "P", { b: true }), arrow(264, 65, 228, 65, { c: C.blue }), arrow(276, 65, 312, 65, { c: C.orange }),
	dim(70, 118, 270, 118, "x", { dy: -10 }), dim(270, 118, 370, 118, "d - x", { dy: -10 }),
);

const binary = (() => {
	const [cx, cy, r] = [150, 100, 74];
	return svg(300, 212, circle(cx, cy, r, { c: C.grey, dash: true, w: 1.3 }), dot(cx, cy, 3), circle(cx - r, cy, 14, { fill: C.fillOrange, c: C.orange }), circle(cx + r, cy, 14, { fill: C.fillOrange, c: C.orange }), arrow(cx - r, cy + 14, cx - r, cy + 54, { c: C.blue }), arrow(cx + r, cy - 14, cx + r, cy - 54, { c: C.blue }), dim(cx - r, cy + 88, cx + r, cy + 88, "d", { dy: 13 }), T(cx, cy - 12, "centre of orbit", { size: 12 }), M(cx - r - 26, cy, "M"), M(cx + r + 26, cy, "M"));
})();

// ---------- numbers ----------
const GM = G * ME;
const rGeo = Math.cbrt((GM * 86400 ** 2) / (4 * Math.PI ** 2));
const GMm = GM * 450;
const GMx = G * 3.3e23;
const Rx = 2.44e6;
const wB = Math.sqrt((2 * G * 3e30) / 8e33);

export default {
	num: 13,
	code: "A2",
	name: "Gravitational fields",
	papers: "Paper 4",
	hook: "One law explains a dropped apple, a weather satellite and the length of a planet's year. Learn it once and use it everywhere.",
	cover,
	learn: [
		"define gravitational field and draw field lines",
		"use Newton's law of gravitation for point masses and uniform spheres",
		R`derive and use \(g = GM/r^2\), and explain why \(g\) is nearly constant near the ground`,
		"analyse circular orbits, including geostationary ones",
		R`define gravitational potential, and use \(\phi = -GM/r\) and \(E_\text{P} = -GMm/r\)`,
	],
	need: ["Circular motion (topic 12)", R`Weight \(= mg\) and energy conservation (topics 3 and 5)`, "Standard form and cube roots on your calculator"],

	body: R`
<h2>Gravitational field</h2>
<p>The Earth pulls on the Moon across 380 000 km of empty space. How does the Moon “know” the Earth is there? Physicists answer with the idea of a <b>field</b>: a region of space in which an object feels a force. A mass sets up a gravitational field around itself, and any other mass placed in that field experiences a force.</p>
${def("Gravitational field (at a point)", "<p>Force per unit mass (on a small test mass placed at that point).</p>")}
\[ g = \frac{F}{m} \]
<p>The unit is \(\text{N kg}^{-1}\), which is the same as \(\text{m s}^{-2}\). That is no accident: a mass falling freely has acceleration \(F/m\), so the field strength at a point equals the acceleration of free fall there. Gravitational field is a <b>vector</b>.</p>
<h3>Drawing the field</h3>
<p>A <b>field line</b> shows the direction of the force on a small mass placed there. Lines closer together mean a stronger field.</p>
${figs([
	[radial, "Around a planet: a radial field. Lines point inwards and spread out, so the field weakens with distance."],
	[uniform, "Close to the surface: lines are parallel and evenly spaced. The field is uniform."],
])}
${tip("Drawing marks", "<p>Use a ruler. Start lines on the surface, make them perpendicular to it, space them evenly, and put an arrow on each one pointing <b>towards</b> the mass. Extended inwards, radial lines should meet at the centre.</p>")}
${quick("Can two gravitational field lines cross?", "No. At the crossing point a mass would be pushed in two directions at once, but there is only one resultant force.")}

<h2>Newton's law of gravitation</h2>
${law("Newton's law of gravitation", "<p>The gravitational force between two <b>point masses</b> is directly proportional to the <b>product</b> of their masses and inversely proportional to the <b>square of their separation</b>.</p>")}
\[ F = \frac{Gm_1m_2}{r^2} \qquad G = 6.67\times10^{-11}\ \text{N m}^2\,\text{kg}^{-2} \]
${fig(twoMass, R`The forces on the two masses are equal and opposite, even if the masses are very different. They are a Newton's third law pair.`, 62)}
${key("Spheres behave like points", "<p>Outside a uniform sphere, the field is exactly the same as if all its mass were at its <b>centre</b>. That is why the law works for planets and stars. It also means <i>r</i> is always measured <b>centre to centre</b>, never from the surface.</p>")}
<p>The law is an <b>inverse square law</b>. Double the distance and the force falls to a quarter. Three times the distance: a ninth.</p>
${trap("Height is not radius", R`<p>A satellite 400 km above the ground is at \(r = R + h\), where \(R\) is the radius of the Earth. Putting \(h\) into the formula in place of \(r\) is one of the easiest ways to lose every mark in a question. Write \(r = R + h\) as your first line.</p>`)}
${quick("Two people of mass 60 kg stand 1.0 m apart. Estimate the gravitational force between them.", R`\(6.67\times10^{-11}\times60\times60/1.0^2 = 2.4\times10^{-7}\ \text{N}\). Far too small to notice: gravity matters only when at least one mass is huge.`)}

<h2>Field strength of a point mass</h2>
${derive("g due to a point mass", [
	R`Place a small test mass \(m\) at distance \(r\) from a point mass \(M\). Newton's law: \(F = \dfrac{GMm}{r^2}\).`,
	R`Definition of gravitational field: \(g = \dfrac{F}{m}\).`,
	R`Combine: \(g = \dfrac{GMm}{r^2}\times\dfrac1m\), so \(g = \dfrac{GM}{r^2}\), where \(G\) is the gravitational constant.`,
])}
<p>The test mass cancels. The field at a point depends only on what creates it and how far away you are.</p>
${fig(gGraph, R`Field strength against distance \(x\) from the centre of a planet of radius \(R\). The curve starts at the surface, not at the origin, and never reaches zero.`, 66)}
<h3>Why is g constant in your classroom?</h3>
<p>Climb a 100 m tower. Your distance from the centre of the Earth changes from 6 370 000 m to 6 370 100 m, an increase of 0.0016%. Since \(g \propto 1/r^2\), it falls by only about 0.003%. For height changes that are <b>small compared with the radius of the Earth</b>, \(r\) hardly changes, so \(g\) is approximately constant and the field lines are effectively parallel.</p>
${quick("A planet has twice the mass of the Earth and twice its radius. What is the field strength at its surface?", R`\(g \propto M/r^2 = 2/4\), so it is half: \(4.9\ \text{N kg}^{-1}\).`)}

<h2>Orbits</h2>
<p>An astronaut in a space station floats, but not because gravity has gone. At 400 km up, \(g\) is still about 8.7 N kg<sup>−1</sup>. The astronaut and the station are both <b>falling</b> with the same acceleration. They also move sideways fast enough that the Earth curves away beneath them. That is an orbit.</p>
${key("The one equation for orbits", R`<p>The gravitational force <b>is</b> the centripetal force. It is always perpendicular to the velocity, so it changes the direction of motion and not the speed.</p>\[ \frac{GMm}{r^2} = \frac{mv^2}{r} = mr\omega^2 \]`)}
${fig(orbitFig, "The gravitational force on the satellite points to the centre of its circular orbit.", 38)}
<p>The mass \(m\) of the satellite cancels, so <b>every satellite at the same radius has the same speed and period</b>, whatever its mass.</p>
${derive("Speed and period of an orbit", [
	R`From \(\dfrac{GMm}{r^2} = \dfrac{mv^2}{r}\): \(v^2 = \dfrac{GM}{r}\). A larger orbit has a <b>lower</b> speed.`,
	R`For the period, use \(\dfrac{GMm}{r^2} = mr\omega^2\) with \(\omega = \dfrac{2\pi}{T}\): \(\dfrac{GM}{r^3} = \dfrac{4\pi^2}{T^2}\).`,
	R`Rearrange: \(T^2 = \dfrac{4\pi^2}{GM}\,r^3\). For everything orbiting the same central mass, \(T^2 \propto r^3\).`,
])}
${fig(keplerGraph, R`A graph of \(T^2\) against \(r^3\) is a straight line through the origin. Its gradient gives the mass of the central body.`, 44)}
${trap("Which mass is it?", "<p>An orbit tells you the mass of the object at the <b>centre</b>, not the mass of the object doing the orbiting. The orbiting mass cancels at the first step.</p>")}

<h2>Geostationary satellites</h2>
<p>A television dish is bolted to a wall and never moves, yet it always points at its satellite. The satellite must stay above the same point on the Earth's surface. Three conditions make that work.</p>
${table(
	["Condition", "Why it is needed"],
	[
		["Period of 24 hours", "so it goes round once while the Earth turns once"],
		["Orbits from west to east", "the same direction as the Earth's rotation"],
		["Directly above the Equator", "the centre of the orbit must be the centre of the Earth; any other tilt would make the satellite drift north and south"],
	],
)}
${fig(geo, "Seen from above the North Pole. The satellite and the point beneath it turn through the same angle in the same time. Not to scale.", 62)}
<p>A period of 24 hours fixes the radius. There is only one possible height, about 36 000 km above the surface (worked example 4).</p>
${quick("A satellite has a period of 24 hours but passes over the North and South Poles. Is it geostationary?", "No. It has the right period, but it is not above the Equator, so it does not stay above one point.")}

<h2>Gravitational potential</h2>
<p>Lifting a book gives it potential energy \(mg\Delta h\). That formula assumes \(g\) is constant, so it fails once you travel far from the Earth. We need something that works everywhere, and that starts with choosing where zero is. The natural choice is <b>infinity</b>, the place where gravity has faded to nothing.</p>
${def("Gravitational potential (at a point)", "<p>The work done per unit mass in bringing a small test mass from infinity to the point.</p>")}
\[ \phi = -\frac{GM}{r} \]
<p>Unit: \(\text{J kg}^{-1}\). Potential is a <b>scalar</b>, so to combine the potentials of several masses you simply add them.</p>
<h3>Why is it negative?</h3>
${story("The well", "<p>Think of a mass as sitting at the bottom of a deep well whose rim is at infinity, where the potential is zero. To climb out you must do work. If you end up at zero after climbing, you must have started below zero.</p>")}
${fig(wellFig, "A gravitational potential well. Everywhere near the mass is “below ground level”.", 66)}
<p>For full marks, give both halves of the argument: (1) potential is defined as <b>zero at infinity</b>, and (2) gravity is <b>attractive</b>, so work must be done <i>on</i> a mass to move it away to infinity.</p>
${fig(phiGraph, R`Potential against distance from the centre of a planet of radius \(R\). Doubling the distance halves the size of the potential. Compare with \(g\), which falls to a quarter.`, 66)}
${table(
	["", "Field strength", "Potential"],
	[
		["Formula", R`\(g = \dfrac{GM}{r^2}\)`, R`\(\phi = -\dfrac{GM}{r}\)`],
		["Distance law", R`\(1/r^2\)`, R`\(1/r\)`],
		["Vector or scalar", "vector", "scalar"],
		["Unit", R`\(\text{N kg}^{-1}\)`, R`\(\text{J kg}^{-1}\)`],
		["Two equal masses, midpoint", "zero (they cancel)", "not zero (they add)"],
	],
)}

<h2>Potential energy, orbits and escape</h2>
<p>Potential is energy <b>per kilogram</b>. Multiply by the mass \(m\) placed there and you have the gravitational potential energy of the pair:</p>
\[ E_\text{P} = m\phi = -\frac{GMm}{r} \]
<p>To move between two points, use the change:</p>
\[ \Delta E_\text{P} = GMm\left(\frac{1}{r_1} - \frac{1}{r_2}\right) \]
<p>Moving outwards, \(r_2 > r_1\), so the change is positive: potential energy increases, towards zero.</p>
${trap("Using mgΔh in space", R`<p>\(mg\Delta h\) is only for height changes that are small compared with the Earth's radius. For satellites, use \(-GMm/r\) at each point and subtract.</p>`)}
<h3>Energy of a satellite</h3>
<p>In a circular orbit \(mv^2 = GMm/r\), so \(E_\text{K} = \tfrac12 mv^2 = \dfrac{GMm}{2r}\). That is exactly half the size of the potential energy. The total is</p>
\[ E = \frac{GMm}{2r} - \frac{GMm}{r} = -\frac{GMm}{2r} \]
${fig(energyGraph, "Energies of a satellite in circular orbits of different radius. The total is negative: the satellite is bound to the planet.", 64)}
<p>Moving a satellite to a higher orbit makes it <b>slower</b>, yet its total energy rises, because the gain in potential energy is twice the loss of kinetic energy.</p>
<h3>Escape speed</h3>
<p>Throw something upwards fast enough and it never comes back. It just escapes if its kinetic energy equals the energy needed to reach infinity:</p>
\[ \tfrac12 mv^2 = \frac{GMm}{R} \quad\Rightarrow\quad v = \sqrt{\frac{2GM}{R}} \]
<p>For the Earth this is about 11 km s<sup>−1</sup>. The mass of the object cancels. Escape speed is not on the syllabus by name, but you can be led through it with energy conservation, so understand the method rather than memorising the result.</p>
`,

	formulas: [
		{ tex: R`g = \frac{F}{m}`, says: "Gravitational field is force per unit mass", where: R`\(g\) in \(\text{N kg}^{-1}\)`, given: false },
		{ tex: R`F = \frac{Gm_1m_2}{r^2}`, says: "Newton's law of gravitation", where: R`\(r\) centre to centre, in m`, given: false },
		{ tex: R`g = \frac{GM}{r^2}`, says: "Field strength due to a point mass or outside a sphere", where: R`\(M\) is the mass creating the field`, given: false },
		{ tex: R`\frac{GMm}{r^2} = \frac{mv^2}{r} = mr\omega^2`, says: "Gravity provides the centripetal force", where: R`with \(\omega = 2\pi/T\)`, given: false },
		{ tex: R`\phi = -\frac{GM}{r}`, says: "Gravitational potential", where: R`\(\phi\) in \(\text{J kg}^{-1}\)`, given: true },
		{ tex: R`E_\text{P} = -\frac{GMm}{r}`, says: "Potential energy of two point masses", where: R`\(E_\text{P}\) in J`, given: true },
		{ tex: R`G = 6.67\times10^{-11}`, says: "Gravitational constant", where: R`\(\text{N m}^2\,\text{kg}^{-2}\)`, given: true },
	],

	examples: [
		{
			level: "easy", title: "Lead spheres", marks: 2,
			q: "<p>A 5.0 kg lead sphere and a 0.20 kg lead sphere are placed with their centres 0.15 m apart. Calculate the gravitational force between them.</p>",
			steps: [
				R`${mk("C1")}\(F = \dfrac{Gm_1m_2}{r^2} = \dfrac{6.67\times10^{-11}\times5.0\times0.20}{0.15^2}\).`,
				R`${mk("A1")}\(F = 3.0\times10^{-9}\ \text{N}\).`,
			],
			answer: "3.0 × 10<sup>−9</sup> N",
			note: "Remember to square the separation. It is an easy slip to make with this formula.",
		},
		{
			level: "easy", title: "Standing on another world", marks: 2,
			q: R`<p>A planet has mass \(4.0\times10^{23}\ \text{kg}\) and radius \(2.9\times10^{6}\ \text{m}\). Calculate the gravitational field strength at its surface.</p>`,
			steps: [
				R`${mk("C1")}\(g = \dfrac{GM}{r^2} = \dfrac{6.67\times10^{-11}\times4.0\times10^{23}}{(2.9\times10^{6})^2}\).`,
				R`${mk("A1")}\(g = 3.2\ \text{N kg}^{-1}\).`,
			],
			answer: "3.2 N kg<sup>−1</sup>",
		},
		{
			level: "standard", title: "Weight far above the Earth", marks: 4,
			q: "<p>A space probe of mass 250 kg is at a height above the Earth's surface equal to twice the Earth's radius. The field strength at the surface is 9.81 N kg<sup>−1</sup>. Calculate the gravitational force on the probe.</p>",
			steps: [
				R`${mk("C1")}Distance from the centre: \(r = R + 2R = 3R\).`,
				R`${mk("C1")}\(g \propto \dfrac{1}{r^2}\), so \(g = \dfrac{9.81}{3^2}\).`,
				R`${mk("C1")}\(g = 1.09\ \text{N kg}^{-1}\).`,
				R`${mk("A1")}\(F = mg = 250\times1.09 = 273\ \text{N}\).`,
			],
			answer: "270 N (2 s.f.)",
			note: "Ratios save time. You never needed the mass or the radius of the Earth.",
		},
		{
			level: "standard", title: "Height of a geostationary orbit", marks: 5,
			q: R`<p>The Earth has mass \(5.97\times10^{24}\ \text{kg}\) and radius \(6.37\times10^{6}\ \text{m}\). Calculate the height above the surface of a geostationary satellite.</p>`,
			steps: [
				R`${mk("C1")}Gravitational force provides the centripetal force: \(\dfrac{GMm}{r^2} = mr\left(\dfrac{2\pi}{T}\right)^2\).`,
				R`${mk("C1")}\(r^3 = \dfrac{GMT^2}{4\pi^2}\) with \(T = 24\times3600 = 86\,400\ \text{s}\).`,
				R`${mk("C1")}\(r^3 = \dfrac{6.67\times10^{-11}\times5.97\times10^{24}\times86\,400^2}{4\pi^2} = 7.53\times10^{22}\ \text{m}^3\).`,
				R`${mk("C1")}Cube root: \(r = 4.22\times10^{7}\ \text{m}\).`,
				R`${mk("A1")}Height \(= 4.22\times10^{7} - 6.37\times10^{6} = 3.6\times10^{7}\ \text{m}\).`,
			],
			answer: "3.6 × 10<sup>7</sup> m",
			note: "Two classic slips: taking a square root instead of a cube root, and stopping at the radius when the question asks for the height.",
		},
		{
			level: "standard", title: "Potential at the surface", marks: 5,
			q: R`<p>A planet has mass \(4.9\times10^{24}\ \text{kg}\) and radius \(6.1\times10^{6}\ \text{m}\). (a) Calculate the gravitational potential at its surface, with its unit. (b) Determine the minimum energy needed to move an 800 kg probe from the surface to infinity.</p>`,
			steps: [
				R`${mk("C1")}(a) \(\phi = -\dfrac{GM}{r} = -\dfrac{6.67\times10^{-11}\times4.9\times10^{24}}{6.1\times10^{6}}\).`,
				R`${mk("A1 B1")}\(\phi = -5.36\times10^{7}\ \text{J kg}^{-1}\).`,
				R`${mk("C1")}(b) The potential must rise from \(-5.36\times10^{7}\) to zero, so \(\Delta E_\text{P} = m\Delta\phi = 800\times5.36\times10^{7}\).`,
				R`${mk("A1")}\(\Delta E_\text{P} = 4.3\times10^{10}\ \text{J}\).`,
			],
			answer: "(a) −5.4 × 10<sup>7</sup> J kg<sup>−1</sup> (b) 4.3 × 10<sup>10</sup> J",
			note: "The minus sign in (a) is part of the answer. The energy in (b) is positive because energy must be supplied.",
		},
		{
			level: "hard", title: "Moving a satellite to a higher orbit", marks: 7,
			q: R`<p>A satellite of mass 450 kg moves from a circular orbit of radius \(7.0\times10^{6}\ \text{m}\) to one of radius \(9.0\times10^{6}\ \text{m}\) around the Earth (mass \(5.97\times10^{24}\ \text{kg}\)). Calculate (a) the increase in gravitational potential energy, (b) the change in kinetic energy and (c) the energy that must be supplied.</p>`,
			steps: [
				R`${mk("C1")}(a) \(\Delta E_\text{P} = GMm\left(\dfrac{1}{r_1}-\dfrac{1}{r_2}\right)\) with \(GMm = 1.79\times10^{17}\ \text{J m}\).`,
				R`${mk("A1")}\(\Delta E_\text{P} = 1.79\times10^{17}\times3.17\times10^{-8} = 5.69\times10^{9}\ \text{J}\).`,
				R`${mk("C1")}(b) In orbit \(\dfrac{GMm}{r^2} = \dfrac{mv^2}{r}\), so \(E_\text{K} = \tfrac12 mv^2 = \dfrac{GMm}{2r}\).`,
				R`${mk("C1")}\(E_\text{K}\) falls from \(1.28\times10^{10}\ \text{J}\) to \(9.95\times10^{9}\ \text{J}\).`,
				R`${mk("A1")}Change \(= -2.84\times10^{9}\ \text{J}\) (a decrease).`,
				R`${mk("C1 A1")}(c) Energy supplied \(= 5.69\times10^{9} - 2.84\times10^{9} = 2.84\times10^{9}\ \text{J}\) (from unrounded values).`,
			],
			answer: "(a) 5.7 × 10<sup>9</sup> J (b) −2.8 × 10<sup>9</sup> J (c) 2.8 × 10<sup>9</sup> J",
			note: "The loss of kinetic energy pays for half of the climb. The rockets supply the other half.",
		},
		{
			level: "hard", title: "Where the field is zero", marks: 6,
			q: `<p>Two stars of mass 4<i>M</i> and <i>M</i> have their centres a distance <i>d</i> = 9.0 × 10<sup>10</sup> m apart, where <i>M</i> = 2.0 × 10<sup>30</sup> kg. At point P, on the line between them, the resultant gravitational field is zero.</p>${fig(neutral, "Not to scale.", 60)}<p>Calculate (a) the distance <i>x</i> of P from the larger star and (b) the gravitational potential at P.</p>`,
			steps: [
				R`${mk("C1")}(a) At P the two fields are equal in size and opposite in direction: \(\dfrac{G(4M)}{x^2} = \dfrac{GM}{(d-x)^2}\).`,
				R`${mk("C1")}Cancel and take square roots: \(\dfrac{2}{x} = \dfrac{1}{d-x}\), so \(2(d-x) = x\).`,
				R`${mk("A1")}\(x = \tfrac23 d = 6.0\times10^{10}\ \text{m}\).`,
				R`${mk("C1")}(b) Potential is a scalar, so add: \(\phi = -G\left(\dfrac{4M}{x} + \dfrac{M}{d-x}\right)\).`,
				R`${mk("C1")}\(\phi = -6.67\times10^{-11}\left(\dfrac{8.0\times10^{30}}{6.0\times10^{10}} + \dfrac{2.0\times10^{30}}{3.0\times10^{10}}\right)\).`,
				R`${mk("A1")}\(\phi = -1.3\times10^{10}\ \text{J kg}^{-1}\).`,
			],
			answer: "(a) 6.0 × 10<sup>10</sup> m (b) −1.3 × 10<sup>10</sup> J kg<sup>−1</sup>",
			note: "Zero field does not mean zero potential. Fields can cancel because they have direction. Gravitational potentials are all negative, so they never do.",
		},
		{
			level: "hard", title: "Weighing a planet from its moons", marks: 6,
			q: R`<p>Several moons move in circular orbits around a planet. (a) Show that a graph of \(T^2\) against \(r^3\), where \(T\) is the period and \(r\) the orbital radius, is a straight line through the origin. (b) The gradient of the graph is \(3.1\times10^{-16}\ \text{s}^2\,\text{m}^{-3}\). Calculate the mass of the planet.</p>`,
			steps: [
				R`${mk("C1")}(a) The gravitational force provides the centripetal force: \(\dfrac{GMm}{r^2} = mr\omega^2\).`,
				R`${mk("C1")}Use \(\omega = \dfrac{2\pi}{T}\): \(\dfrac{GM}{r^3} = \dfrac{4\pi^2}{T^2}\).`,
				R`${mk("A1")}\(T^2 = \left(\dfrac{4\pi^2}{GM}\right)r^3\). The bracket is constant, so this has the form \(y = mx\): a straight line through the origin.`,
				R`${mk("C1")}(b) Gradient \(= \dfrac{4\pi^2}{GM}\).`,
				R`${mk("C1")}\(M = \dfrac{4\pi^2}{6.67\times10^{-11}\times3.1\times10^{-16}}\).`,
				R`${mk("A1")}\(M = 1.9\times10^{27}\ \text{kg}\).`,
			],
			answer: "(b) 1.9 × 10<sup>27</sup> kg",
			note: "This is about the mass of Jupiter.",
		},
		{
			level: "critical", title: "Launched from an airless planet", marks: 8,
			q: R`<p>A planet with no atmosphere has mass \(3.3\times10^{23}\ \text{kg}\) and radius \(2.44\times10^{6}\ \text{m}\). (a) Show that an object launched from the surface needs a speed of about 4.2 km s<sup>−1</sup> to escape completely. (b) An object is launched vertically at 3.0 km s<sup>−1</sup>. Calculate the maximum height it reaches above the surface. (c) State why \(mg\Delta h\) cannot be used in (b).</p>`,
			steps: [
				R`${mk("C1")}(a) To just reach infinity, total energy is zero: \(\tfrac12 mv^2 - \dfrac{GMm}{R} = 0\).`,
				R`${mk("A1")}\(v = \sqrt{\dfrac{2GM}{R}} = \sqrt{\dfrac{2\times6.67\times10^{-11}\times3.3\times10^{23}}{2.44\times10^{6}}} = 4.25\times10^{3}\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(b) Loss of kinetic energy = gain in potential energy: \(\tfrac12 v^2 = GM\left(\dfrac1R - \dfrac1r\right)\).`,
				R`${mk("C1")}\(\dfrac1r = \dfrac{1}{2.44\times10^{6}} - \dfrac{\tfrac12(3.0\times10^{3})^2}{2.20\times10^{13}}\).`,
				R`${mk("C1")}\(\dfrac1r = 4.098\times10^{-7} - 2.044\times10^{-7} = 2.054\times10^{-7}\ \text{m}^{-1}\).`,
				R`${mk("C1")}\(r = 4.87\times10^{6}\ \text{m}\).`,
				R`${mk("A1")}Height \(= 4.87\times10^{6} - 2.44\times10^{6} = 2.4\times10^{6}\ \text{m}\).`,
				R`${mk("B1")}(c) The height is similar to the radius of the planet, so \(g\) is not constant during the motion.`,
			],
			answer: "(b) 2.4 × 10<sup>6</sup> m (c) <i>g</i> changes significantly over this height",
			note: R`Using \(mg\Delta h\) would give \(1.2\times10^{6}\ \text{m}\), half the true height.`,
		},
		{
			level: "critical", title: "Twin stars", marks: 6,
			q: `<p>Two stars, each of mass 3.0 × 10<sup>30</sup> kg, orbit their common centre in the same circle. They are always on opposite sides, a distance <i>d</i> = 2.0 × 10<sup>11</sup> m apart.</p>${fig(binary, "Each star orbits the midpoint.", 40)}<p>Calculate the period of the motion, in days.</p>`,
			steps: [
				R`${mk("C1")}The force depends on the full separation: \(F = \dfrac{GM^2}{d^2}\).`,
				R`${mk("C1")}The radius of the orbit is only half of it: \(r = \dfrac d2\).`,
				R`${mk("C1")}\(\dfrac{GM^2}{d^2} = M\,\dfrac d2\,\omega^2\), so \(\omega^2 = \dfrac{2GM}{d^3}\).`,
				R`${mk("C1")}\(\omega^2 = \dfrac{2\times6.67\times10^{-11}\times3.0\times10^{30}}{(2.0\times10^{11})^3} = 5.0\times10^{-14}\ \text{rad}^2\,\text{s}^{-2}\).`,
				R`${mk("C1")}\(T = \dfrac{2\pi}{\omega} = \dfrac{2\pi}{2.24\times10^{-7}} = 2.81\times10^{7}\ \text{s}\).`,
				R`${mk("A1")}\(T = \dfrac{2.81\times10^{7}}{86\,400} = 325\ \text{days}\).`,
			],
			answer: "About 330 days (2 s.f.)",
			note: "The memorised formula for <i>T</i><sup>2</sup> does not work here, because the distance in the force and the radius of the circle are different. Start from the forces and you cannot go wrong.",
		},
	],

	exam: {
		intro: "<p>Gravitation is one of the regular topics in Paper 4. Questions open with a definition or a statement of Newton's law, then move to an orbit or a planet. They connect easily to other topics: electric fields (same shape of equations), escape of gas molecules (topic 15) and stars (topic 25).</p>",
		patterns: [
			["Define gravitational field or potential; state Newton's law", "Learn the exact words. Potential and Newton's law are worth two marks each, so there are two ideas to include."],
			[R`Derive \(g = GM/r^2\) or a relation between \(T\) and \(r\)`, "Start from <i>F</i>, show every step, and say what each new symbol means."],
			["Satellite or moon in a circular orbit", R`\(GMm/r^2\) equals \(mr\omega^2\) or \(mv^2/r\). Find <i>r</i> from <i>R</i> + <i>h</i> first.`],
			["Is this orbit geostationary? Why or why not?", "Check the period, the direction and the plane of the orbit."],
			["Sketch <i>g</i> or <i>φ</i> against distance", "Mark exact points: at 2<i>R</i> field is ¼ and potential is ½. Keep the potential negative."],
			["Energy change when moving between two points", R`\(GMm(1/r_1 - 1/r_2)\). Distances from the centre.`],
			["Find a mass from a graph", R`Rearrange into \(y = mx + c\) and identify the gradient.`],
		],
		wording: [
			["Define gravitational field", "Force per unit mass."],
			["State what a field line shows", "The direction of the force acting on a (test) mass placed at that point."],
			["Define gravitational potential at a point", "Work done per unit mass in bringing a (small test) mass from infinity to the point."],
			["Explain why the potential is negative", "Potential is zero at infinity. The gravitational force is attractive, so work must be done on a mass to move it to infinity."],
			["Explain why the orbit is circular", "The gravitational force is perpendicular to the direction of motion and provides the centripetal acceleration."],
			["Explain why field lines near the surface are parallel", "The change in height is negligible compared with the radius of the Earth, so the field is approximately uniform."],
		],
		mistakes: [
			"Using height above the surface instead of distance from the centre.",
			"Defining potential as “work done in moving a mass from infinity” without <b>per unit mass</b>.",
			"Losing the minus sign in potential or potential energy, or saying that −5 is greater than −3.",
			R`Mixing up \(1/r\) and \(1/r^2\). Potential has \(1/r\), force and field have \(1/r^2\).`,
			"Saying there is no gravity in orbit. Gravity is the only force acting.",
			"Stating Newton's law without “product of the masses” or without “square of the separation”.",
		],
	},

	practice: [
		{ level: "easy", q: R`Use \(F = Gm_1m_2/r^2\) to find the SI base units of \(G\).`, a: R`\(\text{kg m s}^{-2}\times\text{m}^2/\text{kg}^2 = \text{m}^3\,\text{kg}^{-1}\,\text{s}^{-2}\)` },
		{ level: "easy", q: "Two asteroids attract each other with a force <i>F</i>. Their separation is tripled. State the new force.", a: R`\(F/9\)` },
		{ level: "standard", q: R`A space station orbits \(4.0\times10^{5}\ \text{m}\) above the Earth's surface (mass \(5.97\times10^{24}\ \text{kg}\), radius \(6.37\times10^{6}\ \text{m}\)). Calculate its speed.`, a: R`\(r = 6.77\times10^{6}\ \text{m}\); \(v = \sqrt{GM/r} = 7.7\times10^{3}\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "Calculate the percentage decrease in <i>g</i> between the Earth's surface and an aircraft at a height of 10 km. Comment on your answer.", a: R`\(1-(6370/6380)^2 = 0.31\%\). Height is small compared with the Earth's radius, so \(g\) is approximately constant` },
		{ level: "standard", q: R`The potential at a distance \(r\) from a point mass is \(-2.5\times10^{7}\ \text{J kg}^{-1}\). Calculate the potential at distance \(2.5r\).`, a: R`\(\phi\propto 1/r\), so \(-2.5\times10^{7}/2.5 = -1.0\times10^{7}\ \text{J kg}^{-1}\)` },
		{ level: "hard", q: "A planet has the same mean density as the Earth but twice the radius. Determine the field strength at its surface.", a: R`\(M = \tfrac43\pi R^3\rho\), so \(g = GM/R^2 = \tfrac43\pi G\rho R \propto R\). It doubles: \(19.6\ \text{N kg}^{-1}\)` },
		{ level: "hard", q: R`A geostationary orbit has radius \(4.22\times10^{7}\ \text{m}\). Use \(T^2\propto r^3\) to find the radius of an Earth orbit with a period of 6.0 hours.`, a: R`\(r = 4.22\times10^{7}\times(6.0/24)^{2/3} = 1.7\times10^{7}\ \text{m}\)` },
		{ level: "critical", q: R`A meteoroid starts from rest at a very great distance and falls to the Moon (mass \(7.35\times10^{22}\ \text{kg}\), radius \(1.74\times10^{6}\ \text{m}\)). Ignoring other bodies, calculate its impact speed.`, a: R`\(\tfrac12v^2 = GM/R\), so \(v = \sqrt{2GM/R} = 2.4\times10^{3}\ \text{m s}^{-1}\)` },
		{ level: "critical", q: "A satellite in a low orbit experiences a tiny amount of air resistance. Its orbit slowly shrinks, and its speed <b>increases</b>. Explain this using ideas about energy.", a: R`Drag does negative work, so the total energy \(-GMm/2r\) falls (becomes more negative) and \(r\) decreases. Since \(v = \sqrt{GM/r}\), the speed rises. The loss of potential energy is twice the gain in kinetic energy; the rest is transferred to thermal energy` },
	],

	recap: [
		"Gravitational field is force per unit mass. Lines point towards the mass; radial round a planet, uniform near the ground.",
		R`\(F = Gm_1m_2/r^2\) and \(g = GM/r^2\), with \(r\) measured from the centre.`,
		R`Orbits: gravity is the centripetal force. \(v^2 = GM/r\) and \(T^2 = 4\pi^2r^3/GM\). The satellite's mass cancels.`,
		"Geostationary: 24 hours, west to east, above the Equator.",
		R`Potential is work done per unit mass from infinity: \(\phi = -GM/r\), always negative, a scalar.`,
		R`\(E_\text{P} = -GMm/r\). Subtract the two values to find the energy needed to move between orbits.`,
	],

	checks: [
		["tower pct", (100 / 6.37e6) * 100, 0.0016, 0.03], ["tower g pct", (200 / 6.37e6) * 100, 0.003, 0.06], ["people", G * 3600, 2.4e-7], ["2M 2R", 9.81 / 2, 4.9], ["g ISS", GM / 6.77e6 ** 2, 8.7], ["escape Earth", Math.sqrt((2 * GM) / RE) / 1000, 11, 0.02],
		["Ex1", (G * 5 * 0.2) / 0.15 ** 2, 3.0e-9, 0.015], ["Ex2", (G * 4e23) / 2.9e6 ** 2, 3.2, 0.011], ["Ex3 g", 9.81 / 9, 1.09], ["Ex3 F", (250 * 9.81) / 9, 273],
		["Ex4 r3", rGeo ** 3, 7.53e22], ["Ex4 r", rGeo, 4.22e7], ["Ex4 h", rGeo - RE, 3.6e7],
		["Ex5 phi", (G * 4.9e24) / 6.1e6, 5.36e7], ["Ex5 E", (800 * G * 4.9e24) / 6.1e6, 4.3e10],
		["Ex6 GMm", GMm, 1.79e17], ["Ex6 1/r", 1 / 7e6 - 1 / 9e6, 3.17e-8], ["Ex6 dEp", GMm * (1 / 7e6 - 1 / 9e6), 5.7e9], ["Ex6 K1", GMm / 14e6, 1.28e10], ["Ex6 K2", GMm / 18e6, 9.95e9], ["Ex6 dK", GMm / 14e6 - GMm / 18e6, 2.8e9, 0.02], ["Ex6 supply", (GMm / 2) * (1 / 7e6 - 1 / 9e6), 2.8e9, 0.02],
		["Ex7 x", (2 / 3) * 9e10, 6e10], ["Ex7 fields", (4 / 36) / (1 / 9), 1], ["Ex7 phi", G * (8e30 / 6e10 + 2e30 / 3e10), 1.3e10, 0.03],
		["Ex8", (4 * Math.PI ** 2) / (G * 3.1e-16), 1.9e27],
		["Ex9 v", Math.sqrt((2 * GMx) / Rx), 4.25e3], ["Ex9 GM", GMx, 2.2e13], ["Ex9 1/r", 1 / Rx - 4.5e6 / GMx, 2.054e-7], ["Ex9 r", 1 / (1 / Rx - 4.5e6 / GMx), 4.87e6], ["Ex9 h", 1 / (1 / Rx - 4.5e6 / GMx) - Rx, 2.4e6, 0.02], ["Ex9 naive", 4.5e6 / (GMx / Rx ** 2), 1.2e6, 0.02],
		["Ex10 w2", wB ** 2, 5.0e-14], ["Ex10 w", wB, 2.24e-7], ["Ex10 T", (2 * Math.PI) / wB, 2.81e7], ["Ex10 days", (2 * Math.PI) / wB / 86400, 325],
		["P3", Math.sqrt(GM / 6.77e6), 7.7e3], ["P4", (1 - (6370 / 6380) ** 2) * 100, 0.31, 0.02], ["P5", 2.5e7 / 2.5, 1e7], ["P6", 2 * 9.81, 19.6], ["P7", 4.22e7 * 0.25 ** (2 / 3), 1.7e7, 0.02], ["P8", Math.sqrt((2 * G * 7.35e22) / 1.74e6), 2.4e3, 0.012],
	],
};
