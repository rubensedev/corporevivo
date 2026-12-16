import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIST, LANGS, copyFile, footerLinks, footerOf, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// Footer of every page (#38, spec S1–S7 and S9 of odd/tasks/footer-theme.md),
// in the page's language: the contact block (address to Google Maps, phone,
// email), the three headed groups, the bottom bar (credit, switchers, the ©
// line and the legal labels) and the cut logo row kept from #15 (S1). The
// placeholder rule: every section link points to the language home, same tab;
// Reserva ahora opens it in a new tab until TidyCal (#16).
const MAPS_URL = 'https://maps.app.goo.gl/bv62j5JbMxi23bSL8';
const GITHUB_URL = 'https://github.com/rubensedev';
const INSTAGRAM_URL = 'https://www.instagram.com/corporevivo/';
const YOUTUBE_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';
const ADDRESS_LINES = ['Zarautz Kalea, 33', '20018 Donostia / San Sebastián'];
const PHONE = '611 13 06 57';
const EMAIL = 'jesus@corporevivo.com';

const FOOTER = {
  es: {
    groups: ['Explora', 'Actúa', 'Síguenos'],
    nav: ['Inicio', 'Método', 'Servicios', 'Sobre mí', 'FAQ', 'Contacto'],
    reservar: 'Reserva ahora',
    copyright: '© CorporeVivo · Estudio de movimiento en Donostia.',
    legal: ['Aviso legal', 'Privacidad'],
    credit: 'Con mucho ❤️, de {author}',
    theme: ['Automático', 'Claro', 'Oscuro'],
  },
  eu: {
    groups: ['Arakatu', 'Hasi', 'Jarraitu gaitzazu'],
    nav: ['Hasiera', 'Metodoa', 'Zerbitzuak', 'Niri buruz', 'FAQ', 'Kontaktua'],
    reservar: 'Erreserbatu orain',
    copyright: '© CorporeVivo · Donostiako mugimendu estudioa.',
    legal: ['Lege-oharra', 'Pribatutasuna'],
    credit: 'Maitasun handiz ❤️, {author}',
    theme: ['Automatikoa', 'Argia', 'Iluna'],
  },
  en: {
    groups: ['Explore', 'Get started', 'Follow us'],
    nav: ['Home', 'Method', 'Services', 'About me', 'FAQ', 'Contact'],
    reservar: 'Book now',
    copyright: '© CorporeVivo · Movement studio in Donostia.',
    legal: ['Legal notice', 'Privacy'],
    credit: 'Made with lots of ❤️ by {author}',
    theme: ['Automatic', 'Light', 'Dark'],
  },
};


