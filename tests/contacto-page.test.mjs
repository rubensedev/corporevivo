import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  CONTACT_SLUGS,
  DIST,
  LANGS,
  TIDYCAL,
  contactFile,
  contactPath,
  copyFile,
  footerLinks,
} from './helpers/landing.mjs';

// Contacto page (#56, specs S1, S2, S5, S6, S7, S8 and T3's S3, S4, S9-S12):
// routes in es/eu/en, copy from src/content, real contact facts, exactly the
// owner's three FAQs, opening hours from the owner's listing, no mock values,
// the default-loaded studio map, the editable WhatsApp message, real Contacto
// navigation links and the shared header hide/show at the footer.

// Each language's Contact page lives at its own translated slug (#58, spec S1):
// es /es/contacto/, eu /eu/harremana/, en /en/contact/.
const CONTACTO_FILES = Object.fromEntries(LANGS.map((lang) => [lang, contactFile(lang)]));
const CONTACTO_PATH = Object.fromEntries(LANGS.map((lang) => [lang, contactPath(lang)]));

const PAGE_TITLE = { es: 'Contacto', eu: 'Kontaktua', en: 'Contact' };
const FAQ_TITLE = {
  es: 'Preguntas frecuentes',
  eu: 'Ohiko galderak',
  en: 'Frequently asked questions',
};
const ADDRESS_NOTE = {
  es: 'Frente al polideportivo de Benta Berri',
  eu: 'Benta Berri kiroldegiaren parean',
  en: 'Opposite the Benta Berri sports centre',
};
const MAP_LINK = {
  es: 'Abrir en Google Maps',
  eu: 'Ireki Google Maps-en',
  en: 'Open in Google Maps',
};
const MAP_IFRAME_TITLE = {
  es: 'Mapa de Google: el estudio CorporeVivo en Zarautz Kalea, frente al polideportivo de Benta Berri',
  eu: 'Google Mapa: CorporeVivo estudioa Zarautz Kalean, Benta Berri kiroldegiaren parean',
  en: 'Google map: the CorporeVivo studio on Zarautz Kalea, opposite the Benta Berri sports centre',
};
const ADDRESS = 'Zarautz Kalea, 33, 20018 Donostia / San Sebastián, Gipuzkoa';
// Owner L11 (odd/tasks/contacto-page.md S13): the booking title carries «sin
// compromiso» in every language; eu and en keep the wording of their former
// note (the eu draft stays pending native review).
const BOOKING_TITLE = {
  es: 'Valoración inicial gratuita y sin compromiso',
  eu: 'Hasierako balorazioa doakoa eta konpromisorik gabekoa',
  en: 'Free initial assessment, with no obligation',
};
const BOOKING_NOTE = {
  es: 'La valoración inicial es gratuita y sin compromiso.',
  eu: 'Hasierako balorazioa doakoa eta konpromisorik gabekoa da.',
  en: 'The initial assessment is free and with no obligation.',
};
const MAP_QUERY = 'CORPOREVIVO Zarautz Kalea Antiguo–Benta Berri, Donostia / San Sebastián';
const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;
const WHATSAPP_LABEL = { es: 'Tu mensaje', eu: 'Zure mezua', en: 'Your message' };
const WHATSAPP_CTA = {
  es: 'Escribir por WhatsApp',
  eu: 'Idatzi WhatsApp bidez',
  en: 'Write on WhatsApp',
};
const HOURS = {
  es: [
    ['Lunes a viernes', '10:00–20:00'],
    ['Sábado', 'Cerrado'],
    ['Domingo', 'Cerrado'],
  ],
  eu: [
    ['Astelehenetik ostiralera', '10:00–20:00'],
    ['Larunbata', 'Itxita'],
    ['Igandea', 'Itxita'],
  ],
  en: [
    ['Monday to Friday', '10:00–20:00'],
    ['Saturday', 'Closed'],
    ['Sunday', 'Closed'],
  ],
};
const ES_FAQ = [
  [
    '¿Necesito estar en buena forma para empezar?',
    'No. En CorporeVivo cada proceso se adapta al punto de partida de cada persona. No importa tu edad, experiencia o condición física actual. Lo importante es tener la disposición de empezar y comprometerte con tu proceso.',
  ],
  [
    '¿Qué diferencia a CorporeVivo de un gimnasio tradicional?',
    'Aquí no vienes únicamente a entrenar. Te acompaño a recuperar una mejor relación con tu cuerpo a través del movimiento consciente, combinando fuerza, movilidad, respiración y educación corporal para mejorar tu bienestar y tu calidad de vida.',
  ],
  [
    '¿Cómo sé cuál es el acompañamiento más adecuado para mí?',
    'Todo comienza con una primera valoración. En esa sesión analizaremos tus necesidades, objetivos y punto de partida para recomendarte el nivel de acompañamiento que mejor se adapte a ti, respetando siempre tu ritmo y tus circunstancias.',
  ],
];
const FAQ_LINK = {
  es: 'escríbeme por WhatsApp',
  eu: 'idatzi WhatsApp bidez',
  en: 'message me on WhatsApp',
};
const FAQ_WHATSAPP_MESSAGE = {
  es: 'Hola Jesús, ¿me puedes resolver una duda sobre CorporeVivo?',
  eu: 'Kaixo Jesús, CorporeVivo-ri buruzko zalantza bat argitu dezakezu?',
  en: 'Hi Jesús, could you help me with a question about CorporeVivo?',
};
const WHATSAPP_MESSAGES = {
  es: 'Hola Jesús, te escribo desde la web de CorporeVivo. Llevo tiempo sin sentirme a gusto en mi cuerpo y nunca he encajado en un gimnasio. ¿Te parece si hablamos de la valoración inicial gratuita?',
  eu: 'Kaixo Jesús, CorporeVivo-ren webgunetik idazten dizut. Aspalditik ez naiz nire gorputzean gustura sentitzen, eta ez dut inoiz gimnasioan nire tokia aurkitu. Doako hasierako ebaluazioaz hitz egin dezakegu?',
  en: "Hi Jesús, I'm writing from the CorporeVivo website. I haven't felt at home in my body for a while, and I've never really fitted in at a gym. Could we talk about the free initial assessment?",
};
const WHATSAPP_URL = (lang) =>
  `https://wa.me/34611130657?text=${encodeURIComponent(WHATSAPP_MESSAGES[lang])}`;
