import { beforeAll, describe, expect, it } from 'vitest';
import { LANGS, LANGUAGE_PATHS, TIDYCAL, anchorHrefs, copyFile, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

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

describe('in-page anchor integrity', () => {
  it('every remaining in-page anchor link lands on an existing id in the same page', () => {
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
});

// Hero subtitle (owner request, spec S8): the short "space" line replaces
// the long first subtitle in every language; eu stays a draft pending
// native review (its file keeps review: pending-native).
describe('hero subtitle, short space line (spec S8)', () => {
  const SUBTITLES = {
    es: 'Un espacio donde el movimiento, la fuerza y la conciencia se unen para que te muevas mejor.',
    en: 'A space where movement, strength and awareness come together to help you move better.',
    eu: 'Mugimendua, indarra eta kontzientzia elkartzen diren espazioa, hobeto mugi zaitezen.',
  };

  it('01-hero.md carries the exact subtitle string', () => {
    for (const lang of LANGS) {
      expect(copyFile(lang, '01-hero').subtitle).toBe(SUBTITLES[lang]);
    }
  });

  it('the hero renders the subtitle as its lead', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).toContain(`<p class="lead">${SUBTITLES[lang]}</p>`);
    }
  });

  it('subtitle is not a mock value (not listed in the mocks: key)', () => {
    for (const lang of LANGS) {
      const mocks = copyFile(lang, '01-hero').raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '';
      expect(mocks).not.toContain('subtitle');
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
