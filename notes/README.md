# Study notes

Source for the physics study notes. Each topic is one file in `physics/`; the build turns it into a PDF in `../physics/Notes/`, and the site shows it in the topic's **Notes** tab.

The notes follow the Cambridge 9702 syllabus for 2025 to 2027. The 2028 to 2030 syllabus has the same subject content (compared 25 December 2026). Topics 26 and 27 are from the 2016 to 2021 syllabus only, so they have no notes.

All explanations, questions and solutions are original. Do not paste in Cambridge questions or mark schemes: they are copyright.

## Build

Needs Google Chrome (set `CHROME_PATH` if it is not in the usual place).

```sh
npm install            # once
npm run build          # every topic
node build.mjs 2 17    # only topics 2 and 17
```

Then run `npm run dev` or `npm run deploy` in `../site`, which picks the PDFs up.

PDFs are not in git, like the papers. They can always be rebuilt from these files.

## What the build checks

A topic is reported as `FIX` when:

- a formula does not typeset
- an entry in the topic's `checks` list disagrees with its calculation, so a stated answer is wrong
- a label in a diagram overlaps another label, has a line through it, or is cut off
- a table or formula is wider than the page

It cannot check physics reasoning or wording. Read a topic before giving it to students.

## Writing or changing a topic

Copy the structure of `physics/02-kinematics.mjs`. `lib/kit.mjs` documents the boxes (`def`, `key`, `tip`, `trap`, `derive`, `experiment`), diagrams, circuit symbols (`comp`) and graphs (`plot`). `lib/layout.mjs` adds the formula sheet, worked examples, exam section, practice questions and recap in the same order for every topic. Put a calculation in `checks` for every numerical answer.
