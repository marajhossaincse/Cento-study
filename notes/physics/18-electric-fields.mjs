import { arc, arrow, C, circle, curve, def, derive, dim, dot, fig, figs, key, law, line, M, midArrow, mk, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const k = 8.99e9;
const e = 1.6e-19;
const me = 9.11e-31;
const mp = 1.67e-27;

// ---------- figures ----------

// Field lines traced from Coulomb's law. charges: [{x, y, q}] in SVG coordinates.
const trace = (charges, x, y, sign, box) => {
	const pts = [[x, y]];
	for (let i = 0; i < 4000; i++) {
		let ex = 0;
		let ey = 0;
		for (const c of charges) {
			const dx = x - c.x;
			const dy = y - c.y;
			const r3 = Math.hypot(dx, dy) ** 3;
			ex += (c.q * dx) / r3;
			ey += (c.q * dy) / r3;
		}
		const m = Math.hypot(ex, ey);
		x += (sign * 1.5 * ex) / m;
		y += (sign * 1.5 * ey) / m;
		if (x < box[0] || x > box[2] || y < box[1] || y > box[3] || charges.some((c) => c.q * sign < 0 && Math.hypot(x - c.x, y - c.y) < 11)) {
			break;
		}
		pts.push([x, y]);
	}
	return pts;
};
const lines = (charges, from, n, box, { offset = 0, c = C.blue, at = 0.45 } = {}) => {
	const src = charges[from];
	const sign = Math.sign(src.q);
	return Array.from({ length: n }, (_, i) => {
		const a = offset + (i * 2 * Math.PI) / n;
		const pts = trace(charges, src.x + 11 * Math.cos(a), src.y + 11 * Math.sin(a), sign, box);
		const j = Math.max(3, Math.min(pts.length - 1, Math.floor(Math.min(pts.length * at, 34))));
		const [p, q] = sign > 0 ? [pts[j - 3], pts[j]] : [pts[j], pts[j - 3]];
		return poly(pts, { c, w: 1.4 }) + (p && q ? arrow(p[0], p[1], q[0] + (q[0] - p[0]), q[1] + (q[1] - p[1]), { c, w: 1.4, head: 8 }) : "");
	}).join("");
};
const charge = (x, y, sign, r = 11) => circle(x, y, r, { fill: sign > 0 ? C.fillOrange : C.fillBlue, c: sign > 0 ? C.orange : C.blue }) + line(x - 5, y, x + 5, y, { c: sign > 0 ? C.orange : C.blue, w: 2 }) + (sign > 0 ? line(x, y - 5, x, y + 5, { c: C.orange, w: 2 }) : "");

const cover = (() => {
	const q = [{ x: 220, y: 100, q: 1 }, { x: 400, y: 100, q: -1 }];
	const box = [20, 6, 600, 194];
	return svg(620, 200, lines(q, 0, 16, box, { offset: Math.PI / 16, c: C.teal }), lines(q, 1, 16, box, { offset: Math.PI / 16, c: C.teal }), charge(220, 100, 1), charge(400, 100, -1));
})();

const single = (s) => svg(340, 180, lines([{ x: 170, y: 90, q: s }], 0, 10, [84, 4, 256, 176], { c: C.ink }), charge(170, 90, s));
const like = (() => {
	const q = [{ x: 110, y: 100, q: 1 }, { x: 230, y: 100, q: 1 }];
	const b = [6, 6, 334, 194];
	return svg(340, 200, lines(q, 0, 12, b, { offset: Math.PI / 12, c: C.ink }), lines(q, 1, 12, b, { offset: Math.PI / 12, c: C.ink }), charge(110, 100, 1), charge(230, 100, 1), line(165, 95, 175, 105, { c: C.purple }), line(165, 105, 175, 95, { c: C.purple }));
})();
const unlike = (() => {
	const q = [{ x: 110, y: 100, q: 1 }, { x: 230, y: 100, q: -1 }];
	const b = [6, 6, 334, 194];
	return svg(340, 200, lines(q, 0, 12, b, { offset: Math.PI / 12, c: C.ink }), lines(q, 1, 12, b, { offset: Math.PI / 12, c: C.ink }), charge(110, 100, 1), charge(230, 100, -1));
})();

const plates = svg(
	400, 210,
	rect(80, 40, 240, 10, { fill: C.fillOrange, c: C.orange }), rect(80, 150, 240, 10, { fill: C.fillBlue, c: C.blue }),
	[0, 1, 2, 3, 4, 5].map((i) => midArrow(95 + i * 42, 50, 95 + i * 42, 150, { w: 1.5 })),
	T(200, 28, "+ + + + + + + +", { c: C.orange }), T(200, 180, "− − − − − − − −", { c: C.blue }), dim(350, 50, 350, 150, R`\Delta d`, { dx: 18, dy: 0 }), M(48, 45, "+V", { c: C.orange }), M(52, 155, "0", { c: C.blue }),
);

const deflect = (() => {
	const yBeam = 100;
	const f = (x) => yBeam - ((x - 90) ** 2) * 0.0011;
	const xe = 290;
	const slope = -2 * 200 * 0.0011;
	return svg(
		460, 210,
		rect(90, 34, 200, 9, { fill: C.fillOrange, c: C.orange }), rect(90, 157, 200, 9, { fill: C.fillBlue, c: C.blue }), T(190, 26, "+ + + + + +", { c: C.orange }), T(190, 184, "− − − − − −", { c: C.blue }),
		arrow(20, yBeam, 86, yBeam, { w: 2 }), M(50, 84, "v"), curve(f, 90, xe, { c: C.purple, w: 2.6 }), arrow(xe, f(xe), xe + 100, f(xe) + slope * 100, { c: C.purple, w: 2.6 }), line(90, yBeam, 400, yBeam, { c: C.light, dash: true }),
		dot(150, f(150), 4.5, C.blue), arrow(150, f(150), 150, f(150) - 34, { c: C.orange }), M(164, 74, "F", { c: C.orange }), T(66, 122, "electron"), T(232, 126, "curve: parabola", { c: C.purple }), T(384, 82, "straight line", { c: C.purple }),
	);
})();

const sphere = svg(
	230, 210,
	Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return arrow(115 + 42 * Math.cos(a), 105 + 42 * Math.sin(a), 115 + 92 * Math.cos(a), 105 + 92 * Math.sin(a), { w: 1.5 }); }),
	circle(115, 105, 41, { fill: C.fillOrange, c: C.orange }), M(115, 97, "+Q"), M(115, 116, "E=0", { size: 13 }),
);
const sphereE = plot({
	w: 320, h: 230, x: [0, 5], y: [0, 1.25], xl: "r", yl: "E", xt: [[1, "R"]],
	curves: [{ pts: [[0, 0.006], [1, 0.006]], c: C.orange }, { f: (r) => 1 / r ** 2, from: 1, to: 4.8, c: C.orange }], lines: [{ from: [1, 0], to: [1, 1] }],
	texts: [{ at: [1.9, 0.62], m: R`E=\dfrac{Q}{4\pi\varepsilon_0r^2}`, a: "start", c: C.orange }],
});
const sphereV = plot({
	w: 320, h: 230, x: [0, 5], y: [0, 1.25], xl: "r", yl: "V", xt: [[1, "R"]],
	curves: [{ pts: [[0, 1], [1, 1]], c: C.blue }, { f: (r) => 1 / r, from: 1, to: 4.8, c: C.blue }], lines: [{ from: [1, 0], to: [1, 1] }],
	texts: [{ at: [2.1, 0.8], m: R`V=\dfrac{Q}{4\pi\varepsilon_0r}`, a: "start", c: C.blue }],
});

