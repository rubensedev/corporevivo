import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const LANGS = ['es', 'eu', 'en'];
const LANGUAGE_PATHS = { es: '/es/', eu: '/eu/', en: '/en/' };

// The booking CTA is a placeholder until the real TidyCal URL exists (#16):
// every built CTA links to the current language's home in a new tab. The
// TidyCal URL must not ship until #16 lands (docs/knowledge/site-copy.md).
const TIDYCAL = 'tidycal.com';

// Minimal frontmatter reader for the copy drafts (no YAML dependency): the
// tests read the same source the pages render, so a copy change cannot
// silently break the pages the tests pin.
function copyFile(lang, name) {
  const raw = readFileSync(
    join('src', 'content', 'copy', lang, `${name}.md`),
    'utf8',
  );
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const scalar = (key) =>
    fm.match(new RegExp(`^\\s*${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  const list = (key) =>
    [...fm.matchAll(new RegExp(`^  - "(.*?)"\\s*$`, 'gm'))].map((m) => m[1]);
  return {
    raw,
    title: scalar('title'),
    ctaLabel: scalar('label'),
    ctaHref: scalar('href'),
    anchor: scalar('anchor'),
  };
}

let pages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(join(DIST, lang, 'index.html'), 'utf8')]),
  );
});

// All anchor hrefs (in-page `#…` links) of an element with the given tag.
function anchorHrefs(html, tag = 'a') {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*href="#([^"]*)"`, 'g'))].map(
    (m) => m[1],
  );
}

describe('home sections from the copy drafts, per language (spec S6)', () => {
  for (const lang of LANGS) {
    it(`/es/, /eu/ and /en/: /${lang}/ renders hero, who-it-is-for and approach`, () => {
      const hero = copyFile(lang, '01-hero');
      const who = copyFile(lang, '02-who-it-is-for');
      const approach = copyFile(lang, '03-approach');

      expect(pages[lang]).toContain(`<h1 id="hero-title">${hero.title}</h1>`);
      expect(pages[lang]).toContain(`<h2 id="who-title">${who.title}</h2>`);
      expect(pages[lang]).toContain(`<h2 id="approach-title">${approach.title}</h2>`);
      // One section per source file, ids coming from the copy anchors.
      expect(pages[lang]).toContain(`id="${who.anchor}"`);
      expect(pages[lang]).toContain(`id="${approach.anchor}"`);
    });
  }
});

describe('navigation to in-page anchors, built sections only (spec S3)', () => {
  it('every in-page anchor link lands on an existing id in the same page', () => {
    for (const lang of LANGS) {
      const ids = new Set(
        [...pages[lang].matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
      );
      const hashes = [...new Set(anchorHrefs(pages[lang]))];
      expect(hashes.length, 'the page carries in-page anchor links').toBeGreaterThan(0);
      for (const hash of hashes) {
        expect(
          ids.has(hash),
          `/lang page: link to #${hash} must point to an existing id`,
        ).toBe(true);
      }
    }
  });

  it('the header carries a navigation entry only for the built approach section', () => {
    for (const lang of LANGS) {
      const header = pages[lang].match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
      const approach = copyFile(lang, '03-approach');
      expect(header).toContain(`href="#${approach.anchor}"`);
      // No entries to the not-yet-built sections/pages of #13–#15.
      expect(header).not.toMatch(/#pendiente|metodo\/|servicios\/|sobre-mi\/|contacto\//);
    }
  });
});

describe('booking CTA is a home-link placeholder, new tab (spec S4)', () => {
  for (const lang of LANGS) {
    it(`on /${lang}/ the hero CTA links to the language home, target=_blank, rel=noopener`, () => {
      const hero = copyFile(lang, '01-hero');
      expect(hero.ctaHref, 'the copy keeps the placeholder href').toBe(LANGUAGE_PATHS[lang]);

      const cta = pages[lang].match(
        new RegExp(`<a\\b([^>]*)>[^<]*${hero.ctaLabel}`),
      )?.[1];
      expect(cta, 'the hero renders the booking CTA').toBeTruthy();
      expect(cta).toContain(`href="${LANGUAGE_PATHS[lang]}"`);
      expect(cta).toContain('target="_blank"');
      expect(cta).toContain('rel="noopener"');
      expect(cta).not.toContain(TIDYCAL);
    });
  }

  it('no built link points at the TidyCal URL before #16 exists', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toContain(TIDYCAL);
    }
  });
});

describe('light theme only (spec S5)', () => {
  it('the pages ship no theme switch and no dark-theme markup', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toMatch(/name="tema|cv-theme|data-theme="dark"/);
      expect(pages[lang]).not.toMatch(/theme-switch/);
    }
  });

  // Automatic dark mode is deferred to #9: until then the site renders light
  // even on dark-preference devices, so no built CSS may swap the tokens.
  it('the built CSS contains no automatic dark-mode rule', () => {
    const cssFiles = readdirSync(DIST, { recursive: true }).filter((f) =>
      f.endsWith('.css'),
    );
    expect(cssFiles.length, 'the build emits CSS files').toBeGreaterThan(0);
    for (const file of cssFiles) {
      expect(
        readFileSync(join(DIST, file), 'utf8'),
        `${file} must not switch tokens on prefers-color-scheme: dark`,
      ).not.toMatch(/prefers-color-scheme\s*:\s*dark/);
    }
  });
});
