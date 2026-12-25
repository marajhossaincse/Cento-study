# Cento study

A private study site for A level Mathematics (9709) and Physics (9702), organised by topic. Each student signs in with their own account, reads or downloads the question paper and mark scheme for each topic, and ticks off questions as they go. Progress syncs across devices, and the tutor sees every student's progress.

The site runs on the Cloudflare Workers free plan, so hosting costs nothing.

## Features

- 55 topics across Pure Mathematics 1 and 3, Mechanics, Probability and Statistics 1, and AS and A2 Physics
- Study notes for all 25 topics on the current physics syllabus: explanations, diagrams, formula sheet, worked examples from easy to critical, exam advice and practice questions
- In-browser PDF viewer with Notes, Questions and Mark scheme tabs; Open and Download buttons on every file
- Question tracker for 6,184 indexed past-paper questions, in the same order as the PDFs: mark as done, flag for review, reveal physics multiple-choice answers, keep notes per topic
- Click a question to copy its PDF label (for example `9702/42/M/J/23 Q5`) and find it with Ctrl+F
- Dashboard with overall progress, topics complete, 30-day activity and a "continue where you left off" card
- Light and dark themes, following the device setting by default
- Works on phones: the inline viewer becomes Open and Download cards on small screens
- Individual student accounts, created and managed by the tutor; each student's progress is separate
- Tutor view: every student's overall progress, activity, flagged questions and notes, plus password resets, disabling and removal
- Every page, file and API call sits behind sign-in; only the sign-in page is public

## Repository layout

```
.
├── mathematics/                  Source papers (PDFs not in git)
│   ├── Topic Index.csv           Question-to-topic index used to build the tracker
│   └── <P1 Pure Mathematics 1>/{Question Papers,Mark Schemes}/*.pdf
├── physics/                      Source papers (PDFs not in git)
│   ├── Topic Index.csv
│   ├── {Question Papers,Mark Schemes}/*.pdf
│   └── Notes/*.pdf              Built from notes/ (not in git)
├── notes/                        Source and PDF builder for the study notes (see notes/README.md)
├── site/                         The web app and Cloudflare Worker (see site/README.md)
│   ├── scripts/                  Catalogue builder and secrets helper
│   ├── src/app/                  Front end (TypeScript, no framework)
│   ├── src/worker/               Password gate, sessions, progress API
│   └── test/                     Worker tests
└── .claude/skills/past-papers-ui Design system and UX rules for future changes
```

## The papers are not in this repository

The PDFs (about 730 MB) are excluded by `.gitignore`. They are large and are copyrighted Cambridge material, so they are kept and backed up separately. To build the site, place them in the folders above using these file names:

```
mathematics/P1 Pure Mathematics 1/Question Papers/P1 01 Quadratics - Questions.pdf
mathematics/P1 Pure Mathematics 1/Mark Schemes/P1 01 Quadratics - Mark Scheme.pdf
physics/Question Papers/AS 07 Waves - Questions.pdf
physics/Mark Schemes/AS 07 Waves - Mark Scheme.pdf
```

The pattern is `<code> <two-digit number> <topic name> - Questions.pdf` or `... - Mark Scheme.pdf`. Build the study notes with `npm install && npm run build` in `notes/`; they are saved as `physics/Notes/<code> <number> <topic name> - Notes.pdf`. The catalogue builder reports any file it cannot match, and stops if a PDF is over 25 MiB (the per-file limit for Workers static assets).

## Getting started

Requirements: Node.js 22.19+, 24.11+ or 26+ (as set in `site/package.json`), and a free Cloudflare account for deployment.

```sh
cd site
npm install
npm run dev          # builds the catalogue and starts a local server
```

Local development signs in as `tutor` with the password in `site/.dev.vars`. That file is git-ignored, so create it on a new machine:

```sh
ADMIN_PASSWORD=<any local tutor password>
SESSION_SECRET=<any random string of 32 or more characters>
```

Other commands, run from `site/`:

| Command | What it does |
| --- | --- |
| `npm run check` | Format, lint and type-check |
| `npm test -- --run` | Worker tests (password gate, progress API) |
| `npm run secrets` | Set or change the tutor password (writes the git-ignored `.secrets.json`) |
| `npm run deploy` | Rebuild everything and publish to Cloudflare |

## Deploying

1. `npx cf auth login` and approve access in the browser.
2. `npm run secrets` to choose the tutor password. It is typed without being shown and never committed.
3. `npm run deploy`. The first upload sends the PDFs and takes a few minutes; later deploys upload only changed files. The storage for progress is created automatically.

The site is served at `https://past-papers.<account-subdomain>.workers.dev`. Sign in as `tutor`, open **Students** and add each student; the site generates their password and shows it once. Running `npm run secrets` again changes the tutor password and signs everyone out once.

Full details, including free-plan limits and how the pieces fit together, are in [site/README.md](site/README.md).

## Security

- The tutor password is stored only as an encrypted Cloudflare Worker secret and in the local, git-ignored `.secrets.json`. Student passwords are generated by the site and stored only as salted PBKDF2 hashes. Nothing secret is in this repository.
- Sessions use a signed, HttpOnly, Secure cookie that lasts 30 days.
- Responses carry a strict Content-Security-Policy and `noindex` headers. The site makes no requests to third-party services.
- Use a long passphrase for the tutor account: it can manage every student. Failed sign-ins are slowed down, but that limit is best-effort rather than global.
- Accounts and progress (names, usernames, question IDs, statuses and notes) are stored in Cloudflare Workers KV, which replicates globally rather than only in Australia. Students are told on the sign-in page and next to their notes that the tutor can see their progress and notes.

## Licence

The code is for personal use. The past papers and mark schemes belong to Cambridge University Press & Assessment and are not covered by this repository.
