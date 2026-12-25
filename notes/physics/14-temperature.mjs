import { arrow, C, circle, comp, def, dot, experiment, fig, figs, key, line, M, mk, path, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const cw = 4180;
const Lf = 3.34e5;
const Lv = 2.26e6;

// ---------- figures ----------

// Heating 1 kg of ice at -20 C to steam at 120 C, energy axis to scale (kJ).
const heatPts = [[0, -20], [42, 0], [376, 0], [794, 100], [3054, 100], [3094, 120]];
const cover = plot({
	w: 620, h: 220, x: [0, 3200], y: [-30, 130], xl: R`\text{energy supplied}\,/\,\text{kJ}`, yl: R`\theta\,/\,^\circ\text{C}`, xt: [1000, 2000, 3000], yt: [[0, "0"], [100, "100"]],
	curves: [{ pts: heatPts, c: C.orange, w: 3 }],
	texts: [{ at: [210, 14], s: "melting", c: C.blue }, { at: [760, 45], s: "water warming", a: "start", c: C.teal }, { at: [1900, 112], s: "boiling: over five times more energy than warming", c: C.purple }],
});

const twoBlocks = svg(
	300, 170,
	rect(30, 45, 110, 80, { fill: C.fillOrange, c: C.orange }), rect(140, 45, 110, 80, { fill: C.fillBlue, c: C.blue }), T(78, 66, "hot"), T(204, 66, "cold"),
	arrow(100, 92, 182, 92, { c: C.purple, w: 4, head: 14 }), T(140, 148, "net energy transfer", { c: C.purple }),
);
const converge = plot({
	w: 320, h: 220, x: [0, 5], y: [0, 100], xl: R`\text{time}`, yl: R`\theta\,/\,^\circ\text{C}`, xt: [], yt: [20, 40, 80],
	curves: [{ f: (t) => 40 + 40 * Math.exp(-1.3 * t), c: C.orange }, { f: (t) => 40 - 20 * Math.exp(-1.3 * t), c: C.blue }], lines: [{ from: [0, 40], to: [5, 40] }],
	texts: [{ at: [1.2, 66], s: "hot block", a: "start", c: C.orange }, { at: [1.1, 20], s: "cold block", a: "start", c: C.blue }, { at: [3.9, 54], s: "thermal" }, { at: [3.9, 46], s: "equilibrium" }],
});

const mini = (yl, f, c) => plot({ w: 210, h: 170, left: 30, x: [0, 5], y: [0, 5], xl: R`\theta`, yl, xt: [], yt: [], curves: [{ f, c }] });
const props = [
	[mini(R`\text{density}`, (x) => 4.2 - 0.25 * x, C.blue), "Density of a liquid: falls as it expands."],
	[mini(R`\text{resistance}`, (x) => 2 + 0.4 * x, C.orange), "Resistance of a metal: rises almost linearly."],
	[mini(R`\text{e.m.f.}`, (x) => 1.25 * x - 0.09 * x * x, C.purple), "E.m.f. of a thermocouple: rises, often along a curve."],
];

const gasLine = plot({
	w: 460, h: 230, x: [-300, 120], y: [0, 5], xl: R`\theta\,/\,^\circ\text{C}`, yl: R`\text{volume}`, xt: [[-273.15, "-273.15"], -200, -100, 100], yt: [],
	curves: [{ f: (x) => (x + 273.15) * 0.0115, from: -60, to: 120 }, { f: (x) => (x + 273.15) * 0.0115, from: -273.15, to: -60, dash: true, c: C.grey, w: 1.8 }, { f: (x) => (x + 273.15) * 0.0075, from: -60, to: 120, c: C.orange }, { f: (x) => (x + 273.15) * 0.0075, from: -273.15, to: -60, dash: true, c: C.grey, w: 1.8 }],
	points: [{ at: [-273.15, 0], c: C.purple }], texts: [{ at: [60, 4.45], s: "gas A", c: C.blue }, { at: [80, 2.2], s: "gas B", c: C.orange }, { at: [-275, 2.5], s: "every gas points", a: "start", c: C.purple }, { at: [-275, 2.1], s: "to the same place", a: "start", c: C.purple }],
});

const scales = (() => {
	const Y = (k) => 190 - k * 0.42;
	const p = [rect(118, Y(400), 16, 400 * 0.42, { fill: C.fillOrange, c: C.grey, r: 6 }), rect(286, Y(400), 16, 400 * 0.42, { fill: C.fillBlue, c: C.grey, r: 6 }), T(126, 14, "kelvin", { b: true }), T(294, 14, "degrees Celsius", { b: true })];
	for (const [k, a, b, s] of [[0, "0", "−273.15", "absolute zero"], [273.15, "273.15", "0", "ice melts"], [373.15, "373.15", "100", "water boils"]]) {
		p.push(line(134, Y(k), 286, Y(k), { c: C.light, w: 1.2 }), T(110, Y(k) + 4, a, { a: "end" }), T(310, Y(k) + 4, b, { a: "start" }), T(210, Y(k) - 5, s, { size: 12, c: C.grey }));
	}
	return svg(420, 205, p);
})();

const blockRig = svg(
	400, 230,
	rect(50, 95, 150, 110, { fill: C.fillGrey, w: 1.6, r: 6 }), rect(64, 109, 122, 82, { fill: C.fillBlue, r: 3 }), rect(92, 70, 10, 96, { fill: C.fillOrange, c: C.orange }), rect(148, 70, 6, 84, { fill: "#fff", w: 1.4, r: 3 }), circle(151, 156, 5, { fill: C.orange, c: C.orange }),
	T(125, 184, "metal block"), T(125, 222, "insulation", { c: C.grey, size: 12 }), T(160, 83, "thermometer", { a: "start" }), T(84, 92, "heater", { a: "end", c: C.orange }),
	line(95, 70, 95, 20), line(95, 20, 260, 20), comp("ammeter", 260, 20, 330, 20), line(330, 20, 370, 20), comp("battery", 370, 20, 370, 130), line(370, 130, 260, 130), line(260, 130, 260, 62), line(260, 62, 99, 62), line(99, 62, 99, 70), comp("voltmeter", 230, 20, 230, 62), dot(230, 20, 2.6), dot(230, 62, 2.6),
);
const cGraph = plot({
	w: 290, h: 220, x: [0, 5], y: [0, 5], xl: R`\text{time}`, yl: R`\theta`, xt: [], yt: [],
	curves: [{ f: (t) => 1 + 0.72 * t, c: C.orange }], texts: [{ at: [0.4, 4.3], m: R`\text{gradient}=\dfrac{P}{mc}`, a: "start" }],
});

const heatCurve = plot({
	w: 470, h: 270, x: [0, 10], y: [0, 10], xl: R`\text{time (constant power)}`, yl: R`\theta`, xt: [], yt: [[3, R`\theta_\text{melt}`], [7.4, R`\theta_\text{boil}`]], left: 58,
	curves: [{ pts: [[0, 1], [1, 3], [2.6, 3], [5, 7.4], [8.6, 7.4], [9.4, 9.2]], c: C.orange, w: 2.8 }],
	texts: [{ at: [0.75, 1.3], s: "solid", a: "start", c: C.blue }, { at: [1.85, 2.3], s: "melting" }, { at: [4.1, 5], s: "liquid", a: "start", c: C.blue }, { at: [6.8, 6.7], s: "boiling" }, { at: [9.3, 8.4], s: "gas", a: "start", c: C.blue }, { at: [6.9, 2.3], s: "Sloping: kinetic energy rises" }, { at: [6.9, 1.4], s: "Flat: potential energy rises" }],
});

const molecules = (() => {
	const cell = (x, pts, r = 7) => [rect(x, 20, 110, 110, { c: C.grey, w: 1.3 }), pts.map(([a, b]) => circle(x + a, 20 + b, r, { fill: C.fillTeal, c: C.teal, w: 1.5 }))];
	const solid = [];
	for (let i = 0; i < 6; i++) {
		for (let j = 0; j < 4; j++) {
			solid.push([14 + i * 16.4, 101 - j * 16]);
		}
	}
	const liquid = [[13, 101], [30, 99], [48, 102], [65, 98], [82, 101], [98, 97], [20, 83], [38, 82], [57, 81], [75, 82], [93, 79], [12, 67], [30, 65], [49, 63], [67, 65], [86, 62], [22, 49], [41, 46], [60, 47], [79, 45], [97, 46]];
	const gas = [[22, 24], [78, 38], [46, 74], [94, 92]];
	return svg(460, 165, cell(20, solid), cell(175, liquid), cell(330, gas), arrow(136, 75, 169, 75, { c: C.orange }), arrow(291, 75, 324, 75, { c: C.orange, w: 3.4, head: 12 }), T(75, 150, "solid"), T(230, 150, "liquid"), T(385, 150, "gas"), M(152, 58, R`L_\text{f}`, { c: C.orange }), M(307, 56, R`L_\text{v}`, { c: C.orange }));
})();

const steamRig = svg(
	340, 235,
	path("M70 70V175H170V70", { w: 2 }), rect(71, 95, 98, 79, { fill: C.fillBlue, c: "none", w: 0 }), rect(108, 40, 9, 110, { fill: C.fillOrange, c: C.orange }), poly([[106, 150], [119, 150], [119, 164], [106, 164]], { close: true, fill: C.orange, c: C.orange }),
	...[82, 134, 152].map((x) => path(`M${x} 88c-6 -8 6 -14 0 -24s6 -14 0 -22`, { c: C.grey, w: 1.3 })),
	rect(50, 178, 140, 34, { fill: C.fillGrey, r: 4 }), rect(92, 186, 56, 18, { fill: "#fff", w: 1.2 }), T(120, 200, "412.6 g", { size: 12 }), T(200, 200, "balance", { a: "start" }), T(180, 140, "boiling water", { a: "start" }), T(124, 30, "electrical heater of known power", { c: C.orange }),
);
const steamGraph = plot({
	w: 290, h: 220, x: [0, 5], y: [0, 5], xl: R`\text{time}`, yl: R`\text{reading on balance}`, xt: [], yt: [],
	curves: [{ f: (t) => 4.2 - 0.6 * t, c: C.blue }], texts: [{ at: [0.5, 0.9], m: R`\text{gradient size}=\dfrac{P}{L_\text{v}}`, a: "start" }],
});

const ex9 = plot({
	w: 460, h: 250, x: [0, 1500], y: [0, 120], xl: R`t\,/\,\text{s}`, yl: R`\theta\,/\,^\circ\text{C}`, xt: [300, 600, 900, 1200, 1500], yt: [20, 40, 60, 80, 100, 120], grid: true,
	curves: [{ pts: [[0, 20], [300, 80], [1200, 80], [1440, 110]], c: C.orange }],
});

// ---------- numbers ----------
const T4 = (0.25 * 385 * 95 + 0.4 * cw * 20) / (0.25 * 385 + 0.4 * cw);
const T7 = (0.3 * cw * 24 - 0.06 * 2100 * 15 - 0.06 * Lf) / (0.36 * cw);
const L8 = (40 * 300) / (5.3e-3);
const T8p = (0.015 * Lv + 0.015 * cw * 100 + 0.5 * cw * 20) / (0.515 * cw);

export default {
	num: 14,
	code: "A2",
	name: "Temperature",
	papers: "Paper 4",
	hook: "What a thermometer really measures, why there is a coldest possible temperature, and why boiling a kettle dry takes so much longer than heating it.",
	cover,
	learn: [
		"explain thermal equilibrium and the direction of energy transfer",
		"describe physical properties that can be used to measure temperature",
		"convert between kelvin and degrees Celsius, and explain absolute zero",
		R`define and use specific heat capacity: \(E = mc\Delta\theta\)`,
		R`define and use specific latent heat of fusion and of vaporisation: \(E = mL\)`,
	],
	need: ["Energy, power and efficiency (topic 5)", "The particle model of solids, liquids and gases", "Electrical power \\(P = VI\\) (topic 9)"],

	body: R`
<h2>Thermal equilibrium</h2>
<p>Pick up a metal spoon and a wooden spoon from the same drawer. The metal feels colder. It is not. Both have been in the drawer for hours and are at exactly the same temperature. Your hand is a poor thermometer: it senses how quickly energy leaves your skin, and metal carries energy away faster.</p>
<p>So what is temperature? It is the quantity that decides <b>which way thermal energy flows</b>. When two objects touch, there is a net transfer of thermal energy from the region of <b>higher</b> temperature to the region of <b>lower</b> temperature.</p>
${figs([
	[twoBlocks, "Two blocks in thermal contact."],
	[converge, "Their temperatures move together until they are equal. The final temperature is not always half-way: it depends on the masses and materials."],
])}
${def("Thermal equilibrium", "<p>Two objects in thermal contact are in thermal equilibrium when they are at the same temperature, so there is <b>no net transfer of thermal energy</b> between them.</p>")}
${key("“Net” matters", "<p>In equilibrium, energy still passes both ways between the particles. The two rates are equal, so the overall transfer is zero. Saying “no energy is transferred” is not quite right. Say “no <b>net</b> transfer of thermal energy”.</p>")}
${trap("Temperature is not energy", "<p>A bath of warm water has far more internal energy than a red-hot pin, but energy flows from the pin to the bath. The direction depends on temperature, not on which object contains more energy.</p>")}

<h2>Measuring temperature</h2>
<p>You cannot see temperature, so you watch something else that changes with it. Any physical property that varies with temperature can, in principle, be made into a thermometer.</p>
${table(
	["Property that varies", "Thermometer", "Good points", "Limits"],
	[
		["Density (volume) of a liquid", "liquid-in-glass", "cheap, simple, no power supply", "slow; takes energy from small objects; limited range"],
		["Volume of a gas at constant pressure", "gas thermometer", "wide range, very accurate", "bulky, slow, awkward to use"],
		["Resistance of a metal", "resistance thermometer", "wide range, accurate, electrical reading", "slower than a thermocouple"],
		["E.m.f. of a thermocouple", "thermocouple", "tiny, fast, very wide range, can touch a small area", "small voltage, not linear"],
	],
)}
<div class="figs">${props.map(([s, c]) => `<figure style="--w:100%">${s}<figcaption>${c}</figcaption></figure>`).join("")}</div>
<p>A useful thermometric property must give a <b>unique value for each temperature</b> over the range you need. If one reading could mean two temperatures, the thermometer is useless. Water is a famous failure: it is densest near 4 °C, so water at 2 °C and at about 6 °C has almost the same density. It also helps if the change is <b>linear</b> and large enough to measure.</p>
<h3>Calibrating with two fixed points</h3>
<p>Suppose a property has the value \(X_0\) at 0 °C and \(X_{100}\) at 100 °C, and we assume it varies linearly. When the reading is \(X\), the temperature is</p>
\[ \theta = \frac{X - X_0}{X_{100} - X_0}\times 100\ ^\circ\text{C} \]
<p>There is no need to memorise this. It is a straight-line graph read by proportion.</p>
${tip("Which thermometer would you choose?", "<p>Match a feature to the job. Rapidly changing temperature, or a very small object: <b>thermocouple</b>, because it has a small heat capacity, so it responds quickly and takes little energy from the object.</p>")}
${quick("Why might a large liquid-in-glass thermometer give a false reading for a few drops of hot water?", "The thermometer takes energy from the drops to warm itself up, so it lowers the temperature it is trying to measure.")}

<h2>The thermodynamic scale and absolute zero</h2>
<p>Two different thermometers agree at 0 °C and 100 °C because we make them agree. In between they can differ slightly, because no two properties vary in exactly the same way. We need a scale that does not rely on mercury, platinum or anything else. That is the <b>thermodynamic temperature scale</b>, measured in <b>kelvin</b>.</p>
${def("Thermodynamic scale", "<p>A temperature scale that does not depend on the property of any particular substance. Its zero is absolute zero.</p>")}
${fig(gasLine, "Volume of two gas samples at constant pressure. Real gases condense before reaching the axis, but the lines all point back to −273.15 °C.", 68)}
${key("Absolute zero", "<p>Zero kelvin (−273.15 °C) is the <b>lowest possible temperature</b>. At this temperature a system has its <b>minimum internal energy</b>, so no more energy can be taken from it. No object can be colder.</p>")}
\[ T\,/\,\text{K} = \theta\,/\,^\circ\text{C} + 273.15 \]
${fig(scales, "The two scales have the same size of step. Only the starting point is different.", 56)}
<p>Because the steps are the same size, a temperature <b>change</b> of 1 K is the same as a change of 1 °C. So \(\Delta T\) and \(\Delta\theta\) are equal, and you must <b>not</b> add 273.15 to a temperature difference.</p>
${trap("No degree sign on kelvin", "<p>Write 300 K, never 300 °K. In most calculations 273 is accurate enough, but if you are asked to state absolute zero in degrees Celsius, write −273.15 °C.</p>")}
${quick("A freezer is at −18 °C and a kitchen is at 22 °C. Give the kitchen temperature in kelvin, and the temperature difference in kelvin.", "295 K (295.15 K). The difference is 40 K.")}

<h2>Specific heat capacity</h2>
${story("The apple pie problem", "<p>Straight from the oven, the pastry is safe to eat but the filling burns your tongue, though both came out at the same temperature. The filling is mostly water, and water holds a great deal of energy for each degree. As it cools in your mouth it has much more energy to hand over.</p>")}
${def("Specific heat capacity", "<p>The (thermal) energy per unit mass required to cause unit change in temperature, with no change of state.</p>")}
\[ c = \frac{E}{m\,\Delta\theta} \qquad\Rightarrow\qquad E = mc\,\Delta\theta \]
<p>The unit is \(\text{J kg}^{-1}\,\text{K}^{-1}\), and \(\text{J kg}^{-1}\,{}^\circ\text{C}^{-1}\) means the same thing. Some approximate values:</p>
${table(
	["Substance", "water", "ice", "aluminium", "copper", "lead"],
	[[R`\(c\) / \(\text{J kg}^{-1}\,\text{K}^{-1}\)`, "4180", "2100", "900", "390", "130"]],
)}
<p>Water's large value is why it is used in radiators and engine cooling, and why coastal cities have milder weather than places far inland.</p>
${experiment("Measuring c of a metal", {
	setup: "A metal block with two holes, wrapped in insulation. One hole holds an electrical heater, the other a thermometer.",
	method: [
		"Measure the mass <i>m</i> of the block with a balance.",
		"Record the starting temperature. Switch on, and record the current <i>I</i> and p.d. <i>V</i>.",
		"Record the temperature at regular time intervals while the block warms.",
		R`Plot temperature \(\theta\) against time \(t\) and find the gradient of the straight section.`,
	],
	analysis: R`Energy supplied in time \(\Delta t\) is \(VI\Delta t = mc\Delta\theta\), so the gradient is \(\dfrac{\Delta\theta}{\Delta t} = \dfrac{VI}{mc}\) and \(c = \dfrac{VI}{m\times\text{gradient}}\).`,
	accuracy: "Energy lost to the surroundings makes the temperature rise too small, so the value of <i>c</i> comes out <b>too large</b>. Insulate the block, and put a little oil in the holes for good thermal contact.",
})}
${figs([
	[blockRig, "The heater supplies energy at a known rate."],
	[cGraph, "A steeper line means a smaller heat capacity."],
])}

<h2>Changes of state and latent heat</h2>
<p>Put a thermometer in a glass of melting ice. It reads 0 °C, and it stays at 0 °C until the last piece has melted, even though energy is flowing in all the time. The energy has not vanished. It is doing a different job.</p>
${fig(heatCurve, "Heating a solid at constant power until it becomes a gas. A shallower slope means a larger specific heat capacity. A longer flat section means a larger latent heat.", 72)}
<p>While a substance changes state, its temperature is constant, so the <b>kinetic energy</b> of its molecules is constant. The energy supplied increases their <b>potential energy</b>, because work must be done against the forces of attraction to separate them.</p>
${def("Specific latent heat", "<p>The (thermal) energy per unit mass required to change the state of a substance at constant temperature.</p><ul><li><b>of fusion</b>, \\(L_\\text{f}\\): between solid and liquid</li><li><b>of vaporisation</b>, \\(L_\\text{v}\\): between liquid and gas</li></ul>")}
\[ E = mL \]
<p>For water, \(L_\text{f} = 3.34\times10^{5}\ \text{J kg}^{-1}\) and \(L_\text{v} = 2.26\times10^{6}\ \text{J kg}^{-1}\): vaporising needs almost seven times as much energy as melting. The same energy is <b>released</b> when steam condenses or water freezes.</p>
<h3>Why is vaporisation so much more expensive?</h3>
${fig(molecules, "Melting barely changes the spacing. Vaporising moves the molecules far apart.", 74)}
${table(
	["", "Fusion (melting)", "Vaporisation (boiling)"],
	[
		["Change in separation", "small", "very large"],
		["Increase in potential energy", "small", "large"],
		["Change in volume", "tiny", "very large"],
		["Work done against the atmosphere", "negligible", "significant"],
		["Kinetic energy of molecules", "unchanged", "unchanged"],
	],
)}
${tip("A three-mark explanation", "<p>“During vaporisation there is a much greater <b>increase in the separation</b> of the molecules than during fusion. So there is a greater <b>increase in potential energy</b>, and more <b>work is done against the atmosphere</b> because the volume increases greatly. The kinetic energy is unchanged in both, so more thermal energy is needed for vaporisation.” Compare the two processes. Describing only one does not answer the question.</p>")}
${experiment("Measuring the latent heat of vaporisation of water", {
	setup: "An electrical heater of known power boils water in a beaker standing on a balance.",
	method: [
		"Bring the water to a steady boil.",
		R`Record the balance reading at regular times for several minutes, and measure the heater power \(P = VI\).`,
		"Plot mass against time. The size of the gradient is the mass vaporised per second.",
		"Repeat with a different heater power.",
	],
	analysis: R`If all the energy went into vaporising, then \(P = \dfrac{\Delta m}{\Delta t}L_\text{v}\). In reality energy is lost at a rate \(h\), so \(P = \dfrac{\Delta m}{\Delta t}L_\text{v} + h\).`,
	accuracy: R`The water is at the same temperature in both runs, so \(h\) is the same. Subtracting the two equations removes it (worked example 8).`,
})}
${figs([
	[steamRig, "The balance shows how much water has boiled away."],
	[steamGraph, "Mass falls steadily during boiling."],
])}

<h2>Mixing problems</h2>
<p>Almost every calculation in this topic is one sentence in disguise:</p>
\[ \text{energy lost by hot things} = \text{energy gained by cold things} \]
<p>This assumes that no energy is transferred to the surroundings. Take it one stage at a time.</p>
${key("List the stages", R`<p>Ice at −15 °C dropped into a warm drink goes through <b>three</b> stages: warm to 0 °C with \(c_\text{ice}\), melt with \(L_\text{f}\), then warm to the final temperature with \(c_\text{water}\). Write one term for each. The drink cools in one stage.</p>`)}
${trap("Losing the third stage", "<p>The March 2026 examiner report describes both slips: forgetting that ice undergoes two separate stages of warming, and using the specific heat capacity of ice for the melted water. Once it has melted, it is water, so use the value for water.</p>")}
${quick("0.20 kg of water at 80 °C is mixed with 0.20 kg of water at 20 °C. What is the final temperature?", "50 °C. Equal masses of the same substance meet half-way.")}
`,

	formulas: [
		{ tex: R`T/\text{K} = \theta/^\circ\text{C} + 273.15`, says: "Converts Celsius to thermodynamic temperature", where: "changes are the same in K and °C", given: false },
		{ tex: R`E = mc\,\Delta\theta`, says: "Energy to change temperature, no change of state", where: R`\(c\) in \(\text{J kg}^{-1}\,\text{K}^{-1}\)`, given: false },
		{ tex: R`E = mL`, says: "Energy to change state at constant temperature", where: R`\(L\) in \(\text{J kg}^{-1}\)`, given: false },
		{ tex: R`Pt = mc\,\Delta\theta \ \text{ or } \ mL`, says: "Heating at constant power with no losses", where: R`\(P\) in W, \(t\) in s`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Two scales", marks: 2,
			q: "<p>Liquid nitrogen boils at 77 K. (a) Convert this to degrees Celsius. (b) A sample of nitrogen gas warms by 35 °C. State this temperature change in kelvin.</p>",
			steps: [
				R`${mk("A1")}(a) \(\theta = T - 273.15 = 77 - 273.15 = -196\ ^\circ\text{C}\).`,
				R`${mk("A1")}(b) The steps on the two scales are the same size, so the change is 35 K.`,
			],
			answer: "(a) −196 °C (b) 35 K",
		},
		{
			level: "easy", title: "Water for tea", marks: 2,
			q: "<p>Calculate the energy needed to heat 0.80 kg of water from 18 °C to 100 °C. The specific heat capacity of water is 4180 J kg<sup>−1</sup> K<sup>−1</sup>.</p>",
			steps: [
				R`${mk("C1")}\(E = mc\Delta\theta = 0.80\times4180\times(100-18)\).`,
				R`${mk("A1")}\(E = 2.7\times10^{5}\ \text{J}\).`,
			],
			answer: "2.7 × 10<sup>5</sup> J",
		},
		{
			level: "standard", title: "The kettle left on", marks: 5,
			q: R`<p>The kettle in Example 2 has a power of 2200 W. All of the energy goes to the water. (a) Calculate the time taken to reach 100 °C. (b) The kettle does not switch off. Calculate the further time taken to boil away 0.15 kg of water. \(L_\text{v} = 2.26\times10^{6}\ \text{J kg}^{-1}\).</p>`,
			steps: [
				R`${mk("C1")}(a) \(t = \dfrac EP = \dfrac{2.74\times10^{5}}{2200}\).`,
				R`${mk("A1")}\(t = 125\ \text{s}\).`,
				R`${mk("C1")}(b) \(E = mL_\text{v} = 0.15\times2.26\times10^{6} = 3.39\times10^{5}\ \text{J}\).`,
				R`${mk("C1 A1")}\(t = \dfrac{3.39\times10^{5}}{2200} = 154\ \text{s}\).`,
			],
			answer: "(a) 125 s (b) 154 s",
			note: "Boiling away less than a fifth of the water takes longer than heating all of it.",
		},
		{
			level: "standard", title: "Hot copper into cold water", marks: 4,
			q: "<p>A 0.25 kg copper block at 95 °C is lowered into 0.40 kg of water at 20 °C in a well-insulated container of negligible heat capacity. Specific heat capacities: copper 385 J kg<sup>−1</sup> K<sup>−1</sup>, water 4180 J kg<sup>−1</sup> K<sup>−1</sup>. Calculate the final temperature.</p>",
			steps: [
				R`${mk("C1")}Energy lost by copper = energy gained by water.`,
				R`${mk("C1")}\(0.25\times385\times(95-\theta) = 0.40\times4180\times(\theta-20)\).`,
				R`${mk("C1")}\(9144 - 96.25\,\theta = 1672\,\theta - 33\,440\), so \(1768\,\theta = 42\,584\).`,
				R`${mk("A1")}\(\theta = 24\ ^\circ\text{C}\).`,
			],
			answer: "24 °C",
			note: "Sense check: the answer must lie between 20 °C and 95 °C, and close to the water, because water has the much larger heat capacity.",
		},
		{
			level: "standard", title: "A resistance thermometer", marks: 4,
			q: "<p>A platinum wire has resistance 100.0 Ω at 0 °C and 138.5 Ω at 100 °C. In a warm liquid its resistance is 115.0 Ω. (a) Calculate the temperature of the liquid, assuming that resistance varies linearly with temperature. (b) Suggest why a different type of thermometer might give a slightly different value.</p>",
			steps: [
				R`${mk("C1")}(a) By proportion: \(\theta = \dfrac{115.0-100.0}{138.5-100.0}\times100\).`,
				R`${mk("A1")}\(\theta = 39.0\ ^\circ\text{C}\).`,
				R`${mk("B1")}(b) Each thermometer relies on the property of a particular substance.`,
				R`${mk("B1")}The property may not vary linearly with temperature, so the thermometers agree exactly only at the fixed points.`,
			],
			answer: "(a) 39.0 °C (b) different properties do not all vary linearly",
		},
		{
			level: "standard", title: "Electric shower", marks: 4,
			q: "<p>An 8.5 kW electric shower heats water from 16 °C to 40 °C. Calculate the mass of water that flows through it each minute. Assume no energy is lost. The specific heat capacity of water is 4180 J kg<sup>−1</sup> K<sup>−1</sup>.</p>",
			steps: [
				R`${mk("C1")}Consider one second: \(P = \dfrac{\Delta m}{\Delta t}\,c\,\Delta\theta\).`,
				R`${mk("C1")}\(\dfrac{\Delta m}{\Delta t} = \dfrac{8500}{4180\times24}\).`,
				R`${mk("C1")}\(\dfrac{\Delta m}{\Delta t} = 0.0847\ \text{kg s}^{-1}\).`,
				R`${mk("A1")}In one minute: \(0.0847\times60 = 5.1\ \text{kg}\).`,
			],
			answer: "5.1 kg per minute",
			note: "For flowing water, always work with one second at a time.",
		},
		{
			level: "hard", title: "Ice in a drink", marks: 5,
			q: R`<p>Ice of mass 0.060 kg at −15 °C is added to 0.30 kg of a drink at 24 °C in an insulated cup of negligible heat capacity. Calculate the final temperature. For ice, \(c = 2100\ \text{J kg}^{-1}\,\text{K}^{-1}\) and \(L_\text{f} = 3.34\times10^{5}\ \text{J kg}^{-1}\). For the drink and for water, \(c = 4180\ \text{J kg}^{-1}\,\text{K}^{-1}\).</p>`,
			steps: [
				R`${mk("C1")}Warm the ice to 0 °C: \(0.060\times2100\times15 = 1890\ \text{J}\).`,
				R`${mk("C1")}Melt it: \(0.060\times3.34\times10^{5} = 20\,040\ \text{J}\).`,
				R`${mk("C1")}Warm the melted ice, now water: \(0.060\times4180\times\theta = 250.8\,\theta\).`,
				R`${mk("C1")}Energy lost by the drink equals the sum: \(0.30\times4180\times(24-\theta) = 1890 + 20\,040 + 250.8\,\theta\).`,
				R`${mk("A1")}\(30\,096 - 21\,930 = 1505\,\theta\), so \(\theta = 5.4\ ^\circ\text{C}\).`,
			],
			answer: "5.4 °C",
			note: "If your answer had come out negative, the assumption that all the ice melts would be wrong. Here it is positive, so the assumption is consistent.",
		},
		{
			level: "hard", title: "Cancelling the heat losses", marks: 6,
			q: "<p>Water is kept boiling by an electrical heater. With a heater power of 60 W, 6.4 g of water boils away in 300 s. With a power of 100 W, 11.7 g boils away in 300 s. (a) Explain why the rate of energy loss to the surroundings is the same in both cases. (b) Determine the specific latent heat of vaporisation of water. (c) Calculate the rate of energy loss.</p>",
			steps: [
				R`${mk("B1")}(a) The water is at its boiling point both times, so the temperature difference between the apparatus and the surroundings is the same.`,
				R`${mk("C1")}(b) For each run \(Pt = mL_\text{v} + ht\), where \(h\) is the rate of loss.`,
				R`${mk("C1")}Subtract: \((100-60)\times300 = (11.7-6.4)\times10^{-3}\times L_\text{v}\).`,
				R`${mk("A1")}\(L_\text{v} = \dfrac{12\,000}{5.3\times10^{-3}} = 2.26\times10^{6}\ \text{J kg}^{-1}\).`,
				R`${mk("C1")}(c) \(h = 60 - \dfrac{6.4\times10^{-3}\times2.26\times10^{6}}{300}\).`,
				R`${mk("A1")}\(h = 12\ \text{W}\).`,
			],
			answer: "(b) 2.3 × 10<sup>6</sup> J kg<sup>−1</sup> (c) 12 W",
			note: "Using only the first run and ignoring losses would give 2.8 × 10<sup>6</sup> J kg<sup>−1</sup>, about 24% too high.",
		},
		{
			level: "critical", title: "Reading a heating curve", marks: 8,
			q: `<p>A solid of mass 0.25 kg is heated by a 40 W heater. The graph shows how its temperature varies with time. No energy is lost to the surroundings.</p>${fig(ex9, "", 66)}<p>(a) State the melting point. (b) Determine the specific heat capacity of the solid, the specific latent heat of fusion, and the specific heat capacity of the liquid. (c) Explain, in terms of molecules, why the temperature is constant between 300 s and 1200 s.</p>`,
			steps: [
				R`${mk("A1")}(a) The flat section is at 80 °C.`,
				R`${mk("C1 A1")}(b) Solid, 0 to 300 s: \(c = \dfrac{Pt}{m\Delta\theta} = \dfrac{40\times300}{0.25\times60} = 800\ \text{J kg}^{-1}\,\text{K}^{-1}\).`,
				R`${mk("C1 A1")}Melting, 300 s to 1200 s: \(L_\text{f} = \dfrac{Pt}{m} = \dfrac{40\times900}{0.25} = 1.4\times10^{5}\ \text{J kg}^{-1}\).`,
				R`${mk("A1")}Liquid, 1200 s to 1440 s: \(c = \dfrac{40\times240}{0.25\times30} = 1300\ \text{J kg}^{-1}\,\text{K}^{-1}\) (1280).`,
				R`${mk("B1")}(c) The energy supplied increases the potential energy of the molecules, as work is done to separate them.`,
				R`${mk("B1")}The (mean) kinetic energy of the molecules does not change, so the temperature does not change.`,
			],
			answer: "(a) 80 °C (b) 800 J kg<sup>−1</sup> K<sup>−1</sup>, 1.4 × 10<sup>5</sup> J kg<sup>−1</sup>, 1300 J kg<sup>−1</sup> K<sup>−1</sup>",
			note: "For the latent heat use the <b>duration</b> of the flat section, 900 s, not the time at which it ends.",
		},
		{
			level: "critical", title: "Why steam burns are worse", marks: 8,
			q: R`<p>(a) 2.0 g of steam at 100 °C condenses on skin and the water formed cools to 35 °C. Calculate the energy transferred to the skin. (b) Calculate the ratio of this energy to the energy transferred by 2.0 g of water cooling from 100 °C to 35 °C. (c) Explain why the specific latent heat of vaporisation of water is much greater than the specific latent heat of fusion. (\(L_\text{v} = 2.26\times10^{6}\ \text{J kg}^{-1}\), \(c = 4180\ \text{J kg}^{-1}\,\text{K}^{-1}\))</p>`,
			steps: [
				R`${mk("C1")}(a) Condensing releases \(mL_\text{v} = 2.0\times10^{-3}\times2.26\times10^{6} = 4520\ \text{J}\).`,
				R`${mk("C1")}Cooling releases \(mc\Delta\theta = 2.0\times10^{-3}\times4180\times65 = 543\ \text{J}\).`,
				R`${mk("A1")}Total \(= 5.1\times10^{3}\ \text{J}\).`,
				R`${mk("C1 A1")}(b) Ratio \(= \dfrac{5063}{543} = 9.3\).`,
				R`${mk("B1")}(c) There is a much greater increase in the separation of the molecules during vaporisation than during fusion.`,
				R`${mk("B1")}So there is a greater increase in the potential energy of the molecules, while the kinetic energy is unchanged in both.`,
				R`${mk("B1")}The volume increases much more, so more work is done against the atmosphere, and more energy is required per unit mass.`,
			],
			answer: "(a) 5.1 × 10<sup>3</sup> J (b) 9.3",
		},
	],

	exam: {
		intro: "<p>Temperature questions in Paper 4 usually open with a two-mark definition, then ask for a calculation with one or two stages, then an explanation. Recent questions often join this topic to the first law of thermodynamics (topic 16) or to ideal gases (topic 15), so expect to combine them.</p>",
		patterns: [
			["Define specific heat capacity or specific latent heat", "Two marks, so two ideas: <b>per unit mass</b>, and per unit temperature change (or change of state at constant temperature)."],
			["State what is meant by thermal equilibrium", "Same temperature, and no net transfer of thermal energy."],
			["An ice, metal or liquid mixture reaches a final temperature", "Energy lost = energy gained. One term per stage."],
			["Temperature–time graph at constant power", R`Sloping: \(Pt = mc\Delta\theta\). Flat: \(Pt = mL\).`],
			["Compare latent heat of vaporisation and of fusion", "Separation, potential energy, work against the atmosphere. Compare both processes."],
			["Assess a thermometer or a thermometric property", "Unique value? Linear? How fast does it respond? How much energy does it take?"],
			["Sketch the line for double the mass, or half the power", "Think about the gradient, <i>P</i>/<i>mc</i>. The melting and boiling temperatures do not move."],
		],
		wording: [
			["Define specific heat capacity", "(Thermal) energy per unit mass to cause unit change in temperature."],
			["Define specific latent heat of vaporisation", "(Thermal) energy per unit mass to change state between liquid and gas at constant temperature."],
			["State why a scale is not absolute", "It depends on the properties of a particular substance, and its zero is not absolute zero."],
			["State the property needed for a thermometer", "The property varies with temperature and has a unique value at each temperature (over the range used)."],
			["Suggest why a measured temperature is too low", "The thermometer has a significant heat capacity, so energy is transferred to it from the object being measured."],
		],
		mistakes: [
			"Leaving out “per unit mass” in a definition, or writing “per kg”. Use the quantity, not the unit.",
			"Leaving out “at constant temperature” when defining latent heat.",
			"Adding 273 to a temperature <b>difference</b>.",
			"Using ice's specific heat capacity after the ice has melted, or missing out that stage.",
			"Mixing grams with J kg<sup>−1</sup>, or kJ with J. Check the unit of <i>c</i> or <i>L</i> before substituting.",
			"Explaining constant temperature during melting by saying “no energy is supplied”. Energy is supplied; it raises potential energy.",
		],
	},

	practice: [
		{ level: "easy", q: "Convert (a) 300 K to degrees Celsius and (b) −40 °C to kelvin.", a: R`(a) \(26.85\ ^\circ\text{C}\) (27 °C) (b) \(233\ \text{K}\)` },
		{ level: "easy", q: R`Calculate the energy needed to melt 0.35 kg of ice at 0 °C. \(L_\text{f} = 3.34\times10^{5}\ \text{J kg}^{-1}\).`, a: R`\(E = mL = 1.2\times10^{5}\ \text{J}\)` },
		{ level: "standard", q: "A 0.90 kg aluminium pan (<i>c</i> = 900 J kg<sup>−1</sup> K<sup>−1</sup>) is heated from 22 °C to 180 °C. Calculate the energy supplied to the pan.", a: R`\(0.90\times900\times158 = 1.3\times10^{5}\ \text{J}\)` },
		{ level: "standard", q: "A 1400 kg car travelling at 25 m s<sup>−1</sup> brakes to rest. All of its kinetic energy goes into four steel brake discs, each of mass 8.0 kg (<i>c</i> = 450 J kg<sup>−1</sup> K<sup>−1</sup>). Calculate their temperature rise.", a: R`\(\tfrac12(1400)(25^2) = 4.38\times10^{5}\ \text{J}\); \(\Delta\theta = 4.38\times10^{5}/(32\times450) = 30\ \text{K}\)` },
		{ level: "standard", q: "Explain why a thermocouple is better than a liquid-in-glass thermometer for measuring the temperature of a small insect.", a: "It has a much smaller heat capacity, so it takes very little energy from the insect and hardly changes its temperature. It also reaches equilibrium quickly and can make contact with a small area" },
		{ level: "hard", q: "A lead pellet moving at 240 m s<sup>−1</sup> is stopped by a wall. 60% of its kinetic energy heats the pellet. Calculate its temperature rise. For lead, <i>c</i> = 130 J kg<sup>−1</sup> K<sup>−1</sup>.", a: R`\(0.60\times\tfrac12v^2 = c\Delta\theta\), so \(\Delta\theta = 17\,280/130 = 130\ \text{K}\). The mass cancels` },
		{ level: "hard", q: "Water falls over an 80 m waterfall. Estimate the greatest possible temperature rise of the water at the bottom.", a: R`\(mgh = mc\Delta\theta\), so \(\Delta\theta = 9.81\times80/4180 = 0.19\ \text{K}\)` },
		{ level: "critical", q: R`Steam of mass 0.015 kg at 100 °C is bubbled into 0.50 kg of water at 20 °C and all of it condenses. Calculate the final temperature. (\(L_\text{v} = 2.26\times10^{6}\ \text{J kg}^{-1}\), \(c = 4180\ \text{J kg}^{-1}\,\text{K}^{-1}\))`, a: R`\(0.015L_\text{v} + 0.015c(100-\theta) = 0.50c(\theta-20)\), so \(\theta = 81\,970/2153 = 38\ ^\circ\text{C}\)` },
		{ level: "critical", q: "A metal block is heated at constant power. The temperature–time graph starts as a straight line and then becomes less and less steep, although the metal does not melt. (a) Explain the shape. (b) State which part of the graph should be used to find <i>c</i>, and why.", a: "(a) As the block gets hotter than its surroundings, it loses energy at a greater rate, so less of the heater's power raises its temperature. (b) The start, where the block is close to room temperature and the energy loss is negligible" },
	],

	recap: [
		"Thermal energy is transferred from higher to lower temperature. Equal temperatures: no net transfer, so thermal equilibrium.",
		"A thermometer uses a property that varies with temperature: liquid density, gas volume, metal resistance, thermocouple e.m.f.",
		"The thermodynamic scale does not depend on any substance. Absolute zero is 0 K = −273.15 °C.",
		R`\(E = mc\Delta\theta\) when the temperature changes; \(E = mL\) when the state changes.`,
		"During a change of state, potential energy rises and kinetic energy stays constant.",
		R`\(L_\text{v} > L_\text{f}\): greater separation, greater potential energy increase, more work against the atmosphere.`,
	],

	checks: [
		["cover melt", (42e3 + Lf) / 1e3, 376], ["cover boil", (42e3 + Lf + cw * 100) / 1e3, 794], ["ratio Lv/warm", Lv / (cw * 100), 5.4], ["Lv/Lf", Lv / Lf, 6.8], ["kitchen", 22 + 273.15, 295], ["mix", (80 + 20) / 2, 50],
		["Ex1", 77 - 273.15, -196], ["Ex2", 0.8 * cw * 82, 2.7e5, 0.02], ["Ex3 a", (0.8 * cw * 82) / 2200, 125], ["Ex3 E", 0.15 * Lv, 3.39e5], ["Ex3 b", (0.15 * Lv) / 2200, 154],
		["Ex4", T4, 24, 0.01], ["Ex4 l", 0.25 * 385 * 95, 9144], ["Ex4 sum", 0.25 * 385 * 95 + 0.4 * cw * 20, 42584], ["Ex5", (15 / 38.5) * 100, 39.0], ["Ex6 rate", 8500 / (cw * 24), 0.0847], ["Ex6", (60 * 8500) / (cw * 24), 5.1],
		["Ex7 warm", 0.06 * 2100 * 15, 1890], ["Ex7 melt", 0.06 * Lf, 20040], ["Ex7 T", T7, 5.4],
		["Ex8 L", L8, 2.26e6], ["Ex8 h", 60 - (6.4e-3 * L8) / 300, 12, 0.03], ["Ex8 naive", (60 * 300) / 6.4e-3, 2.8e6], ["Ex8 pct", ((60 * 300) / 6.4e-3 / L8 - 1) * 100, 24, 0.02],
		["Ex9 cs", (40 * 300) / (0.25 * 60), 800], ["Ex9 L", (40 * 900) / 0.25, 1.44e5], ["Ex9 cl", (40 * 240) / (0.25 * 30), 1280],
		["Ex10 a", 2e-3 * Lv, 4520], ["Ex10 b", 2e-3 * cw * 65, 543], ["Ex10 tot", 2e-3 * (Lv + cw * 65), 5.1e3], ["Ex10 r", (Lv + cw * 65) / (cw * 65), 9.3],
		["P1", 300 - 273.15, 26.85], ["P1b", 273.15 - 40, 233], ["P2", 0.35 * Lf, 1.2e5, 0.03], ["P3", 0.9 * 900 * 158, 1.3e5, 0.02], ["P4", (0.5 * 1400 * 625) / (32 * 450), 30, 0.015], ["P6", (0.3 * 240 ** 2) / 130, 130, 0.025], ["P7", (9.81 * 80) / cw, 0.19, 0.015], ["P8", T8p, 38],
	],
};