const equip = svg(
	260, 230,
	Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 + 0.39; return arrow(130 + 13 * Math.cos(a), 115 + 13 * Math.sin(a), 130 + 104 * Math.cos(a), 115 + 104 * Math.sin(a), { w: 1.2, c: C.grey, head: 8 }); }),
	[24, 32, 48, 96].map((r) => circle(130, 115, r, { c: C.blue, dash: "5 4", w: 1.5 })), charge(130, 115, 1),
);

const vGraph = plot({
	w: 440, h: 290, x: [0, 1], y: [0, 120], xl: R`r\,/\,\text{m}`, yl: R`V\,/\,\text{V}`, xt: [0.2, 0.4, 0.6, 0.8, 1], yt: [20, 40, 60, 80, 100, 120], grid: true,
	curves: [{ f: (r) => 18 / r, from: 0.15, to: 1 }, { f: (r) => 60 - 200 * (r - 0.3), from: 0.05, to: 0.6, c: C.orange, dash: true, w: 1.8 }],
	points: [{ at: [0.3, 60], c: C.orange }], texts: [{ at: [0.36, 70], s: "tangent at 0.30 m", c: C.orange, a: "start" }],
});

const vLine = (() => {
	// V along the line between two equal positive charges a distance 1 apart
	return plot({
		w: 320, h: 240, x: [0, 1], y: [0, 14], xl: "x", yl: "V", xt: [[0.5, R`\tfrac d2`], [1, "d"]],
		curves: [{ f: (x) => 1 / x + 1 / (1 - x), from: 0.08, to: 0.92 }], points: [{ at: [0.5, 4], label: R`E=0`, a: "middle", dx: 0, dy: -16 }],
	});
})();
const vLine2 = plot({
	w: 320, h: 240, x: [0, 1], y: [-12, 12], xl: "x", yl: "V", xt: [[1, "d"]],
	curves: [{ f: (x) => 1 / x - 1 / (1 - x), from: 0.085, to: 0.915 }], points: [{ at: [0.5, 0], label: R`V=0`, dx: 8, dy: -13 }],
});

const twoCharges = svg(
	420, 110,
	line(60, 50, 360, 50, { c: C.grey, w: 1.2 }), charge(60, 50, 1), charge(360, 50, 1), dot(260, 50, 5, C.purple), M(60, 22, R`+4.0\,\mu\text{C}`), M(360, 22, R`+1.0\,\mu\text{C}`), T(260, 34, "P", { c: C.purple }), dim(60, 80, 260, 80, "x", { dy: 13 }), dim(260, 80, 360, 80, R`0.30-x`, { dy: 13 }),
);

const pith = (() => {
	const L = 150;
	const half = 40;
	const h = Math.sqrt(L * L - half * half);
	const x = 170;
	return svg(
		360, 220,
		line(110, 20, 230, 20, { w: 3, c: C.grey }), line(x, 20, x - half, 20 + h), line(x, 20, x + half, 20 + h), line(x, 20, x, 20 + h, { c: C.light, dash: true }), charge(x - half, 20 + h, 1, 9), charge(x + half, 20 + h, 1, 9),
		arrow(x + half + 10, 20 + h, x + half + 62, 20 + h, { c: C.orange }), M(x + half + 76, 20 + h, "F", { c: C.orange }), arrow(x + half, 30 + h, x + half, 30 + h + 36, { c: C.blue }), M(x + half + 22, 52 + h, "mg", { c: C.blue }), arrow(x + half - 2.5, 11 + h, x + half - 14, 11 + h - 42, { c: C.teal }), M(x + half + 12, h - 24, "T", { c: C.teal }),
		M(x - half - 34, 90, R`0.50\,\text{m}`), arc(x, 20, 46, 270, 285, R`\theta`, { gap: 14 }), dim(x - half, 48 + h, x + half - 8, 48 + h, R`6.0\,\text{cm}`, { dy: 13, dx: -14 }),
	);
})();

