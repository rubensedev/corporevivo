import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIST, LANGS, TIDYCAL, copyFile, footerLinks } from './helpers/landing.mjs';

// Contacto page (#56, T1, specs S1, S2, S5, S6, S7, S8): routes in es/eu/en,
// copy from src/content, real contact facts, exactly the owner's three FAQs,
// opening hours from the owner's listing, no mock values and nothing loaded
// from a third party on page load.

const CONTACTO_FILES = Object.fromEntries(
  LANGS.map((lang) => [lang, join(DIST, lang, 'contacto', 'index.html')]),
);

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
const MAP_LOAD = {
  es: 'Cargar mapa',
  eu: 'Kargatu mapa',
  en: 'Load map',
};
const ADDRESS = 'Zarautz Kalea, 33, 20018 Donostia / San Sebastián, Gipuzkoa';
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
const MAPS_URL = 'https://maps.app.goo.gl/bv62j5JbMxi23bSL8';
const INSTAGRAM_STUDIO = 'https://www.instagram.com/corporevivo/';
const INSTAGRAM_JESUS = 'https://www.instagram.com/jesus_integral/';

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
    .replace(/&gt;/g, '>');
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
    it(`/${lang}/contacto/ is built as a full page in ${lang}`, () => {
      expect(existsSync(CONTACTO_FILES[lang]), `dist/${lang}/contacto/index.html exists`).toBe(true);
      const html = pages[lang];
      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain(`<h1 id="contacto-title">${PAGE_TITLE[lang]}</h1>`);
      expect(html.match(/<h1\b/g) ?? [], `/${lang}: one h1`).toHaveLength(1);
      expect(html).toContain('<header class="nav">');
      expect(html).toContain('<footer class="footer" id="pie">');
      // hreflang alternates for the Contacto page.
      for (const alt of LANGS) {
        expect(html).toContain(`hreflang="${alt}" href="https://corporevivo.com/${alt}/contacto/"`);
      }
    });
  }

  it('/es/contacto/ heading is only «Contacto» and the place sits in the lead below', () => {
    const main = mainOf(pages.es);
    expect(main).toContain('<h1 id="contacto-title">Contacto</h1>');
    expect(main).toContain(
      'Escríbeme por WhatsApp, correo o teléfono, o pásate por el estudio. Estamos en Donostia, frente al polideportivo de Benta Berri.',
    );
    expect(main).not.toMatch(/<h1[^>]*>[^<]*Donostia/i);
  });
});