const FAQ_WHATSAPP_URL = (lang) =>
  `https://wa.me/34611130657?text=${encodeURIComponent(FAQ_WHATSAPP_MESSAGE[lang])}`;
const PHONE = '611 13 06 57';
const PHONE_HREF = 'tel:+34611130657';
const EMAIL = 'jesus@corporevivo.com';
const MAPS_URL = 'https://maps.app.goo.gl/7YbRJiiqREWFkVAf8';
const INSTAGRAM_STUDIO = 'https://www.instagram.com/corporevivo/';
const INSTAGRAM_JESUS = 'https://www.instagram.com/jesus_integral/';
const YOUTUBE_CHANNEL = 'https://www.youtube.com/@CORPOREVIVO-j6d';
const YOUTUBE_HANDLE = '@CORPOREVIVO-j6d';

let pages;

const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
const faqSection = (html) => html.match(/<section\b[^>]*id="preguntas"[\s\S]*?<\/section>/)?.[0] ?? '';
const contactSection = (html) => html.match(/<section\b[^>]*id="contacto"[\s\S]*?<\/section>/)?.[0] ?? '';
const mapOf = (html) => html.match(/<figure class="map"[^>]*>[\s\S]*?<\/figure>/)?.[0] ?? '';
const inlineScripts = (html) =>
  [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const decodeHtml = (text) =>
  text
    .replace(/&#39;/g, "'")
    .replace(/&#34;|&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attrOf = (tag, name) => {
  const value = tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decodeHtml(value);
};
const faqRows = (html) =>
  [...faqSection(html).matchAll(/<details\b[\s\S]*?<summary>([\s\S]*?)<\/summary>[\s\S]*?<div class="answer"><p>([\s\S]*?)<\/p><\/div>[\s\S]*?<\/details>/g)].map(
    (m) => [decodeHtml(m[1]), decodeHtml(m[2])],
  );
const jsonLdScripts = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);

beforeAll(() => {
  pages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(CONTACTO_FILES[lang], 'utf8')]),
  );
});

describe('Contacto routes in es, eu and en', () => {
  for (const lang of LANGS) {
    it(`/${lang}/${CONTACT_SLUGS[lang]}/ is built as a full page in ${lang}`, () => {
      expect(
        existsSync(CONTACTO_FILES[lang]),
        `dist/${lang}/${CONTACT_SLUGS[lang]}/index.html exists`,
      ).toBe(true);
      const html = pages[lang];
      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain(`<h1 id="contacto-title">${PAGE_TITLE[lang]}</h1>`);
      expect(html.match(/<h1\b/g) ?? [], `/${lang}: one h1`).toHaveLength(1);
      expect(html).toContain('<header class="nav nav--solid">');
      expect(html).toContain('<footer class="footer" id="pie">');
      // hreflang alternates for the Contacto page, each at its translated slug.
      for (const alt of LANGS) {
        expect(html).toContain(
          `hreflang="${alt}" href="https://corporevivo.com/${alt}/${CONTACT_SLUGS[alt]}/"`,
        );
      }
      expect(html, `/${lang}: x-default is the es Contacto page`).toContain(
        'hreflang="x-default" href="https://corporevivo.com/es/contacto/"',
      );
    });
  }

  it('/es/contacto/ heading is only «Contacto» and the place sits in the lead below', () => {
    // The es slug stays /es/contacto/ (spec S1).
    const main = mainOf(pages.es);
    expect(main).toContain('<h1 id="contacto-title">Contacto</h1>');
    expect(main).toContain(
      'Escríbeme por WhatsApp, correo o teléfono, o pásate por el estudio. Estamos en Donostia, frente al polideportivo de Benta Berri.',
    );
    expect(main).not.toMatch(/<h1[^>]*>[^<]*Donostia/i);
  });
});

