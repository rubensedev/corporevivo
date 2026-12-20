import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DIST,
  LANGS,
  aboutPath,
  contactPath,
  copyFile,
  footerLinks,
  footerOf,
  readPages,
} from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// Footer of every page, in the page's language: the contact block (address to
// Google Maps, phone, email), the three headed groups, the bottom bar (credit,
// switchers, the © line and the legal labels) and the cut logo row. The
// placeholder rule: every section link points to the language home, same tab;
// Reserva ahora opens it in a new tab until TidyCal is wired in.
const MAPS_URL = 'https://maps.app.goo.gl/bv62j5JbMxi23bSL8';
const GITHUB_URL = 'https://github.com/rubensedev';
const INSTAGRAM_URL = 'https://www.instagram.com/corporevivo/';
const INSTAGRAM_JESUS_URL = 'https://www.instagram.com/jesus_integral/';
const YOUTUBE_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';
const ADDRESS_LINES = ['Zarautz Kalea, 33', '20018 Donostia / San Sebastián'];
const ADDRESS_NOTE = {
  es: 'Frente al polideportivo de Benta Berri',
  eu: 'Benta Berri kiroldegiaren parean',
  en: 'Opposite the Benta Berri sports centre',
};
const PHONE = '611 13 06 57';
const EMAIL = 'jesus@corporevivo.com';

// The pre-filled WhatsApp message of the footer links, es verbatim from spec S9
// of odd/tasks/home-real-content.md (eu draft pending native). The message lives
// in the 11-contact draft of each language and is URL-encoded by the component:
// wa.me takes the international number without the plus, the same number as the
// contact copy's phone_href.
const WHATSAPP_MESSAGES = {
  es: 'Hola Jesús, te escribo desde la web de CorporeVivo. Llevo tiempo sin sentirme a gusto en mi cuerpo y nunca he encajado en un gimnasio. ¿Te parece si hablamos de la valoración inicial gratuita?',
  eu: 'Kaixo Jesús, CorporeVivo-ren webgunetik idazten dizut. Aspalditik ez naiz nire gorputzean gustura sentitzen, eta ez dut inoiz gimnasioan nire tokia aurkitu. Doako hasierako ebaluazioaz hitz egin dezakegu?',
  en: "Hi Jesús, I'm writing from the CorporeVivo website. I haven't felt at home in my body for a while, and I've never really fitted in at a gym. Could we talk about the free initial assessment?",
};
const WHATSAPP_URL = (lang) =>
  `https://wa.me/34611130657?text=${encodeURIComponent(WHATSAPP_MESSAGES[lang])}`;

const FOOTER = {
  es: {
    groups: ['Explora', 'Actúa', 'Síguenos'],
    nav: ['Inicio', 'Método', 'Servicios', 'Sobre mí', 'FAQ', 'Contacto'],
    reservar: 'Reserva tu valoración inicial gratis',
    copyright: '© CorporeVivo · Estudio de movimiento en Donostia.',
    legal: ['Aviso legal', 'Privacidad'],
    credit: 'Con mucho ❤️, de {author}',
    theme: ['Automático', 'Claro', 'Oscuro'],
  },
  eu: {
    groups: ['Arakatu', 'Hasi', 'Jarraitu gaitzazu'],
    nav: ['Hasiera', 'Metodoa', 'Zerbitzuak', 'Niri buruz', 'FAQ', 'Kontaktua'],
    reservar: 'Erreserbatu zure hasierako ebaluazioa doan',
    copyright: '© CorporeVivo · Donostiako mugimendu estudioa.',
    legal: ['Lege-oharra', 'Pribatutasuna'],
    credit: 'Maitasun handiz ❤️, {author}',
    theme: ['Automatikoa', 'Argia', 'Iluna'],
  },
  en: {
    groups: ['Explore', 'Get started', 'Follow us'],
    nav: ['Home', 'Method', 'Services', 'About me', 'FAQ', 'Contact'],
    reservar: 'Book your free initial assessment',
    copyright: '© CorporeVivo · Movement studio in Donostia.',
    legal: ['Legal notice', 'Privacy'],
    credit: 'Made with lots of ❤️ by {author}',
    theme: ['Automatic', 'Light', 'Dark'],
  },
};