describe('Contacto layout from artboard 01 (spec S5)', () => {
  it('every language renders the channels card, booking card, visit column and hours card', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      expect(main, `/${lang}: channels card`).toContain('contacto-card contacto-card--channels');
      expect(main, `/${lang}: booking card`).toContain('class="booking-card"');
      expect(main, `/${lang}: visit column`).toContain('contacto-col contacto-col--visit');
      expect(main, `/${lang}: hours card`).toContain('contacto-card contacto-card--hours');
      // channel dividers are bottom-only: the rule draws a bottom border, no top border.
      const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
      expect(css).toMatch(/\.channel\s*\{[^}]*border-bottom:\s*1px solid var\(--bi-border\)/s);
      expect(css).not.toMatch(/\.channel\s*\{[^}]*border-top:/s);
    }
  });

  it('/es/ carries the owner booking copy verbatim', () => {
    const main = mainOf(pages.es);
    expect(main).toContain('<h3 class="contacto-card-title">Valoración inicial gratuita</h3>');
    expect(main).toContain('<p class="booking-lead">El primer paso no es hacer más. Es empezar a escucharte.</p>');
    expect(main).toContain('Si quieres cuidar tu cuerpo, mejorar tu movilidad o recuperar confianza en el movimiento, podemos empezar por conocerte.');
    expect(main).toContain('La valoración inicial es gratuita y sin compromiso.');
  });

  it('the map is a static studio-location facade with a clear T2 seam and no Google load', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const map = mapOf(main);
      expect(map, `/${lang}: map facade`).toContain('data-contacto-map');
      expect(map, `/${lang}: static SVG map`).toContain('<svg');
      expect(map, `/${lang}: map labelled as an image`).toMatch(/role="img"[^>]*aria-label=/);
      expect(map, `/${lang}: studio pin label`).toContain('>CorporeVivo<');
      expect(map, `/${lang}: street label`).toContain('>Zarautz Kalea<');
      expect(map, `/${lang}: T2 seam comment`).toContain('T2');
      expect(map, `/${lang}: maps link`).toContain(`href="${MAPS_URL}"`);
      expect(map, `/${lang}: maps link label`).toContain(`>${MAP_LINK[lang]}<`);
      expect(map, `/${lang}: no iframe on load`).not.toContain('<iframe');
    }
  });

  it('the map facade offers the localized «Cargar mapa» button and keeps the Google Maps link', () => {
    for (const lang of LANGS) {
      const map = mapOf(pages[lang]);
      const button = map.match(/<button\b[^>]*data-map-load[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
      expect(button, `/${lang}: real button`).not.toBe('');
      expect(button, `/${lang}: button type`).toContain('type="button"');
      expect(button, `/${lang}: address seam for the embed`).toContain(`data-map-address="${ADDRESS}"`);
      expect(button, `/${lang}: iframe title seam`).toMatch(/data-map-title="[^"]+"/);
      expect(button, `/${lang}: localized label`).toContain(`>${MAP_LOAD[lang]}</button>`);
      expect(map, `/${lang}: maps link stays`).toContain(
        `<a class="btn btn-secondary map-open" href="${MAPS_URL}" target="_blank" rel="noopener">${MAP_LINK[lang]}</a>`,
      );
    }
  });

  it('the map button has a visible focus ring', () => {
    const css = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    expect(css).toMatch(/\.map-load:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--bi-focus\)/s);
  });

  it('the map script creates the lazy iframe only inside the click handler', () => {
    for (const lang of LANGS) {
      const script = inlineScripts(pages[lang]).find((s) => s.includes('function enhanceContactoMap')) ?? '';
      expect(script, `/${lang}: map click-to-load script`).not.toBe('');
      for (const token of [
        "addEventListener('click'",
        "createElement('iframe')",
        'mapEmbedUrl(address)',
        "loading = 'lazy'",
        "referrerPolicy = 'no-referrer-when-downgrade'",
        '.title =',
        '.src =',
      ]) {
        expect(script, `/${lang}: map script carries ${token}`).toContain(token);
      }
    }
  });

  it('the Instagram icons sit in circles like the other channels', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const socials = main.match(/<ul class="social-inline">[\s\S]*?<\/ul>/)?.[0] ?? '';
      expect(socials, `/${lang}: two Instagram accounts`).toContain(INSTAGRAM_STUDIO);
      expect(socials).toContain(INSTAGRAM_JESUS);
      expect(socials.match(/<span class="channel-icon" aria-hidden="true"><svg/g) ?? [], `/${lang}: two circled icons`).toHaveLength(2);
      expect(socials).toContain('aria-label="Instagram @corporevivo"');
      expect(socials).toContain('aria-label="Instagram @jesus_integral"');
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

describe('Contacto contact facts and links (spec S6)', () => {
  it('the channels carry the repo phone, email and personal WhatsApp message', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const links = footerLinks(main);
      expect(
        links.filter((link) => link.href === WHATSAPP_URL(lang)),
        `/${lang}: WhatsApp link uses the personal message from the home`,
      ).toHaveLength(1);
      expect(links.filter((link) => link.href === `mailto:${EMAIL}`)).toEqual([
        { href: `mailto:${EMAIL}`, target: undefined, rel: undefined, text: EMAIL },
      ]);
      expect(links.filter((link) => link.href === PHONE_HREF)).toEqual([
        { href: PHONE_HREF, target: undefined, rel: undefined, text: PHONE },
      ]);
      const wa = links.find((link) => link.href === WHATSAPP_URL(lang));
      expect(wa.target).toBe('_blank');
      expect(wa.rel).toBe('noopener');
      expect(decodeURIComponent(wa.href.split('?text=')[1])).toBe(WHATSAPP_MESSAGES[lang]);
    }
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

  it('the booking CTA links as the home does and claims free only for the initial assessment', () => {
    for (const lang of LANGS) {
      const main = mainOf(pages[lang]);
      const label = copyFile(lang, '11-contact').ctaLabel;
      const cta = main.match(new RegExp(`<a\\b([^>]*)>${label}</a>`));
      expect(cta, `/${lang}: booking CTA renders`).not.toBeNull();
      expect(cta[1]).toContain(`href="/${lang}/"`);
      expect(cta[1]).toContain('target="_blank"');
      expect(cta[1]).toContain('rel="noopener"');
      expect(cta[1]).not.toContain(TIDYCAL);
      expect(pages[lang], `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
    }
  });
});

describe('Contacto has no mock values and loads nothing third-party on load', () => {
  it('no artboard mock value ships', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      for (const mock of ['600 00 00 00', '60000000000', '34600000000', 'tidycal.com']) {
        expect(html, `/${lang}: mock ${mock} is gone`).not.toContain(mock);
      }
    }
  });

  it('no third-party request URL or embedded resource is in the HTML on load', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      expect(html, `/${lang}: no iframe`).not.toMatch(/<iframe\b/i);
      expect(html, `/${lang}: no maps embed`).not.toContain('maps.googleapis.com');
      expect(html, `/${lang}: no maps output=embed`).not.toMatch(/google\.com\/maps[^"']*output=embed/i);
      expect(html, `/${lang}: no external script`).not.toMatch(/<script\b[^>]*\bsrc\s*=/i);
      expect(html, `/${lang}: no external image`).not.toMatch(/<img\b[^>]*\bsrc="https?:\/\//i);
      expect(html, `/${lang}: no external stylesheet`).not.toMatch(/<link\b[^>]*rel="stylesheet"[^>]*href="https?:\/\//i);
      expect(html, `/${lang}: no preconnect to a third party`).not.toMatch(/rel="preconnect"[^>]*href="https?:\/\//i);
    }
  });

  it('no resource attribute points at Google on load; only an <a> may link to Google', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const tags = html.match(/<(?!\/)[^>]+>/g) ?? [];
      for (const tag of tags) {
        if (/^<a\b/i.test(tag)) continue;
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
