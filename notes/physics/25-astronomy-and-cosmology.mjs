import { arrow, C, circle, def, derive, dot, ellipse, fig, figs, group, key, law, line, M, mk, plot, quick, R, rect, story, svg, T, table, tip, trap } from "../lib/kit.mjs";

const c = 3.0e8;
const sig = 5.67e-8;
const H0 = 2.3e-18;
const yr = 365 * 24 * 3600;
const flux = (L, d) => L / (4 * Math.PI * d * d);
const lum = (r, T4) => 4 * Math.PI * sig * r * r * T4 ** 4;
const rad = (L, T4) => Math.sqrt(L / (4 * Math.PI * sig * T4 ** 4));

// ---------- figures ----------

const galaxy = (x, y, s, a, col) => group(`translate(${x} ${y}) rotate(${a}) scale(${s})`, ellipse(0, 0, 26, 9, { fill: "#eef1fb", c: col, w: 1.3 }), ellipse(0, 0, 15, 5, { fill: "#d5dcf5", c: "none" }), circle(0, 0, 4.5, { fill: col, c: "none" }));

const cover = svg(
	620, 180,
	galaxy(310, 92, 1.25, -14, C.blue), T(310, 134, "our Galaxy"),
	galaxy(222, 70, 0.9, 30, C.orange), arrow(194, 62, 162, 53, { c: C.orange }), galaxy(400, 120, 0.9, -40, C.orange), arrow(430, 128, 460, 136, { c: C.orange }),
	galaxy(96, 124, 0.8, 10, C.orange), arrow(72, 129, 12, 141, { c: C.orange }), galaxy(520, 52, 0.8, 24, C.orange), arrow(546, 46, 606, 33, { c: C.orange }),
	T(130, 166, "further away: faster", { c: C.orange }), T(500, 166, "further away: faster", { c: C.orange }),
);

const spread = svg(
	480, 210,
	circle(40, 100, 13, { fill: "#ffe9a8", c: "#b58900" }), T(40, 134, "star, L"),
	// square patches at d, 2d, 3d: side in proportion to distance
	[[130, 26, 1], [220, 52, 2], [310, 78, 3]].map(([x, s, n]) => {
		const sk = s * 0.35;
		const y0 = 100 - s / 2;
		const P = (u, v) => [x - sk / 2 + (sk * u) / n, y0 + (s * v) / n + (sk * u) / n / 2 - sk / 4];
		const cells = [];
		for (let i = 0; i <= n; i++) cells.push(line(...P(i, 0), ...P(i, n), { c: C.blue, w: 1.4 }), line(...P(0, i), ...P(n, i), { c: C.blue, w: 1.4 }));
		return cells.join("");
	}),
	line(52, 95, 324, 61, { c: "#d9b64a", w: 1 }), line(52, 105, 324, 146, { c: "#d9b64a", w: 1 }),
	M(130, 172, "d"), M(220, 172, "2d"), M(310, 172, "3d"), T(130, 194, "1 square"), T(220, 194, "4 squares"), T(310, 194, "9 squares"),
	T(366, 92, "same power,", { a: "start" }), T(366, 109, "larger area", { a: "start" }),
);

const fluxPlot = plot({
	w: 400, h: 230, x: [0, 5], y: [0, 1.1], xl: R`\text{distance from star}`, yl: R`F`, xt: [[1, "d"], [2, "2d"], [3, "3d"], [4, "4d"]], yt: [[1, "F_1"], [0.25, R`\tfrac14F_1`]],
	curves: [{ f: (x) => 1 / (x * x), from: 0.96, to: 4.9, c: C.blue }],
	lines: [{ from: [1, 0], to: [1, 1] }, { from: [0, 1], to: [1, 1] }, { from: [2, 0], to: [2, 0.25] }, { from: [0, 0.25], to: [2, 0.25] }],
	points: [{ at: [1, 1] }, { at: [2, 0.25] }],
	texts: [{ at: [2.3, 0.66], m: R`F \propto \dfrac{1}{d^2}`, a: "start", c: C.blue }],
});

const hck = (6.626e-34 * 2.998e8) / 1.381e-23;
const planck = (nm, K) => (nm < 60 ? 0 : 1 / ((nm * 1e-9) ** 5 * (Math.exp(hck / (nm * 1e-9 * K)) - 1)));
const pk = (K) => 2.898e6 / K;
const norm = planck(pk(6000), 6000);
const bb = plot({
	w: 460, h: 280, x: [0, 2000], y: [0, 1.12], xl: R`\text{wavelength / nm}`, yl: R`\text{intensity}`, xt: [500, 1000, 1500, 2000], yt: [],
	fills: [],
	curves: [[6000, C.blue], [5000, C.teal], [4000, C.orange]].map(([K, col]) => ({ f: (l) => planck(l, K) / norm, c: col, n: 400 })),
	lines: [6000, 5000, 4000].map((K) => ({ from: [pk(K), 0], to: [pk(K), planck(pk(K), K) / norm] })),
	points: [6000, 5000, 4000].map((K) => ({ at: [pk(K), planck(pk(K), K) / norm] })),
	texts: [{ at: [1080, 1.02], s: "top curve: 6000 K", c: C.blue, a: "start" }, { at: [1080, 0.94], s: "middle curve: 5000 K", c: C.teal, a: "start" }, { at: [1080, 0.86], s: "lowest curve: 4000 K", c: C.orange, a: "start" }, { at: [1080, 0.73], s: "hotter: higher peak,", a: "start" }, { at: [1080, 0.65], s: "at a shorter wavelength", a: "start" }],
});