describe('footer on every page (#38, spec S1–S7 of odd/tasks/footer-theme.md)', () => {
  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const bottom = () =>
      footer().slice(footer().indexOf('class="footer-bottom"'), footer().indexOf('class="footer-name-row"'));
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/ S3: address lines open Google Maps in a new tab; phone is tel:, email is mailto:`, () => {
      const links = footerLinks(footer());
      // One Maps link spans both address lines, so assistive technology
      // announces a single link, not two links to the same place.
      const addressLink = `<a class="footer-address" href="${MAPS_URL}" target="_blank" rel="noopener">${ADDRESS_LINES.join('<br>')}</a>`;
      expect(
        footer().split(addressLink).length - 1,
        `/${lang}/: one Maps link holding both address lines`,
      ).toBe(1);
      expect(
        footer().split(`href="${MAPS_URL}"`).length - 1,
        `/${lang}/: no second link to Maps`,
      ).toBe(1);
      expect(links.filter((link) => link.text === PHONE)).toEqual([
        { href: 'tel:+34611130657', text: PHONE },
      ]);
      expect(links.filter((link) => link.text === EMAIL)).toEqual([
        { href: `mailto:${EMAIL}`, text: EMAIL },
      ]);
    });

    it(`/${lang}/ S3: the contact block sits before the link groups`, () => {
      expect(footer().indexOf(`>${ADDRESS_LINES[0]}<br>`)).toBeLessThan(
        footer().indexOf('<section class="footer-group"'),
      );
    });

    it(`/${lang}/ S4: three headed groups, the site map in the first, Reserva in the second, social in the third`, () => {
      const sections = groups();
      expect(sections, `/${lang}/: three groups`).toHaveLength(3);
      sections.forEach((section, i) => {
        expect(section.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1], `/${lang}/: heading ${i}`).toBe(
          f.groups[i],
        );
      });
      expect(footerLinks(sections[0]), `/${lang}/: site map links`).toEqual(
        f.nav.map((text) => ({ href: `/${lang}/`, text })),
      );
      expect(footerLinks(sections[1]), `/${lang}/: booking placeholder`).toEqual([
        { href: `/${lang}/`, target: '_blank', rel: 'noopener', text: f.reservar },
      ]);
      // Social links are icon-only (S15, T3): named by aria-label, not text.
      expect(footerLinks(sections[2]), `/${lang}/: social links`).toEqual([
        { href: INSTAGRAM_URL, target: '_blank', rel: 'noopener', text: '' },
        { href: YOUTUBE_URL, target: '_blank', rel: 'noopener', text: '' },
      ]);
    });

    it(`/${lang}/ S5: the credit line links @rubensedev to GitHub in a new tab`, () => {
      const [before] = f.credit.split('{author}');
      expect(bottom(), `/${lang}/: credit line`).toContain(
        `${before}<a href="${GITHUB_URL}" target="_blank" rel="noopener">@rubensedev</a>`,
      );
      expect(footerLinks(footer()).filter((link) => link.href === GITHUB_URL)).toHaveLength(1);
    });

    it(`/${lang}/ S6: © line and the two legal labels as plain text, no link`, () => {
      // Two lines in the centre block (S19, owner): the © line, then the legal
      // labels on their own line, both plain text.
      expect(bottom(), `/${lang}/: © line as its own paragraph`).toContain(
        `<p class="footer-legal">${f.copyright}</p>`,
      );
      expect(bottom(), `/${lang}/: legal labels on their own line`).toContain(
        `<p class="footer-legal-links">${f.legal[0]} · ${f.legal[1]}</p>`,
      );
      const texts = footerLinks(footer()).map((link) => link.text);
      for (const label of f.legal) expect(texts).not.toContain(label);
    });

    it(`/${lang}/ S7: the language switcher and the theme switch (name tema, three options) sit in the bottom bar`, () => {
      expect(bottom()).toContain('<nav class="language-switcher"');
      expect(bottom()).toContain('class="theme-switch"');
      const inputs = footer().match(/<input\b[^>]*name="tema"[^>]*>/g) ?? [];
      expect(inputs.map((input) => input.match(/value="([^"]*)"/)[1])).toEqual([
        'device',
        'light',
        'dark',
      ]);
      expect(inputs.map((input) => /\schecked[\s=>/]/.test(input))).toEqual([true, false, false]);
      for (const label of f.theme) expect(footer()).toContain(`theme-opt-text">${label}</span>`);
    });

    it(`/${lang}/ bottom bar order (desktop reading order): credit left, centre block, then the switchers right`, () => {
      const order = [
        bottom().indexOf('@rubensedev'),
        bottom().indexOf('class="footer-legal"'),
        bottom().indexOf('language-switcher'),
        bottom().indexOf('theme-switch'),
      ];
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(order.every((index) => index >= 0)).toBe(true);
    });

    it(`/${lang}/ S1: the cut logo row closes the footer, the id and the pictogram filter kept`, () => {
      expect(footer(), `/${lang}/: id pie (the closing CTA exit phase reads it)`).toContain('id="pie"');
      expect(footer()).toContain('id="footer-name"');
      expect(footer()).toContain('class="footer-mark"');
      expect(footer()).toContain('id="tinta-opaca"');
      expect(footer()).toContain('CorporeVivo</p>');
      expect(footer().indexOf('class="footer-name-row"')).toBeGreaterThan(
        footer().indexOf('class="footer-bottom"'),
      );
    });

    it(`/${lang}/: nothing loads from Google Maps on the page (spec S3)`, () => {
      expect(pages[lang]).not.toMatch(/<iframe|maps\.googleapis\.com|google\.com\/maps/);
    });

    it(`/${lang}/: one footer, and no TidyCal URL before #16`, () => {
      expect(pages[lang].match(/<footer\b/g) ?? []).toHaveLength(1);
      expect(pages[lang]).not.toContain('tidycal');
    });
  }

  it('the es footer copy is the owner-approved text, verbatim', () => {
    expect(footerOf(pages.es)).toContain(`<p class="footer-legal">${FOOTER.es.copyright}</p>`);
    expect(footerOf(pages.es)).toContain('<p class="footer-legal-links">Aviso legal · Privacidad</p>');
  });
});

