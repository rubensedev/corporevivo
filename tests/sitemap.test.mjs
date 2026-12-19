import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { LANGUAGE_PATHS } from '../src/i18n/language.mjs';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Provisional site origin: the same value astro.config.mjs sets, until the final
// domain is decided.
const SITE = 'https://corporevivo.com';

// The Contact page of each language at its translated slug (#58, spec S1),
// pinned literally here so the sitemap cannot drift from the decided slugs.
const CONTACT_PATHS = { es: '/es/contacto/', eu: '/eu/harremana/', en: '/en/contact/' };
// The Sobre mí page of each language (#55, spec S2), pinned the same way.
const ABOUT_PATHS = { es: '/es/sobre-mi/', eu: '/eu/niri-buruz/', en: '/en/about/' };

let xml;
let htmlFiles;

beforeAll(() => {
  xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    });
  htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
});

function urlBlocks(text) {
  return text.match(/<url>[\s\S]*?<\/url>/g) ?? [];
}

// Crawlers are never trapped by the root redirect: every language URL is
// reachable and listed in the sitemap, built from the same language source as
// the pages (LANGUAGE_PATHS).
describe('built sitemap.xml', () => {
  it('is a well-formed sitemap document with a urlset root', () => {
    expect(xml.trimStart().startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    );
    expect((xml.match(/<url>/g) ?? []).length).toBe((xml.match(/<\/url>/g) ?? []).length);
    // The urlset element is closed and every alternate link is self-closing.
    expect(xml.trimEnd().endsWith('</urlset>')).toBe(true);
    for (const tag of xml.match(/<xhtml:link\b[^>]*>/g) ?? []) {
      expect(tag.endsWith('/>'), `${tag} must be self-closing`).toBe(true);
    }
  });

  it('lists every language URL exactly once, from the same language source as the pages', () => {
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    const expected = [
      ...Object.values(LANGUAGE_PATHS),
      ...Object.values(CONTACT_PATHS),
      ...Object.values(ABOUT_PATHS),
    ].map((path) => new URL(path, SITE).href);
    for (const url of expected) {
      expect(locs.filter((loc) => loc === url)).toHaveLength(1);
    }
    expect(locs).toEqual(expected);
  });

  it('gives each home URL hreflang alternates for all three languages plus x-default → root', () => {
    const homeBlocks = urlBlocks(xml).filter((block) =>
      Object.values(LANGUAGE_PATHS).some((path) => block.includes(`<loc>${new URL(path, SITE).href}</loc>`)),
    );
    expect(homeBlocks, 'one block per language home').toHaveLength(Object.keys(LANGUAGE_PATHS).length);
    for (const block of homeBlocks) {
      for (const [lang, path] of Object.entries(LANGUAGE_PATHS)) {
        expect(block).toContain(
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${new URL(path, SITE).href}"/>`,
        );
      }
      expect(block).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL('/', SITE).href}"/>`,
      );
    }
  });

  // #58 (spec S5): the sitemap lists the Contact page in each language, with
  // alternates for the three translated Contact URLs plus x-default → the es
  // Contact page, the same x-default the pages themselves declare.
  it('lists the Contact page in each language with its translated alternates and x-default', () => {
    const contactBlocks = urlBlocks(xml).filter((block) =>
      Object.values(CONTACT_PATHS).some((path) =>
        block.includes(`<loc>${new URL(path, SITE).href}</loc>`),
      ),
    );
    expect(contactBlocks, 'one block per translated Contact URL').toHaveLength(
      Object.keys(CONTACT_PATHS).length,
    );
    for (const block of contactBlocks) {
      for (const [lang, path] of Object.entries(CONTACT_PATHS)) {
        expect(block).toContain(
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${new URL(path, SITE).href}"/>`,
        );
      }
      expect(block).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(CONTACT_PATHS.es, SITE).href}"/>`,
      );
    }
  });

  it('lists the Sobre mí page in each language with its translated alternates and x-default (#55)', () => {
    const aboutBlocks = urlBlocks(xml).filter((block) =>
      Object.values(ABOUT_PATHS).some((path) =>
        block.includes(`<loc>${new URL(path, SITE).href}</loc>`),
      ),
    );
    expect(aboutBlocks, 'one block per translated Sobre mí URL').toHaveLength(
      Object.keys(ABOUT_PATHS).length,
    );
    for (const block of aboutBlocks) {
      for (const [lang, path] of Object.entries(ABOUT_PATHS)) {
        expect(block).toContain(
          `<xhtml:link rel="alternate" hreflang="${lang}" href="${new URL(path, SITE).href}"/>`,
        );
      }
      expect(block).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(ABOUT_PATHS.es, SITE).href}"/>`,
      );
    }
  });

  it('does not list the old untranslated eu and en Contact URLs', () => {
    for (const old of ['/eu/contacto/', '/en/contacto/']) {
      expect(xml).not.toContain(`<loc>${new URL(old, SITE).href}</loc>`);
      expect(xml).not.toContain(`href="${new URL(old, SITE).href}"`);
    }
  });

  it('does not list the root as a canonical page (it is only the x-default target)', () => {
    expect(xml).not.toContain(`<loc>${new URL('/', SITE).href}</loc>`);
  });

  it('announces the sitemap from every built page without adding scripts', () => {
    expect(htmlFiles.length).toBeGreaterThan(0);
    for (const file of htmlFiles) {
      expect(readFileSync(file, 'utf8')).toMatch(
        /<link rel="sitemap" href="\/sitemap\.xml"\s*\/?>/i,
      );
    }
  });
});
