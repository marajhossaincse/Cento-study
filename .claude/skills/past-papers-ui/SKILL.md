---
name: past-papers-ui
description: Design system and UX rules for the Past Papers study site in site/. Use before adding or restyling any page, component, colour, icon or interaction in site/src/app, or the sign-in page in site/src/worker/login-page.ts.
---

# Past Papers UI

The site is a private study tool for a tutor's students, with a tutor view of everyone's progress. It should feel calm, fast and obvious: clean and minimal, light and dark themes, no decoration that does not help someone finish a question.

## Principles

1. **Content first.** The PDF and the question tracker are the product. Chrome (headers, borders, colour) stays quiet.
2. **One accent per meaning.** Neutral greys for structure. Colour only signals state: green = done, amber = in progress, orange = marked for review, indigo/teal = the subject (maths/physics). Never use colour alone; pair it with a label or icon.
3. **Progress is always visible and always saved.** Every change saves locally at once and syncs in the background. The header sync dot shows Saved / Saving / Offline. Never add a Save button.
4. **No surprises.** No modals, no auto-playing motion, no layout shift. Toasts confirm actions briefly at the bottom.
5. **Works on a phone.** Under 900 px the inline PDF viewer is replaced by Open/Download cards (mobile browsers render PDFs in iframes poorly). Touch targets at least 26 px, ideally 36 px.

## Tokens (site/src/app/styles.css)

- Use the CSS variables, never raw hex: `--bg --surface --surface-2 --surface-hover --border --border-strong --text --text-2 --muted --accent --on-accent --ring --maths --physics --done --doing --review` (plus `-bg` tints) and `--track`.
- Every new colour must be defined for both `[data-theme="light"]` and `[data-theme="dark"]`, and checked for at least 4.5:1 text contrast in both.
- Spacing scale `--space-1..7` (4, 8, 12, 16, 24, 32, 48 px). Radii `--radius-sm` 6, `--radius` 10, `--radius-lg` 14.
- Type: system UI stack, 15 px base. Headings 600–680 weight with slight negative tracking. Numbers use `.num` (tabular figures).
- Motion: `--ease`, 150–250 ms, transform/opacity only. Respect `prefers-reduced-motion` (already global).

## Components to reuse

`.card`, `.btn` / `.btn-primary` / `.btn-sm`, `.icon-btn`, `.segmented` (with `aria-pressed`), `.pill[data-status]`, `.bar > span` (width via `--p`, colour via `--c`), `.badge`, `.search`, `.toast` via `toast()`, `.empty`, `.skeleton`. Icons come from `src/app/icons.ts` (inline SVG, 24 px grid, 1.8 stroke). Add icons there; never load an icon font or CDN.

## Rules

- **Security:** escape every dynamic string with `esc()` before it goes into HTML. No inline `<script>`; the CSP forbids it. No third-party requests (fonts, analytics, CDNs).
- **Accessibility:** real `<button>`/`<a>` elements, visible `:focus-visible` ring, `aria-label` on icon-only buttons, `aria-pressed` for toggles, `role="status"` for live messages. Keyboard shortcuts must not fire while typing.
- **Notes:** "Notes" is the study-notes PDF tab (`topic.guide`); the student's own text box is "My notes". Keep the two names distinct. Study-notes PDFs come from `notes/`, never edited by hand.
- **Topic page:** never re-render the iframes after load (that reloads a 15 MB PDF and loses scroll position). Update the tracker with targeted DOM updates (`renderQuestionList`, `updateTopicSummary`).
- **Roles:** students see only their own data; tutor-only UI lives in `src/app/tutor.ts` behind `me.role === "tutor"`, but the server is the real check. Never show a password hash. Show generated passwords once, in the credentials card.
- **Copy:** plain, short, Australian English. Sentence case for labels. No exclamation marks or emoji.
- **Theme:** the choice lives in `localStorage["pp:theme"]` (system/light/dark); `public/theme-init.js` applies it before first paint. New pages must look right in both themes before shipping.

## Checklist before finishing a UI change

- `npm run check` passes (format, lint, types) and `npm test -- --run` passes.
- Looked at it in light and dark, at 1440 px and at 390 px wide.
- Tabbed through it with the keyboard.
- No new network requests to other hosts (check the Network panel).