describe('Contacto layout from artboard 01 (spec S5)', () => {
  it('every language renders the channels card, visit column and hours card, with no booking card', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      expect(main, `/${lang}: channels card`).toContain('contacto-card contacto-card--channels');
      expect(main, `/${lang}: no booking card`).not.toContain('class="booking-card"');
      expect(main, `/${lang}: no booking lead`).not.toContain('booking-lead');
      expect(main, `/${lang}: no booking title`).not.toContain(BOOKING_TITLE[lang]);
      expect(main, `/${lang}: visit column`).toContain('contacto-col contacto-col--visit');
      expect(main, `/${lang}: hours card`).toContain('contacto-card contacto-card--hours');
      // channel dividers are bottom-only: the rule draws a bottom border, no top border.
      const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
      expect(css).toMatch(/\.channel\s*\{[^}]*border-bottom:\s*1px solid var\(--bi-border\)/s);
      expect(css).not.toMatch(/\.channel\s*\{[^}]*border-top:/s);
      expect(css, `/${lang}: booking CSS removed`).not.toMatch(/\.booking-card\b/);
      expect(css, `/${lang}: booking lead CSS removed`).not.toMatch(/\.booking-lead\b/);
    }
  });

  it('the booking card is gone from the page, the copy draft and the schema in every language', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      expect(main, `/${lang}: no booking title`).not.toContain(BOOKING_TITLE[lang]);
      expect(main, `/${lang}: no booking lead`).not.toContain(
        'El primer paso no es hacer más. Es empezar a escucharte.',
      );
      expect(main, `/${lang}: no booking note`).not.toContain(BOOKING_NOTE[lang]);
      expect(main, `/${lang}: no booking body`).not.toContain(
        'Si quieres cuidar tu cuerpo, mejorar tu movilidad o recuperar confianza en el movimiento, podemos empezar por conocerte.',
      );
      const raw = readFileSync(join('src', 'content', 'copy', lang, '11-contact.md'), 'utf8');
      expect(raw, `/${lang}: 11-contact booking block removed`).not.toMatch(/^booking:/m);
      expect(raw, `/${lang}: 11-contact booking title removed`).not.toContain(BOOKING_TITLE[lang]);
      expect(raw, `/${lang}: footer CTA label stays`).toContain(copyFile(lang, '11-contact').ctaLabel);
    }
    const schema = readFileSync(join('src', 'content.config.ts'), 'utf8');
    expect(schema, 'copy schema has no booking field').not.toMatch(/\bbooking:\s*z\b/);
  });

  it('the studio map iframe loads by default with the CORPOREVIVO place and the Maps link (spec S9)', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const map = mapOf(main);
      expect(map, `/${lang}: map block`).toContain('data-contacto-map');
      const iframe = map.match(/<iframe\b[^>]*>/)?.[0] ?? '';
      expect(iframe, `/${lang}: iframe is in the HTML on load`).not.toBe('');
      expect(main.indexOf('<iframe'), `/${lang}: iframe sits inside the figure`).toBeGreaterThan(main.indexOf('<figure class="map"'));
      expect(attrOf(iframe, 'src'), `/${lang}: default embed URL carries the place name, street and district`).toBe(
        MAP_EMBED_URL,
      );
      expect(attrOf(iframe, 'src'), `/${lang}: no coordinates published`).not.toMatch(/43\.3|-2\.00|@-?\d/);
      expect(attrOf(iframe, 'title'), `/${lang}: localized iframe title`).toBe(MAP_IFRAME_TITLE[lang]);
      expect(iframe, `/${lang}: lazy iframe`).toContain('loading="lazy"');
      expect(attrOf(iframe, 'referrerpolicy'), `/${lang}: referrer policy`).toBe('no-referrer-when-downgrade');
      // The click-to-load facade, button and script are gone.
      expect(map, `/${lang}: no facade SVG`).not.toContain('<svg');
      expect(map, `/${lang}: no load button`).not.toContain('<button');
      expect(map, `/${lang}: no map_load copy`).not.toContain('Cargar mapa');
      expect(map, `/${lang}: no map_load copy`).not.toContain('Kargatu mapa');
      expect(map, `/${lang}: no map_load copy`).not.toContain('Load map');
      expect(inlineScripts(pages[lang]).some((s) => s.includes('enhanceContactoMap')), `/${lang}: no map script`).toBe(false);
      // The no-iframe fallback link stays, pointing at the owner's location link.
      expect(map, `/${lang}: maps fallback link`).toContain(
        `<a class="btn btn-secondary map-open" href="${MAPS_URL}" target="_blank" rel="noopener">${MAP_LINK[lang]}</a>`,
      );
    }
  });

  it('the map iframe fills the frame and its fallback link has a visible focus ring', () => {
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    expect(css).toMatch(/\.map-iframe\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%/s);
    expect(css).toMatch(/\.map-open:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--bi-focus\)/s);
  });

  it('the map action is overlaid inside the map figure on non-small screens and moves below on phones (spec S15)', () => {
    for (const lang of LANGS) {
      const map = mapOf(mainOf(pages[lang]));
      const frameEnd = map.indexOf('</div>', map.indexOf('<div class="map-frame">'));
      const actionsAt = map.indexOf('<div class="map-actions">');
      expect(map, `/${lang}: map figure`).toContain('<figure class="map" data-contacto-map>');
      expect(actionsAt, `/${lang}: map action sits inside the figure after the frame`).toBeGreaterThan(
        frameEnd,
      );
      expect(map.indexOf('</figure>'), `/${lang}: map action inside the figure`).toBeGreaterThan(actionsAt);
      expect(map, `/${lang}: map action link`).toContain(
        `<a class="btn btn-secondary map-open" href="${MAPS_URL}" target="_blank" rel="noopener">${MAP_LINK[lang]}</a>`,
      );
    }
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    const baseActions = css.match(/^\.map-actions\s*\{([^}]*)\}/m)?.[1] ?? '';
    expect(baseActions, 'desktop: map actions are out of flow over the map').toMatch(
      /position:\s*absolute/,
    );
    expect(baseActions, 'desktop: map action sits inside the map frame corner').toMatch(
      /top:\s*var\(--space-\d\)/,
    );
    expect(baseActions, 'desktop: map action sits inside the map frame corner').toMatch(
      /right:\s*var\(--space-\d\)/,
    );
    const phone = css.slice(css.indexOf('@media (max-width: 640px)'));
    const phoneActions = phone.match(/\.map-actions\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(phoneActions, 'phone: map action returns to flow below the map').toMatch(
      /position:\s*static/,
    );
  });

  it('the social icons sit in circles like the other channels (spec S19)', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const socials = main.match(/<ul class="social-inline">[\s\S]*?<\/ul>/)?.[0] ?? '';
      expect(socials, `/${lang}: two Instagram accounts`).toContain(INSTAGRAM_STUDIO);
      expect(socials).toContain(INSTAGRAM_JESUS);
      expect(socials.match(/<span class="channel-icon" aria-hidden="true"><svg/g) ?? [], `/${lang}: three circled icons`).toHaveLength(3);
      expect(socials).toContain('aria-label="Instagram @corporevivo"');
      expect(socials).toContain('aria-label="Instagram @jesus_integral"');
    }
  });

  it('the Redes block lists the YouTube channel with its handle, mark and same new-tab link treatment (spec S19)', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const socials = main.match(/<ul class="social-inline">[\s\S]*?<\/ul>/)?.[0] ?? '';
      const youtube = socials.match(/<a\b[^>]*href="https:\/\/www\.youtube\.com\/@CORPOREVIVO-j6d"[\s\S]*?<\/a>/)?.[0] ?? '';
      expect(youtube, `/${lang}: YouTube channel link`).not.toBe('');
      const open = youtube.match(/<a\b[^>]*>/)?.[0] ?? '';
      expect(attrOf(open, 'href'), `/${lang}: channel root, not /shorts`).toBe(YOUTUBE_CHANNEL);
      expect(attrOf(open, 'target'), `/${lang}: opens in a new tab like Instagram`).toBe('_blank');
      expect(attrOf(open, 'rel'), `/${lang}: same rel as Instagram`).toBe('noopener');
      expect(attrOf(open, 'aria-label'), `/${lang}: accessible name uses the YouTube label and handle`).toBe(
        `YouTube ${YOUTUBE_HANDLE}`,
      );
      expect(youtube, `/${lang}: circle icon reuses YouTubeMark`).toContain(
        '<span class="channel-icon" aria-hidden="true"><svg class="social-mark"',
      );
      expect(youtube, `/${lang}: Simple Icons YouTube path`).toContain('M23.498 6.186');
      expect(youtube, `/${lang}: visible handle label`).toContain(`<span>${YOUTUBE_HANDLE}</span>`);
      expect(socials, `/${lang}: no /shorts URL in Redes`).not.toContain('/shorts');
    }
  });

  it('the location drafts and copy schema carry the YouTube channel root (spec S19)', () => {
    for (const lang of LANGS) {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '10-location.md'), 'utf8');
      const youtube = raw.match(/^youtube:\s*"?([^"\n]+)"?\s*$/m)?.[1];
      expect(youtube, `/${lang}: 10-location youtube field`).toBe(YOUTUBE_CHANNEL);
    }
    const schema = readFileSync(join('src', 'content.config.ts'), 'utf8');
    expect(schema, 'copy schema keeps the youtube field').toMatch(/\byoutube:\s*z\.string\(\)/);
  });
});

