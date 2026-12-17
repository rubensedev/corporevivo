# Maintainable landing refactor (#42, #41, #43)
Stacked PRs: T1 on develop, T2 on T1, T3 on T2. Behaviour for visitors must not change.

## Specs
- S1 (#42): "Split the file by topic: footer, theme, header and hero, services, testimonials, closing, copy and links, so each file is reviewable in one sitting and a failure names its area."
- S2 (#42): "For each CSS-text test decide: delete (it only mirrors a value), soften to what matters ... or replace by a measured check in a real browser."
- S3 (#42): "Move the helpers (`ruleOf`, `declIn`, `builtCss`) to one shared module, and make the CSS matchers tolerant of minifier output."
- S4 (#42): "Every behaviour listed under "Keep" still has a test; the list of deleted or softened tests is in the pull request, each with a reason." "no test file over about 500 lines." "A deliberate harmless CSS reformat (reordering declarations, `flex: 1 1 auto` to `flex: auto`) fails no test." "the Vitest config should exclude the `.worktrees/` folder".
- S5 (#41): "Split `site.css` into one file per section under `src/styles/` (header, hero, footer, who, approach, services, testimonials, closing, responsive), imported by one entry file, in the current cascade order."
- S6 (#41): "Prune comments that describe history or are stale; keep the ones that explain a decision" and "remove" rules made dead by later rounds.
- S7 (#41): "The built CSS is equivalent: the same rules in the same order (compare the minified output before and after)"; build, lint, tests pass; stylelint still forbids raw colours and spacing; "No file over about 400 lines."; "`docs/knowledge/landing-behaviour.md` and ADR 0003 name the new layout."
- S8 (#43): "Move each component script to a module under `src/scripts/` (one per behaviour), inlined at build time the same way as `language.mjs`", extract the shared rAF-throttled scroll/resize progress helper with reduced-motion guard, unit-test the pure parts.
- S9 (#43): "Same script allowlist and markers in `tests/no-scripts.test.mjs`; no new client JS shipped."; docs name where scripts live.

## Tasks
- T1 S1-S4 (#42) branch test/42-split-landing-tests, commit: pending
- T2 S5-S7 (#41) branch refactor/41-split-site-css (on T1), commit: pending
- T3 S8-S9 (#43) branch refactor/43-inline-scripts-modules (on T2), commit: pending

## Log
L1: "Okey approve each one and start implementing until each pr is created. I want to review them. Maybe is interesting create a stacked prs. I leave it at your own discretion"
