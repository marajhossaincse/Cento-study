# Past Papers

A private site, with a sign-in for each student, for working through A level Mathematics (9709) and Physics (9702) topic papers, with progress tracking that syncs across devices.

- 55 topics, 110 PDFs (question papers and mark schemes), 6,184 indexed questions
- View PDFs in the browser or download them
- Study notes for each current physics topic, in the Notes tab (built from `../notes`)
- Tick questions as done, flag them for review, reveal physics MCQ answers, keep notes per topic
- One account per student, managed by the tutor, who can see everyone's progress
- Light and dark themes (follows the device by default)
- Runs on the Cloudflare Workers free plan: no server, no database to manage, no cost

## How it works

```
Browser ──► Cloudflare Worker (src/worker) ──► Static assets: app + PDFs (public/, built by Vite)
              │  checks the session cookie on EVERY request (runWorkerFirst)
              └─► Workers KV (PROGRESS): student accounts + one progress record per user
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
npm run secrets       # set or change the tutor password (writes .secrets.json)
npm run deploy        # rebuild everything and publish to Cloudflare
```

Local development signs in with the password in `.dev.vars` (local only, git-ignored).

## First deployment

1. Create a free Cloudflare account at dash.cloudflare.com (no card needed for the Workers free plan).
2. `npx cf auth login`: opens the browser to approve access.
3. `npm run secrets`: choose the tutor password (16+ characters). It is not shown on screen and is stored only in `.secrets.json` (git-ignored, owner-read-only) and as an encrypted Worker secret.
4. `npm run deploy`. The first upload sends about 730 MB of PDFs and takes a few minutes; later deploys only upload changed files. The KV namespace for progress is created automatically.
5. Open the `https://past-papers.<your-subdomain>.workers.dev` address it prints and sign in.

To change the tutor password later: `npm run secrets`, then `npm run deploy`. This also renews the session key, so everyone is signed out once.

## Accounts

| Who      | Signs in with                                                                                        | Managed by            |
| -------- | ---------------------------------------------------------------------------------------------------- | --------------------- |
| Tutor    | username `tutor` (set in `cloudflare.config.ts` as `ADMIN_USERNAME`) and the `ADMIN_PASSWORD` secret | `npm run secrets`     |
| Students | their own username and a generated password like `k7tm-x3qa-9fhd`                                    | the **Students** page |

On the Students page the tutor can:

- **Add a student.** The site generates a password and shows it once, ready to copy.
- **Reset a password.** The student is signed out everywhere and gets a new password.
- **Disable or enable** an account. Disabling signs them out at once.
- **Remove** a student. Their progress is archived in KV (`progress:removed:<username>:<time>`), not erased.
- **See each student's progress:** overall and per topic, 30-day activity, questions flagged for review, and their notes.

Passwords are case-insensitive and can be typed with or without the dashes. New accounts and resets can take up to a minute to work everywhere, because KV changes spread globally.

**Progress from before accounts existed** sits in a single shared record. When adding the first student, tick "Give this student the progress saved before accounts were added" to move it into their account. A backup copy is kept (`progress:legacy-backup:<time>`).

## Adding or replacing papers

Drop new PDFs into the source folders using the same naming pattern (`P1 10 Topic name - Questions.pdf`, `... - Mark Scheme.pdf`), update `Topic Index.csv` if needed, then `npm run deploy`. The catalogue script warns about unmatched files and fails if any PDF is over 25 MiB (the per-file limit for Workers static assets).

The study notes are built separately: see `../notes/README.md`. A current physics topic with no notes PDF is listed as a warning, and its Notes tab is left out.

## Free-plan limits (checked 23 December 2026)

| Limit              | Free plan             | This site                                                                  |
| ------------------ | --------------------- | -------------------------------------------------------------------------- |
| Worker requests    | 100,000 a day         | Every page, PDF and save counts as one; a heavy study day is a few hundred |
| Static asset files | 20,000 per version    | 146                                                                        |
| Size per asset     | 25 MiB                | Largest PDF is 17.4 MiB                                                    |
| KV reads / writes  | 100,000 / 1,000 a day | One read per page load, one write per batch of changes                     |
| KV storage         | 1 GB                  | Under 1 MB even with every question ticked                                 |

Observability is set to logs only; traces and Issues are off because they can incur charges.

## Security notes

- The tutor password can manage every student: use a long passphrase (four or more random words). Student passwords are generated with about 59 bits of randomness and stored as salted PBKDF2-SHA256 hashes (50,000 iterations, about 4 ms, inside the free plan's 10 ms CPU limit per request). The login throttle is per Worker instance, not global.
- The tutor API checks the role on the server for every call; hiding the Students link is only for layout.
- A page opened as one account cannot save into another account signed in later in the same browser (`X-Expected-User` check).
- PDFs, the catalogue and the app code all sit behind the session check. Only `/login` is public.
- Responses carry `X-Robots-Tag: noindex` and a strict Content-Security-Policy (no third-party scripts, styles, fonts or frames).
- Accounts and progress are stored in Cloudflare KV, which replicates globally rather than in Australia. They contain names, usernames, password hashes, question IDs, statuses and notes. Students are told that the tutor can see their progress and notes.