describe('Contacto S19 layout fixes', () => {
  it('the two Contacto column titles share one top line on desktop and the offset resets when stacked (spec S19)', () => {
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    const card = css.match(/^\.contacto-card\s*\{([^}]*)\}/m)?.[1] ?? '';
    const visit = css.match(/^\.contacto-col--visit\s*\{([^}]*)\}/m)?.[1] ?? '';
    // The left title starts after the card border (1px) and padding (--space-6).
    expect(card).toMatch(/border:\s*1px solid var\(--bi-border\)/);
    expect(card).toMatch(/padding:\s*var\(--space-6\)/);
    // The right column carries the same border and top padding, so both headings
    // start on the same line (the invisible border does not paint).
    expect(visit).toMatch(/border-top:\s*1px solid transparent/);
    expect(visit).toMatch(/padding-top:\s*var\(--space-6\)/);
    const stacked = css.slice(css.indexOf('@media (max-width: 1024px)'));
    const reset = [...stacked.matchAll(/\.contacto-col--visit\s*\{([^}]*)\}/g)]
      .map((m) => m[1])
      .join('\n');
    expect(reset, 'stacked layout does not add the desktop offset').toMatch(/padding-top:\s*0/);
    expect(reset, 'stacked layout does not add the desktop offset').toMatch(/border-top:\s*0/);
  });

  it('the FAQ section is only as tall as its content plus the normal section rhythm (spec S19)', () => {
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    const faq = css.match(/^\.contacto-faq\s*\{([^}]*)\}/m)?.[1] ?? '';
    expect(faq, 'resets the shared 900px minimum that left a large empty band').toMatch(
      /min-height:\s*0/,
    );
    expect(faq, 'same top rhythm as the other Contacto section').toMatch(
      /padding-top:\s*var\(--padt\)/,
    );
    expect(faq, 'same bottom rhythm as the other Contacto section').toMatch(
      /padding-bottom:\s*var\(--padb\)/,
    );
    const layout = readFileSync(join('src', 'styles', 'layout.css'), 'utf8');
    expect(layout, 'the shared section rule is the cause this override targets').toMatch(
      /main > section\s*\{[^}]*min-height:\s*900px/s,
    );
    const html = pages.es;
    expect(html, 'FAQ anchor id stays stable').toContain('id="preguntas"');
    expect(layout, 'anchor targets stay under the fixed header').toMatch(
      /html\s*\{[^}]*scroll-padding-top:\s*calc\(var\(--nav\)\s*\+\s*var\(--space-2\)\)/s,
    );
  });
});

