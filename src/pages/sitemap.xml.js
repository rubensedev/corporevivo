// Build-time sitemap endpoint, spec S6 of odd/tasks/i18n.md: crawlers are
// never trapped by the root redirect, so every language URL is listed once
// with xhtml:link hreflang alternates for all three languages plus x-default.
// The URL groups are derived from the same sources as the pages: the language
// home from LANGUAGE_PATHS, and every inner page from the central slug table
// (src/i18n/slugs.mjs, #58 spec S5), each language listed at its own translated
// slug with the three translated URLs as its alternates. x-default is the root
// for the home group — which shows crawlers a real page linking all three
// languages — and the es URL for an inner page, the default language (ADR 0002)
// and the x-default the pages themselves declare. Absolute URLs come from the
// configured provisional site origin (decision D2 of odd/tasks/i18n.md, ADR
// 0002) until #5 decides the domain.
import { LANGUAGE_PATHS } from '../i18n/language.mjs';
import { PAGE_SLUGS, pagePath, pagePaths } from '../i18n/slugs.mjs';

const href = (path) => new URL(path, import.meta.env.SITE).href;

// One group per page: the translated paths of every language, and the
// x-default of the group.
const groups = [
  { paths: LANGUAGE_PATHS, xDefault: '/' },
  ...Object.keys(PAGE_SLUGS).map((page) => ({
    paths: pagePaths(page),
    xDefault: pagePath('es', page),
  })),
];

const blocks = groups.flatMap(({ paths, xDefault }) =>
  Object.values(paths).map(
    (path) => `  <url>
    <loc>${href(path)}</loc>
${Object.entries(paths)
  .map(
    ([altLang, altPath]) =>
      `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${href(altPath)}"/>`,
  )
  .join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${href(xDefault)}"/>
  </url>`,
  ),
);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${blocks.join('\n')}
</urlset>
`;

export const GET = () =>
  new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
