# Landing header, hero, who-it-is-for and approach (#12)

Builds the first part of the home from the chosen artboard `design/landing/02-bloques-limpios.html` (#7), reading copy from `src/content/copy/<lang>/` (#10). Branch `feat/12-header-hero` from `develop`. Run gh with `GH_CONFIG_DIR="C:/Users/ruben/AppData/Roaming/GitHub CLI"`; issue body: `gh issue view 12`.

## Specs

- S1 — Issue #12 outcome, verbatim: "Build from the chosen artboard (#7): header with navigation and language/theme controls; hero with the CTA \"Book your initial assessment\" / «Reserva tu valoración inicial»; \"who it is for\" (people who do not fit in a gym); approach / method." Theme controls are out of scope (S5).
- S2 — Acceptance, verbatim: "Matches the chosen artboard; taste-skill checker passes." and "Navigation has visible focus and enough contrast."
- S3 — Navigation, owner decision verbatim: "Anclas a secciones de la home (Recomendado)" — option text: "Una sola página: el menú baja a cada sección. Las secciones de #13–#15 se irán enganchando conforme se hagan." The menu links to in-page section anchors, not separate pages. A menu entry exists only for a section that is built; entries for #13–#15 sections are added by those issues. Desktop and mobile menu from the artboard.
- S4 — Booking CTA, owner decision verbatim: "Todavía no, poon un enlace a home que abra otra pestaña. Con algún comentario e código o doc que lo indique". Every booking CTA built here links to the home page of the current language and opens in a new tab (with `rel="noopener"`), in es, eu and en. A code comment and the mock record in `docs/knowledge/site-copy.md` state that it is a placeholder until the real TidyCal URL exists (#16); the copy file keeps `cta.href` in its `mocks:` key.
- S5 — Theme, owner decision verbatim: "Dejarlo para el #9". This change ships the light theme only; no theme switch, no dark styles. The page renders light even on dark-preference devices: the scaffold's automatic `prefers-color-scheme: dark` token block is removed until #9 (owner: "Force light now").
- S6 — All three languages (es, eu, en) render the same sections from their own copy; the existing language switcher sits in the header.

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1-S6 | gentle-ai-worker: header + hero + who-it-is-for + approach in Astro from the artboard, tests, docs | ec4fe35 |
| T2 | S5 | gentle-ai-worker: remove the automatic dark token switch, test, docs | a09c85c |

## Log

- L1 — Owner request: "Puedes empezar por el #12, qué necesitas de mi?" Recorded as approval via `tools/approve-issue.mjs`.
- L2 — Owner answers (2026-12-14): navigation "Anclas a secciones de la home (Recomendado)"; booking "Todavía no, poon un enlace a home que abra otra pestaña. Con algún comentario e código o doc que lo indique"; theme "Dejarlo para el #9". Context: goal is a first test build without a domain.
- L3 — T1 done in ec4fe35 (1,669 changed lines, one unit; native assess: medium, review not due). Checks observed by the parent: `nub run test` 8 files / 67 tests passed. Writer reported build, lint and check-docs ok, taste gate open with 5 waivers (kept untracked in `.taste-skill/waivers.json`), focus and contrast checks pass. Not observed: a live keyboard Tab walk and the open mobile menu in a browser. eu UI strings (nav, menu, alt texts) are drafts pending native review.
- L4 — Owner saw the page dark on a dark-mode device (header near-black, wordmark nearly invisible): the #6 tokens.css followed `prefers-color-scheme`. Offered force-light vs doing #9; owner: "Force light now". S5 updated; T2 opened.
- L5 — Unrelated dev fix committed as edea407 `[no-issue]`: Vite `server.fs.allow` for fonts in nub's global store (dev 403s).