describe('Contacto links point to the real page (spec S10)', () => {
  const CONTACT_LABEL = { es: 'Contacto', eu: 'Kontaktua', en: 'Contact' };
  const barOf = (html) => {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    return header.replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
  };
  const menuOf = (html) => html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
  const footerOf = (html) => html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';

  for (const lang of LANGS) {
    it(`/${lang}/: header desktop, mobile menu and footer Contacto links go to ${CONTACTO_PATH[lang]} on the home and on the Contacto page`, () => {
      const home = readFileSync(join(DIST, lang, 'index.html'), 'utf8');
      const contact = CONTACT_LABEL[lang];
      for (const [name, html] of [
        ['home', home],
        ['contacto', pages[lang]],
      ]) {
        const barLink = barOf(html).match(new RegExp(`<a\\b([^>]*)>${contact}<`))?.[1] ?? '';
        expect(barLink, `/${name} ${lang}: desktop header Contacto link`).toContain(
          `href="${CONTACTO_PATH[lang]}"`,
        );
        const menuLink = menuOf(html).match(new RegExp(`<a\\b([^>]*)>${contact}<`))?.[1] ?? '';
        expect(menuLink, `/${name} ${lang}: mobile menu Contacto link`).toContain(
          `href="${CONTACTO_PATH[lang]}"`,
        );
        const footerLink = footerOf(html).match(new RegExp(`<a\\b([^>]*)>${contact}<`))?.[1] ?? '';
        expect(footerLink, `/${name} ${lang}: footer Contacto link`).toContain(
          `href="${CONTACTO_PATH[lang]}"`,
        );
      }
    });
  }
});

describe('footer FAQ link points at the Contacto FAQ section (spec S17)', () => {
  it('each language Contacto footer FAQ link targets the Contacto page of that language plus #preguntas', () => {
    for (const lang of LANGS) {
      const footer = pages[lang].match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
      const faq = footerLinks(footer).find((link) => link.text === 'FAQ');
      expect(faq, `/${lang}: footer FAQ link`).toEqual({
        href: `${CONTACTO_PATH[lang]}#preguntas`,
        text: 'FAQ',
      });
    }
  });

  it('the FAQ footer target is a stable, language-independent id on the rendered FAQ section', () => {
    for (const lang of LANGS) {
      const section = pages[lang].match(/<section\b[^>]*class="contacto-faq alt"[^>]*>/)?.[0] ?? '';
      expect(section, `/${lang}: FAQ section id`).toContain('id="preguntas"');
      expect(faqSection(pages[lang]), `/${lang}: FAQ section with id preguntas`).not.toBe('');
      const href = footerLinks(pages[lang]).find((link) => link.text === 'FAQ')?.href ?? '';
      expect(href, `/${lang}: footer FAQ fragment matches the FAQ section id`).toBe(
        `${CONTACTO_PATH[lang]}#preguntas`,
      );
    }
  });

  it('the FAQ anchor clears the fixed header through the repo scroll-padding-top rule', () => {
    const layout = readFileSync(join('src', 'styles', 'layout.css'), 'utf8');
    expect(layout, 'html scroll-padding keeps anchor targets below the fixed header').toMatch(
      /html\s*\{[^}]*scroll-padding-top:\s*calc\(var\(--nav\)\s*\+\s*var\(--space-2\)\)/s,
    );
  });
});

describe('Contacto header hide/show behaves like the home (spec S11)', () => {
  it('the shared header script hides at the footer when the page has no closing section', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const script = inlineScripts(html).find((s) => s.includes('function enhanceSiteHeader')) ?? '';
      expect(script, `/${lang}: shared header script ships`).not.toBe('');
      expect(script, `/${lang}: falls back to the footer #pie as hide threshold`).toMatch(
        /getElementById\('cierre'\)\s*\|\|\s*document\.getElementById\('pie'\)/,
      );
      expect(script, `/${lang}: same desktop-only hide as the home`).toMatch(/min-width:\s*1025px/);
      expect(html, `/${lang}: no closing section`).not.toContain('id="cierre"');
      expect(html, `/${lang}: footer carries #pie`).toContain('<footer class="footer" id="pie">');
    }
  });

  // Verifier finding (Log L12): the footer's min-height is 100vh/100svh, so at
  // maximum scroll its top reaches only ~+0.2 px and never <= 0. A page without
  // #cierre must therefore use a reachable footer rule, not the 0 px closing one.
  it('a page without #cierre and a 100vh footer uses a reachable footer hide rule', () => {
    const footerCss = readFileSync(join('src', 'styles', 'footer.css'), 'utf8');
    expect(footerCss, 'footer min-height is one viewport (vh fallback)').toMatch(
      /min-height:\s*100vh/,
    );
    expect(footerCss, 'footer min-height is one viewport (svh where supported)').toMatch(
      /min-height:\s*100svh/,
    );
    for (const lang of LANGS) {
      const html = pages[lang];
      expect(html, `/${lang}: no closing section`).not.toContain('id="cierre"');
      const script = inlineScripts(html).find((s) => s.includes('function enhanceSiteHeader')) ?? '';
      expect(script, `/${lang}: footer fallback calls the reachable footer rule`).toContain(
        'footerBarHidden(',
      );
      expect(script, `/${lang}: footer rule reads the viewport height`).toMatch(
        /viewportHeight:\s*window\.innerHeight/,
      );
      expect(script, `/${lang}: footer rule is viewport-based, not the 0 px closing top`).toMatch(
        /footerBarHidden\(\{\s*footerTop:[^}]*viewportHeight:/,
      );
    }
  });
});

