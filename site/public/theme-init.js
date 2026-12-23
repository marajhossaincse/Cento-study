// Runs before first paint to apply the saved theme. Kept as a file so the CSP can forbid inline scripts.
(function () {
	let choice = null;
	try {
		choice = localStorage.getItem("pp:theme");
	} catch {}
	const dark = choice === "dark" || (choice !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
	document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
})();
