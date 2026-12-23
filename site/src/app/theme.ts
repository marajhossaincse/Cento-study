// Theme choice: system (default), light or dark. public/theme-init.js applies the
// saved choice before first paint so there is no flash of the wrong theme.

export type ThemeChoice = "system" | "light" | "dark";
const KEY = "pp:theme";
const media = window.matchMedia("(prefers-color-scheme: dark)");

export function currentThemeChoice(): ThemeChoice {
	const v = localStorage.getItem(KEY);
	return v === "light" || v === "dark" ? v : "system";
}

function apply(): void {
	const choice = currentThemeChoice();
	const resolved = choice === "system" ? (media.matches ? "dark" : "light") : choice;
	document.documentElement.dataset.theme = resolved;
	document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolved === "dark" ? "#0c0c0d" : "#fafaf9");
}

export function initTheme(): void {
	apply();
	media.addEventListener("change", apply);
}

export function cycleTheme(): void {
	const order: Array<ThemeChoice> = ["system", "light", "dark"];
	const next = order[(order.indexOf(currentThemeChoice()) + 1) % order.length] ?? "system";
	if (next === "system") {
		localStorage.removeItem(KEY);
	} else {
		localStorage.setItem(KEY, next);
	}
	apply();
}