describe('footer on every page', () => {
  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const bottom = () =>
      footer().slice(footer().indexOf('class="footer-bottom"'), footer().indexOf('class="footer-name-row"'));
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/: address lines open Google Maps in a new tab; the phone number links to WhatsApp, email is mailto:`, () => {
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
        { href: WHATSAPP_URL(lang), target: '_blank', rel: 'noopener', text: PHONE },
      ]);
      expect(
        links.some((link) => (link.href ?? '').startsWith('tel:')),
        `/${lang}/: no tel: link ships in the footer`,
      ).toBe(false);
      expect(links.filter((link) => link.text === EMAIL)).toEqual([
        { href: `mailto:${EMAIL}`, text: EMAIL },
      ]);
    });

    it(`/${lang}/: the visible phone number is the WhatsApp link, with no separate WhatsApp text link and no tel:`, () => {
      const contact = footer().match(/<address class="footer-contact">[\s\S]*?<\/address>/)?.[0] ?? '';
      const links = footerLinks(contact);
      expect(links.filter((link) => link.text === PHONE), `/${lang}/: the visible number links to WhatsApp`).toEqual([
        { href: WHATSAPP_URL(lang), target: '_blank', rel: 'noopener', text: PHONE },
      ]);
      expect(links.map((link) => link.text), `/${lang}/: no standalone WhatsApp text link in the contact block`).not.toContain('WhatsApp');
      expect(
        links.some((link) => (link.href ?? '').startsWith('tel:')),
        `/${lang}/: no tel: link in the contact block`,
      ).toBe(false);
      const anchor = contact.match(/<a\b[^>]*>611 13 06 57<\/a>/)?.[0] ?? '';
      expect(anchor, `/${lang}/: the phone link renders`).not.toBe('');
      const ariaLabel = anchor.match(/\saria-label="([^"]*)"/)?.[1] ?? '';
      expect(ariaLabel, `/${lang}/: the accessible name says WhatsApp`).toContain('WhatsApp');
      expect(ariaLabel, `/${lang}/: the accessible name carries the number`).toContain(PHONE);
      expect(anchor, `/${lang}/: the phone link opens a new tab`).toContain('target="_blank"');
      expect(anchor, `/${lang}/: the new tab is noopener`).toContain('rel="noopener"');
    });

    it(`/${lang}/: the WhatsApp message lives in the copy draft and both links carry the exact encoded href`, () => {
      expect(copyFile(lang, '11-contact').whatsappMessage, `/${lang}/: the draft carries the message`).toBe(
        WHATSAPP_MESSAGES[lang],
      );
      const links = footerLinks(footer()).filter((link) => (link.href ?? '').startsWith('https://wa.me/'));
      expect(links, `/${lang}/: one link in the contact block, one in Síguenos`).toHaveLength(2);
      for (const link of links) {
        expect(link.href, `/${lang}/: the exact wa.me href`).toBe(WHATSAPP_URL(lang));
        expect(link.target, `/${lang}/: WhatsApp opens a new tab`).toBe('_blank');
        expect(link.rel, `/${lang}/: the new tab is noopener`).toBe('noopener');
        const encoded = link.href.split('?text=')[1];
        expect(decodeURIComponent(encoded), `/${lang}/: the encoded message decodes to the copy`).toBe(
          WHATSAPP_MESSAGES[lang],
        );
      }
    });

    it(`/${lang}/: the landmark note sits under the address as plain text, the address keeps its Maps link`, () => {
      const contact = footer().match(/<address class="footer-contact">[\s\S]*?<\/address>/)?.[0] ?? '';
      expect(copyFile(lang, '11-contact').addressNote, `/${lang}/: the draft carries the note`).toBe(
        ADDRESS_NOTE[lang],
      );
      expect(contact, `/${lang}/: the note renders as a plain paragraph`).toContain(
        `<p class="footer-address-note">${ADDRESS_NOTE[lang]}</p>`,
      );
      expect(contact.indexOf(ADDRESS_LINES.join('<br>')), `/${lang}/: the note follows the address`).toBeLessThan(
        contact.indexOf('footer-address-note'),
      );
      expect(contact.indexOf('footer-address-note'), `/${lang}/: the note sits before the phone`).toBeLessThan(
        contact.indexOf(`>${PHONE}<`),
      );
      expect(contact.split(`href="${MAPS_URL}"`).length - 1, `/${lang}/: the address keeps its Maps link`).toBe(1);
      expect(footerLinks(contact).map((link) => link.text), `/${lang}/: the note is not a link`).not.toContain(
        ADDRESS_NOTE[lang],
      );
    });

    it(`/${lang}/: the contact block sits before the link groups`, () => {
      expect(footer().indexOf(`>${ADDRESS_LINES[0]}<br>`)).toBeLessThan(
        footer().indexOf('<section class="footer-group"'),
      );
    });

    it(`/${lang}/: three headed groups, the site map in the first, Reserva in the second, social in the third`, () => {
      const sections = groups();
      expect(sections, `/${lang}/: three groups`).toHaveLength(3);
      sections.forEach((section, i) => {
        expect(section.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1], `/${lang}/: heading ${i}`).toBe(
          f.groups[i],
        );
      });
      expect(footerLinks(sections[0]), `/${lang}/: site map links`).toEqual(
        f.nav.map((text) => ({
          href:
            text === 'FAQ'
              ? `${contactPath(lang)}#preguntas`
              : text === f.nav[f.nav.length - 1]
                ? contactPath(lang)
                : text === f.nav[3]
                  ? aboutPath(lang)
                  : `/${lang}/`,
          text,
        })),
      );
      expect(footerLinks(sections[1]), `/${lang}/: booking placeholder`).toEqual([
        { href: `/${lang}/`, target: '_blank', rel: 'noopener', text: f.reservar },
      ]);
      // All four links pair a mark with a short visible label: the two Instagram
      // handles, then YouTube and WhatsApp (their labels show on phones, hidden
      // on tablet and desktop); aria-label keeps every accessible name.
      expect(footerLinks(sections[2]), `/${lang}/: social links`).toEqual([
        { href: INSTAGRAM_URL, target: '_blank', rel: 'noopener', text: '@corporevivo' },
        { href: INSTAGRAM_JESUS_URL, target: '_blank', rel: 'noopener', text: '@jesus_integral' },
        { href: YOUTUBE_URL, target: '_blank', rel: 'noopener', text: 'YouTube' },
        { href: WHATSAPP_URL(lang), target: '_blank', rel: 'noopener', text: 'WhatsApp' },
      ]);
    });

    it(`/${lang}/: the credit line links @rubensedev to GitHub in a new tab`, () => {
      const [before] = f.credit.split('{author}');
      expect(bottom(), `/${lang}/: credit line`).toContain(
        `${before}<a href="${GITHUB_URL}" target="_blank" rel="noopener">@rubensedev</a>`,
      );
      expect(footerLinks(footer()).filter((link) => link.href === GITHUB_URL)).toHaveLength(1);
    });

    it(`/${lang}/: © line and the two legal labels as plain text, no link`, () => {
      // Two lines in the centre block: the © line, then the legal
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

    it(`/${lang}/: the language switcher and the theme switch (name tema, three options) sit in the bottom bar`, () => {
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

    it(`/${lang}/: the cut logo row closes the footer, the id and the pictogram filter kept`, () => {
      expect(footer(), `/${lang}/: id pie (the closing CTA exit phase reads it)`).toContain('id="pie"');
      expect(footer()).toContain('id="footer-name"');
      expect(footer()).toContain('class="footer-mark"');
      expect(footer()).toContain('id="tinta-opaca"');
      expect(footer()).toContain('CorporeVivo</p>');
      expect(footer().indexOf('class="footer-name-row"')).toBeGreaterThan(
        footer().indexOf('class="footer-bottom"'),
      );
    });

    it(`/${lang}/: nothing loads from Google Maps on the page`, () => {
      // The address and the Google reviews link are anchors: no Maps resource loads.
      expect(pages[lang]).not.toMatch(/<iframe|maps\.googleapis\.com/);
      expect(pages[lang]).not.toMatch(/<script[^>]+src="[^"]*google|<img[^>]+src="[^"]*google/);
    });

    it(`/${lang}/: one footer, and no TidyCal URL ships`, () => {
      expect(pages[lang].match(/<footer\b/g) ?? []).toHaveLength(1);
      expect(pages[lang]).not.toContain('tidycal');
    });
  }

  it('the es footer copy is the approved text, verbatim', () => {
    expect(footerOf(pages.es)).toContain(`<p class="footer-legal">${FOOTER.es.copyright}</p>`);
    expect(footerOf(pages.es)).toContain('<p class="footer-legal-links">Aviso legal · Privacidad</p>');
  });
});