const wien = plot({
	w: 330, h: 230, x: [0, 5], y: [0, 5], xl: R`1/T`, yl: R`\lambda_{\max}`, xt: [], yt: [],
	curves: [{ f: (x) => 0.86 * x, from: 0, to: 4.9, c: C.blue }], texts: [{ at: [0.5, 4.1], s: "straight line through origin", a: "start" }],
});
const sizes = svg(
	330, 210,
	circle(92, 92, 74, { fill: "#f8c9b0", c: C.orange }), T(92, 88, "cool star"), T(92, 105, "large radius"),
	circle(250, 92, 18.5, { fill: "#cfdefb", c: C.blue }), T(250, 134, "hot star"), T(250, 151, "small radius"), T(166, 198, "same luminosity, T ratio 2, r ratio 1/4"),
);

const lines = (() => {
	// Lines drawn at rest wavelengths and shifted by 5% (shift in proportion to wavelength).
	const X = (nm) => 40 + ((nm - 400) / 310) * 380;
	const rest = [434, 486, 589, 656];
	const row = (y, z, lab) => [rect(40, y, 380, 34, { fill: "#101820", c: "none", r: 2 }), rest.map((l) => line(X(l * z), y, X(l * z), y + 34, { c: "#ffd479", w: 2.4 })), T(40, y - 8, lab, { a: "start" })];
	return svg(
		460, 200, row(26, 1, "Lamp in the laboratory"), row(88, 1.05, ""),
		rest.map((l) => arrow(X(l), 62, X(l * 1.05), 84, { c: C.orange, w: 1.3, head: 6 })),
		T(40, 138, "Same lines from a distant galaxy", { a: "start" }), arrow(130, 162, 330, 162), T(230, 184, "increasing wavelength"),
	);
})();

const dopp = svg(
	460, 190,
	[0, 1, 2, 3, 4].map((i) => circle(232 - i * 14, 90, 14 + i * 17, { c: C.blue, w: 1.4 })),
	dot(240, 90, 5, C.orange), arrow(248, 90, 284, 90, { c: C.orange, w: 2.2 }), T(270, 78, "v", { i: true, c: C.orange }),
	T(52, 84, "observer sees", { size: 12.5 }), T(52, 100, "longer waves", { size: 12.5, b: true }), T(396, 84, "observer sees", { size: 12.5 }), T(396, 100, "shorter waves", { size: 12.5, b: true }), T(240, 184, "source moving to the right", { size: 12.5, c: C.orange }),
);

const hubble = plot({
	w: 420, h: 250, x: [0, 5], y: [0, 12], xl: R`d\,/\,10^{24}\,\text{m}`, yl: R`v\,/\,10^{6}\,\text{m s}^{-1}`, xt: [1, 2, 3, 4], yt: [2, 4, 6, 8, 10], grid: true,
	curves: [{ f: (x) => 2.3 * x, from: 0, to: 4.9, c: C.blue }],
	points: [[0.5, 1.4], [1.0, 2.0], [1.5, 3.8], [2.0, 4.3], [2.6, 6.3], [3.1, 6.9], [3.7, 8.8], [4.3, 9.7]].map((at) => ({ at, c: C.orange, cross: true })),
	texts: [{ at: [2.9, 3.4], m: R`\text{gradient} = H_0`, a: "start", c: C.blue }],
});

const raisins = (() => {
	const dots = [-60, -30, 0, 30, 60];
	const loaf = (x, k, lab) => [ellipse(x, 84, 76 * k, 40 * k, { fill: "#f6ead2", c: "#b58900" }), dots.map((d) => dot(x + d * k, 84, 5, d === 0 ? C.blue : C.ink)), T(x, 178, lab)];
	return svg(
		520, 190, loaf(90, 0.9, "earlier"), arrow(172, 84, 214, 84), loaf(362, 1.8, "later: every gap has doubled"),
		arrow(422, 100, 442, 100, { c: C.orange, w: 1.6, head: 7 }), arrow(476, 100, 514, 100, { c: C.orange, w: 1.6, head: 7 }),
	);
})();

const rewind = plot({
	w: 420, h: 230, x: [-1.15, 0.35], y: [0, 1.35], xl: R`\text{time}`, yl: R`\text{distance from us}`, xt: [[-1, R`-1/H_0`], [0, R`\text{now}`]], yt: [], left: true,
	curves: [{ pts: [[-1, 0], [0.3, 1.3]], c: C.blue }, { pts: [[-1, 0], [0.3, 0.65]], c: C.orange }],
	points: [{ at: [-1, 0], c: C.ink }, { at: [0, 1], c: C.blue }, { at: [0, 0.5], c: C.orange }],
	lines: [{ from: [0, 0], to: [0, 1] }],
	texts: [{ at: [-0.62, 0.72], s: "distant galaxy", c: C.blue }, { at: [-0.18, 0.2], s: "nearer galaxy", c: C.orange }],
});