const qg = [["Force between two points", R`\(F=\dfrac{Gm_1m_2}{r^2}\)`, R`\(F=\dfrac{Q_1Q_2}{4\pi\varepsilon_0r^2}\)`], ["Field strength", R`\(g=\dfrac{GM}{r^2}\)`, R`\(E=\dfrac{Q}{4\pi\varepsilon_0r^2}\)`], ["Potential", R`\(\phi=-\dfrac{GM}{r}\)`, R`\(V=\dfrac{Q}{4\pi\varepsilon_0r}\)`], ["Direction of force", "always attractive", "attractive or repulsive"], ["Sign of potential", "always negative", "same sign as the charge"], ["Acts on", "mass", "charge"]];

const E7 = 180 / 0.02;
const a7 = (e * E7) / me;
const t7 = 0.05 / 3e7;

export default {
	num: 18,
	code: "A2",
	name: "Electric fields",
	papers: "Paper 4",
	hook: "The force that holds atoms together, steers electron beams and makes a balloon stick to a wall, described with one law and one powerful idea: potential.",
	cover,
	learn: [
		"define electric field and electric potential in words that earn both marks",
		"draw field lines for point charges, spheres and parallel plates",
		"use the uniform field between plates to find forces and paths",
		"use Coulomb's law and the field and potential of a point charge",
		"link field strength to the gradient of a potential graph",
		"calculate the potential energy of two charges and use energy conservation",
	],
	need: ["Gravitational fields (topic 13): the ideas are almost the same", "Projectile motion (topic 2) for beams between plates", R`Standard form: \(\mu\) is \(10^{-6}\), n is \(10^{-9}\), p is \(10^{-12}\)`],

	body: R`
<h2>Fields and field lines</h2>
<p>Rub a balloon on your hair and it picks up scraps of paper without touching them. There is a <b>field of force</b> around the charged balloon: a region where a charge feels a force. Gravitational fields act on mass. Electric fields act on charge.</p>
${def("Electric field (strength) at a point", "<p>The <b>force per unit positive charge</b> acting on a small stationary test charge placed at that point.</p>")}
\[ E = \frac{F}{q} \qquad\text{so}\qquad F = qE \]
<p>The unit is \(\text{N C}^{-1}\), which is the same as \(\text{V m}^{-1}\). Electric field is a vector. Its direction is the way a <b>positive</b> charge would be pushed, so electrons are pushed the opposite way.</p>
<h3>Rules for drawing field lines</h3>
<ul>
<li>Arrows go from positive to negative.</li>
<li>Closer lines mean a stronger field.</li>
<li>Lines never cross, because the field has only one direction at each point.</li>
<li>Lines meet a conducting surface at right angles.</li>
</ul>
${figs([[single(1), "Positive point charge: radially outwards."], [single(-1), "Negative point charge: radially inwards."]])}
${figs([[unlike, "Opposite charges."], [like, "Equal positive charges. At the cross, midway between them, the field is zero."]])}
${trap("Forgetting “positive”", "<p>“Force per unit charge” earns one mark out of two when two are offered. The word <b>positive</b> fixes the direction of the field, so it carries its own mark.</p>")}

<h2>Uniform fields between plates</h2>
<p>Connect two parallel metal plates to a supply. Between them the field lines are <b>straight, parallel and equally spaced</b>: the field is <b>uniform</b>, with the same strength and direction everywhere in the gap.</p>
${fig(plates, "The uniform field between charged parallel plates points from the higher potential to the lower.", 54)}
\[ E = \frac{\Delta V}{\Delta d} \]
${derive("Where this comes from", [
	R`Moving a charge \(q\) across the gap, the constant force does work \(W = F\,\Delta d = qE\,\Delta d\).`,
	R`From the definition of potential difference, the same work is \(W = q\,\Delta V\).`,
	R`Equate them: \(qE\,\Delta d = q\,\Delta V\), so \(E = \Delta V/\Delta d\).`,
])}
<h3>Charges moving in a uniform field</h3>
<p>The force \(qE\) is constant, so the acceleration is constant. That means you already know the mathematics.</p>
${table(
	["Charge starts…", "What happens", "Tool"],
	[
		["at rest, or moving along the field", R`speeds up or slows down in a straight line`, R`\(a = qE/m\), or energy: \(q\,\Delta V = \tfrac12mv^2\)`],
		["moving at right angles to the field", "follows a parabola, like a projectile", "constant velocity along the plates, constant acceleration across them"],
	],
)}
${fig(deflect, "An electron entering at right angles to the field curves towards the positive plate. Outside the plates there is no field, so it travels in a straight line.", 66)}
${trap("Drawing the beam", "<p>The path must be a smooth curve <b>inside</b> the plates and a <b>straight line</b> after them, with no kink where they join. The curve must start at the edge of the plates, not before.</p>")}
${quick(R`Two plates 5.0 mm apart have a potential difference of 350 V. What force acts on an electron between them?`, R`\(E = 350/0.0050 = 7.0\times10^4\ \text{V m}^{-1}\); \(F = 1.60\times10^{-19}\times7.0\times10^4 = 1.1\times10^{-14}\ \text{N}\), towards the positive plate.`)}

<h2>Coulomb's law</h2>
${law("Coulomb's law", R`<p>The electric force between two <b>point</b> charges is <b>proportional to the product of the charges</b> and <b>inversely proportional to the square of their separation</b>.</p>\[ F = \frac{Q_1Q_2}{4\pi\varepsilon_0r^2} \]`)}
<p>Here \(\varepsilon_0 = 8.85\times10^{-12}\ \text{F m}^{-1}\) is the permittivity of free space. To save typing, the data page also gives \(\dfrac{1}{4\pi\varepsilon_0} = 8.99\times10^9\ \text{m F}^{-1}\). Like charges repel, unlike charges attract, and the two charges always push or pull each other with equal and opposite forces.</p>
${key("Inverse square means steep", "<p>Double the separation and the force falls to a quarter. Treble it and the force falls to a ninth. Halve it and the force is four times as large.</p>")}
<h3>Charged spheres</h3>
<p>For any point <b>outside</b> a charged conducting sphere, you may treat all its charge as a point charge <b>at its centre</b>. So \(r\) is always measured from the centre, not from the surface.</p>
${fig(sphere, "The field outside a charged conducting sphere is radial, as if it came from the centre. Inside the conductor the field is zero.", 34)}

<h2>Field of a point charge</h2>
${derive("Field strength around a charge", [
	R`Place a small positive test charge \(q\) a distance \(r\) from a point charge \(Q\). Coulomb's law gives \(F = \dfrac{Qq}{4\pi\varepsilon_0r^2}\).`,
	R`Field is force per unit positive charge: \(E = F/q\).`,
	R`So \(E = \dfrac{Q}{4\pi\varepsilon_0r^2}\). The test charge has cancelled: the field belongs to \(Q\) alone.`,
])}
<p>When there are several charges, find the field from each one and add them <b>as vectors</b>. Along the line joining two charges, that means add if they point the same way and subtract if they point opposite ways.</p>