describe('footer on the root page too', () => {
  const root = readFileSync(join(DIST, 'index.html'), 'utf8');

  it('the root page renders the footer in es, with the switches and the logo row', () => {
    const footer = footerOf(root);
    expect(footer, 'root: the footer exists').not.toBe('');
    expect(footer).toContain('id="pie"');
    expect(footer).toContain('Reserva tu valoración inicial gratis');
    expect(footer.match(/<input\b[^>]*name="tema"[^>]*>/g) ?? []).toHaveLength(3);
    expect(footer).toContain('language-switcher');
    expect(footer).toContain('class="footer-name-row"');
  });

  it('the root page language switcher links to each language home, not to an empty href', () => {
    const footer = footerOf(root);
    expect(footerLinks(footer).filter((link) => ['Español', 'Euskara', 'English'].includes(link.text)).map((link) => link.href)).toEqual(['/es/', '/eu/', '/en/']);
  });

  it('the root page footer Contacto link goes to the real Contacto page /es/contacto/ (spec S10)', () => {
    const contact = footerLinks(footerOf(root)).find((link) => link.text === 'Contacto');
    expect(contact).toEqual({ href: contactPath('es'), text: 'Contacto' });
  });

  it('the root page footer FAQ link goes to the FAQ section on the Contacto page (spec S17)', () => {
    const faq = footerLinks(footerOf(root)).find((link) => link.text === 'FAQ');
    expect(faq).toEqual({ href: `${contactPath('es')}#preguntas`, text: 'FAQ' });
  });

  it('the root page footer Sobre mí link goes to the real Sobre mí page /es/sobre-mi/ (#55)', () => {
    const about = footerLinks(footerOf(root)).find((link) => link.text === 'Sobre mí');
    expect(about).toEqual({ href: aboutPath('es'), text: 'Sobre mí' });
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

// The footer's icon theme switch, the email, the booking button and the white
// social marks.
describe('footer icons, email, booking button and social marks', () => {
  const EMAIL_NEW = 'jesus@corporevivo.com';

  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/: the footer theme switch is icon-only: Monitor, Sun, Moon, each icon aria-hidden, three radios named tema`, () => {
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

    it(`/${lang}/: the email is ${EMAIL_NEW}, as mailto, and the old address is gone`, () => {
      expect(footer()).toContain(`<a href="mailto:${EMAIL_NEW}">${EMAIL_NEW}</a>`);
      expect(pages[lang]).not.toContain('hola@corporevivo.com');
      // The email is real, not a mock, so the mocks: key lists only cta.href.
      expect(copyFile(lang, '11-contact').raw).toMatch(/^mocks: \[cta\.href\]$/m);
    });

    it(`/${lang}/: the booking button is the styled primary button with the free-claim label, same placeholder target`, () => {
      expect(groups()[1], `/${lang}/: booking button in the Actúa group`).toContain(
        `<a class="footer-cta" href="/${lang}/" target="_blank" rel="noopener">${f.reservar}</a>`,
      );
    });

    it(`/${lang}/: Síguenos carries the two Instagram accounts, YouTube and WhatsApp, marks aria-hidden`, () => {
      const social = groups()[2] ?? '';
      const anchors = social.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
      expect(anchors, `/${lang}/: four social links`).toHaveLength(4);
      const open = (anchor) => anchor.slice(0, anchor.indexOf('>') + 1);
      const inner = (anchor) => anchor.slice(anchor.indexOf('>') + 1, anchor.length - '</a>'.length);
      const mark = (html) => html.match(/<svg\b[\s\S]*?<\/svg>/)?.[0] ?? '';

      const [igStudio, igJesus, youtube, whatsapp] = anchors;
      // The two Instagram links share the same mark and are told apart by the
      // handle: visible label and accessible name both carry it.
      expect(open(igStudio), `/${lang}/: @corporevivo link`).toContain(`href="${INSTAGRAM_URL}"`);
      expect(open(igStudio), `/${lang}/: @corporevivo accessible name carries the handle`).toContain(
        'aria-label="Instagram @corporevivo"',
      );
      expect(inner(igStudio), `/${lang}/: @corporevivo visible label`).toContain(
        '<span class="footer-social-handle">@corporevivo</span>',
      );
      expect(open(igJesus), `/${lang}/: @jesus_integral link`).toContain(`href="${INSTAGRAM_JESUS_URL}"`);
      expect(open(igJesus), `/${lang}/: @jesus_integral accessible name carries the handle`).toContain(
        'aria-label="Instagram @jesus_integral"',
      );
      expect(inner(igJesus), `/${lang}/: @jesus_integral visible label`).toContain(
        '<span class="footer-social-handle">@jesus_integral</span>',
      );
      expect(mark(inner(igStudio)), `/${lang}/: both Instagram links carry the same mark`).not.toBe('');
      expect(mark(inner(igJesus)), `/${lang}/: same mark in both accounts`).toBe(mark(inner(igStudio)));

      // YouTube and WhatsApp carry the mark plus a short visible label (shown on
      // phones, hidden on tablet and desktop) and keep their accessible name
      // from aria-label.
      expect(open(youtube), `/${lang}/: YouTube link`).toContain(`href="${YOUTUBE_URL}"`);
      expect(open(youtube), `/${lang}/: YouTube accessible name`).toContain('aria-label="YouTube"');
      expect(inner(youtube), `/${lang}/: YouTube visible label`).toContain(
        '<span class="footer-social-label">YouTube</span>',
      );
      expect(open(whatsapp), `/${lang}/: WhatsApp link`).toContain(`href="${WHATSAPP_URL(lang)}"`);
      expect(open(whatsapp), `/${lang}/: WhatsApp accessible name`).toContain('aria-label="WhatsApp"');
      expect(inner(whatsapp), `/${lang}/: WhatsApp visible label`).toContain(
        '<span class="footer-social-label">WhatsApp</span>',
      );
      for (const [name, anchor] of [['YouTube', youtube], ['WhatsApp', whatsapp]]) {
        expect(inner(anchor).indexOf('<svg'), `/${lang}/: ${name} mark first`).toBeLessThan(
          inner(anchor).indexOf('footer-social-label'),
        );
      }

      for (const [i, anchor] of anchors.entries()) {
        expect(open(anchor), `/${lang}/: social link ${i} opens a new tab`).toContain('target="_blank"');
        expect(open(anchor), `/${lang}/: social link ${i} is noopener`).toContain('rel="noopener"');
        expect(mark(inner(anchor)), `/${lang}/: social link ${i} carries a mark`).not.toBe('');
      }
      const svgs = social.match(/<svg\b[^>]*>/g) ?? [];
      expect(svgs, `/${lang}/: one mark per link`).toHaveLength(4);
      for (const tag of svgs) expect(tag, `/${lang}/: the mark is hidden from assistive tech`).toContain('aria-hidden="true"');
    });

  }
});