describe('footer on the root page too (spec S2)', () => {
  const root = readFileSync(join(DIST, 'index.html'), 'utf8');

  it('the root page renders the footer in es, with the switches and the logo row', () => {
    const footer = footerOf(root);
    expect(footer, 'root: the footer exists').not.toBe('');
    expect(footer).toContain('id="pie"');
    expect(footer).toContain('Reserva ahora');
    expect(footer.match(/<input\b[^>]*name="tema"[^>]*>/g) ?? []).toHaveLength(3);
    expect(footer).toContain('language-switcher');
    expect(footer).toContain('class="footer-name-row"');
  });

  it('the root page language switcher links to each language home, not to an empty href', () => {
    const footer = footerOf(root);
    expect(footerLinks(footer).filter((link) => ['Español', 'Euskara', 'English'].includes(link.text)).map((link) => link.href)).toEqual(['/es/', '/eu/', '/en/']);
  });

  it('the root page loads the footer styles and the footer logo reveal', () => {
    const hrefs = [...root.matchAll(/<link\b[^>]*>/g)]
      .map((m) => m[0])
      .filter((tag) => /rel="stylesheet"/.test(tag))
      .map((tag) => tag.match(/href="([^"]+)"/)[1]);
    expect(hrefs.length, 'root: stylesheets linked').toBeGreaterThan(0);
    const css = hrefs.map((href) => readFileSync(join(DIST, href), 'utf8')).join('\n');
    expect(css, 'root: the footer rules reach the root page').toContain('.footer-name-row');
    expect(css).toContain('.footer-bottom');
    expect(root).toContain('enhanceFooterName');
  });
});

// Footer round 2 (T3 of odd/tasks/footer-theme.md, owner L9): spec S11 tall
// screens, S12 Lucide theme icons, S13 the new email, S14 the booking button
// and S15 the white social marks, S10 the reveal runway.
describe('footer round 2 (T3, spec S10–S15 of odd/tasks/footer-theme.md)', () => {
  const SOCIAL_LABELS = ['Instagram', 'YouTube'];
  const EMAIL_NEW = 'jesus@corporevivo.com';

  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/ S12: the footer theme switch is icon-only: Monitor, Sun, Moon, each icon aria-hidden, three radios named tema`, () => {
      const icons = footer().match(/<svg\b[^>]*data-icon="\w+"[^>]*>/g) ?? [];
      expect(icons.map((tag) => tag.match(/data-icon="(\w+)"/)[1]), `/${lang}/: icon order`).toEqual([
        'monitor',
        'sun',
        'moon',
      ]);
      for (const tag of icons) expect(tag, `/${lang}/: icon hidden from assistive tech`).toContain('aria-hidden="true"');
      const radios = footer().match(/<input\b[^>]*name="tema"[^>]*>/g) ?? [];
      expect(radios).toHaveLength(3);
      // Each option is named by its visually hidden text inside its label.
      const labels = footer().match(/<label\b[^>]*>[\s\S]*?<\/label>/g) ?? [];
      const themeLabels = labels.filter((l) => l.includes('name="tema"'));
      expect(themeLabels.map((l) => l.match(/theme-opt-text">([^<]*)<\/span>/)?.[1])).toEqual(f.theme);
      expect(footer(), `/${lang}/: the switch is marked icon-only`).toContain('data-variant="icons"');
    });

    it(`/${lang}/ S13: the email is ${EMAIL_NEW}, as mailto, and the old address is gone`, () => {
      expect(footer()).toContain(`<a href="mailto:${EMAIL_NEW}">${EMAIL_NEW}</a>`);
      expect(pages[lang]).not.toContain('hola@corporevivo.com');
      // Owner-supplied, so no longer a mock: the email leaves the mocks: key.
      expect(copyFile(lang, '11-contact').raw).toMatch(/^mocks: \[cta\.href\]$/m);
    });

    it(`/${lang}/ S14: Reserva ahora is the styled primary button, same placeholder target`, () => {
      expect(groups()[1], `/${lang}/: booking button in the Actúa group`).toContain(
        `<a class="footer-cta" href="/${lang}/" target="_blank" rel="noopener">${f.reservar}</a>`,
      );
    });

    it(`/${lang}/ S15: Instagram and YouTube are white icon links named by aria-label, marks aria-hidden`, () => {
      const social = groups()[2] ?? '';
      SOCIAL_LABELS.forEach((label, i) => {
        const href = [INSTAGRAM_URL, YOUTUBE_URL][i];
        expect(social, `/${lang}/: ${label} link`).toContain(
          `<a class="footer-social" href="${href}" target="_blank" rel="noopener" aria-label="${label}">`,
        );
      });
      const svgs = social.match(/<svg\b[^>]*>/g) ?? [];
      expect(svgs, `/${lang}/: one mark per link`).toHaveLength(2);
      for (const tag of svgs) expect(tag).toContain('aria-hidden="true"');
    });

  }
});
