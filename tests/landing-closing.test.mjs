import { beforeAll, describe, expect, it } from 'vitest';
import { LANGS, LANGUAGE_PATHS, TIDYCAL, builtCss, copyFile, hasDecl, mediaCss, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// Closing section «Da el primer paso»: one booking action on the orange floor,
// heading and CTA. Spanish copy is verbatim; eu and en are drafts (the eu copy
// draft keeps its pending-native marker). The copy (title, CTA label) comes from
// the per-language 11-contact copy draft.
const CLOSING = {
  es: { title: 'Da el primer paso', cta: 'Reserva tu valoración inicial gratis' },
};

function closingSection(html) {
  const start = html.indexOf('<section id="cierre"');
  if (start === -1) return '';
  return html.slice(start, html.indexOf('</section>', start) + '</section>'.length);
}


describe('closing section «Da el primer paso»', () => {
  it('every language renders the section after the testimonials section', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const section = closingSection(html);
      expect(section, `/${lang}: the closing section renders`).not.toBe('');
      // Placed after the testimonials section.
      expect(
        html.indexOf('data-closing'),
        `/${lang}: the closing section follows the testimonials section`,
      ).toBeGreaterThan(html.indexOf('data-testimonials'));
    }
  });

  it('renders the heading and CTA label, es verbatim, eu/en from the drafts', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      const copy = copyFile(lang, '11-contact');
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="closing-title">${copy.title}</h2>`,
      );
      if (lang in CLOSING) {
        expect(copy.title, 'the es heading is the Spanish copy verbatim').toBe(
          CLOSING[lang].title,
        );
        expect(copy.ctaLabel, 'the es CTA label is the Spanish copy verbatim').toBe(
          CLOSING[lang].cta,
        );
      }
      const cta = section.match(new RegExp(`<a\\b([^>]*)>[^<]*${copy.ctaLabel}`));
      expect(cta, `/${lang}: the CTA renders with its label`).not.toBeNull();
    }
  });

  it('the CTA is the booking placeholder: language home, new tab, rel=noopener, no TidyCal', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      const copy = copyFile(lang, '11-contact');
      const cta = section.match(new RegExp(`<a\\b([^>]*)>[^<]*${copy.ctaLabel}`));
      expect(cta[1], `/${lang}: the CTA links to the language home`).toContain(
        `href="${LANGUAGE_PATHS[lang]}"`,
      );
      expect(cta[1], `/${lang}: the CTA opens a new tab`).toContain('target="_blank"');
      expect(cta[1], `/${lang}: the new tab is noopener`).toContain('rel="noopener"');
      expect(cta[1], `/${lang}: the CTA carries no TidyCal URL`).not.toContain(TIDYCAL);
      expect(pages[lang], `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
    }
  });

  it('carries the pin, night and bubble layers with the no-JS resting state intact', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      // The bubble and night layers are hidden from assistive tech.
      expect(section, `/${lang}: the pin wrapper renders`).toContain('class="cierre-pin"');
      expect(section, `/${lang}: the night layer renders`).toContain(
        '<div class="cierre-night" aria-hidden="true"></div>',
      );
      expect(section, `/${lang}: the bubble layer renders`).toContain(
        '<div class="cierre-bubble" aria-hidden="true"></div>',
      );
      // Without script the layers stay hidden by CSS (the resting state shows the
      // orange floor, heading and CTA); the effect script must ship.
      expect(pages[lang], `/${lang}: the closing effect script ships`).toContain(
        'enhanceClosing',
      );
    }
  });
});

// On mobile the closing screen is pinned in svh units, so the mobile URL bar
// cannot break the pinned run.
describe('closing screen on mobile', () => {
  it('the fx closing run is one small-viewport screen, pinned at the top', () => {
    const tablet = mediaCss(builtCss(), (header) => header.includes('1024px'));
    expect(hasDecl(tablet, 'html.fx #cierre', 'height', /svh/), 'the closing run is measured in svh').toBe(true);
    expect(hasDecl(tablet, 'html.fx .cierre-pin', 'height', /svh/), 'the closing pin is one small-viewport screen').toBe(true);
    expect(hasDecl(tablet, 'html.fx .cierre-pin', 'position', /^sticky$/), 'the pin is sticky').toBe(true);
    expect(hasDecl(tablet, 'html.fx .cierre-pin', 'top', /^0$/), 'the pin sticks to the top').toBe(true);
  });
});

// The closing heading must follow a theme change without a reload: the script
// reads --cierre-tinta on each change, not once at load. It observes data-theme
// on <html> and the device preference.
describe('closing heading follows a theme change', () => {
  it('the closing script re-reads its theme token when the theme changes', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      const script = page.slice(page.indexOf('function enhanceClosing'));
      expect(script, `/${lang}/: observes data-theme on the root`).toMatch(
        /MutationObserver[\s\S]{0,400}data-theme/,
      );
      expect(script, `/${lang}/: follows the device preference too`).toContain(
        'prefers-color-scheme',
      );
      expect(script, `/${lang}/: the heading ink is read by a function, not once`).toMatch(
        /readTheme/,
      );
    }
  });
});
