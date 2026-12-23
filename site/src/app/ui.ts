// Shared DOM and formatting helpers.

export const esc = (s: string | number): string =>
	String(s).replaceAll(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export const $opt = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null => root.querySelector<T>(sel);

export const isElement = (t: EventTarget | null): t is Element => t !== null && "closest" in t;
export const isHTMLElement = (t: EventTarget | null): t is HTMLElement => isElement(t) && "blur" in t;

/** Query an element that must exist; throws a clear error instead of failing later. */
export function $<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T {
	const el = root.querySelector<T>(sel);
	if (!el) {
		throw new Error(`Missing element: ${sel}`);
	}
	return el;
}

export const pad = (n: number): string => String(n).padStart(2, "0");

export const bar = (fraction: number, color = ""): string =>
	`<div class="bar" role="presentation"><span style="--p:${(fraction * 100).toFixed(1)}%${color ? `;--c:${color}` : ""}"></span></div>`;

export function download(url: string, name: string): string {
	return `${url}?download=${encodeURIComponent(name)}`;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function toast(message: string, ms = 2200): void {
	const el = $<HTMLElement>(".toast");
	el.textContent = message;
	el.dataset.show = "true";
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => (el.dataset.show = "false"), ms);
}

/** "today", "yesterday", "3 days ago", or a date like "4 Dec". */
export function relativeDay(t: number): string {
	const start = new Date();
	start.setHours(0, 0, 0, 0);
	const day = new Date(t);
	day.setHours(0, 0, 0, 0);
	const ago = Math.round((start.getTime() - day.getTime()) / 86_400_000);
	if (ago <= 0) {
		return "today";
	}
	if (ago === 1) {
		return "yesterday";
	}
	if (ago < 7) {
		return `${ago} days ago`;
	}
	return new Date(t).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

/** Completed questions per day over the last `days` days, oldest first. */
export function activityDays(entries: Readonly<Record<string, { v: unknown; t: number }>>, days = 30): Array<number> {
	const counts = Array.from({ length: days }, () => 0);
	const startOfToday = new Date();
	startOfToday.setHours(0, 0, 0, 0);
	for (const [k, e] of Object.entries(entries)) {
		if (!k.startsWith("q:") || e.v !== 1) {
			continue;
		}
		const d = new Date(e.t);
		d.setHours(0, 0, 0, 0);
		const ago = Math.round((startOfToday.getTime() - d.getTime()) / 86_400_000);
		if (ago >= 0 && ago < days) {
			counts[days - 1 - ago] = (counts[days - 1 - ago] ?? 0) + 1;
		}
	}
	return counts;
}

export function activityStrip(days: Array<number>): string {
	return `<div class="activity-days" aria-label="Questions completed per day over the last ${days.length} days">${days
		.map((n, i) => {
			const level = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3;
			const d = new Date(Date.now() - (days.length - 1 - i) * 86_400_000);
			return `<span data-l="${level}" title="${d.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}: ${n}"></span>`;
		})
		.join("")}</div>`;
}