// ---------- calculations quoted in the notes ----------
const d6 = Math.sqrt(1.2e36 / (4 * Math.PI * 2.6e-14));
const T7 = (5800 * 500) / 750;
const L7 = 4 * Math.PI * 6.1e18 ** 2 * 1.1e-8;

export default {
	num: 25,
	code: "A2",
	name: "Astronomy and cosmology",
	papers: "Paper 4",
	hook: "Nobody has ever visited a star. Yet from its light alone we can find its temperature, its size, its distance and its speed, and even the age of the Universe.",
	cover,
	learn: [
		"use luminosity, radiant flux intensity and the inverse square law",
		"explain how standard candles give distances to galaxies",
		"use Wien's displacement law and the Stefan–Boltzmann law to estimate the radius of a star",
		"explain redshift and calculate the speed of a galaxy",
		"use Hubble's law and explain how it leads to the Big Bang theory",
	],
	need: ["Power and intensity (topics 5 and 7)", "Line spectra (topic 22)", "The Doppler effect for sound (topic 7)", "Thermodynamic temperature in kelvin (topic 14)"],

	body: R`
<h2>How bright is a star?</h2>
<p>A candle on your desk looks brighter than a star, but it is not. We need two different quantities: how much a star <b>gives out</b>, and how much <b>arrives here</b>.</p>
${def("Luminosity L", "<p>The <b>total power</b> of radiation <b>emitted</b> by the star. Unit: watt (W).</p>")}
${def("Radiant flux intensity F", "<p>The radiant power passing normally through a surface <b>per unit area</b>. Unit: W m<sup>−2</sup>. This is what we measure at the Earth.</p>")}
<p>The Sun has a luminosity of about \(3.83\times10^{26}\ \text{W}\).</p>
<h3>The inverse square law</h3>
${fig(spread, "At twice the distance the same power is spread over four times the area.", 72)}
<p>At distance \(d\), the power \(L\) has spread evenly over a sphere of surface area \(4\pi d^2\). So</p>
\[ F = \frac{L}{4\pi d^2} \]
${fig(fluxPlot, "Double the distance, quarter the flux.", 60)}
<p>This assumes that the star radiates equally in all directions and that nothing between us and the star absorbs the radiation.</p>
${quick("A star is moved to three times its original distance. What happens to F, and to L?", "F falls to 1/9. L does not change: it belongs to the star.")}

<h2>Standard candles</h2>
${def("Standard candle", "<p>An astronomical object of <b>known luminosity</b>.</p>")}
<p>Nearly every distance beyond our own Galaxy depends on this idea. Some objects, such as certain variable stars (Cepheids) and a particular type of supernova (type Ia), have a luminosity that can be worked out from how their brightness changes. To find the distance to a galaxy:</p>
<ol><li>Find a standard candle <b>in that galaxy</b>. Its luminosity \(L\) is known.</li><li><b>Measure</b> its radiant flux intensity \(F\) at the Earth.</li><li><b>Calculate</b> \(d\) from \(F = \dfrac{L}{4\pi d^2}\), so \(d = \sqrt{\dfrac{L}{4\pi F}}\).</li></ol>
${story("Street lights at night", "<p>Every lamp along a road is the same model. If one looks dim, you know at once that it is far away, not feeble. Standard candles let astronomers reason the same way about galaxies.</p>")}

<h2>The colour of a star gives its temperature</h2>
<p>A hot object emits a continuous range of wavelengths. As it gets hotter, two things happen: it emits <b>more</b> at every wavelength, and the peak moves to a <b>shorter</b> wavelength. This is why cooler stars look red and very hot stars look blue.</p>
${fig(bb, "Radiation from three objects of the same size at different surface temperatures.", 70)}
${law("Wien's displacement law", R`<p>The wavelength \(\lambda_{\max}\) at which the maximum rate of emission occurs is <b>inversely proportional</b> to the <b>thermodynamic temperature</b> \(T\) of the surface of the object:</p>\[ \lambda_{\max} \propto \frac{1}{T} \]`)}
<p>The easiest way to use it is to compare with a star you know. Since \(\lambda_{\max}T\) is constant:</p>
\[ \lambda_1T_1 = \lambda_2T_2 \]
<p>For the Sun, \(T \approx 5800\ \text{K}\) and \(\lambda_{\max} \approx 500\ \text{nm}\).</p>
${trap("λ<sub>max</sub> is not the maximum wavelength", "<p>It is the wavelength at which <b>most</b> is emitted: the peak of the curve. The star also emits at much longer wavelengths.</p>")}

<h2>The Stefan–Boltzmann law and the size of a star</h2>
${law("Stefan–Boltzmann law", R`<p>For a spherical star of radius \(r\) and surface temperature \(T\):</p>\[ L = 4\pi\sigma r^2T^4 \]<p>\(\sigma = 5.67\times10^{-8}\ \text{W m}^{-2}\,\text{K}^{-4}\) is the Stefan–Boltzmann constant.</p>`)}
<p>Two things make a star luminous: a large surface area (\(4\pi r^2\)) and a high temperature. Temperature is the more powerful, because of the fourth power. Double \(T\) and the luminosity rises by \(2^4 = 16\) times.</p>
${figs([
	[wien, "Wien's law as a graph."],
	[sizes, "Drawn to scale: a cool star must be large to be as luminous as a hot one."],
])}
${key("Measuring the radius of a star from its light", R`<ol><li>Measure \(\lambda_{\max}\) from the spectrum. Use <b>Wien's law</b> to find \(T\).</li><li>Measure \(F\) and use the known distance \(d\) in \(L = 4\pi d^2F\) to find \(L\).</li><li>Use the <b>Stefan–Boltzmann law</b> to find \(r = \sqrt{\dfrac{L}{4\pi\sigma T^4}}\).</li></ol>`)}
${derive("Radius directly from F and d", [
	R`Set the two expressions for luminosity equal: \(4\pi d^2F = 4\pi\sigma r^2T^4\).`,
	R`Cancel \(4\pi\): \(d^2F = \sigma r^2T^4\).`,
	R`So \(r = \dfrac{d}{T^2}\sqrt{\dfrac{F}{\sigma}}\).`,
])}
${trap("Two different distances", R`<p>\(d\) is the distance from the star to the <b>observer</b>. \(r\) is the <b>radius of the star</b>. Both formulas contain \(4\pi\) and a square, so they are easy to mix up.</p>`)}
${quick("Two stars have the same radius. One has twice the surface temperature. Compare their luminosities.", R`The hotter one is \(2^4 = 16\) times more luminous.`)}

<h2>Redshift: galaxies on the move</h2>
<p>Light from a galaxy contains spectral lines of known elements, such as hydrogen. The <b>pattern</b> is the same as in the laboratory, but every line is at a longer wavelength.</p>
${fig(lines, "The pattern is recognisable, but shifted towards the red. Here every wavelength is 5% longer, so lines of longer wavelength move further.", 72)}
${def("Redshift", "<p>An <b>increase in the observed wavelength</b> (decrease in the observed frequency) of electromagnetic radiation, because the source is <b>moving away</b> from the observer.</p>")}
${fig(dopp, "The Doppler effect. Waves behind a moving source are stretched, and those ahead are squashed.", 70)}
<p>For a source moving at speed \(v\) much less than the speed of light:</p>
\[ \frac{\Delta\lambda}{\lambda} \approx \frac{\Delta f}{f} \approx \frac{v}{c} \]
<p>\(\Delta\lambda\) is the change in wavelength and \(\lambda\) is the wavelength <b>emitted</b> by the source, which is the laboratory value.</p>
${trap("Divide by the right wavelength", R`<p>Use the <b>laboratory</b> (emitted) wavelength on the bottom, not the observed one. For a receding galaxy, <b>add</b> \(\Delta\lambda\) to find the observed wavelength, and <b>subtract</b> \(\Delta f\) to find the observed frequency.</p>`)}
<p>Almost all galaxies show redshift, whichever way we look. So almost all galaxies are moving <b>away</b> from us, and from each other. The conclusion is that <b>the Universe is expanding</b>.</p>
${quick("A hydrogen line of wavelength 656 nm is observed at 650 nm. What does this tell you?", "The wavelength has decreased (a blueshift), so the source is moving towards us.")}

<h2>Hubble's law and the Big Bang</h2>
<p>Combine two measurements for many galaxies: distance from standard candles, and speed from redshift.</p>
${fig(hubble, "Illustrative data. The scatter arises because galaxies also have their own individual motions.", 66)}
${law("Hubble's law", R`<p>The <b>speed of recession</b> of a galaxy from an observer is <b>directly proportional</b> to its <b>distance</b> from the observer:</p>\[ v \approx H_0d \]`)}
<p>The Hubble constant \(H_0\) is about \(2.3\times10^{-18}\ \text{s}^{-1}\). In this course use SI units only: \(v\) in m s<sup>−1</sup>, \(d\) in m, \(H_0\) in s<sup>−1</sup>.</p>
<h3>Are we at the centre?</h3>
${fig(raisins, "Raisins in rising dough. From the blue raisin, the next one has moved one step away, and the one after that has moved two steps in the same time.", 82)}
<p>No. Choose any raisin and you see the same thing: all the others move away, and the more distant ones move faster. Expansion looks the same from everywhere, so nothing about it needs a centre.</p>
<h3>Run the film backwards</h3>
${fig(rewind, "If each galaxy had always moved at its present speed, all of them would have been together at the same moment.", 64)}
<p>A galaxy at distance \(d\) moving at \(v = H_0d\) has taken a time</p>
\[ t = \frac{d}{v} = \frac{1}{H_0} = \frac{1}{2.3\times10^{-18}} = 4.3\times10^{17}\ \text{s} \approx 1.4\times10^{10}\ \text{years} \]
<p>The distance cancels, so the answer is the same for every galaxy. This is an <b>estimate</b> of the age of the Universe, because it assumes that the speeds have always been the same.</p>
${key("From redshift to the Big Bang", "<ol><li>Light from distant galaxies is redshifted.</li><li>So the galaxies are moving away from us and from each other.</li><li>Speed is proportional to distance, so the Universe is expanding.</li><li>In the past, all the matter was closer together.</li><li>So the Universe began from a very small, very hot, very dense state: the <b>Big Bang</b>.</li></ol>")}
${trap("Redshift is caused by motion, not by distance", "<p>Do not write “the light is redshifted because the galaxy is far away”. It is redshifted because the galaxy is <b>moving away</b>. Distance is linked to speed by Hubble's law.</p>")}
`,

	formulas: [
		{ tex: R`F = \frac{L}{4\pi d^2}`, says: "Radiant flux intensity at distance <i>d</i> from a star", where: R`\(F\) in W m<sup>−2</sup>, \(L\) in W, \(d\) in m`, given: false },
		{ tex: R`\lambda_{\max} \propto \frac{1}{T}`, says: "Wien's displacement law", where: R`\(T\) in K. Use as \(\lambda_1T_1 = \lambda_2T_2\)`, given: false },
		{ tex: R`L = 4\pi\sigma r^2T^4`, says: "Stefan–Boltzmann law", where: R`\(r\) = radius of star, \(\sigma = 5.67\times10^{-8}\ \text{W m}^{-2}\,\text{K}^{-4}\)`, given: true },
		{ tex: R`\frac{\Delta\lambda}{\lambda} \approx \frac{\Delta f}{f} \approx \frac{v}{c}`, says: "Doppler shift of electromagnetic radiation", where: R`\(\lambda, f\) = emitted values; \(v \ll c\)`, given: true },
		{ tex: R`v \approx H_0d`, says: "Hubble's law", where: R`\(H_0\) in s<sup>−1</sup>, \(d\) in m`, given: false },
		{ tex: R`t \approx \frac{1}{H_0}`, says: "Estimate of the age of the Universe", where: "assumes constant speeds", given: false },
	],

	examples: [
		{
			level: "easy", title: "Light arriving", marks: 2,
			q: R`<p>A star has luminosity \(8.0\times10^{27}\ \text{W}\) and is \(2.0\times10^{17}\ \text{m}\) from the Earth. Calculate its radiant flux intensity at the Earth.</p>`,
			steps: [R`${mk("C1")}\(F = \dfrac{L}{4\pi d^2} = \dfrac{8.0\times10^{27}}{4\pi(2.0\times10^{17})^2}\).`, R`${mk("A1")}\(F = 1.6\times10^{-8}\ \text{W m}^{-2}\).`],
			answer: R`\(1.6\times10^{-8}\ \text{W m}^{-2}\)`,
		},
		{
			level: "easy", title: "Taking a star's temperature", marks: 2,
			q: "<p>The Sun has a surface temperature of 5800 K and its emission peaks at 500 nm. The emission from another star peaks at 290 nm. Calculate the surface temperature of that star.</p>",
			steps: [R`${mk("C1")}\(\lambda_1T_1 = \lambda_2T_2\), so \(T = \dfrac{500\times5800}{290}\).`, R`${mk("A1")}\(T = 1.0\times10^{4}\ \text{K}\).`],
			answer: R`\(1.0\times10^{4}\ \text{K}\)`,
			note: "A shorter peak wavelength means a hotter star. The nanometres cancel in the ratio.",
		},
		{
			level: "standard", title: "A red giant", marks: 3,
			q: R`<p>A star has luminosity \(3.0\times10^{29}\ \text{W}\) and surface temperature 3600 K. Calculate its radius.</p>`,
			steps: [
				R`${mk("C1")}\(L = 4\pi\sigma r^2T^4\), so \(r^2 = \dfrac{L}{4\pi\sigma T^4}\).`,
				R`${mk("C1")}\(r^2 = \dfrac{3.0\times10^{29}}{4\pi\times5.67\times10^{-8}\times3600^4} = 2.51\times10^{21}\ \text{m}^2\).`,
				R`${mk("A1")}\(r = 5.0\times10^{10}\ \text{m}\).`,
			],
			answer: R`\(5.0\times10^{10}\ \text{m}\)`,
			note: "Do not forget the final square root, or the fourth power on the temperature.",
		},
		{
			level: "standard", title: "A galaxy's speed and distance", marks: 4,
			q: R`<p>A spectral line has wavelength 589.0 nm in the laboratory and 601.5 nm in light from a galaxy. The Hubble constant is \(2.3\times10^{-18}\ \text{s}^{-1}\). Calculate (a) the speed of the galaxy relative to the Earth and (b) its distance.</p>`,
			steps: [
				R`${mk("C1")}\(\Delta\lambda = 601.5 - 589.0 = 12.5\ \text{nm}\), and \(v = c\dfrac{\Delta\lambda}{\lambda} = 3.00\times10^{8}\times\dfrac{12.5}{589.0}\).`,
				R`${mk("A1")}\(v = 6.37\times10^{6}\ \text{m s}^{-1}\), away from the Earth.`,
				R`${mk("C1")}(b) \(d = \dfrac{v}{H_0} = \dfrac{6.37\times10^{6}}{2.3\times10^{-18}}\).`,
				R`${mk("A1")}\(d = 2.8\times10^{24}\ \text{m}\).`,
			],
			answer: R`(a) \(6.37\times10^{6}\ \text{m s}^{-1}\) (b) \(2.8\times10^{24}\ \text{m}\)`,
		},
		{
			level: "standard", title: "Working in frequency", marks: 3,
			q: R`<p>A galaxy is moving away from the Earth at \(1.8\times10^{7}\ \text{m s}^{-1}\). Hydrogen in the galaxy emits light of frequency \(4.57\times10^{14}\ \text{Hz}\). Calculate the frequency observed on the Earth.</p>`,
			steps: [
				R`${mk("C1")}\(\Delta f = f\dfrac{v}{c} = 4.57\times10^{14}\times\dfrac{1.8\times10^{7}}{3.00\times10^{8}} = 2.74\times10^{13}\ \text{Hz}\).`,
				R`${mk("C1")}The source is receding, so the observed frequency is lower: \(4.57\times10^{14} - 0.274\times10^{14}\).`,
				R`${mk("A1")}\(f = 4.30\times10^{14}\ \text{Hz}\).`,
			],
			answer: R`\(4.30\times10^{14}\ \text{Hz}\)`,
		},
		{
			level: "hard", title: "Measuring the Hubble constant", marks: 6,
			q: R`<p>A supernova used as a standard candle has a luminosity of \(1.2\times10^{36}\ \text{W}\). Its radiant flux intensity at the Earth is \(2.6\times10^{-14}\ \text{W m}^{-2}\). Redshift shows that its galaxy is receding at \(4.4\times10^{6}\ \text{m s}^{-1}\). Determine (a) the distance to the galaxy, (b) a value for the Hubble constant and (c) an estimate of the age of the Universe in years.</p>`,
			steps: [
				R`${mk("C1")}\(d = \sqrt{\dfrac{L}{4\pi F}} = \sqrt{\dfrac{1.2\times10^{36}}{4\pi\times2.6\times10^{-14}}}\).`,
				R`${mk("A1")}\(d = 1.92\times10^{24}\ \text{m}\).`,
				R`${mk("C1 A1")}(b) \(H_0 = \dfrac{v}{d} = \dfrac{4.4\times10^{6}}{1.92\times10^{24}} = 2.3\times10^{-18}\ \text{s}^{-1}\).`,
				R`${mk("C1")}(c) \(t \approx \dfrac{1}{H_0} = 4.4\times10^{17}\ \text{s}\).`,
				R`${mk("A1")}\(t = \dfrac{4.4\times10^{17}}{365\times24\times3600} = 1.4\times10^{10}\ \text{years}\).`,
			],
			answer: R`(a) \(1.9\times10^{24}\ \text{m}\) (b) \(2.3\times10^{-18}\ \text{s}^{-1}\) (c) \(1.4\times10^{10}\) years`,
			note: "One galaxy is not enough for a reliable value. Astronomers plot many and use the gradient.",
		},
		{
			level: "hard", title: "Three laws, one star", marks: 6,
			q: R`<p>The emission from a star peaks at 750 nm. Its radiant flux intensity at the Earth is \(1.1\times10^{-8}\ \text{W m}^{-2}\) and it is \(6.1\times10^{18}\ \text{m}\) away. For the Sun, the peak is at 500 nm and the surface temperature is 5800 K. Determine the radius of the star.</p>`,
			steps: [
				R`${mk("C1")}Wien: \(T = \dfrac{500\times5800}{750}\).`,
				R`${mk("C1")}\(T = 3870\ \text{K}\).`,
				R`${mk("C1")}\(L = 4\pi d^2F = 4\pi(6.1\times10^{18})^2\times1.1\times10^{-8}\).`,
				R`${mk("C1")}\(L = 5.14\times10^{30}\ \text{W}\).`,
				R`${mk("C1")}Stefan–Boltzmann: \(r = \sqrt{\dfrac{5.14\times10^{30}}{4\pi\times5.67\times10^{-8}\times3870^4}}\).`,
				R`${mk("A1")}\(r = 1.8\times10^{11}\ \text{m}\).`,
			],
			answer: R`\(1.8\times10^{11}\ \text{m}\)`,
			note: "That is larger than the distance from the Earth to the Sun. This star is a giant.",
		},
		{
			level: "hard", title: "Comparing two stars", marks: 5,
			q: "<p>Stars X and Y have the same luminosity. The surface temperature of X is twice that of Y. (a) Determine the ratio of the radius of X to the radius of Y. (b) Compare the wavelengths at which their emission peaks. (c) Seen from the Earth, X has one quarter of the radiant flux intensity of Y. Compare their distances.</p>",
			steps: [
				R`${mk("C1")}Same \(L\), so \(r^2T^4\) is the same for both, and \(r \propto \dfrac{1}{T^2}\).`,
				R`${mk("A1")}\(\dfrac{r_X}{r_Y} = \left(\dfrac12\right)^2 = \dfrac14\).`,
				R`${mk("B1")}(b) \(\lambda_{\max} \propto 1/T\), so the peak for X is at half the wavelength of the peak for Y.`,
				R`${mk("C1 A1")}(c) Same \(L\), so \(d \propto \dfrac{1}{\sqrt F}\) and \(\dfrac{d_X}{d_Y} = \sqrt4 = 2\). X is twice as far away.`,
			],
			answer: "(a) 1/4 (b) half (c) X is twice as far away",
		},
		{
			level: "critical", title: "The forgotten redshift", marks: 6,
			q: R`<p>An astronomer finds the radius of a star in a galaxy receding at \(2.4\times10^{7}\ \text{m s}^{-1}\). The astronomer uses the observed peak wavelength without correcting for redshift. The luminosity used is correct. (a) State and explain whether the calculated temperature is too high or too low. (b) Determine the percentage error in the calculated radius.</p>`,
			steps: [
				R`${mk("B1")}Redshift makes the observed peak wavelength longer than the emitted one.`,
				R`${mk("B1")}Wien's law: \(T \propto 1/\lambda_{\max}\), so the calculated temperature is too low.`,
				R`${mk("C1")}(b) \(\dfrac{\Delta\lambda}{\lambda} = \dfrac{2.4\times10^{7}}{3.00\times10^{8}} = 0.080\), so \(\lambda\) is too large by a factor 1.080.`,
				R`${mk("C1")}\(T\) is too small by a factor of 1.080. At constant \(L\), \(r \propto \dfrac{1}{T^2}\).`,
				R`${mk("C1")}\(r\) is too large by a factor \(1.080^2 = 1.17\).`,
				R`${mk("A1")}The radius is 17% too large.`,
			],
			answer: "(a) too low (b) 17% too large",
			note: "Follow the chain: observed λ too long, T too low, r too large. Exam questions often want this chain in words.",
		},
		{
			level: "critical", title: "A spinning galaxy", marks: 6,
			q: "<p>A galaxy is seen edge-on and is rotating. A hydrogen line has a laboratory wavelength of 656.3 nm. In light from one edge of the galaxy it is observed at 662.1 nm, and from the opposite edge at 660.9 nm. (a) Explain why the two values differ. (b) Determine the speed of recession of the centre of the galaxy. (c) Determine the speed of the edges relative to the centre.</p>",
			steps: [
				R`${mk("B1")}Both edges move away with the galaxy, but rotation carries one edge away from us and the other towards us. The edges have different speeds relative to us, so different redshifts.`,
				R`${mk("C1")}(b) The mean wavelength is 661.5 nm, so the shift due to recession is \(661.5 - 656.3 = 5.2\ \text{nm}\).`,
				R`${mk("A1")}\(v = 3.00\times10^{8}\times\dfrac{5.2}{656.3} = 2.4\times10^{6}\ \text{m s}^{-1}\).`,
				R`${mk("C1")}(c) Each edge differs from the mean by 0.6 nm.`,
				R`${mk("C1 A1")}\(v_{\text{rot}} = 3.00\times10^{8}\times\dfrac{0.6}{656.3} = 2.7\times10^{5}\ \text{m s}^{-1}\).`,
			],
			answer: R`(b) \(2.4\times10^{6}\ \text{m s}^{-1}\) (c) \(2.7\times10^{5}\ \text{m s}^{-1}\)`,
		},
	],

	exam: {
		intro: "<p>Astronomy and cosmology is examined in Paper 4. It joined the syllabus for exams from 2022, so there are no older past questions on it. The same few calculations recur, chained together: flux, Wien, Stefan–Boltzmann, redshift, Hubble. Learn the chain and most questions open up.</p>",
		patterns: [
			["Define luminosity, standard candle, redshift; state Wien's and Hubble's laws", "Name the quantities fully: “thermodynamic temperature”, “speed of recession”, “distance from the observer”."],
			["Explain how a standard candle gives the distance to a galaxy", "Known luminosity, measured flux, then the inverse square formula."],
			["Find the radius of a star", R`Wien for \(T\), flux for \(L\), Stefan–Boltzmann for \(r\).`],
			["Find a speed from a spectrum", R`\(\Delta\lambda\) over the laboratory wavelength. State the direction if asked.`],
			["Draw or complete a shifted line spectrum", "Keep the same pattern and move every line the same way. The shift grows slightly with wavelength."],
			["Explain the effect of ignoring redshift", "Wavelength too long, so temperature too low, so radius too large."],
			["Explain how redshift supports the Big Bang theory", "Redshift, moving apart, expanding, closer together in the past."],
		],
		wording: [
			["Define luminosity", "The total power of radiation emitted by the star."],
			["State what is meant by a standard candle", "An astronomical object that has a known luminosity."],
			["State Wien's displacement law", "The wavelength at which the maximum rate of emission occurs is inversely proportional to the thermodynamic temperature of the surface."],
			["State what is meant by redshift", "The observed wavelength is greater than the emitted wavelength because the source is moving away from the observer."],
			["State Hubble's law", "The speed of recession of a galaxy from an observer is directly proportional to its distance from the observer."],
			["Explain how Hubble's law leads to the Big Bang theory", "Galaxies are moving apart, with more distant ones moving faster, so the Universe is expanding. In the past all matter must have been closer together, so it started from a single very hot, very dense point."],
		],
		mistakes: [
			"Saying that redshift is caused by distance. It is caused by relative motion (March 2026 examiner report).",
			"Subtracting the change in wavelength for a receding galaxy instead of adding it.",
			"Forgetting that the line of lowest frequency has the greatest wavelength when matching lines.",
			R`Using \(T\) instead of \(T^4\), or forgetting the square root for \(r\) or \(d\).`,
			R`Mixing up \(d\) (distance to the star) and \(r\) (radius of the star).`,
			"Dividing by the observed wavelength instead of the laboratory wavelength.",
			"Saying the galaxies are “expanding”. The galaxies move apart: it is the Universe that expands.",
		],
	},

	practice: [
		{ level: "easy", q: "Define the luminosity of a star, and state its unit.", a: "The total power of radiation emitted by the star; watt (W)." },
		{ level: "easy", q: R`The Sun has luminosity \(3.83\times10^{26}\ \text{W}\) and is \(1.50\times10^{11}\ \text{m}\) from the Earth. Calculate the radiant flux intensity at the Earth.`, a: R`\(1.35\times10^{3}\ \text{W m}^{-2}\)` },
		{ level: "standard", q: "The emission from a cool star peaks at 1.05 μm. For the Sun, the peak is at 500 nm and the temperature is 5800 K. Calculate the surface temperature of the star.", a: R`\(T = 5800\times500/1050 = 2760\ \text{K}\)` },
		{ level: "standard", q: "A hydrogen line of wavelength 486 nm is observed at 498 nm in light from a galaxy. Calculate the speed of the galaxy and state its direction.", a: R`\(3.00\times10^{8}\times12/486 = 7.4\times10^{6}\ \text{m s}^{-1}\), away from the Earth` },
		{ level: "standard", q: R`A star has radius \(8.5\times10^{9}\ \text{m}\) and surface temperature 9500 K. Calculate its luminosity.`, a: R`\(4.2\times10^{29}\ \text{W}\)` },
		{ level: "hard", q: R`A galaxy is receding at 5.0% of the speed of light. The Hubble constant is \(2.3\times10^{-18}\ \text{s}^{-1}\). Calculate its distance and the observed wavelength of a line emitted at 410 nm.`, a: R`\(d = 1.5\times10^{7}/2.3\times10^{-18} = 6.5\times10^{24}\ \text{m}\); \(\lambda = 410\times1.05 = 431\ \text{nm}\)` },
		{ level: "hard", q: "Stars P and Q have the same surface temperature and the same radiant flux intensity at the Earth. P has 16 times the luminosity of Q. Determine the ratio of their distances and the ratio of their radii.", a: R`Same \(F\): \(d \propto \sqrt L\), ratio 4. Same \(T\): \(r \propto \sqrt L\), ratio 4.` },
		{ level: "critical", q: R`Dust between the Earth and a standard candle absorbs 36% of its light. An astronomer does not know about the dust. Determine the ratio (calculated distance) ÷ (true distance), and explain the effect on a value of \(H_0\) found from this galaxy.`, a: R`Measured \(F\) is 0.64 of the true value and \(d \propto 1/\sqrt F\), so the ratio is \(1/0.80 = 1.25\). The speed from redshift is unaffected, so \(H_0 = v/d\) is too small, by a factor 0.80.` },
	],

	recap: [
		R`Luminosity is the total power emitted. Flux at distance \(d\): \(F = L/4\pi d^2\).`,
		"Standard candle: known luminosity. Measure F, calculate d.",
		R`Wien: \(\lambda_{\max} \propto 1/T\). Stefan–Boltzmann: \(L = 4\pi\sigma r^2T^4\). Together they give the radius of a star.`,
		R`Redshift: \(\Delta\lambda/\lambda \approx v/c\). It is caused by motion away from us.`,
		R`Hubble: \(v \approx H_0d\). Age of the Universe is about \(1/H_0\).`,
		"Redshift, so galaxies are moving apart, so the Universe is expanding, so it was once very small, hot and dense.",
	],

	checks: [
		["3d", 1 / 9, 0.1111], ["T4", 2 ** 4, 16], ["1/H0", 1 / H0, 4.3e17, 0.015], ["age", 1 / H0 / yr, 1.4e10, 0.02], ["size fig", 74 / 18.5, 4], ["line fig", 656 * 1.05, 688.8],
		["Ex1", flux(8e27, 2e17), 1.6e-8], ["Ex2", (500 * 5800) / 290, 1e4], ["Ex3 r2", rad(3e29, 3600) ** 2, 2.51e21], ["Ex3", rad(3e29, 3600), 5.0e10],
		["Ex4 v", (c * 12.5) / 589, 6.37e6], ["Ex4 d", (c * 12.5) / 589 / H0, 2.8e24, 0.02], ["Ex5 df", 4.57e14 * 0.06, 2.74e13], ["Ex5", 4.57e14 * 0.94, 4.3e14],
		["Ex6 d", d6, 1.92e24], ["Ex6 H", 4.4e6 / d6, 2.3e-18], ["Ex6 t", d6 / 4.4e6, 4.4e17, 0.015], ["Ex6 y", d6 / 4.4e6 / yr, 1.4e10, 0.02],
		["Ex7 T", T7, 3870], ["Ex7 L", L7, 5.14e30], ["Ex7 r", rad(L7, T7), 1.8e11], ["Ex7 formula", (6.1e18 / T7 ** 2) * Math.sqrt(1.1e-8 / sig), rad(L7, T7)],
		["Ex8", rad(1e30, 8000) / rad(1e30, 4000), 0.25], ["Ex8 F", flux(1, 2) / flux(1, 1), 0.25],
		["Ex9", (1 + 2.4e7 / c) ** 2, 1.17], ["Ex10 mean", (662.1 + 660.9) / 2, 661.5], ["Ex10 b", (c * 5.2) / 656.3, 2.4e6], ["Ex10 c", (c * 0.6) / 656.3, 2.7e5, 0.02],
		["P2", flux(3.83e26, 1.5e11), 1350], ["P3", (5800 * 500) / 1050, 2760], ["P4", (c * 12) / 486, 7.4e6], ["P5", lum(8.5e9, 9500), 4.2e29],
		["P6", (0.05 * c) / H0, 6.5e24], ["P6 l", 410 * 1.05, 431], ["P7", Math.sqrt(16), 4], ["P8", 1 / Math.sqrt(0.64), 1.25],
	],
};
