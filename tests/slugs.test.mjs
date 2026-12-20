import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_PATHS } from '../src/i18n/language.mjs';
import { PAGE_SLUGS, pageBySlug, pagePath, pagePaths } from '../src/i18n/slugs.mjs';

// The central slug table (#58, specs S1 and S2): one row per page, one plain
// ASCII slug per language. The literals are pinned here on purpose: the table
// may not drift from the slugs the issue decided.
const LANGS = Object.keys(LANGUAGE_PATHS);

describe('translated slug table', () => {
  it('pins the Contact slug of every language', () => {
    expect(PAGE_SLUGS.contact).toEqual({ es: 'contacto', eu: 'harremana', en: 'contact' });
  });

  it('pins the Sobre mí slug of every language (#55, spec S2)', () => {
    expect(PAGE_SLUGS.about).toEqual({ es: 'sobre-mi', eu: 'niri-buruz', en: 'about' });
  });

  it('gives every page one plain-ASCII slug per supported language', () => {
    for (const [page, slugs] of Object.entries(PAGE_SLUGS)) {
      expect(Object.keys(slugs).sort(), `${page}: one slug per language`).toEqual([...LANGS].sort());
      for (const [lang, slug] of Object.entries(slugs)) {
        expect(slug, `${page}/${lang}: lowercase plain ASCII, no accents or slashes`).toMatch(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        );
      }
    }
  });

  it('builds each page path from its own translated slug', () => {
    expect(pagePath('es', 'contact')).toBe('/es/contacto/');
    expect(pagePath('eu', 'contact')).toBe('/eu/harremana/');
    expect(pagePath('en', 'contact')).toBe('/en/contact/');
    expect(pagePath('es', 'about')).toBe('/es/sobre-mi/');
    expect(pagePath('eu', 'about')).toBe('/eu/niri-buruz/');
    expect(pagePath('en', 'about')).toBe('/en/about/');
  });

  it('lists every language path of a page, for the sitemap and the hreflang alternates', () => {
    expect(pagePaths('contact')).toEqual({
      es: '/es/contacto/',
      eu: '/eu/harremana/',
      en: '/en/contact/',
    });
    expect(pagePaths('about')).toEqual({
      es: '/es/sobre-mi/',
      eu: '/eu/niri-buruz/',
      en: '/en/about/',
    });
  });

  it('resolves a language slug back to its page', () => {
    expect(pageBySlug('es', 'contacto')).toBe('contact');
    expect(pageBySlug('eu', 'harremana')).toBe('contact');
    expect(pageBySlug('en', 'contact')).toBe('contact');
    expect(pageBySlug('es', 'sobre-mi')).toBe('about');
    expect(pageBySlug('eu', 'niri-buruz')).toBe('about');
    expect(pageBySlug('en', 'about')).toBe('about');
  });

  it('resolves no page for another language slug or an unknown slug', () => {
    expect(pageBySlug('en', 'contacto')).toBeNull();
    expect(pageBySlug('eu', 'contact')).toBeNull();
    expect(pageBySlug('es', '')).toBeNull();
    expect(pageBySlug('es', 'nope')).toBeNull();
    expect(pageBySlug('en', 'sobre-mi')).toBeNull();
    expect(pageBySlug('eu', 'about')).toBeNull();
  });

  it('refuses an unknown page or language', () => {
    expect(() => pagePath('fr', 'contact')).toThrow();
    expect(() => pagePath('es', 'nope')).toThrow();
    expect(() => pagePaths('nope')).toThrow();
  });
});

// Spec S6 of #58: every internal link to a page build its URL from the table, so
// no source file carries a hard-coded Contact path — only the es slug itself
// lives in the table.
const SRC = fileURLToPath(new URL('../src/', import.meta.url));

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : [path];
  });
}

describe('no hard-coded translated page path in src', () => {
  it('no file under src/ contains the literal /contacto/ path', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => readFileSync(file, 'utf8').includes('/contacto/'))
      .map((file) => file.slice(SRC.length).split('\\').join('/'));
    expect(offenders, offenders.join(', ')).toEqual([]);
  });
});
