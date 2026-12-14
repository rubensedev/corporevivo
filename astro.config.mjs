// @ts-check
import { defineConfig } from 'astro/config';

// Static Astro site at the repository root per ADR 0002.
// Theme toggle (#9), booking (#16), analytics (#20) and the AI-crawler
// policy (#17) are later issues; the scaffold lays only the base.
export default defineConfig({
  // Provisional origin per decision D2 of odd/tasks/i18n.md (#8): the domain
  // is still open in #5, so https://corporevivo.com is used until then. It is
  // needed for the absolute hreflang URLs of the language pages and, later,
  // for the sitemap (T3).
  site: 'https://corporevivo.com',
});