describe('Contacto FAQ (spec S7)', () => {
  it('each language renders exactly three FAQ rows', () => {
    for (const lang of LANGS) {
      const section = faqSection(pages[lang]);
      expect(section, `/${lang}: FAQ section`).not.toBe('');
      expect(section).toContain(`<h2 id="faq-title">${FAQ_TITLE[lang]}</h2>`);
      expect(section.match(/<details\b/g) ?? [], `/${lang}: three details`).toHaveLength(3);
      expect(section.match(/<summary>/g) ?? [], `/${lang}: three summaries`).toHaveLength(3);
    }
  });

  it('/es/ carries the three owner FAQs verbatim', () => {
    const section = faqSection(pages.es);
    const details = section.match(/<details\b[\s\S]*?<\/details>/g) ?? [];
    expect(details).toHaveLength(3);
    ES_FAQ.forEach(([q, a], i) => {
      expect(details[i]).toContain(`<summary>${q}</summary>`);
      expect(details[i]).toContain(`<div class="answer"><p>${a}</p></div>`);
    });
  });

  it('the FAQ lead links «escríbeme por WhatsApp» to wa.me with the FAQ message, not displayed', () => {
    for (const lang of LANGS) {
      const section = faqSection(pages[lang]);
      const lead = section.match(/<p class="lead faq-lead">[\s\S]*?<\/p>/)?.[0] ?? '';
      expect(lead, `/${lang}: FAQ lead`).toContain(
        `<a href="${FAQ_WHATSAPP_URL(lang)}" target="_blank" rel="noopener">${FAQ_LINK[lang]}</a>`,
      );
      expect(lead, `/${lang}: message text is not displayed`).not.toContain(FAQ_WHATSAPP_MESSAGE[lang]);
      expect(pages[lang], `/${lang}: message is encoded in the href`).not.toContain(`>${FAQ_WHATSAPP_MESSAGE[lang]}<`);
    }
  });

  it('each language ships one FAQPage JSON-LD built from the three FAQ entries', () => {
    for (const lang of LANGS) {
      const scripts = jsonLdScripts(pages[lang]);
      expect(scripts, `/${lang}: one JSON-LD script`).toHaveLength(1);
      const data = JSON.parse(scripts[0]);
      expect(data['@context']).toBe('https://schema.org');
      expect(data['@type']).toBe('FAQPage');
      expect(data.mainEntity).toHaveLength(3);
      for (const item of data.mainEntity) {
        expect(item['@type']).toBe('Question');
        expect(typeof item.name).toBe('string');
        expect(item.name.length).toBeGreaterThan(0);
        expect(item.acceptedAnswer['@type']).toBe('Answer');
        expect(typeof item.acceptedAnswer.text).toBe('string');
        expect(item.acceptedAnswer.text.length).toBeGreaterThan(0);
      }
    }
  });

  it('the JSON-LD Question/Answer pairs equal the FAQ texts of each language', () => {
    for (const lang of LANGS) {
      const data = JSON.parse(jsonLdScripts(pages[lang])[0]);
      const pairs = data.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]);
      expect(pairs, `/${lang}: JSON-LD equals the rendered FAQ`).toEqual(faqRows(pages[lang]));
    }
    const es = JSON.parse(jsonLdScripts(pages.es)[0]);
    expect(es.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(ES_FAQ);
  });

  it('the FAQPage JSON-LD sits in the page head', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const at = html.indexOf('type="application/ld+json"');
      expect(at, `/${lang}: JSON-LD present`).toBeGreaterThan(-1);
      expect(at, `/${lang}: JSON-LD before </head>`).toBeLessThan(html.indexOf('</head>'));
    }
  });

  it('the old six mock FAQ entries are gone', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      for (const old of [
        '¿Qué es la valoración inicial gratuita?',
        '¿Tengo que estar en forma o haber entrenado antes?',
        '¿Cómo son las sesiones?',
        '¿En qué idiomas das las sesiones?',
        '¿Dónde está el estudio y cómo llego?',
        '¿Y si tengo molestias o una lesión?',
        'máximo de 6 personas',
      ]) {
        expect(html, `/${lang}: old mock FAQ gone: ${old}`).not.toContain(old);
      }
    }
  });
});