<h2>Electric potential</h2>
${story("Hills and valleys", "<p>Think of the area around a positive charge as a hill. To push another positive charge towards it, you have to push uphill, and the closer you get the steeper it becomes. The height of the hill at each point is the <b>potential</b>. The steepness is the <b>field</b>. A negative charge is a pit instead of a hill.</p>")}
${def("Electric potential at a point", "<p>The <b>work done per unit positive charge</b> in bringing a small test charge <b>from infinity to the point</b>.</p>")}
\[ V = \frac{Q}{4\pi\varepsilon_0r} \]
<p>Potential is a <b>scalar</b>, measured in volts (\(\text{J C}^{-1}\)). It is zero at infinity, positive near a positive charge and negative near a negative one. To find the total potential from several charges, just add the numbers, <b>keeping their signs</b>. No components needed.</p>
${figs([[sphereE, R`Field of a charged conducting sphere of radius \(R\): zero inside, then falls as \(1/r^2\).`], [sphereV, R`Potential of the same sphere: constant inside, then falls more gently, as \(1/r\).`]])}
<h3>Field is the negative of the potential gradient</h3>
\[ E = -\frac{\Delta V}{\Delta r} \]
<p>The size of the field is the gradient of a graph of \(V\) against \(r\). The minus sign says that the field points <b>downhill</b>, from high to low potential. For a curved graph, draw a tangent.</p>
${fig(vGraph, R`Potential near a small charged sphere. At \(r = 0.30\ \text{m}\) the tangent has gradient \(-200\ \text{V m}^{-1}\), so \(E = 200\ \text{V m}^{-1}\) outwards.`, 58)}
<p>Points at the same potential form an <b>equipotential</b>. No work is done moving a charge along one, and field lines always cross them at right angles.</p>
${fig(equip, "Equipotentials (dashed) around a positive charge, drawn at equal steps of potential. They crowd together where the field is strong.", 34)}
<h3>Reading a potential graph for two charges</h3>
${figs([[vLine, R`Two equal positive charges a distance \(d\) apart. The gradient is zero midway, so \(E=0\) there. The potential is not zero.`], [vLine2, R`Equal and opposite charges. The potential is zero midway, but the gradient is not, so \(E\neq0\).`]])}
${key("Zero field and zero potential are different things", "<p>For the field between two charges to be zero, the two fields must point in opposite directions, so the charges have the <b>same</b> sign. For the potential to be zero, one must be positive and one negative, so the charges have <b>opposite</b> signs. Both cannot happen at the same point between two charges.</p>")}

<h2>Electric potential energy</h2>
<p>Potential is energy <i>per unit charge</i>. Put a real charge \(q\) at a point where the potential is \(V\) and the pair has potential energy \(E_P = qV\):</p>
\[ E_P = \frac{Qq}{4\pi\varepsilon_0r} \]
<ul>
<li><b>Like charges</b>: \(E_P\) is positive. Let go and they fly apart, turning potential energy into kinetic energy.</li>
<li><b>Unlike charges</b>: \(E_P\) is negative. Energy must be supplied to separate them, which is why it takes energy to ionise an atom.</li>
</ul>
${trap("One r or two?", R`<p>Force and field have \(r^2\). Potential and potential energy have \(r\). Forces belong to pairs of charges, so they need two charges in the formula. Field and potential describe the space around one charge, so they need only one.</p>`)}
${quick(R`How much work is done in moving a \(+2.0\ \text{nC}\) charge from a point at 50 V to a point at 350 V?`, R`\(W = q\,\Delta V = 2.0\times10^{-9}\times300 = 6.0\times10^{-7}\ \text{J}\)`)}

