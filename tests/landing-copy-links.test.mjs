import { beforeAll, describe, expect, it } from 'vitest';
import { LANGS, LANGUAGE_PATHS, TIDYCAL, anchorHrefs, copyFile, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

describe('home sections from the copy drafts, per language', () => {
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

// The hero subtitle is the short "space" line in every language; eu stays a
// draft pending native review (its file keeps review: pending-native).
describe('hero subtitle, short space line', () => {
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

describe('booking CTA is a home-link placeholder, new tab', () => {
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

  it('no built link points at the TidyCal URL', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toContain(TIDYCAL);
    }
  });
});

// Spec S10 of odd/tasks/home-real-content.md (#49): the booking CTAs say the
// assessment is free, with the same wording in each language, and nothing else
// is claimed free (the trial session and the guide belong to #50). The link
// targets stay the placeholder language-home links.
describe('the three booking CTAs claim the free initial assessment (S10)', () => {
  const LABELS = {
    es: 'Reserva tu valoración inicial gratis',
    eu: 'Erreserbatu zure hasierako ebaluazioa doan',
    en: 'Book your free initial assessment',
  };

  it('hero, closing section and footer booking CTA carry the same free-claim label in each language', () => {
    for (const lang of LANGS) {
      const hero = copyFile(lang, '01-hero');
      const contact = copyFile(lang, '11-contact');
      expect(hero.ctaLabel, `/${lang}/: hero CTA label`).toBe(LABELS[lang]);
      expect(contact.ctaLabel, `/${lang}/: closing CTA label`).toBe(LABELS[lang]);
      // Exactly the three booking CTAs: hero, closing section and footer «Actúa».
      expect(
        pages[lang].split(LABELS[lang]).length - 1,
        `/${lang}/: the free-claim label renders on the hero, the closing CTA and the footer button`,
      ).toBe(3);
      // The free-claim label is copy, not a mock: neither draft lists it in mocks:.
      expect(hero.raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '', `/${lang}/: hero label not mocked`).not.toContain('label');
      expect(contact.raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '', `/${lang}/: contact label not mocked`).not.toContain('label');
    }
  });

  it('only the free initial assessment is claimed free: no session or guide is', () => {
    for (const lang of LANGS) {
      // The three CTA labels and every href (the WhatsApp message inside its
      // wa.me href repeats «gratuita») are removed: nothing else may claim free.
      // The 05-prices mock and the 09-faq drafts are not rendered yet.
      const page = pages[lang]
        .split(LABELS[lang])
        .join('')
        .replace(/href="[^"]*"/g, 'href=""');
      // Whole words only: the eu word «ondoan» (next to) contains «doan».
      expect(page, `/${lang}/: no other free claim in the built page`).not.toMatch(
        /\b(gratis|gratuita|gratuito|free|doan|dohain)\b/i,
      );
    }
  });
});