describe('Contacto opening hours (spec S8)', () => {
  it('each language renders the three owner opening-hours rows and no open-now claim', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const rows = main.match(/<div class="hours-row">[\s\S]*?<\/div>/g) ?? [];
      expect(rows, `/${lang}: three hours rows`).toHaveLength(3);
      HOURS[lang].forEach(([day, hours], i) => {
        expect(rows[i], `/${lang}: row ${i + 1}`).toContain(`<dt>${day}</dt>`);
        expect(rows[i], `/${lang}: row ${i + 1}`).toContain(`<dd>${hours}</dd>`);
      });
      expect(main, `/${lang}: no open-now claim`).not.toMatch(/open now|abierto ahora|irekita/i);
      expect(pages[lang], `/${lang}: no data-open-now element`).not.toContain('data-open-now');
    }
  });

  it('the hours are the owner listing, not the artboard mocks', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      for (const mock of ['07:30–11:00', '17:00–20:30', '10:00–13:00', '07:30', '20:30']) {
        expect(html, `/${lang}: artboard mock hour ${mock} is gone`).not.toContain(mock);
      }
    }
  });
});

describe('Contacto contact facts and links (spec S6, S12)', () => {
  it('the channels carry the repo phone and email, and WhatsApp is an editable pre-filled form', () => {
    for (const lang of LANGS) {
      const section = contactSection(pages[lang]);
      const links = footerLinks(section);
      expect(links.filter((link) => link.href === `mailto:${EMAIL}`)).toEqual([
        { href: `mailto:${EMAIL}`, target: undefined, rel: undefined, text: EMAIL },
      ]);
      expect(links.filter((link) => link.href === PHONE_HREF)).toEqual([
        { href: PHONE_HREF, target: undefined, rel: undefined, text: PHONE },
      ]);
      expect(
        links.filter((link) => (link.href ?? '').startsWith('https://wa.me/')),
        `/${lang}: no wa.me anchor in the channels: the message is a form`,
      ).toHaveLength(0);

      const form = section.match(/<form\b[^>]*>[\s\S]*?<\/form>/)?.[0] ?? '';
      expect(form, `/${lang}: WhatsApp form`).not.toBe('');
      const formTag = form.match(/<form\b[^>]*>/)?.[0] ?? '';
      expect(attrOf(formTag, 'action'), `/${lang}: form submits to the studio number`).toBe(
        'https://wa.me/34611130657',
      );
      expect(attrOf(formTag, 'method'), `/${lang}: GET form works without JS`).toBe('get');

      const textarea = form.match(/<textarea\b[^>]*>[\s\S]*?<\/textarea>/)?.[0] ?? '';
      expect(textarea, `/${lang}: editable textarea`).not.toBe('');
      const textareaTag = textarea.slice(0, textarea.indexOf('>') + 1);
      expect(attrOf(textareaTag, 'name'), `/${lang}: textarea submits as text`).toBe('text');
      const id = attrOf(textareaTag, 'id');
      expect(id, `/${lang}: textarea has an id for its label`).toBeTruthy();
      const value = decodeHtml(textarea.slice(textarea.indexOf('>') + 1, textarea.length - '</textarea>'.length));
      expect(value, `/${lang}: pre-filled personal message`).toBe(WHATSAPP_MESSAGES[lang]);
      expect(value, `/${lang}: no guillemets around the editable message`).not.toMatch(/[«»]/);

      const label = form.match(/<label\b[^>]*>[\s\S]*?<\/label>/)?.[0] ?? '';
      expect(label, `/${lang}: visible label`).not.toBe('');
      expect(attrOf(label, 'for'), `/${lang}: label bound to textarea`).toBe(id);
      expect(label, `/${lang}: label copy`).toContain(WHATSAPP_LABEL[lang]);

      const button = form.match(/<button\b[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
      expect(attrOf(button, 'type'), `/${lang}: submit button`).toBe('submit');
      expect(button, `/${lang}: localized button label`).toContain(`>${WHATSAPP_CTA[lang]}</button>`);

      expect(section, `/${lang}: quoted read-only preview gone`).not.toContain('wa-preview');
      expect(section, `/${lang}: no blockquote`).not.toContain('<blockquote');
    }
  });

  it('the WhatsApp form has an editable field style, focus ring and 44px button', () => {
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    expect(css).toMatch(/\.wa-message\s*\{[^}]*width:\s*100%/s);
    expect(css).toMatch(/\.wa-message:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--bi-focus\)/s);
    expect(css).toMatch(/\.wa-form \.channel-action\s*\{[^}]*min-height:\s*44px/s);
  });

  it('the WhatsApp submit button uses the WhatsApp brand green and logo at WCAG AA contrast (spec S16)', () => {
    for (const lang of LANGS) {
      const button = contactSection(pages[lang]).match(/<button\b[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
      expect(button, `/${lang}: submit button keeps its class`).toContain(
        '<button class="btn btn-secondary channel-action"',
      );
      expect(button, `/${lang}: reuses the Simple Icons WhatsApp mark`).toContain(
        '<svg class="social-mark"',
      );
      expect(button, `/${lang}: WhatsApp mark path`).toContain('M17.472 14.382');
      expect(button, `/${lang}: mark is decorative`).toContain('aria-hidden="true"');
      expect(button, `/${lang}: accessible name stays the visible label`).toContain(
        `</svg>${WHATSAPP_CTA[lang]}</button>`,
      );
      expect(button, `/${lang}: no aria-label overriding the visible name`).not.toContain('aria-label=');
    }

    const tokens = readFileSync(join('src', 'styles', 'tokens.css'), 'utf8');
    const brand = tokens.match(/--wa-brand:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const ink = tokens.match(/--wa-on-brand:\s*(#[0-9a-fA-F]{6})/)?.[1];
    expect(brand?.toLowerCase(), 'WhatsApp brand green token').toBe('#25d366');
    expect(ink, 'ink token on the brand green').toBeTruthy();
    const lum = (hex) => {
      const channels = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const [light, dark] = [lum(brand), lum(ink)].sort((a, b) => b - a);
    expect((light + 0.05) / (dark + 0.05), 'button text contrast >= 4.5:1').toBeGreaterThanOrEqual(4.5);

    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    const submit = css.match(/\.wa-form \.channel-action\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(submit, 'brand background').toMatch(/background-color:\s*var\(--wa-brand\)/);
    expect(submit, 'brand ink').toMatch(/color:\s*var\(--wa-on-brand\)/);
    expect(submit, '44px minimum').toMatch(/min-height:\s*44px/);
    expect(css, 'hover state consistent with the button layer').toMatch(
      /\.wa-form \.channel-action:hover\s*\{[^}]*background-color:\s*var\(--wa-brand-hover\)[^}]*transform:\s*translateY\(-2px\)/s,
    );
    expect(css, 'press state consistent with the button layer').toMatch(
      /\.wa-form \.channel-action:active\s*\{[^}]*background-color:\s*var\(--wa-brand-active\)[^}]*transform:\s*translateY\(0\)/s,
    );
    expect(css, 'visible focus ring').toMatch(
      /\.wa-form \.channel-action:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--bi-focus\)/s,
    );
    expect(css, 'icon sized inside the button').toMatch(
      /\.wa-form \.channel-action svg\s*\{[^}]*width:\s*20px/s,
    );
  });

  it('the venue block shows street and district only plus the landmark note', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const address = main.match(/<address class="visit-address">[\s\S]*?<\/address>/)?.[0] ?? '';
      expect(address, `/${lang}: street`).toContain('>Zarautz Kalea<');
      expect(address, `/${lang}: district`).toContain('>Antiguo–Benta Berri, Donostia / San Sebastián<');
      expect(address, `/${lang}: landmark note`).toContain(`<p class="visit-note">${ADDRESS_NOTE[lang]}</p>`);
      expect(address, `/${lang}: no house number`).not.toContain('Zarautz Kalea, 33');
      expect(address, `/${lang}: no postcode`).not.toContain('20018');
      expect(address, `/${lang}: no coordinates`).not.toMatch(/43\.3|-2\.00/);
    }
  });

  it('no booking CTA renders inside Contacto main, while the footer booking CTA stays', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const copy = copyFile(lang, '11-contact');
      expect(main, `/${lang}: no booking CTA in main`).not.toContain(copy.ctaLabel);
      expect(main, `/${lang}: no booking card`).not.toContain('booking-card');
      const footer = pages[lang].match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
      expect(footer, `/${lang}: footer booking CTA stays`).toContain(`>${copy.ctaLabel}</a>`);
      expect(pages[lang], `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
    }
  });
});

describe('Contacto has no mock values and loads only the studio map iframe on page view (spec S9)', () => {
  it('no artboard mock value ships', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      for (const mock of ['600 00 00 00', '60000000000', '34600000000', 'tidycal.com']) {
        expect(html, `/${lang}: mock ${mock} is gone`).not.toContain(mock);
      }
    }
  });

  it('the default-loaded map iframe is the only embedded third-party resource', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      expect(html.match(/<iframe\b/gi) ?? [], `/${lang}: one map iframe`).toHaveLength(1);
      expect(html, `/${lang}: no maps API script`).not.toContain('maps.googleapis.com');
      expect(html, `/${lang}: no external script`).not.toMatch(/<script\b[^>]*\bsrc\s*=/i);
      expect(html, `/${lang}: no external image`).not.toMatch(/<img\b[^>]*\bsrc="https?:\/\//i);
      expect(html, `/${lang}: no external stylesheet`).not.toMatch(/<link\b[^>]*rel="stylesheet"[^>]*href="https?:\/\//i);
      expect(html, `/${lang}: no preconnect to a third party`).not.toMatch(/rel="preconnect"[^>]*href="https?:\/\//i);
      const iframe = html.match(/<iframe\b[^>]*>/i)?.[0] ?? '';
      expect(attrOf(iframe, 'src'), `/${lang}: iframe src is the expected keyless embed`).toBe(MAP_EMBED_URL);
    }
  });

  it('only an <a> and the one map iframe may point at Google', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const tags = html.match(/<(?!\/)[^>]+>/g) ?? [];
      for (const tag of tags) {
        if (/^<a\b/i.test(tag)) continue;
        if (/^<iframe\b/i.test(tag) && attrOf(tag, 'src') === MAP_EMBED_URL) continue;
        for (const match of tag.matchAll(/\b(?:href|src|srcset|poster|data-src)\s*=\s*"([^"]*)"/g)) {
          expect(
            match[1],
            `/${lang}: loaded resource must not point at Google: ${tag.slice(0, 60)}`,
          ).not.toMatch(/google\.com|googleapis\.com|gstatic\.com|goo\.gl/i);
        }
      }
      expect(html, `/${lang}: no preconnect or dns-prefetch`).not.toMatch(
        /rel="(?:preconnect|dns-prefetch)"/i,
      );
    }
  });

  it('the eu drafts keep their pending-native marker in the Contacto copy files', () => {
    for (const file of ['09-faq', '10-location', '11-contact']) {
      const raw = readFileSync(join('src', 'content', 'copy', 'eu', `${file}.md`), 'utf8');
      expect(raw, `eu/${file}.md keeps review: pending-native`).toMatch(/^review: pending-native$/m);
    }
  });
});
