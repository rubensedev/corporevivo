# 0005 — Translated page slugs

## Status

Accepted.

## Context

The site serves Spanish, Euskera and English from day one under a language
prefix (`/es/`, `/eu/`, `/en/`, [ADR 0002](0002-landing-architecture.md)). The
first inner page — Contacto (#56) — raised the question of how its URL should
read, owner, verbatim (issue #58): "should routing be translated or is it a bad
practice? Only in one language, in this case spanish?" and "routing, language
should go at the end of the routing? I feel strange too".

The forces:

- The audience is local to Donostia and reads all three languages; a Basque
  visitor landing on `/eu/harremana/` recognises the page before opening it.
- Search engines and AI assistants treat each language version as its own URL:
  the language has to stay legible in the path (`hreflang` uses it, the sitemap
  lists it), and a path segment written in the reader's language is the
  convention on multilingual sites.
- A translated slug multiplies the places that must agree: the route, the
  header, the footer, the language switcher, the sitemap, the `hreflang`
  alternates and the structured data. One stale copy of the table is a dead link
  in one language.
- `src/i18n/language.mjs` is inlined verbatim into the browser scripts (the root
  redirect and the language switcher), so the switcher cannot read a table that
  only exists at build time.

## Decision

**Keep the language prefix, and translate the page slug per language.** Contact
is `/es/contacto/`, `/eu/harremana/` and `/en/contact/`. The home keeps its empty
slug (`/{lang}/`).

- **Plain ASCII slugs**, lowercase, no accents and no ñ, hyphen-separated when
  more than one word: sayable on the phone and safe in a URL.
- **One central table** (`src/i18n/slugs.mjs`): one row per page, one slug per
  language. It is a pure ESM module and the single source the routes, the
  header, the footer, the language switcher, the sitemap and the `hreflang`
  alternates read; URL-bearing structured data reads it too when it arrives
  (today's FAQPage JSON-LD carries no URL). The build inliner composes it ahead
  of `src/i18n/language.mjs`, so the switcher's browser logic reads the same
  table and never a second copy.
- **The es slug is the default language's URL**, hence the `x-default` of an
  inner page's alternates and of its sitemap entry; the home group's `x-default`
  stays the root `/`.
- **One route pattern** for every inner page: `src/pages/[lang]/[page].astro`
  renders each page at its own translated slug, so no page file is duplicated
  per language. The home stays `src/pages/[lang]/index.astro`. The language
  switcher swaps the slug (`/es/contacto/#preguntas` → `/en/contact/#preguntas`):
  it lands on the same page of the other language, never on the home, and keeps
  the section anchor of #8.
- **No redirects for the old URLs**: the site is unlaunched, so `/eu/contacto/`
  and `/en/contacto/` are simply gone.
- A page added later is one new row in the table (Sobre mí, #55:
  `sobre-mi` / `niri-buruz` / `about`); the routing, the switcher, the alternates
  and the sitemap read the table and need no change.

## Consequences

- A visitor and a crawler both read the page name in the page's own language,
  and every language version keeps its own indexable URL.
- The eu and en slugs are proposals until native review, exactly like the eu copy
  (`review: pending-native`); renaming one is a one-line change in the table that
  also moves the route, the links, the alternates and the sitemap together.
- Every internal link must go through the table: a literal `/contacto/` in a
  component is a broken link in two languages, and the built-output test
  (`tests/built-links.test.mjs`) fails on a broken internal link or anchor.
- The slug table is inlined into the language script on every page, together
  with the module that imports it; the inliner throws at build time when the
  imported table is not composed before its importer.
- Adding a language still means adding its key to `LANGUAGE_PATHS` and its slug
  to every row of `PAGE_SLUGS`; the slug test fails when a row misses one.
