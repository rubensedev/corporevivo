// The translated page slugs — issue #58, specs S1 and S2: one central table,
// the single source of truth the routes, the header, the footer, the language
// switcher, the sitemap, the hreflang alternates and the structured data read.
//
// Pure ESM module: no Node and no import-time side effects, and the single
// trailing export statement lets the build inliner (src/scripts/inline-module.ts)
// compose it ahead of src/i18n/language.mjs, so the switcher's browser logic
// reads this same table and never a second copy.
//
// Slugs are lowercase plain ASCII — no accents, no ñ, no slashes — so they are
// easy to say out loud and safe in a URL. The home carries no slug (it stays
// `[lang]/index.astro`), so the table holds the inner pages only, one row per
// page and one slug per language. The es slug is the source language and the
// default (ADR 0002), hence the x-default of every inner page; the eu and en
// slugs are drafts pending native review, like the eu copy. A page added later
// (Sobre mí: sobre-mi / niri-buruz / about, #55) is one new row here: the
// routing, the switcher, the alternates and the sitemap read the table and
// need no change.
const PAGE_SLUGS = {
  contact: { es: 'contacto', eu: 'harremana', en: 'contact' },
  about: { es: 'sobre-mi', eu: 'niri-buruz', en: 'about' },
};

// The path of a page in a language: /<lang>/<slug>/. An unknown page or
// language throws so a typo fails the build instead of shipping a dead link.
function pagePath(lang, page) {
  const slug = PAGE_SLUGS[page]?.[lang];
  if (!slug) throw new Error(`unknown page route: ${page}/${lang}`);
  return `/${lang}/${slug}/`;
}

// Every language's path of a page — the hreflang alternates of the page and its
// entries in the sitemap. An unknown page throws, like pagePath.
function pagePaths(page) {
  const slugs = PAGE_SLUGS[page];
  if (!slugs) throw new Error(`unknown page: ${page}`);
  return Object.fromEntries(
    Object.entries(slugs).map(([lang, slug]) => [lang, `/${lang}/${slug}/`]),
  );
}

// The page a language slug belongs to, or null when no page uses that slug in
// that language: the route table builds one page per entry, and the switcher's
// path mapping swaps the slug of the pages the table translates.
function pageBySlug(lang, slug) {
  for (const [page, slugs] of Object.entries(PAGE_SLUGS)) {
    if (slugs[lang] === slug) return page;
  }
  return null;
}

export { PAGE_SLUGS, pageBySlug, pagePath, pagePaths };
