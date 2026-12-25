import { arrow, C, circle, def, derive, dim, fig, figs, key, line, M, mk, plot, poly, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const k = 1.38e-23;
const NA = 6.02e23;
const Rg = 8.31;

// ---------- figures ----------

const molecule = (x, y, dx, dy, c = C.teal, r = 7) => arrow(x, y, x + dx, y + dy, { c, w: 1.7, head: 7 }) + circle(x, y, r, { fill: "#fff", c, w: 2 });
const cover = svg(
	620, 210,
	rect(30, 20, 330, 170, { w: 2.6, r: 3 }),
	[[70, 60, 34, 18], [120, 140, -26, 30], [150, 50, 12, 36], [190, 105, 44, -14], [240, 160, -38, -10], [255, 55, -20, -24], [80, 108, -26, -14], [290, 110, 26, 30], [205, 45, 30, 14], [160, 165, 40, -6]].map((m) => molecule(...m)),
	line(300, 62, 352, 88, { c: C.orange, w: 1.6, dash: true }), arrow(352, 88, 312, 108, { c: C.orange }), arrow(364, 88, 412, 88, { c: C.purple, w: 3.4, head: 12 }),
	T(424, 74, "Each bounce pushes", { a: "start", c: C.purple, size: 14 }), T(424, 93, "on the wall.", { a: "start", c: C.purple, size: 14 }), T(424, 126, "Huge numbers of bounces", { a: "start", size: 14 }), T(424, 145, "every second feel like", { a: "start", size: 14 }), T(424, 164, "a steady pressure.", { a: "start", size: 14 }),
);

const isotherms = plot({
	w: 320, h: 235, x: [0, 6], y: [0, 6], xl: "V", yl: "p", xt: [], yt: [],
	curves: [{ f: (x) => 4 / x, from: 0.7, to: 6 }, { f: (x) => 9 / x, from: 1.52, to: 6, c: C.orange }],
	texts: [{ at: [3.3, 3.5], s: "higher temperature", a: "start", c: C.orange }, { at: [0.5, 0.45], s: "lower temperature", a: "start", c: C.blue }],
});
const pvT = plot({
	w: 320, h: 235, x: [0, 6], y: [0, 6], xl: R`T\,/\,\text{K}`, yl: "pV", xt: [[0, "0"]], yt: [],
	curves: [{ f: (x) => 0.9 * x }, { f: (x) => 0.45 * x, c: C.orange }],
	texts: [{ at: [2.3, 3.7], m: "2N", c: C.blue }, { at: [4.2, 1.2], m: "N", c: C.orange }],
});

const bounce = svg(
	440, 150,
	line(150, 20, 150, 120, { w: 5, c: C.grey }), line(390, 20, 390, 120, { w: 5, c: C.grey }),
	molecule(60, 70, 52, 0, C.blue, 9), molecule(358, 70, -52, 0, C.orange, 9),
	M(92, 48, "+mu", { c: C.blue }), M(326, 48, "-mu", { c: C.orange }), T(85, 140, "before"), T(325, 140, "after"),
);

const cube = (() => {
	const [x, y, s, dx, dy] = [60, 70, 130, 52, -42];
	return svg(
		350, 240,
		poly([[x + s, y], [x + s + dx, y + dy], [x + s + dx, y + s + dy], [x + s, y + s]], { close: true, fill: C.fillOrange, c: C.ink, w: 1.8 }),
		rect(x, y, s, s, { w: 1.8, r: 0 }), poly([[x, y], [x + dx, y + dy], [x + s + dx, y + dy]], { w: 1.8 }), line(x + dx, y + dy, x + dx, y + s + dy, { c: C.light, w: 1.3, dash: true }), line(x + dx, y + s + dy, x + s + dx, y + s + dy, { c: C.light, w: 1.3, dash: true }), line(x, y + s, x + dx, y + s + dy, { c: C.light, w: 1.3, dash: true }),
		molecule(108, 118, 48, 0, C.blue, 8), M(136, 100, "c_x", { c: C.blue }), M(108, 142, "m", { c: C.blue }), dim(x, y + s + 18, x + s, y + s + 18, "L", { dy: 13 }), dim(x - 16, y, x - 16, y + s, "L", { dx: -12, dy: 0 }),
		T(258, 100, "area of", { a: "start", c: C.orange }), M(258, 118, R`\text{face} = L^2`, { a: "start", c: C.orange }),
	);
})();

const vec3 = svg(
	280, 190,
	arrow(70, 140, 230, 140, { c: C.blue }), arrow(70, 140, 70, 30, { c: C.teal }), arrow(70, 140, 28, 176, { c: C.purple }), arrow(70, 140, 180, 62, { w: 2.8 }),
	line(180, 62, 180, 128, { c: C.light, dash: true, w: 1.3 }), M(238, 126, "c_x", { c: C.blue }), M(88, 32, "c_y", { c: C.teal }), M(52, 176, "c_z", { c: C.purple }), M(190, 48, "c"),
);

// Maxwell speed distribution for nitrogen (m = 4.65e-26 kg), scaled for display.
const mb = (T0) => {
	const a = Math.sqrt((2 * k * T0) / 4.65e-26);
	return (v) => ((4 / Math.sqrt(Math.PI)) * v * v * Math.exp(-((v / a) ** 2)) * 1000) / a ** 3;
};
const rms = (T0) => Math.sqrt((3 * k * T0) / 4.65e-26);
const maxwell = plot({
	w: 470, h: 250, x: [0, 2000], y: [0, 2.2], xl: R`\text{speed}\,/\,\text{m s}^{-1}`, yl: R`\text{relative number of molecules}`, xt: [500, 1000, 1500, 2000], yt: [],
	curves: [{ f: mb(300) }, { f: mb(900), c: C.orange }],
	lines: [{ from: [rms(300), 0], to: [rms(300), mb(300)(rms(300))], c: C.blue }, { from: [rms(900), 0], to: [rms(900), mb(900)(rms(900))], c: C.orange }],
	texts: [{ at: [660, 1.65], s: "300 K: r.m.s. speed 517 m/s", a: "start", c: C.blue }, { at: [1030, 0.95], s: "900 K: r.m.s. speed 895 m/s", a: "start", c: C.orange }],
});
const keT = plot({ w: 300, h: 220, x: [0, 5], y: [0, 5], xl: R`T\,/\,\text{K}`, yl: R`\langle c^2\rangle \text{ or } E_\text{K}`, xt: [[0, "0"]], yt: [], curves: [{ f: (x) => 0.85 * x }] });
const rmsT = plot({ w: 300, h: 220, x: [0, 5], y: [0, 5], xl: R`T\,/\,\text{K}`, yl: R`c_\text{r.m.s.}`, xt: [[0, "0"]], yt: [], curves: [{ f: (x) => 1.9 * Math.sqrt(x), c: C.orange, n: 600 }] });

const vessels = svg(
	440, 150,
	rect(30, 40, 90, 70, { fill: C.fillBlue, c: C.blue, r: 6 }), rect(280, 15, 130, 120, { fill: C.fillOrange, c: C.orange, r: 6 }), line(120, 70, 280, 70), line(120, 80, 280, 80),
	poly([[188, 62], [212, 88], [212, 62], [188, 88]], { close: true, fill: "#fff" }), T(200, 52, "valve, closed"),
	T(75, 58, "A", { b: true }), M(75, 78, R`2.0\times10^{-3}\,\text{m}^3`, { size: 12 }), M(75, 97, R`3.0\times10^{5}\,\text{Pa}`, { size: 12 }), T(345, 52, "B", { b: true }), M(345, 76, R`5.0\times10^{-3}\,\text{m}^3`, { size: 13 }), M(345, 98, R`1.0\times10^{5}\,\text{Pa}`, { size: 13 }),
);

const realGas = (() => {
	const cell = (x, w, pts, r) => [rect(x, 20, w, 110, { c: C.grey, w: 1.5 }), pts.map(([a, b]) => circle(x + a, 20 + b, r, { fill: C.fillTeal, c: C.teal, w: 1.4 }))];
	return svg(420, 160, cell(20, 190, [[30, 25], [90, 70], [150, 30], [60, 92], [125, 98], [172, 80], [105, 18]], 5), cell(300, 54, [[12, 14], [33, 24], [14, 42], [38, 52], [16, 70], [40, 80], [22, 97]], 5), arrow(222, 75, 288, 75, { c: C.orange, w: 3 }), T(255, 62, "compress", { c: C.orange }), T(115, 150, "low pressure: nearly ideal"), T(327, 150, "very high pressure"));
})();

// ---------- numbers ----------
const mN = 0.028 / NA;
const kT = k * 300;
const pf = (600 + 500) / 7e-3;

export default {
	num: 15,
	code: "A2",
	name: "Ideal gases",
	papers: "Paper 4",
	hook: "The air around you is a storm of tiny collisions. From a few simple assumptions about them you can predict pressure, temperature and the speed of a molecule.",
	cover,
	learn: [
		"use the mole and the Avogadro constant",
		R`use \(pV = nRT\) and \(pV = NkT\), and say what an ideal gas is`,
		"state the assumptions of the kinetic theory",
		R`explain gas pressure and derive \(pV = \tfrac13Nm\langle c^2\rangle\)`,
		R`link temperature to molecular motion: \(\tfrac12m\langle c^2\rangle = \tfrac32kT\)`,
	],
	need: ["Momentum and Newton's laws (topic 3)", "Pressure as force per unit area (topic 4)", "Kelvin temperatures (topic 14)"],

	body: R`
<h2>Counting particles: the mole</h2>
<p>One breath holds more molecules than there are breaths of air in the whole atmosphere. Counting particles one at a time is hopeless, so we count them in very large batches. The batch is called the <b>mole</b>.</p>
<p><b>Amount of substance</b> is an SI base quantity, and its base unit is the <b>mole</b> (mol).</p>
${def("The mole and the Avogadro constant", R`<p>One mole of any substance is the amount that contains a number of particles equal to the Avogadro constant, \(N_\text{A} = 6.02\times10^{23}\ \text{mol}^{-1}\).</p><p>The Avogadro constant is the number of particles per unit amount of substance.</p>`)}
\[ N = nN_\text{A} \qquad\qquad n = \frac{\text{mass of sample}}{\text{molar mass}} \]
${table(
	["Symbol", "Meaning", "Example: 56 g of nitrogen, N₂"],
	[
		[R`\(n\)`, "amount of substance, in mol", R`\(0.056/0.028 = 2.0\ \text{mol}\)`],
		[R`\(N\)`, "number of molecules (no unit)", R`\(2.0\times6.02\times10^{23} = 1.2\times10^{24}\)`],
		[R`\(m\)`, "mass of <b>one</b> molecule, in kg", R`\(0.028/(6.02\times10^{23}) = 4.65\times10^{-26}\ \text{kg}\)`],
		[R`\(Nm\)`, "mass of the <b>whole</b> gas, in kg", R`\(0.056\ \text{kg}\)`],
	],
)}
${trap("Little n and big N", R`<p>\(n\) is typically a number like 0.5 or 20. \(N\) is enormous, like \(10^{23}\). If your \(N\) is small or your \(n\) is huge, you have used the wrong equation. Molar masses are usually quoted in g mol<sup>−1</sup>: convert to kg mol<sup>−1</sup>.</p>`)}
${quick("How many molecules are there in 0.25 mol of carbon dioxide?", R`\(0.25\times6.02\times10^{23} = 1.5\times10^{23}\).`)}

<h2>The equation of state</h2>
<p>Four quantities describe a sample of gas: pressure \(p\), volume \(V\), temperature \(T\), and how much of it there is. Experiments on gases at low pressure show that they are tied together by one simple equation.</p>
${def("Ideal gas", R`<p>A gas that obeys \(pV \propto T\), where \(T\) is the <b>thermodynamic</b> temperature (for all values of \(p\), \(V\) and \(T\)).</p>`)}
\[ pV = nRT \qquad\text{or}\qquad pV = NkT \]
<p>Use the first when you know the amount in moles and the second when you know the number of molecules. Here \(R = 8.31\ \text{J K}^{-1}\,\text{mol}^{-1}\) is the <b>molar gas constant</b> and \(k = 1.38\times10^{-23}\ \text{J K}^{-1}\) is the <b>Boltzmann constant</b>. Because \(nR = Nk\) and \(N = nN_\text{A}\):</p>
\[ k = \frac{R}{N_\text{A}} \]
<p>You can think of \(R\) as the gas constant per mole and \(k\) as the gas constant per molecule.</p>
${figs([
	[isotherms, R`At constant temperature \(p \propto 1/V\). A higher temperature gives a curve further from the axes.`],
	[pvT, R`\(pV\) against \(T\) is a straight line through the origin with gradient \(Nk\) (or \(nR\)).`],
])}
<h3>When the gas changes</h3>
<p>For a <b>fixed amount</b> of gas, \(nR\) does not change, so</p>
\[ \frac{p_1V_1}{T_1} = \frac{p_2V_2}{T_2} \]
<p>Cross out whatever stays constant. The units of \(p\) and \(V\) only have to match on both sides, but \(T\) must always be in kelvin.</p>
${trap("Celsius ruins everything", "<p>Heating a sealed can from 20 °C to 40 °C does <b>not</b> double the pressure. In kelvin it goes from 293 K to 313 K, a rise of only 7%. Convert every temperature before it goes near a gas equation.</p>")}
${tip("Unit traps", R`<p>\(1\ \text{cm}^3 = 10^{-6}\ \text{m}^3\) and \(1\ \text{litre} = 10^{-3}\ \text{m}^3\). Pressure must be in Pa when you use \(R\) or \(k\).</p>`)}
${quick("The volume of a fixed mass of gas is halved and its thermodynamic temperature is doubled. What happens to the pressure?", "It becomes four times as large.")}

<h2>The kinetic theory</h2>
<p>Why should every gas obey the same equation, whatever it is made of? The <b>kinetic theory</b> answers by picturing a gas as a crowd of tiny moving particles and applying Newton's laws to them. It needs a few simplifying assumptions.</p>
${table(
	["Basic assumption", "What it lets us do"],
	[
		["The molecules are in continuous <b>random</b> motion", "treat all directions as equally likely"],
		["The <b>volume of the molecules</b> is negligible compared with the volume of the gas", "use the full volume of the container"],
		["There are <b>no forces between molecules</b> except during collisions", "say they move in straight lines at constant speed between collisions, and have no potential energy"],
		["All <b>collisions are (perfectly) elastic</b>", "say no kinetic energy is lost, so the gas does not slow down by itself"],
		["The <b>time of a collision</b> is negligible compared with the time between collisions", "ignore what happens during the bounce"],
	],
)}
<p>A sixth idea is often added: there is a very large number of molecules, so averages are reliable.</p>
${trap("Compared with what?", "<p>“The volume of the molecules is negligible” is incomplete. Say negligible <b>compared with the volume of the gas</b> (or container). The same goes for collision time: negligible compared with the time <b>between collisions</b>.</p>")}

<h2>How molecules cause pressure</h2>
${story("Hail on a roof", "<p>One hailstone on a tin roof makes a single ping and a tiny push. In a heavy storm the pings merge into a steady roar, and the roof feels a steady force. Gas pressure is the same, except that more than 10<sup>27</sup> molecules strike each square metre of wall every second.</p>")}
${fig(bounce, R`An elastic collision with a wall. The momentum goes from \(+mu\) to \(-mu\), so the size of the change is \(2mu\).`, 60)}
${key("The explanation, link by link", "<ol><li>Molecules move randomly and <b>collide with the walls</b>.</li><li>Each molecule's <b>momentum changes</b> when it rebounds.</li><li>A change of momentum needs a <b>force on the molecule from the wall</b> (Newton's second law).</li><li>So the molecule exerts an equal and opposite <b>force on the wall</b> (Newton's third law).</li><li>Many molecules hitting an area of wall give an average force per unit area, which is the <b>pressure</b>.</li></ol>")}
<p>Now two everyday facts explain themselves. <b>Squeeze</b> a gas at constant temperature: the molecules hit the walls more often, so the pressure rises. <b>Heat</b> it at constant volume: they move faster, so they hit more often <i>and</i> each collision has a larger change of momentum. The pressure rises for both reasons.</p>

<h2>Deriving the kinetic theory equation</h2>
<p>This derivation is on the syllabus, so learn the steps, not just the result. We follow one molecule moving in one direction, then add up all the molecules, then allow for three dimensions.</p>
${fig(cube, R`One molecule of mass \(m\) in a cubical box of side \(L\), with velocity component \(c_x\) towards the shaded face.`, 46)}
${derive("Pressure of an ideal gas", [
	R`<b>Change in momentum.</b> The molecule hits the shaded face elastically and rebounds, so the size of its change in momentum is \(2mc_x\).`,
	R`<b>Time between hits.</b> Before hitting the same face again it travels to the far side and back, a distance \(2L\), in a time \(\Delta t = \dfrac{2L}{c_x}\).`,
	R`<b>Force.</b> Average force is the rate of change of momentum: \(F = \dfrac{2mc_x}{2L/c_x} = \dfrac{mc_x^2}{L}\).`,
	R`<b>Pressure from one molecule.</b> Divide by the area of the face: \(p = \dfrac{F}{L^2} = \dfrac{mc_x^2}{L^3} = \dfrac{mc_x^2}{V}\).`,
	R`<b>All the molecules.</b> There are \(N\) molecules with different speeds, so use the mean value of \(c_x^2\): \(pV = Nm\langle c_x^2\rangle\).`,
	R`<b>Three dimensions.</b> By Pythagoras \(c^2 = c_x^2 + c_y^2 + c_z^2\). The motion is random, so no direction is special and the three means are equal: \(\langle c_x^2\rangle = \tfrac13\langle c^2\rangle\).`,
	R`<b>Result.</b> \(pV = \tfrac13Nm\langle c^2\rangle\).`,
])}
${fig(vec3, R`Splitting one molecule's velocity into three perpendicular components.`, 34)}
<p>Since \(Nm\) is the total mass, \(Nm/V\) is the density \(\rho\), which gives a very handy version:</p>
\[ p = \tfrac13\rho\langle c^2\rangle \]
${trap("What the symbols mean", R`<p>\(m\) is the mass of <b>one molecule</b>, not of the gas. \(\langle c^2\rangle\) is the <b>mean of the squares</b> of the speeds: square first, then average. It is not the square of the mean speed.</p>`)}

<h2>Mean-square and r.m.s. speed</h2>
<p>Molecules in a gas have a wide spread of speeds, and each one changes speed at every collision. To describe them with one number we use the <b>root-mean-square speed</b>:</p>
\[ c_\text{r.m.s.} = \sqrt{\langle c^2\rangle} \]
<p>Read the name backwards for the method: <b>square</b> each speed, find the <b>mean</b>, take the <b>root</b>.</p>
${fig(maxwell, "Speeds of nitrogen molecules at two temperatures, calculated from theory. You do not have to know this curve, but it shows why some molecules move much faster than the r.m.s. speed.", 74)}
${quick("Three molecules have speeds 1, 2 and 6 (in some unit). Find the mean speed and the r.m.s. speed.", R`Mean \(= 9/3 = 3.0\). R.m.s. \(= \sqrt{(1+4+36)/3} = \sqrt{13.7} = 3.7\). They are not the same.`)}

<h2>What temperature really means</h2>
<p>We now have two expressions for \(pV\): one from experiment, one from theory. Put them side by side and something remarkable appears.</p>
${derive("Mean kinetic energy of a molecule", [
	R`Equation of state: \(pV = NkT\). Kinetic theory: \(pV = \tfrac13Nm\langle c^2\rangle\).`,
	R`Equate and cancel \(N\): \(\tfrac13m\langle c^2\rangle = kT\).`,
	R`Multiply both sides by \(\tfrac32\): \(\tfrac12m\langle c^2\rangle = \tfrac32kT\).`,
	R`The left side is the average translational kinetic energy of one molecule, so \(E_\text{K} = \tfrac32kT\).`,
])}
${key("Temperature is molecular kinetic energy", R`<p>The average translational kinetic energy of a molecule of an ideal gas is <b>proportional to the thermodynamic temperature</b>, and it depends on nothing else. At the same temperature, molecules of hydrogen and oxygen have the <b>same mean kinetic energy</b>. The hydrogen molecules are lighter, so they must move faster.</p>`)}
\[ c_\text{r.m.s.} = \sqrt{\frac{3kT}{m}} \qquad\Rightarrow\qquad c_\text{r.m.s.} \propto \sqrt{T}\ \text{ and }\ c_\text{r.m.s.} \propto \frac{1}{\sqrt m} \]
${figs([
	[keT, R`\(\langle c^2\rangle\) and mean kinetic energy are proportional to \(T\).`],
	[rmsT, R`\(c_\text{r.m.s.}\) is proportional to \(\sqrt T\): a curve that gets less steep.`],
])}
<h3>Internal energy of an ideal gas</h3>
<p>There are no forces between the molecules, so they have <b>no potential energy</b>. The internal energy is just the total random kinetic energy. For a gas whose molecules have only translational kinetic energy, such as helium:</p>
\[ U = N\times\tfrac32kT = \tfrac32NkT = \tfrac32pV \]
<p>The internal energy of a fixed amount of ideal gas depends only on its temperature. You will use this constantly in topic 16.</p>
<h3>When real gases misbehave</h3>
${fig(realGas, "The same molecules in a smaller space. The assumptions about size and forces begin to fail.", 62)}
<p>At <b>very high pressure</b> or <b>very low temperature</b>, molecules are very close together or move slowly. Their own volume is no longer negligible compared with the volume of the gas, and the forces between them are no longer negligible. Real gases behave most like ideal ones at low pressure and at temperatures well above their boiling point.</p>
${quick("Helium and argon are mixed in a flask. Which has the greater mean kinetic energy per molecule, and which has the greater r.m.s. speed?", "Same temperature, so the same mean kinetic energy. Helium has the smaller mass, so it has the greater r.m.s. speed.")}
`,

	formulas: [
		{ tex: R`N = nN_\text{A}`, says: "Number of particles in an amount of substance", where: R`\(n\) in mol, \(N_\text{A}\) is given`, given: false },
		{ tex: R`pV = nRT`, says: "Equation of state, using moles", where: R`\(p\) in Pa, \(V\) in \(\text{m}^3\), \(T\) in K`, given: false },
		{ tex: R`pV = NkT`, says: "Equation of state, using molecules", where: R`\(N\) has no unit`, given: false },
		{ tex: R`k = \frac{R}{N_\text{A}}`, says: "Boltzmann constant from the molar gas constant", where: "values of all three are given", given: false },
		{ tex: R`p = \frac13\frac{Nm}{V}\langle c^2\rangle`, says: "Pressure from molecular motion", where: R`\(m\): mass of one molecule`, given: true },
		{ tex: R`c_\text{r.m.s.} = \sqrt{\langle c^2\rangle}`, says: "Root-mean-square speed", where: R`in \(\text{m s}^{-1}\)`, given: false },
		{ tex: R`\tfrac12m\langle c^2\rangle = \tfrac32kT`, says: "Average translational kinetic energy of a molecule", where: R`in J, with \(T\) in K`, given: false },
	],

	examples: [
		{
			level: "easy", title: "Molecules of nitrogen", marks: 3,
			q: "<p>The molar mass of nitrogen gas is 0.028 kg mol<sup>−1</sup>. For a sample of 0.50 mol, calculate (a) the number of molecules and (b) the mass of one molecule.</p>",
			steps: [
				R`${mk("A1")}(a) \(N = nN_\text{A} = 0.50\times6.02\times10^{23} = 3.0\times10^{23}\).`,
				R`${mk("C1")}(b) One mole has a mass of 0.028 kg and contains \(N_\text{A}\) molecules: \(m = \dfrac{0.028}{6.02\times10^{23}}\).`,
				R`${mk("A1")}\(m = 4.7\times10^{-26}\ \text{kg}\).`,
			],
			answer: "(a) 3.0 × 10<sup>23</sup> (b) 4.7 × 10<sup>−26</sup> kg",
		},
		{
			level: "easy", title: "Pressure in a tank", marks: 3,
			q: "<p>A tank of volume 0.060 m<sup>3</sup> contains 2.5 mol of an ideal gas at 20 °C. Calculate the pressure of the gas.</p>",
			steps: [
				R`${mk("C1")}Convert: \(T = 20 + 273 = 293\ \text{K}\).`,
				R`${mk("C1")}\(p = \dfrac{nRT}{V} = \dfrac{2.5\times8.31\times293}{0.060}\).`,
				R`${mk("A1")}\(p = 1.0\times10^{5}\ \text{Pa}\).`,
			],
			answer: "1.0 × 10<sup>5</sup> Pa",
			note: "This is close to atmospheric pressure, so the answer is sensible.",
		},
		{
			level: "standard", title: "A tyre warms up", marks: 3,
			q: "<p>The air in a tyre is at a pressure of 2.40 × 10<sup>5</sup> Pa at 12 °C. After a long drive its temperature is 41 °C. The volume of the tyre is constant and no air escapes. Calculate the new pressure.</p>",
			steps: [
				R`${mk("C1")}\(n\) and \(V\) are constant, so \(\dfrac{p_1}{T_1} = \dfrac{p_2}{T_2}\).`,
				R`${mk("C1")}\(p_2 = 2.40\times10^{5}\times\dfrac{273+41}{273+12} = 2.40\times10^{5}\times\dfrac{314}{285}\).`,
				R`${mk("A1")}\(p_2 = 2.64\times10^{5}\ \text{Pa}\).`,
			],
			answer: "2.64 × 10<sup>5</sup> Pa",
			note: "Using Celsius would give 8.2 × 10<sup>5</sup> Pa, more than three times the starting pressure: a clear warning sign.",
		},
		{
			level: "standard", title: "How fast is the air?", marks: 5,
			q: "<p>(a) Calculate the average translational kinetic energy of a nitrogen molecule at 300 K. (b) The mass of a nitrogen molecule is 4.65 × 10<sup>−26</sup> kg. Calculate the r.m.s. speed of the molecules.</p>",
			steps: [
				R`${mk("C1")}(a) \(E_\text{K} = \tfrac32kT = \tfrac32\times1.38\times10^{-23}\times300\).`,
				R`${mk("A1")}\(E_\text{K} = 6.21\times10^{-21}\ \text{J}\).`,
				R`${mk("C1")}(b) \(\tfrac12m\langle c^2\rangle = 6.21\times10^{-21}\).`,
				R`${mk("C1")}\(\langle c^2\rangle = \dfrac{2\times6.21\times10^{-21}}{4.65\times10^{-26}} = 2.67\times10^{5}\ \text{m}^2\,\text{s}^{-2}\).`,
				R`${mk("A1")}\(c_\text{r.m.s.} = \sqrt{2.67\times10^{5}} = 520\ \text{m s}^{-1}\).`,
			],
			answer: "(a) 6.2 × 10<sup>−21</sup> J (b) 520 m s<sup>−1</sup>",
			note: "Faster than sound in air. A smell still takes minutes to cross a room, because each molecule keeps colliding and changing direction.",
		},
		{
			level: "standard", title: "Speed from density", marks: 3,
			q: "<p>Air at a pressure of 1.01 × 10<sup>5</sup> Pa has a density of 1.20 kg m<sup>−3</sup>. Calculate the r.m.s. speed of its molecules.</p>",
			steps: [
				R`${mk("C1")}\(p = \tfrac13\dfrac{Nm}{V}\langle c^2\rangle\) and \(\dfrac{Nm}{V} = \rho\), so \(p = \tfrac13\rho\langle c^2\rangle\).`,
				R`${mk("C1")}\(\langle c^2\rangle = \dfrac{3\times1.01\times10^{5}}{1.20} = 2.53\times10^{5}\ \text{m}^2\,\text{s}^{-2}\).`,
				R`${mk("A1")}\(c_\text{r.m.s.} = 500\ \text{m s}^{-1}\).`,
			],
			answer: "500 m s<sup>−1</sup>",
			note: "Two ordinary measurements, pressure and density, reveal the speed of things far too small to see.",
		},
		{
			level: "hard", title: "Gas used from a cylinder", marks: 5,
			q: "<p>An oxygen cylinder of volume 0.040 m<sup>3</sup> is at 290 K. Oxygen is used until the pressure has fallen from 2.0 × 10<sup>6</sup> Pa to 1.2 × 10<sup>6</sup> Pa, at the same temperature. The molar mass of oxygen is 0.032 kg mol<sup>−1</sup>. Calculate the mass of oxygen used.</p>",
			steps: [
				R`${mk("C1")}The amount of gas changes, but \(V\) and \(T\) do not: \(\Delta n = \dfrac{V\,\Delta p}{RT}\).`,
				R`${mk("C1")}\(\Delta p = 2.0\times10^{6} - 1.2\times10^{6} = 0.8\times10^{6}\ \text{Pa}\).`,
				R`${mk("C1")}\(\Delta n = \dfrac{0.8\times10^{6}\times0.040}{8.31\times290} = 13.3\ \text{mol}\).`,
				R`${mk("C1 A1")}Mass \(= 13.3\times0.032 = 0.42\ \text{kg}\).`,
			],
			answer: "0.42 kg",
			note: R`\(p_1V_1/T_1 = p_2V_2/T_2\) is no use here because gas has left the cylinder. That equation is only for a fixed amount.`,
		},
		{
			level: "hard", title: "Two connected containers", marks: 7,
			q: `<p>Containers A and B hold the same ideal gas at 300 K. They are joined by a narrow tube of negligible volume with a closed valve.</p>${fig(vessels, "", 62)}<p>The valve is opened. The temperature stays at 300 K. Calculate (a) the final pressure and (b) the number of molecules that pass from A to B.</p>`,
			steps: [
				R`${mk("C1")}(a) The total number of molecules is constant. With \(N = \dfrac{pV}{kT}\) and the same \(T\) throughout: \(p_AV_A + p_BV_B = p(V_A+V_B)\).`,
				R`${mk("C1")}\(600 + 500 = p\times7.0\times10^{-3}\).`,
				R`${mk("A1")}\(p = 1.57\times10^{5}\ \text{Pa}\).`,
				R`${mk("C1")}(b) At the start, A holds \(N = \dfrac{600}{1.38\times10^{-23}\times300} = 1.45\times10^{23}\).`,
				R`${mk("C1")}At the end, A holds \(N = \dfrac{1.57\times10^{5}\times2.0\times10^{-3}}{4.14\times10^{-21}} = 7.59\times10^{22}\).`,
				R`${mk("C1 A1")}Number that leave: \(1.45\times10^{23} - 0.76\times10^{23} = 6.9\times10^{22}\).`,
			],
			answer: "(a) 1.6 × 10<sup>5</sup> Pa (b) 6.9 × 10<sup>22</sup>",
			note: "The final pressure lies between the two starting values, closer to B because B is larger.",
		},
		{
			level: "hard", title: "Helium and argon", marks: 6,
			q: "<p>A flask at 300 K contains a mixture of helium (molecular mass 4.0 u) and argon (40 u). (a) Explain why the two gases have the same mean kinetic energy per molecule. (b) Calculate the ratio of the r.m.s. speed of the helium to that of the argon. (c) Calculate the temperature at which argon would have the r.m.s. speed that helium has at 300 K.</p>",
			steps: [
				R`${mk("B1")}(a) They are in thermal equilibrium, so they are at the same temperature.`,
				R`${mk("B1")}The mean translational kinetic energy is \(\tfrac32kT\), which depends only on temperature.`,
				R`${mk("C1")}(b) \(c_\text{r.m.s.} = \sqrt{\dfrac{3kT}{m}}\), so at the same \(T\) the ratio is \(\sqrt{\dfrac{m_\text{Ar}}{m_\text{He}}} = \sqrt{\dfrac{40}{4.0}}\).`,
				R`${mk("A1")}Ratio \(= 3.2\).`,
				R`${mk("C1")}(c) For equal speeds, \(\dfrac{T}{m}\) must be the same: \(\dfrac{T}{40} = \dfrac{300}{4.0}\).`,
				R`${mk("A1")}\(T = 3000\ \text{K}\).`,
			],
			answer: "(b) 3.2 (c) 3000 K",
			note: "There was no need to convert u to kg. The conversion cancels in a ratio.",
		},
		{
			level: "critical", title: "Pressure from first principles", marks: 8,
			q: "<p>A molecule of mass 5.3 × 10<sup>−26</sup> kg moves at 480 m s<sup>−1</sup> at right angles to two opposite faces of a cubical box of side 0.20 m. (a) Calculate the change in momentum in one collision with a face. (b) Calculate the average force on that face due to this molecule. (c) An ideal gas in the box has a pressure of 1.0 × 10<sup>5</sup> Pa and molecules with an r.m.s. speed of 480 m s<sup>−1</sup>. Determine the number of molecules, and explain where a factor of 3 enters the calculation.</p>",
			steps: [
				R`${mk("C1 A1")}(a) \(\Delta p = 2mc = 2\times5.3\times10^{-26}\times480 = 5.1\times10^{-23}\ \text{N s}\).`,
				R`${mk("C1")}(b) Time between collisions with the same face: \(\dfrac{2L}{c} = \dfrac{0.40}{480} = 8.33\times10^{-4}\ \text{s}\).`,
				R`${mk("A1")}\(F = \dfrac{5.09\times10^{-23}}{8.33\times10^{-4}} = 6.1\times10^{-20}\ \text{N}\).`,
				R`${mk("B1")}(c) The molecules move randomly in three dimensions, so \(\langle c_x^2\rangle = \tfrac13\langle c^2\rangle\). On average each contributes one third of the force in (b).`,
				R`${mk("C1")}Force on the face: \(F_\text{total} = pL^2 = 1.0\times10^{5}\times0.040 = 4.0\times10^{3}\ \text{N}\).`,
				R`${mk("C1 A1")}\(N = \dfrac{4.0\times10^{3}}{\tfrac13\times6.1\times10^{-20}} = 2.0\times10^{23}\).`,
			],
			answer: "(a) 5.1 × 10<sup>−23</sup> N s (b) 6.1 × 10<sup>−20</sup> N (c) 2.0 × 10<sup>23</sup>",
			note: R`Check with \(pV = \tfrac13Nm\langle c^2\rangle\): it gives the same \(N\), because this <i>is</i> the derivation, with numbers in it.`,
		},
		{
			level: "critical", title: "Weather balloon", marks: 8,
			q: "<p>A weather balloon contains helium with a volume of 6.0 m<sup>3</sup> at a pressure of 1.01 × 10<sup>5</sup> Pa and a temperature of 288 K. It rises to a height where the pressure is 5.5 × 10<sup>3</sup> Pa and the temperature is 217 K. The helium is an ideal gas, always at the pressure and temperature of its surroundings. (a) Calculate the new volume. (b) Calculate the initial total kinetic energy of the helium atoms, and its value at the greater height. (c) By reference to molecules, explain how the pressure of the helium can be so much lower even though the r.m.s. speed has changed only a little.</p>",
			steps: [
				R`${mk("C1")}(a) \(\dfrac{p_1V_1}{T_1} = \dfrac{p_2V_2}{T_2}\), so \(V_2 = 6.0\times\dfrac{1.01\times10^{5}}{5.5\times10^{3}}\times\dfrac{217}{288}\).`,
				R`${mk("A1")}\(V_2 = 83\ \text{m}^3\).`,
				R`${mk("C1")}(b) Total kinetic energy \(= \tfrac32NkT = \tfrac32pV\).`,
				R`${mk("A1")}Initially \(\tfrac32\times1.01\times10^{5}\times6.0 = 9.1\times10^{5}\ \text{J}\).`,
				R`${mk("A1")}It is proportional to \(T\): \(9.1\times10^{5}\times\dfrac{217}{288} = 6.8\times10^{5}\ \text{J}\).`,
				R`${mk("B1")}(c) The volume is much larger, so there are far fewer molecules per unit volume.`,
				R`${mk("B1")}Molecules collide with each unit area of the wall much less often.`,
				R`${mk("B1")}The total rate of change of momentum per unit area, and so the force per unit area, is much smaller.`,
			],
			answer: "(a) 83 m<sup>3</sup> (b) 9.1 × 10<sup>5</sup> J, 6.8 × 10<sup>5</sup> J",
			note: "The balloon grows to about 14 times its volume. This is why weather balloons are launched looking half empty.",
		},
	],

	exam: {
		intro: "<p>Ideal gases appear regularly in Paper 4, sometimes as a full question and sometimes joined to temperature, thermodynamics or astronomy. The bookwork is very predictable: definitions, assumptions, the explanation of pressure and the kinetic energy derivation. Know those word for word and spend your thinking time on the numbers.</p>",
		patterns: [
			["State what is meant by an ideal gas", R`Two marks: \(pV\propto T\), <b>and</b> \(T\) is the thermodynamic temperature.`],
			["State two or three assumptions of the kinetic theory", "Finish the comparisons: “negligible compared with…”."],
			["Explain how molecules cause pressure", "Collisions, momentum change, force on molecule, force on wall, many collisions over an area."],
			[R`Show that \(E_\text{K} = \tfrac32kT\)`, R`Equate \(NkT\) and \(\tfrac13Nm\langle c^2\rangle\). State \(E_\text{K} = \tfrac12m\langle c^2\rangle\) explicitly.`],
			["Find <i>N</i>, <i>n</i>, <i>T</i> or an r.m.s. speed", "Kelvin, pascals, cubic metres. Square root at the end."],
			["Sketch r.m.s. speed, kinetic energy or volume against temperature", R`\(E_\text{K}\) is a straight line through the origin (in kelvin); \(c_\text{r.m.s.}\) is a curve of decreasing gradient.`],
			["Compare two gas samples, or draw conclusions from graphs", R`Use the gradient. \(pV\) against \(T\) gives \(N\); \(\langle c^2\rangle\) against \(T\) gives \(m\).`],
		],
		wording: [
			["State what is meant by an ideal gas", R`A gas that obeys \(pV\propto T\), where \(p\) is pressure, \(V\) is volume and \(T\) is thermodynamic temperature.`],
			["Explain how molecular movement causes pressure", "Molecules collide with the walls and their momentum changes. The wall exerts a force on the molecule, so the molecule exerts a force on the wall. Many molecules exert force over the area of the wall, which is pressure."],
			[R`State the meaning of \(\langle c^2\rangle\)`, "The mean-square speed of the molecules."],
			["Explain why an ideal gas has no molecular potential energy", "There are no forces between the molecules (except during collisions), so the potential energy is zero."],
			["Suggest why a gas at very high pressure is not ideal", "The molecules are very close together, so the forces between them, or their volume compared with the volume of the gas, are not negligible."],
		],
		mistakes: [
			"Leaving temperature in degrees Celsius.",
			"Describing graphs without making a deduction. The March 2026 examiner report picked this out: say what the gradient <b>tells you</b> about the gas.",
			"Being vague about “the mass”. Say whether it is the mass of one molecule or of the whole gas.",
			R`Forgetting the final square root, or squaring the mean speed to get \(\langle c^2\rangle\).`,
			"Saying that molecules collide “with each other” to explain pressure. It is collisions with the <b>walls</b> that matter.",
			R`Using \(p_1V_1/T_1 = p_2V_2/T_2\) when gas has been added or removed.`,
		],
	},

	practice: [
		{ level: "easy", q: R`A sample contains \(3.0\times10^{24}\) molecules. Calculate the amount of substance.`, a: R`\(n = N/N_\text{A} = 5.0\ \text{mol}\)` },
		{ level: "easy", q: R`Calculate the volume of 1.00 mol of an ideal gas at 273 K and \(1.01\times10^{5}\ \text{Pa}\).`, a: R`\(V = nRT/p = 0.0225\ \text{m}^3\)` },
		{ level: "standard", q: "The pressure of a fixed mass of ideal gas is halved and its thermodynamic temperature is tripled. By what factor does the volume change?", a: R`\(V\propto T/p\), so \(3/0.5 = 6\) times larger` },
		{ level: "standard", q: "Four molecules have speeds 200, 300, 400 and 700 m s<sup>−1</sup>. Calculate their mean speed and r.m.s. speed.", a: R`Mean \(400\ \text{m s}^{-1}\); r.m.s. \(= \sqrt{(4+9+16+49)\times10^{4}/4} = 440\ \text{m s}^{-1}\)` },
		{ level: "standard", q: "The thermodynamic temperature of an ideal gas is doubled. State the factor by which each of these changes: mean kinetic energy of a molecule, mean-square speed, r.m.s. speed.", a: R`2, 2, \(\sqrt2 = 1.4\)` },
		{ level: "hard", q: R`At what temperature would hydrogen molecules (mass \(3.34\times10^{-27}\ \text{kg}\)) have an r.m.s. speed of \(1.1\times10^{4}\ \text{m s}^{-1}\), about the escape speed from the Earth?`, a: R`\(T = m\langle c^2\rangle/3k = 9800\ \text{K}\)` },
		{ level: "hard", q: "An air bubble rises from a depth of 25 m in a lake, where the temperature is 6 °C, to the surface, where it is 18 °C. Atmospheric pressure is 1.01 × 10<sup>5</sup> Pa and the density of water is 1000 kg m<sup>−3</sup>. Calculate the ratio of its final volume to its initial volume.", a: R`Pressure at depth \(= 1.01\times10^{5} + 1000\times9.81\times25 = 3.46\times10^{5}\ \text{Pa}\); ratio \(= \dfrac{3.46}{1.01}\times\dfrac{291}{279} = 3.6\)` },
		{ level: "hard", q: "Air in a room is warmed from 10 °C to 25 °C at constant pressure. The room is not airtight. Calculate the percentage of the air molecules that leave.", a: R`\(p\) and \(V\) constant, so \(N\propto1/T\): \(1-283/298 = 5.0\%\)` },
		{ level: "critical", q: R`An ideal gas is at \(1.0\times10^{5}\ \text{Pa}\) and 300 K. (a) Estimate the mean separation of its molecules by giving each one an equal cube of space. (b) The diameter of a molecule is about \(3\times10^{-10}\ \text{m}\). Comment on an assumption of the kinetic theory.`, a: R`(a) \(V/N = kT/p = 4.14\times10^{-26}\ \text{m}^3\); cube root \(= 3.5\times10^{-9}\ \text{m}\). (b) The separation is over ten times the diameter, so the molecules fill well under 0.1% of the space: their volume is negligible compared with that of the gas` },
		{ level: "critical", q: "Two flasks contain equal numbers of molecules of different ideal gases at the same temperature. Flask Y has twice the volume of flask X, and its molecules have four times the mass. Compare the pressures, the mean kinetic energies per molecule and the r.m.s. speeds.", a: R`Pressure in Y is half that in X (\(p = NkT/V\)). Mean kinetic energies are equal (same \(T\)). R.m.s. speed in Y is half that in X (\(c_\text{r.m.s.}\propto1/\sqrt m\))` },
	],

	recap: [
		R`\(N = nN_\text{A}\) and \(k = R/N_\text{A}\). Keep \(n\) (moles) and \(N\) (molecules) apart.`,
		R`Ideal gas: obeys \(pV\propto T\), with \(T\) thermodynamic. \(pV = nRT = NkT\).`,
		"Assumptions: random motion, negligible molecular volume, no forces between collisions, elastic collisions, negligible collision time.",
		"Pressure: molecules hit walls, momentum changes, so there is a force on the wall over an area.",
		R`\(pV = \tfrac13Nm\langle c^2\rangle\); the \(\tfrac13\) comes from three equal directions.`,
		R`\(\tfrac12m\langle c^2\rangle = \tfrac32kT\): temperature sets the mean kinetic energy, so \(c_\text{r.m.s.}\propto\sqrt T\).`,
		R`No potential energy in an ideal gas, so internal energy depends only on temperature.`,
	],

	checks: [
		["N2 n", 0.056 / 0.028, 2], ["N2 N", 2 * NA, 1.2e24], ["m N2", mN, 4.65e-26], ["CO2", 0.25 * NA, 1.5e23], ["R/NA", Rg / NA, k], ["7 pct", (313 / 293 - 1) * 100, 7, 0.03], ["quick rms", Math.sqrt(41 / 3), 3.7],
		["rms 300", rms(300), 517], ["rms 900", rms(900), 895], ["wall hits per m2 per s", (1e5 / kT) * Math.sqrt((8 * kT) / (Math.PI * 4.65e-26)) / 4, 2.88e27],
		["Ex1", 0.5 * NA, 3.0e23], ["Ex1b", mN, 4.7e-26, 0.015], ["Ex2", (2.5 * Rg * 293) / 0.06, 1.0e5, 0.015], ["Ex3", (2.4e5 * 314) / 285, 2.64e5], ["Ex3 wrong", (2.4e5 * 41) / 12, 8.2e5],
		["Ex4 E", 1.5 * kT, 6.21e-21], ["Ex4 c2", (3 * kT) / 4.65e-26, 2.67e5], ["Ex4 c", rms(300), 520], ["Ex5 c2", 3.03e5 / 1.2, 2.53e5], ["Ex5", Math.sqrt(3.03e5 / 1.2), 500],
		["Ex6 n", (0.8e6 * 0.04) / (Rg * 290), 13.3], ["Ex6 m", (0.032 * 0.8e6 * 0.04) / (Rg * 290), 0.42, 0.015],
		["Ex7 p", pf, 1.57e5], ["Ex7 N1", 600 / kT, 1.45e23], ["Ex7 N2", (pf * 2e-3) / kT, 7.59e22], ["Ex7 dN", (600 - pf * 2e-3) / kT, 6.9e22],
		["Ex8", Math.sqrt(10), 3.2, 0.015], ["Ex8 T", (300 * 40) / 4, 3000],
		["Ex9 dp", 2 * 5.3e-26 * 480, 5.09e-23], ["Ex9 t", 0.4 / 480, 8.33e-4], ["Ex9 F", (5.3e-26 * 480 ** 2) / 0.2, 6.1e-20], ["Ex9 N", (3 * 1e5 * 0.008) / (5.3e-26 * 480 ** 2), 2.0e23, 0.02],
		["Ex10 V", ((6 * 1.01e5) / 5.5e3) * (217 / 288), 83], ["Ex10 K", 1.5 * 1.01e5 * 6, 9.1e5], ["Ex10 K2", (1.5 * 1.01e5 * 6 * 217) / 288, 6.8e5], ["Ex10 x", (1.01e5 / 5.5e3) * (217 / 288), 14, 0.02],
		["P1", 3e24 / NA, 5.0], ["P2", (Rg * 273) / 1.01e5, 0.0225], ["P4", Math.sqrt(78e4 / 4), 440], ["P4m", 1600 / 4, 400], ["P5", Math.SQRT2, 1.4, 0.011], ["P6", (3.34e-27 * 1.21e8) / (3 * k), 9800], ["P7 p", 1.01e5 + 9810 * 25, 3.46e5], ["P7", ((1.01e5 + 9810 * 25) / 1.01e5) * (291 / 279), 3.6], ["P8", (1 - 283 / 298) * 100, 5.0], ["P9", kT / 1e5, 4.14e-26], ["P9 d", Math.cbrt(kT / 1e5), 3.5e-9, 0.015], ["P9 pct", ((Math.PI / 6) * 27e-30) / (kT / 1e5) * 100, 0.034, 0.02],
	],
};