<h2>Electric and gravitational fields side by side</h2>
${table(["", "Gravitational", "Electric"], qg)}
<p>Learn one set and you nearly have the other. The differences are the minus sign and the fact that charges come in two kinds.</p>
`,

	formulas: [
		{ tex: R`F = qE`, says: "Force on a charge in a field", where: R`\(q\) in C, \(E\) in \(\text{N C}^{-1}\)`, given: false },
		{ tex: R`E = \frac{\Delta V}{\Delta d}`, says: "Uniform field between parallel plates", where: R`\(\Delta d\) plate separation in m`, given: false },
		{ tex: R`F = \frac{Q_1Q_2}{4\pi\varepsilon_0r^2}`, says: "Coulomb's law", where: R`\(r\) between centres in m`, given: false },
		{ tex: R`E = \frac{Q}{4\pi\varepsilon_0r^2}`, says: "Field of a point charge", where: "also for points outside a charged sphere", given: false },
		{ tex: R`V = \frac{Q}{4\pi\varepsilon_0r}`, says: "Potential of a point charge", where: R`\(V\) in V; keep the sign of \(Q\)`, given: true },
		{ tex: R`E_P = \frac{Qq}{4\pi\varepsilon_0r}`, says: "Potential energy of two point charges", where: R`\(E_P\) in J; keep both signs`, given: true },
		{ tex: R`E = -\frac{\Delta V}{\Delta r}`, says: "Field is the negative of the potential gradient", where: R`gradient of a \(V\)–\(r\) graph`, given: false },
		{ tex: R`q\,\Delta V = \tfrac12mv^2`, says: "Charge accelerated from rest through a p.d.", where: "energy conservation", given: false },
	],

	examples: [
		{
			level: "easy", title: "Field and force between plates", marks: 4,
			q: "<p>Two parallel plates are 1.5 cm apart with a potential difference of 600 V. Calculate (a) the electric field strength between them and (b) the force on a proton in the gap.</p>",
			steps: [
				R`${mk("C1 A1")}(a) \(E = \dfrac{\Delta V}{\Delta d} = \dfrac{600}{0.015} = 4.0\times10^4\ \text{V m}^{-1}\).`,
				R`${mk("C1 A1")}(b) \(F = qE = 1.60\times10^{-19}\times4.0\times10^4 = 6.4\times10^{-15}\ \text{N}\).`,
			],
			answer: R`(a) 4.0 × 10<sup>4</sup> V m<sup>−1</sup> (b) 6.4 × 10<sup>−15</sup> N towards the negative plate`,
		},
		{
			level: "easy", title: "Coulomb's law", marks: 3,
			q: "<p>Two small spheres carry charges of +3.0 nC and −5.0 nC. Their centres are 4.0 cm apart in a vacuum. Calculate the force between them and state its direction.</p>",
			steps: [
				R`${mk("C1")}\(F = 8.99\times10^9 \times \dfrac{(3.0\times10^{-9})(5.0\times10^{-9})}{(0.040)^2}\).`,
				R`${mk("A1")}\(F = 8.4\times10^{-5}\ \text{N}\).`,
				R`${mk("B1")}The charges have opposite signs, so the force on each is towards the other.`,
			],
			answer: R`8.4 × 10<sup>−5</sup> N, attractive`,
			note: "Use the sizes of the charges for the size of the force, then decide the direction from the signs.",
		},
		{
			level: "standard", title: "A floating oil drop", marks: 4,
			q: "<p>An oil drop of mass 5.0 × 10<sup>−15</sup> kg is held stationary between two horizontal plates 8.0 mm apart. The upper plate is at +820 V and the lower plate is at 0 V. Determine the size and sign of the charge on the drop, and the number of excess electrons.</p>",
			steps: [
				R`${mk("C1")}In equilibrium the electric force equals the weight: \(qE = mg\), with \(E = 820/0.0080 = 1.025\times10^5\ \text{V m}^{-1}\).`,
				R`${mk("A1")}\(q = \dfrac{5.0\times10^{-15}\times9.81}{1.025\times10^5} = 4.8\times10^{-19}\ \text{C}\).`,
				R`${mk("B1")}The force must be upwards, towards the positive plate, so the charge is negative.`,
				R`${mk("A1")}\(\dfrac{4.8\times10^{-19}}{1.60\times10^{-19}} = 3\) electrons.`,
			],
			answer: R`−4.8 × 10<sup>−19</sup> C, 3 electrons`,
			note: "Charge comes in whole multiples of <i>e</i>, so a whole number here is a good sign.",
		},
		{
			level: "standard", title: "A charged dome", marks: 5,
			q: "<p>A metal sphere of radius 0.12 m is charged to a potential of +24 kV. Calculate (a) its charge and (b) the electric field strength at its surface.</p>",
			steps: [
				R`${mk("C1")}(a) Outside a sphere the charge acts as if at the centre, so at the surface \(V = \dfrac{Q}{4\pi\varepsilon_0r}\) with \(r = 0.12\ \text{m}\).`,
				R`${mk("C1 A1")}\(Q = \dfrac{Vr}{8.99\times10^9} = \dfrac{24\times10^3\times0.12}{8.99\times10^9} = 3.2\times10^{-7}\ \text{C}\).`,
				R`${mk("C1 A1")}(b) \(E = \dfrac{Q}{4\pi\varepsilon_0r^2} = \dfrac{V}{r} = \dfrac{24\times10^3}{0.12} = 2.0\times10^5\ \text{V m}^{-1}\).`,
			],
			answer: R`(a) 3.2 × 10<sup>−7</sup> C (b) 2.0 × 10<sup>5</sup> V m<sup>−1</sup>`,
			note: R`\(E = V/r\) works for a point charge or sphere only. It looks like the plate formula but the reasoning is different.`,
		},
		{
			level: "standard", title: "From the potential graph", marks: 5,
			q: R`<p>Use the potential graph in the “Electric potential” section. (a) Determine the charge on the sphere. (b) Determine the field strength at \(r = 0.30\) m from the tangent. (c) Check your answer to (b) with a formula.</p>`,
			steps: [
				R`${mk("C1")}(a) Read a point: \(V = 60\ \text{V}\) at \(r = 0.30\ \text{m}\).`,
				R`${mk("A1")}\(Q = \dfrac{60\times0.30}{8.99\times10^9} = 2.0\times10^{-9}\ \text{C}\).`,
				R`${mk("C1 A1")}(b) The tangent passes through (0.10, 100) and (0.60, 0). Size of gradient \(= \dfrac{100-0}{0.60-0.10} = 200\ \text{V m}^{-1}\).`,
				R`${mk("B1")}(c) \(E = \dfrac{Q}{4\pi\varepsilon_0r^2} = \dfrac{8.99\times10^9\times2.0\times10^{-9}}{0.30^2} = 200\ \text{V m}^{-1}\). They agree.`,
			],
			answer: R`(a) 2.0 nC (b) 200 V m<sup>−1</sup>`,
		},
		{
			level: "hard", title: "Where is the field zero?", marks: 6,
			q: `<p>Point charges of +4.0 μC and +1.0 μC are 0.30 m apart.</p>${fig(twoCharges, "", 56)}<p>(a) Find the point P between them where the resultant field is zero. (b) Calculate the potential at P.</p>`,
			steps: [
				R`${mk("C1")}(a) At P the two fields are equal and opposite: \(\dfrac{4.0}{x^2} = \dfrac{1.0}{(0.30-x)^2}\).`,
				R`${mk("C1")}Take the square root of both sides: \(\dfrac{2.0}{x} = \dfrac{1.0}{0.30-x}\).`,
				R`${mk("A1")}\(2.0(0.30-x) = x\), so \(x = 0.20\ \text{m}\) from the 4.0 μC charge.`,
				R`${mk("C1")}(b) Potential is a scalar, so add: \(V = 8.99\times10^9\left(\dfrac{4.0\times10^{-6}}{0.20} + \dfrac{1.0\times10^{-6}}{0.10}\right)\).`,
				R`${mk("C1 A1")}\(V = 8.99\times10^9\times3.0\times10^{-5} = 2.7\times10^5\ \text{V}\).`,
			],
			answer: R`(a) 0.20 m from the +4.0 μC charge (b) +2.7 × 10<sup>5</sup> V`,
			note: "The field is zero but the potential is large. Taking the square root early avoids a quadratic.",
		},
		{
			level: "hard", title: "Bending an electron beam", marks: 7,
			q: R`<p>An electron travelling at 3.0 × 10<sup>7</sup> m s<sup>−1</sup> enters midway between two horizontal plates, parallel to them. The plates are 5.0 cm long and 2.0 cm apart, with a potential difference of 180 V. Calculate (a) its acceleration between the plates, (b) its sideways displacement as it leaves them and (c) the angle through which it is deflected.</p>`,
			steps: [
				R`${mk("C1")}(a) \(E = 180/0.020 = 9000\ \text{V m}^{-1}\).`,
				R`${mk("A1")}\(a = \dfrac{eE}{m} = \dfrac{1.60\times10^{-19}\times9000}{9.11\times10^{-31}} = 1.58\times10^{15}\ \text{m s}^{-2}\).`,
				R`${mk("C1")}(b) Time between the plates: \(t = \dfrac{0.050}{3.0\times10^7} = 1.67\times10^{-9}\ \text{s}\).`,
				R`${mk("C1 A1")}\(y = \tfrac12at^2 = 2.2\times10^{-3}\ \text{m}\). This is less than 1.0 cm, so it does not hit a plate.`,
				R`${mk("C1")}(c) \(v_y = at = 2.63\times10^6\ \text{m s}^{-1}\).`,
				R`${mk("A1")}\(\tan\theta = \dfrac{2.63\times10^6}{3.0\times10^7}\), so \(\theta = 5.0^\circ\).`,
			],
			answer: R`(a) 1.6 × 10<sup>15</sup> m s<sup>−2</sup> (b) 2.2 mm (c) 5.0°`,
			note: "This is a horizontal projectile with a very large “g”. The electron's weight is far too small to matter.",
		},
		{
			level: "hard", title: "How close can it get?", marks: 5,
			q: R`<p>An α-particle with kinetic energy 5.0 MeV moves directly towards a gold nucleus (proton number 79), which stays at rest. Calculate the distance of closest approach.</p>`,
			steps: [
				R`${mk("C1")}At the closest point the α-particle stops for an instant, so all its kinetic energy has become electric potential energy.`,
				R`${mk("C1")}\(E_K = 5.0\times10^6\times1.60\times10^{-19} = 8.0\times10^{-13}\ \text{J}\).`,
				R`${mk("C1")}Charges are \(2e\) and \(79e\): \(8.0\times10^{-13} = \dfrac{8.99\times10^9\times(2)(79)(1.60\times10^{-19})^2}{r}\).`,
				R`${mk("C1 A1")}\(r = 4.5\times10^{-14}\ \text{m}\).`,
			],
			answer: R`4.5 × 10<sup>−14</sup> m`,
			note: "The α-particle got this close without touching the nucleus, so the radius of a gold nucleus must be less than about 4.5 × 10<sup>−14</sup> m.",
		},
		{
			level: "critical", title: "Two hanging spheres", marks: 7,
			q: `<p>Two identical small spheres, each of mass 2.0 g, hang from the same point on insulating threads 0.50 m long. When given equal charges they come to rest with their centres 6.0 cm apart.</p>${fig(pith, "Not to scale.", 46)}<p>Calculate the charge on each sphere.</p>`,
			steps: [
				R`${mk("B1")}Three forces act on each sphere: weight \(mg\), tension \(T\) and electric repulsion \(F\).`,
				R`${mk("C1")}Angle to the vertical: \(\sin\theta = \dfrac{0.030}{0.50} = 0.060\), so \(\theta = 3.44^\circ\).`,
				R`${mk("C1")}Equilibrium: \(T\sin\theta = F\) and \(T\cos\theta = mg\). Divide: \(F = mg\tan\theta\).`,
				R`${mk("C1")}\(F = 2.0\times10^{-3}\times9.81\times\tan3.44^\circ = 1.18\times10^{-3}\ \text{N}\).`,
				R`${mk("C1")}\(Q^2 = \dfrac{Fr^2}{8.99\times10^9} = \dfrac{1.18\times10^{-3}\times0.060^2}{8.99\times10^9}\).`,
				R`${mk("C1 A1")}\(Q = 2.2\times10^{-8}\ \text{C}\).`,
			],
			answer: R`2.2 × 10<sup>−8</sup> C (22 nC)`,
			note: "The separation for Coulomb's law is the full 6.0 cm. The triangle uses half of it. Mixing these up is the classic slip.",
		},
		{
			level: "critical", title: "Two protons let go", marks: 7,
			q: R`<p>Two protons are held at rest 2.0 × 10<sup>−14</sup> m apart and then released. (a) Calculate their electric potential energy at the start. (b) Calculate the speed of each when they are very far apart. (c) Explain how their speed, acceleration and total momentum change as they separate.</p>`,
			steps: [
				R`${mk("C1 A1")}(a) \(E_P = \dfrac{8.99\times10^9\times(1.60\times10^{-19})^2}{2.0\times10^{-14}} = 1.15\times10^{-14}\ \text{J}\).`,
				R`${mk("C1")}(b) Very far apart \(E_P = 0\), so all of it is kinetic energy, shared equally: \(1.15\times10^{-14} = 2\times\tfrac12mv^2\).`,
				R`${mk("A1")}\(v = \sqrt{\dfrac{1.15\times10^{-14}}{1.67\times10^{-27}}} = 2.6\times10^6\ \text{m s}^{-1}\).`,
				R`${mk("B1")}(c) The force is in the direction of motion, so the speed of each keeps increasing.`,
				R`${mk("B1")}The force decreases as the separation increases, so the acceleration decreases.`,
				R`${mk("B1")}There is no external force, so the total momentum stays zero: the velocities are always equal and opposite.`,
			],
			answer: R`(a) 1.2 × 10<sup>−14</sup> J (b) 2.6 × 10<sup>6</sup> m s<sup>−1</sup> each`,
			note: "The potential energy belongs to the <b>pair</b>. Giving all of it to one proton makes the speed too large by a factor of √2.",
		},
	],

	exam: {
		intro: "<p>Since 2022 this topic has been examined in Paper 4. (The multiple-choice questions counted above come from 2016 to 2021, when uniform fields were part of AS.) A question usually opens with a two-mark definition or law, then uses spheres, point charges or plates. It often links to circular motion, capacitance or magnetic fields.</p>",
		patterns: [
			["Define electric field, or electric potential, at a point", "Two ideas for two marks. Include “positive” and, for potential, “from infinity to the point”."],
			["State Coulomb's law", "Two proportionalities in words: product of charges, and inverse square of separation. A formula alone needs every symbol explained."],
			["Draw field lines", "At least four, with a ruler where straight, evenly spaced, touching the surface at right angles, with arrows."],
			["Draw conclusions from a graph of potential against distance", "Flat sections give radii, the sign gives the sign of charge, zero gradient means zero field."],
			["Find a charge from a graph of E or V against distance", R`Read one point outside the sphere and substitute. Watch cm and the \(10^5\) on the axis.`],
			["Path of a particle between plates", "Curve inside, straight outside, correct direction for its charge."],
			["Electron orbiting a nucleus", R`Put the Coulomb force equal to \(mv^2/r\) or \(mr\omega^2\).`],
		],
		wording: [
			["Define electric field at a point", "Force per unit positive charge."],
			["Define electric potential at a point", "Work done per unit positive charge in moving a charge from infinity to the point."],
			["State Coulomb's law", "The force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation."],
			["State the relationship between field and potential", "The electric field at a point is equal to the negative of the potential gradient at that point."],
			["Explain why the field inside a charged conductor is zero", "If there were a field, the free charges would move until the field was zero."],
			["Describe the motion of two spheres that repel each other", "The force is in the direction of motion, so the speed increases. The force decreases with distance, so the acceleration decreases."],
		],
		mistakes: [
			"Leaving out “positive” in the definitions.",
			"Measuring distance from the surface of a sphere instead of from its centre.",
			R`Squaring \(r\) in potential, or forgetting to square it in force and field.`,
			"Losing the sign of a charge when adding potentials.",
			"Adding fields as if they were scalars when they point in different directions.",
			"Drawing an electron moving in the direction of the field. It goes the other way.",
			"Forgetting to convert mm, cm, nC, μC and pm before substituting.",
		],
	},

	practice: [
		{ level: "easy", q: R`A charge of 6.0 μC experiences a force of 0.030 N in an electric field. Calculate the field strength.`, a: R`\(E = 0.030/6.0\times10^{-6} = 5.0\times10^3\ \text{N C}^{-1}\)` },
		{ level: "easy", q: "The separation of two point charges is increased by a factor of 5. State what happens to the force between them and to their potential energy.", a: "Force falls to 1/25; potential energy falls to 1/5." },
		{ level: "standard", q: R`Calculate the electric potential 0.25 m from a point charge of −8.0 nC.`, a: R`\(V = -8.99\times10^9\times8.0\times10^{-9}/0.25 = -290\ \text{V}\)` },
		{ level: "standard", q: "An electron is accelerated from rest through a potential difference of 500 V. Calculate its final speed.", a: R`\(v = \sqrt{2eV/m} = 1.3\times10^7\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "The electric field strength at the surface of a charged sphere of radius 5.0 cm is 9.0 × 10<sup>4</sup> N C<sup>−1</sup>. Calculate its charge.", a: R`\(Q = Er^2/8.99\times10^9 = 2.5\times10^{-8}\ \text{C}\)` },
		{ level: "hard", q: "Charges of +6.0 nC and −2.0 nC are 0.40 m apart. Find the point between them where the potential is zero.", a: R`\(6.0/x = 2.0/(0.40-x)\), so \(x = 0.30\ \text{m}\) from the +6.0 nC charge` },
		{ level: "hard", q: R`In a simple model of hydrogen, an electron orbits a proton at a radius of 5.3 × 10<sup>−11</sup> m. Calculate its speed.`, a: R`\(e^2/(4\pi\varepsilon_0r^2) = mv^2/r\), so \(v = \sqrt{8.99\times10^9e^2/(mr)} = 2.2\times10^6\ \text{m s}^{-1}\)` },
		{ level: "critical", q: "A proton and an α-particle enter the uniform field between two parallel plates with the same velocity, at right angles to the field. Find the ratio of the sideways displacement of the proton to that of the α-particle as they leave the plates. Take the α-particle's mass as four times the proton's.", a: R`\(y = \tfrac12(qE/m)t^2\) with the same \(E\) and \(t\), so the ratio is \((e/m)/(2e/4m) = 2\)` },
		{ level: "critical", q: "Three charges of +2.0 nC are at three corners of a square of side 0.10 m. Calculate the potential at the empty corner.", a: R`Two are 0.10 m away and one is 0.141 m away: \(V = 8.99\times10^9\times2.0\times10^{-9}\left(\frac{2}{0.10}+\frac{1}{0.141}\right) = 490\ \text{V}\)` },
	],

	recap: [
		"Electric field is force per unit positive charge. Lines run from positive to negative.",
		R`Between plates the field is uniform: \(E = \Delta V/\Delta d\). Charges crossing it follow a parabola.`,
		R`Coulomb's law: \(F = Q_1Q_2/(4\pi\varepsilon_0r^2)\). A charged sphere acts as a point charge at its centre.`,
		"Potential is work done per unit positive charge in bringing a charge from infinity. It is a scalar, with a sign.",
		R`\(E\) is the negative of the potential gradient. Field goes as \(1/r^2\), potential as \(1/r\).`,
		R`Potential energy \(Qq/(4\pi\varepsilon_0r)\): positive for like charges, negative for unlike.`,
	],

	checks: [
		["quick E", 350 / 0.005, 7e4], ["quick F", e * 7e4, 1.1e-14, 0.02], ["quick W", 2e-9 * 300, 6e-7],
		["graph tangent", (k * 2e-9) / 0.3 ** 2, 200],
		["Ex1 E", 600 / 0.015, 4e4], ["Ex1 F", e * 4e4, 6.4e-15],
		["Ex2", (k * 15e-18) / 0.04 ** 2, 8.4e-5],
		["Ex3 q", (5e-15 * 9.81) / (820 / 0.008), 4.8e-19], ["Ex3 n", (5e-15 * 9.81) / (820 / 0.008) / e, 3],
		["Ex4 Q", (24e3 * 0.12) / k, 3.2e-7], ["Ex4 E", 24e3 / 0.12, 2e5],
		["Ex5 Q", (60 * 0.3) / k, 2e-9], ["Ex5 tangent", 100 / 0.5, 200],
		["Ex6 field balance", 4 / 0.2 ** 2 / (1 / 0.1 ** 2), 1], ["Ex6 V", k * (4e-6 / 0.2 + 1e-6 / 0.1), 2.7e5],
		["Ex7 a", a7, 1.58e15], ["Ex7 y", 0.5 * a7 * t7 ** 2, 2.2e-3], ["Ex7 vy", a7 * t7, 2.63e6], ["Ex7 angle", (Math.atan((a7 * t7) / 3e7) * 180) / Math.PI, 5.0],
		["Ex8", (k * 158 * e * e) / 8e-13, 4.5e-14, 0.012],
		["Ex9 angle", (Math.asin(0.06) * 180) / Math.PI, 3.44], ["Ex9 F", 0.002 * 9.81 * Math.tan(Math.asin(0.06)), 1.18e-3], ["Ex9 Q", Math.sqrt((0.002 * 9.81 * Math.tan(Math.asin(0.06)) * 0.06 ** 2) / k), 2.2e-8, 0.015],
		["Ex10 Ep", (k * e * e) / 2e-14, 1.15e-14], ["Ex10 v", Math.sqrt((k * e * e) / 2e-14 / mp), 2.6e6, 0.012],
		["P1", 0.03 / 6e-6, 5e3], ["P3", (-k * 8e-9) / 0.25, -290], ["P4", Math.sqrt((2 * e * 500) / me), 1.3e7, 0.025],
		["P5", (9e4 * 0.05 ** 2) / k, 2.5e-8], ["P6", 6 / 0.3 - 2 / 0.1 + 1, 1], ["P7", Math.sqrt((k * e * e) / (me * 5.3e-11)), 2.2e6, 0.015],
		["P9", k * 2e-9 * (20 + 1 / (0.1 * Math.SQRT2)), 490, 0.012],
	],
};
