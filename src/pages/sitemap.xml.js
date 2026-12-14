// Build-time sitemap endpoint, spec S6 of odd/tasks/i18n.md: crawlers are
// never trapped by the root redirect, so every language URL is listed once
// with xhtml:link hreflang alternates for all three languages plus
// x-default → the root, which shows crawlers a real page linking all three.
// The URL list is derived from the same language source as the pages
// (LANGUAGE_PATHS), so a new language cannot drift between them. Absolute
// URLs come from the configured provisional site origin (decision D2 of
// odd/tasks/i18n.md, ADR 0002) until #5 decides the domain.
import { LANGUAGE_PATHS } from '../i18n/language.mjs';

const href = (path) => new URL(path, import.meta.env.SITE).href;

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.entries(LANGUAGE_PATHS)
  .map(
    ([lang, path]) => `  <url>
    <loc>${href(path)}</loc>
${Object.entries(LANGUAGE_PATHS)
  .map(
    ([altLang, altPath]) =>
      `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${href(altPath)}"/>`,
  )
  .join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${href('/')}"/>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

export const GET = () =>
  new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
