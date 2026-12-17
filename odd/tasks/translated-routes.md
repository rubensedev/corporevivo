# Translated page routes (#58)

Branch `feat/58-translated-routes` from `develop` (after 28a2f87). Read until `## Log`; the Log records the owner's words and decisions.

## Specs

- S1 — Issue #58 scope, verbatim: "Keep the language prefix (`/{lang}/...`, the standard for multilingual sites). Translate the page slug per language, in plain ASCII (no accents or ñ)". Contact: es `/es/contacto/`, eu `/eu/harremana/`, en `/en/contact/`. The eu and en slugs are proposals; the eu one needs native review like the eu copy (`review: pending-native`). Sobre mí (#55) is not built yet: the table is shaped so it adds `sobre-mi` / `niri-buruz` / `about` later without touching the routing logic, but this issue builds no About page.
- S2 — "One central slug table (single source of truth) used by the routes, the header, the footer, the language switcher, the sitemap, the hreflang alternates and the structured data." The table is a pure ESM source (`src/i18n/`), because `src/i18n/language.mjs` is inlined verbatim into browser scripts: the switcher's browser logic must read the same table, never a second copy.
- S3 — "A route pattern that builds each page at its own translated slug (for example `[lang]/[page]`), so no page file is duplicated per language." The home stays `[lang]/index.astro`.
- S4 — "The language switcher on an inner page lands on the same page in the other language (its translated slug), not on the home." Keeps the section anchor behaviour of #8 (spec S5 of odd/tasks/i18n.md), including `/es/contacto/#preguntas` -> `/en/contact/#preguntas`.
- S5 — "hreflang alternates and the sitemap list the translated URLs of each page." The sitemap lists the Contact page in each language with alternates for all three translated URLs plus x-default; if the Contact page already renders `<link rel="alternate" hreflang>` they use the translated URLs.
- S6 — Every internal link to Contact (header desktop and mobile menu, footer incl. the FAQ link `…/#preguntas`, FAQ lead, any JSON-LD or canonical URL) uses the table; no hard-coded `/contacto/` remains in `src`, outside the es slug in the table.
- S7 — "Tests pin every slug per language and that every internal link points to an existing built page; no broken link in `dist`." The old `/eu/contacto/` and `/en/contacto/` URLs no longer exist (the site is unlaunched, no redirect needed; state it in the docs).
- S8 — "`nub run check`, `nub run lint`, tests, build and `node tools/check-docs.mjs` pass; the convention is documented in `docs/knowledge/landing-behaviour.md` (and an ADR if the slug policy is a decision)." Follow the repo's ADR convention (see docs/ for the existing ADR 0002/0004 location) and register new docs in the router `docs/index.md`.

## Tasks

- T1 — S1-S8: slug table + `[lang]/[page]` route + switcher + links + sitemap/hreflang + tests + docs + ADR; route: gentle-ai-worker. Commit: 6e65f10 (verified by gentle-ai-verify, all S1-S8 pass; native review review-23404c12fa26c2f3 approved, 3 advisory suggestions; PR #59)

## Log

- L1 (user's original request, verbatim): "Create an issue for routes to be translated, approve it, solve it and create a pr. I'll review it" (context: "should routing be translated or is it a bad practice? Only in one language, in this case spanish?" and "routing, language should go at the end of the routing? I feel strange too"; recommendation given: keep the prefix, translate slugs).
- L2: issue #58 created and approved ("approved and recorded" by tools/approve-issue.mjs with L1 as the instruction).
