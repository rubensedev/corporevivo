import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { LANGUAGE_PATHS } from '../src/i18n/language.mjs';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Provisional site origin (decision D2 of odd/tasks/i18n.md, ADR 0002): the
// same value astro.config.mjs sets; #5 decides the final domain.
const SITE = 'https://corporevivo.com';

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

// Spec S6 of odd/tasks/i18n.md: crawlers are never trapped by the root
// redirect — every language URL is reachable and listed in the sitemap, built
// at build time from the same language source as the pages (LANGUAGE_PATHS).
describe('built sitemap.xml (issue #8 spec S6)', () => {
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
    const expected = Object.values(LANGUAGE_PATHS).map((path) => new URL(path, SITE).href);
    for (const url of expected) {
      expect(locs.filter((loc) => loc === url)).toHaveLength(1);
    }
    expect(locs).toEqual(expected);
  });

  it('gives each language URL hreflang alternates for all three languages plus x-default → root', () => {
    for (const block of urlBlocks(xml)) {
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
