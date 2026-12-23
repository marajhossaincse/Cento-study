// Self-contained sign-in page. No scripts and no external requests, so nothing
// behind the password is loaded before sign-in. Theme follows the device setting.

const escapeHtml = (s: string): string =>
	s.replaceAll(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export function loginPage(opts: { next: string; username?: string; error?: string }): string {
	const error = opts.error ? `<p class="error" role="alert">${escapeHtml(opts.error)}</p>` : "";
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light dark">
<title>Sign in · Past Papers</title>
<style>
:root{--bg:#fafaf9;--surface:#fff;--border:#e7e5e4;--text:#1c1917;--muted:#78716c;--accent:#1c1917;--on-accent:#fff;--ring:#6366f1;--danger:#b91c1c}
@media (prefers-color-scheme:dark){:root{--bg:#0c0c0d;--surface:#151517;--border:#2a2a2e;--text:#ededef;--muted:#9b9ba3;--accent:#ededef;--on-accent:#0c0c0d;--ring:#818cf8;--danger:#f87171}}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--text);font:15px/1.5 ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{width:100%;max-width:360px}
.mark{width:40px;height:40px;border-radius:10px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-weight:650;letter-spacing:-.02em;margin-bottom:24px}
h1{font-size:22px;letter-spacing:-.02em;margin:0 0 4px;font-weight:650}
p.sub{margin:0 0 28px;color:var(--muted)}
label.gap{margin-top:14px}
label{display:block;font-size:13px;font-weight:550;margin-bottom:6px}
input{width:100%;height:44px;padding:0 14px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text);font:inherit;outline:none;transition:border-color .15s,box-shadow .15s}
input:focus{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in srgb,var(--ring) 25%,transparent)}
button{margin-top:16px;width:100%;height:44px;border:0;border-radius:10px;background:var(--accent);color:var(--on-accent);font:inherit;font-weight:600;cursor:pointer;transition:opacity .15s}
button:hover{opacity:.88}
button:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.error{color:var(--danger);font-size:14px;margin:12px 0 0}
footer{margin-top:40px;font-size:12px;color:var(--muted)}
</style>
</head>
<body>
<main>
<div class="mark" aria-hidden="true">PP</div>
<h1>Past Papers</h1>
<p class="sub">Mathematics and Physics, by topic. Sign in with the details your tutor gave you.</p>
<form method="post" action="/login">
<input type="hidden" name="next" value="${escapeHtml(opts.next)}">
<label for="username">Username</label>
<input id="username" name="username" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required value="${escapeHtml(opts.username ?? "")}"${opts.username ? "" : " autofocus"}>
<label for="password" class="gap">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required${opts.username ? " autofocus" : ""}>
${error}
<button type="submit">Continue</button>
</form>
<footer>Private study site for enrolled students. Your tutor can see your progress and notes.</footer>
</main>
</body>
</html>`;
}
