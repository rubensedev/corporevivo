# CorporeVivo Astro scaffold (issue #6)

Feature: the site foundation — Astro static project with the set A brand tokens, lint, tests and docs. No landing sections or content are built here.
Read this file until `## Log`. Branch `feat/6-astro-scaffold` from origin/develop. Architecture: `docs/adr/0002-landing-architecture.md`; styling: `docs/adr/0003-styling-approach.md`; tokens source: `brand-identity/corporevivo/kit/A/tokens/` (read-only).

## Specs

- S1 — Issue #6 outcome, verbatim: "Astro static output, layout and folder structure per ADR 0002 (proposal: site at the repository root, `src/`, `public/`, content collections for sessions, prices, schedule, FAQ, testimonials)."
- S2 — "Own CSS with brand tokens per ADR 0003: tokens imported from the chosen brand kit (#1) as custom properties; a stylelint rule forbids raw colour/spacing values outside the tokens file." Chosen kit: set A (`brand-identity/corporevivo/selection.json`).
- S3 — "`npm run build`, `npm run lint`, `npm test` exist; `hot-start-gh.json` build/lint/test commands filled."
- S4 — "README \"Working on this project\" updated."
- S6 — Tooling: "Para este proyecto quiero que uses nubjs en vez de npm para ejecutar scripts y manejar paquetes". Scripts run with `nub run`, packages with `nub add` / `nub install`, CLIs with `nubx`; README documents it.
- S7 — CI and agent docs to nub, separate change (L5): `.github/workflows/checks.yml` installs nub, runs `nub install` with a frozen lockfile and `nub run build`, `nub run lint`, `nub run test` on Node >= 22.23.4 (deps require it; today it pins '20' and runs `npm install`); AGENTS.md "Commands" says nub instead of npm.
- S5 — Acceptance: "`npm run build` produces static HTML with zero client JS by default." and "Docs and router updated in the same change."

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1-S6 | gentle-ai-worker: scaffold, tokens, stylelint, tests, docs | 7ea9acc |
| T3 | S6, S7 | gentle-ai-worker on `chore/6-nub-ci` (cut from feat/6-astro-scaffold): CI + AGENTS.md to nub | see L10 |
| T2 | S1-S6 | parent spot check + gentle-ai-verify (Risk: item 5, new dependencies), commit | 7ea9acc; merge of origin/develop 09277be |

## Log

- L1 (2026-12-13, owner): "Hazme las preguntas que necesites para el #6, sino aprueba y empieza"
- L2 (2026-12-13): #6 approved via `tools/approve-issue.mjs` with L1. No open questions: site location follows ADR 0002 (repository root). `src/content/copy/**` (untracked, issue #10 drafts from another session) and `.worktrees/11` (issue #11) belong to other work and are not touched or committed here.
- L3 (2026-12-13, owner): "Elimina el worktree y trabaja sobre el worktree principal. Empieza de cero". `.worktrees/6` and the old branch removed; `feat/6-astro-scaffold` recut from origin/develop in the main worktree (clean before the switch; #10 copy now committed on `docs/10-site-copy`).
- L4 (2026-12-13, owner): "Para este proyecto quiero que uses nubjs en vez de npm para ejecutar scripts y manejar paquetes" → S6; sent to the running T1 writer. Nub v0.11.3 installed locally. Out of #6: CI workflows (`.github/workflows/checks.yml`, `release.yml` use `npm install`; issue #21) and AGENTS.md commands (hot-start-gh managed file) still say npm; release.yml's `npm publish` is not a script/package-management concern.
- L5 (2026-12-13, owner): "Vale" to the proposal "actualizo los dos en un cambio aparte cuando termine #6" (CI workflows + AGENTS.md to nub). Separate change after #6, not part of this branch.
- L6 (2026-12-13): T1 writer done; parent spot check `nub run test` 7/7, `nub run lint` exit 0. gentle-ai-verify: S1-S5 met, S6 partial (README lacks `nub add`, `nubx`); deps ok (5 direct, lockfile frozen-check ok, all registry.npmjs.org). Fix round sent to the writer: S6 docs, colour rule allowing inherit/currentColor/transparent, override-scoping test, `engines` (CI pins node 20, deps need >=22; CI is the separate nub/#21 change). Kept as advisories: font tokens re-declared in base.css with "Variable" families; kit A has no spacing/type scale; tsconfig strict without a typecheck script.
- L7 (2026-12-13, owner): "Cuándo puedas mergea devlop en esta rama, para actualizar y resolver conflictos" → after T2 commit, merge origin/develop (brings #10 mock copy, #11 photos, docs) and rerun checks.
- L8 (2026-12-13): fix round done; spot check `nub run test` 17/17. Commits 7ea9acc (feature), c375587 (this doc). Merged origin/develop (09277be) without conflicts; after the merge `nub run lint` exit 0, `nub run test` 3 files / 17 tests passed, `node tools/check-docs.mjs` ok, dist HTML `<script` count 0. Not pushed; no PR.
- L9 (2026-12-13, owner): "Empieza" to the proposal to switch CI and AGENTS.md to nub on a new branch on top of feat/6-astro-scaffold. Branch `chore/6-nub-ci`; referenced to #6 because it completes S6 (#21 is the wider CI/deploy issue, still needs-triage).
- L10 (2026-12-13): T3 writer changed checks.yml (Node 24, `npm install -g @nubjs/nub@^0.11.3`, `nub install --frozen-lockfile`, nub run build/lint/test), docs.yml (Node 24), AGENTS.md, CONTRIBUTING.md, docs/knowledge/releases.md. Parent spot check: frozen install up to date, check-docs ok. gentle-ai-verify: S6 and S7 met; frozen install fails on mismatch (exit 16); unverified offline: first real CI run on ubuntu. Advisory: `hot-start-gh.json` answers.packageManager stays "npm"; next `upgrade` needs `--accept` for checks.yml, AGENTS.md, CONTRIBUTING.md.
- L11 (2026-12-13, owner): "Abre un pr de chore contra feat y otro de feat contra develop". Both branches pushed. PR #26 feat/6-astro-scaffold → develop (Closes #6, type:feature); PR #27 chore/6-nub-ci → feat/6-astro-scaffold (Refs #6, type:chore). CI green on both; on #27 the ubuntu run did install nub, frozen install, build, lint, test 3 files / 17 passed (closes the offline gap of L10). #26 `checks` still runs develop's old workflow (Node 20, npm install only) until #27 lands in it.
