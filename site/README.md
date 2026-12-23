# Past Papers

A private, password-protected site for working through A level Mathematics (9709) and Physics (9702) topic papers, with progress tracking that syncs across devices.

- 55 topics, 110 PDFs (question papers and mark schemes), 6,184 indexed questions
- View PDFs in the browser or download them
- Tick questions as done, flag them for review, reveal physics MCQ answers, keep notes per topic
- Light and dark themes (follows the device by default)
- Runs on the Cloudflare Workers free plan: no server, no database to manage, no cost

## How it works

```
Browser ──► Cloudflare Worker (src/worker) ──► Static assets: app + PDFs (public/, built by Vite)
              │  checks the session cookie on EVERY request (runWorkerFirst)
              └─► Workers KV (PROGRESS): one record holding all progress entries
```

| Piece                         | What it does                                                                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/build-catalogue.mjs` | Reads `../mathematics`, `../physics` and both `Topic Index.csv` files. Writes `public/data/catalogue.json` and hard-links the PDFs into `public/files/` under URL-safe names. Source folders are never modified. |
| `src/worker/index.ts`         | Password gate, security headers, download names, `/api/progress`.                                                                                                                                                |
| `src/worker/auth.ts`          | Constant-time password check, HMAC-signed 30-day session cookie (`__Host-session`, HttpOnly, Secure, SameSite=Lax), best-effort login throttle.                                                                  |
| `src/worker/progress.ts`      | Validates and merges progress (newest change per key wins), stores it in KV.                                                                                                                                     |
| `src/worker/login-page.ts`    | Sign-in page. No scripts, no external requests.                                                                                                                                                                  |
| `src/app/`                    | The site itself: dashboard, subject lists, topic workspace. Vanilla TypeScript, no framework, about 10 KB gzipped.                                                                                               |

Progress is saved to the browser immediately and sent to the server 2.5 seconds after the last change (and when the tab is hidden), so the KV free-tier write limit (1,000 writes a day) is not a practical concern.

## Commands

```sh
npm install           # once
npm run dev           # rebuild the catalogue and start a local server (uses .dev.vars)
npm run check         # format, lint and type-check
npm test -- --run     # Worker tests (password gate, progress API)
npm run secrets       # set or change the site password (writes .secrets.json)
npm run deploy        # rebuild everything and publish to Cloudflare
```

Local development signs in with the password in `.dev.vars` (local only, git-ignored).

## First deployment

1. Create a free Cloudflare account at dash.cloudflare.com (no card needed for the Workers free plan).
2. `npx cf auth login`: opens the browser to approve access.
3. `npm run secrets`: choose the password your brother will use. It is not shown on screen and is stored only in `.secrets.json` (git-ignored, owner-read-only) and as an encrypted Worker secret.
4. `npm run deploy`. The first upload sends about 730 MB of PDFs and takes a few minutes; later deploys only upload changed files. The KV namespace for progress is created automatically.
5. Open the `https://past-papers.<your-subdomain>.workers.dev` address it prints and sign in.

To change the password later: `npm run secrets`, then `npm run deploy`. Changing it signs out every device.

## Adding or replacing papers

Drop new PDFs into the source folders using the same naming pattern (`P1 10 Topic name - Questions.pdf`, `... - Mark Scheme.pdf`), update `Topic Index.csv` if needed, then `npm run deploy`. The catalogue script warns about unmatched files and fails if any PDF is over 25 MiB (the per-file limit for Workers static assets).

## Free-plan limits (checked 23 December 2026)

| Limit              | Free plan             | This site                                                                  |
| ------------------ | --------------------- | -------------------------------------------------------------------------- |
| Worker requests    | 100,000 a day         | Every page, PDF and save counts as one; a heavy study day is a few hundred |
| Static asset files | 20,000 per version    | 121                                                                        |
| Size per asset     | 25 MiB                | Largest PDF is 17.4 MiB                                                    |
| KV reads / writes  | 100,000 / 1,000 a day | One read per page load, one write per batch of changes                     |
| KV storage         | 1 GB                  | Under 1 MB even with every question ticked                                 |

Observability is set to logs only; traces and Issues are off because they can incur charges.

## Security notes

- The site is only as strong as its password. Use a long passphrase (four or more random words). The login throttle is per Worker instance, not global.
- PDFs, the catalogue and the app code all sit behind the session check. Only `/login` is public.
- Responses carry `X-Robots-Tag: noindex` and a strict Content-Security-Policy (no third-party scripts, styles, fonts or frames).
- Progress data is stored in Cloudflare KV, which replicates globally rather than in Australia. It contains only question IDs, statuses and notes.
