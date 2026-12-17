import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DIST,
  LANGS,
  builtCss,
  copyFile,
  declRules,
  declValue,
  effectScript,
  hasDecl,
  mediaCss,
  readPages,
} from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// Testimonials section «Casos de éxito»: nine real Google reviews (spec S8 of
// odd/tasks/home-real-content.md, Log L3 + L6) with their real ratings (Luis
// Gorospe 4 stars, the rest 5) and eight real YouTube Shorts video testimonials
// (spec S7, Log L4), loaded through a click-to-load youtube-nocookie facade.
// Spanish is the source; eu and en are drafts (eu keeps the pending-native
// marker in the data files). Nothing loads from YouTube or Google until the
// visitor plays a video or follows the Google reviews link.
const CHANNEL_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';
const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/place/CORPOREVIVO/@43.3100782,-2.0046153,17z/data=!4m6!3m5!1s0xd51b1a50378a14d:0x5630ab77bad6d6a!8m2!3d43.3100782!4d-2.0046153!16s%2Fg%2F11wx8rm2kc';

const VIDEO_IDS = [
  'fGnZ_eA4T8o',
  'Gqn4ntUOhZw',
  'd1LXK2brxUI',
  '-cSAZy5_gCQ',
  'Vl9OPD_VDew',
  '08s6NphtGtY',
  'u6e6K438mqk',
  'Ja-Uuv9tadM',
];

const VIDEOS = {
  es: [
    ['fGnZ_eA4T8o', 'Testimonio de Thalita', 'Reproducir testimonio de Thalita'],
    ['Gqn4ntUOhZw', 'Testimonio de Ainari', 'Reproducir testimonio de Ainari'],
    ['d1LXK2brxUI', 'Testimonio de Yosune', 'Reproducir testimonio de Yosune'],
    ['-cSAZy5_gCQ', 'Testimonio de Luis', 'Reproducir testimonio de Luis'],
    ['Vl9OPD_VDew', 'Testimonio de Gabri', 'Reproducir testimonio de Gabri'],
    ['08s6NphtGtY', 'Testimonio de Maite', 'Reproducir testimonio de Maite'],
    ['u6e6K438mqk', 'Testimonio de Oihana', 'Reproducir testimonio de Oihana'],
    ['Ja-Uuv9tadM', 'Testimonios', 'Reproducir testimonios'],
  ],
  eu: [
    ['fGnZ_eA4T8o', 'Thalitaren testigantza', 'Thalitaren testigantza erreproduzitu'],
    ['Gqn4ntUOhZw', 'Ainariren testigantza', 'Ainariren testigantza erreproduzitu'],
    ['d1LXK2brxUI', 'Yosuneren testigantza', 'Yosuneren testigantza erreproduzitu'],
    ['-cSAZy5_gCQ', 'Luisen testigantza', 'Luisen testigantza erreproduzitu'],
    ['Vl9OPD_VDew', 'Gabriren testigantza', 'Gabriren testigantza erreproduzitu'],
    ['08s6NphtGtY', 'Maiten testigantza', 'Maiten testigantza erreproduzitu'],
    ['u6e6K438mqk', 'Oihanaren testigantza', 'Oihanaren testigantza erreproduzitu'],
    ['Ja-Uuv9tadM', 'Testigantzak', 'Testigantzak erreproduzitu'],
  ],
  en: [
    ['fGnZ_eA4T8o', "Thalita's testimonial", "Play Thalita's testimonial"],
    ['Gqn4ntUOhZw', "Ainari's testimonial", "Play Ainari's testimonial"],
    ['d1LXK2brxUI', "Yosune's testimonial", "Play Yosune's testimonial"],
    ['-cSAZy5_gCQ', "Luis's testimonial", "Play Luis's testimonial"],
    ['Vl9OPD_VDew', "Gabri's testimonial", "Play Gabri's testimonial"],
    ['08s6NphtGtY', "Maite's testimonial", "Play Maite's testimonial"],
    ['u6e6K438mqk', "Oihana's testimonial", "Play Oihana's testimonial"],
    ['Ja-Uuv9tadM', 'Testimonials', 'Play testimonials'],
  ],
};

// The nine Spanish reviews of Log L3, verbatim (only the doubled comma of
// Andone's review is fixed). Ratings are Google's real ratings (L6).
const ES_REVIEWS = [
  [
    'Gabriel Malcorra',
    5,
    'Hace dos meses que comencé en Corporevivo y la experiencia está siendo muy reveladora. Poco a poco, voy tomando mayor conciencia de mi cuerpo, de cómo me muevo y de la importancia de fortalecerlo de manera global. Esto también se está reflejando en la práctica de otros deportes: soy más consciente de mis movimientos y de cómo ejecuto cada gesto, lo que me ayuda a prevenir posibles lesiones. Pero, sobre todo, estoy disfrutando más de cada actividad y sintiéndome cada vez más seguro y confiado en mis capacidades.',
  ],
  [
    'Luis Gorospe',
    4,
    'Entrenamiento de movimiento corporal que dá un estímulo diferente a esas partes del cuerpo que de por sí los deportistas ya entrenamos pero de forma más mecánica. Se pone mucho foco al apoyo de pies (descalzos) y manos, y buena alineación de rodillas, cadera y columna. En resumen, consciencia corporal.',
  ],
  [
    'María José Martín',
    5,
    'Cuando se comprende e integra el ejercicio físico no como deporte sino como salud integral. Un paso más elevado con gratitud hacia Jesús y todo su amor y dedicación al proceso',
  ],
  [
    'Carlos Vázquez Sierra',
    5,
    'Jesús es un referente nacional en el arte del movimiento humano y en la periodización del entrenamiento con diferentes herramientas. No solo se centra en la mejora de capacidades físicas sino que tiene un control total sobre la persona: su mentalidad, sus circunstancias y su contexto general. La gente que viva cerca de Corporevivo tiene suerte de contar con un centro de esta calidad.',
  ],
  [
    'Ainara Roman',
    5,
    'Es un espacio seguro de atención y cuidado. Jesus acompaña tu viaje con amor. Eskerrik asko!',
  ],
  [
    'Andone Nm',
    5,
    'Todo un descubrimiento. Otro modo de mantenerte en forma. El cambio me nace de dentro para fuera, es curioso. Un modo diferente para ganar en respiracion, equilibrio, estabilidad, renueva mi energia y me da firmeza. Gracias por este tesoro',
  ],
  [
    'Marta',
    5,
    'Centro deportivo con sesiones individuales o en grupos reducidos de distintas modalidades de actividades. Son ejercicios sin cargas o con muy poquito peso, ideales para el fortalecimiento, ganar agilidad, equilibrio y prevención de lesiones. Estoy encantada con el centro y sus entrenadores!!',
  ],
  [
    'Carlo Bindoni',
    5,
    'Hay sitios en los que sudas y te lesionas. De esos google maps está lleno. Luego está Corpore Vivo. Uno de esos pocos sitios en los que sudas y te hacen sentir mejor que nunca. Que sacan tu mejor versión y te hacen tocar con mano la palabra BIENESTAR. ¡Gracias!',
  ],
  [
    'Jesús',
    5,
    'Vengo de una lesión desde hace años tratada por médicos y fisios sin poder hacer nada desde que estoy aquí ya no me da guerra. Muy recomendable.',
  ],
];

const REVIEW_COPY = {
  es: {
    cta: 'Ver todas las reseñas en Google',
    summary: '4,9 · 21 valoraciones en Google',
    stars: (n) => `${n} de 5 estrellas`,
  },
  eu: {
    cta: 'Ikusi iritzi guztiak Google-n',
    summary: '4,9 · 21 balorazio Google-n',
    stars: (n) => `5etik ${n} izar`,
  },
  en: {
    cta: 'See all reviews on Google',
    summary: '4.9 · 21 ratings on Google',
    stars: (n) => `${n} out of 5 stars`,
  },
};

// The parts the owner removed from every review card (Log L7 of
// odd/tasks/home-real-content.md): the relative age Google shows and the
// uppercase «Reseña de Google» label, in every language.
const REMOVED_LABELS = {
  es: 'Reseña de Google',
  eu: 'Googleko iritzia',
  en: 'Google review',
};
const REMOVED_AGES = {
  es: ['hace un mes', 'hace 2 meses', 'hace 3 meses', 'hace 11 meses', 'hace un año'],
  eu: ['duela hilabete bat', 'duela 2 hilabete', 'duela 3 hilabete', 'duela 11 hilabete', 'duela urte bat'],
  en: ['a month ago', '2 months ago', '3 months ago', '11 months ago', 'a year ago'],
};

const HEADING = {
  es: 'Casos de éxito',
  eu: 'Arrakasta kasuak',
  en: 'Success stories',
};
const INTRO = {
  es: 'Historias contadas por sus protagonistas. Escucha en sus propias palabras cómo empezaron y qué ha cambiado, o lee las reseñas que han dejado en Google.',
  eu: 'Beren protagonistek kontatutako istorioak. Entzun beren hitzetan nola hasi ziren eta zer aldatu den, edo irakurri Google-n utzi dituzten iritziak.',
  en: 'Stories told by the people who lived them. Hear in their own words how they started and what has changed, or read the reviews they have left on Google.',
};
const CHANNEL_CTA = {
  es: 'Ver más testimonios en el canal →',
  eu: 'Kanalean testigantza gehiago ikusi →',
  en: 'More testimonials on the channel →',
};

function testimonialsSection(html) {
  return html.match(/<section[^>]*data-testimonials[\s\S]*?<\/section>/)?.[0] ?? '';
}

function testimonialCards(block) {
  return (block.match(/<article class="quote m-rev">[\s\S]*?<\/article>/g) ?? []).map((card) =>
    card.replace(/&#39;/g, "'").replace(/&amp;/g, '&'),
  );
}

function videoSlots(block) {
  return block.match(/<div class="video-slot">[\s\S]*?<\/div>/g) ?? [];
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Reads one structured data file: each `- id:` block with its scalar fields and
// es/eu/en language objects. The files keep simple one-line double-quoted
// strings, so no YAML dependency is needed in the tests.
function readDataFile(path) {
  const raw = readFileSync(join(path), 'utf8');
  const blocks = raw.split(/^- /m).slice(1);
  return {
    raw,
    items: blocks.map((block) => {
      const id = block.match(/^id:\s*"?([^"\n]+)"?\s*$/m)?.[1];
      const scalar = (name) => block.match(new RegExp(`^  ${name}:\\s*"?([^"\\n]+)"?\\s*$`, 'm'))?.[1];
      const texts = (name) => {
        const section = block.match(new RegExp(`^  ${name}:\\n((?:    (?:es|eu|en): ".*"\\n){3})`, 'm'))?.[1] ?? '';
        const pick = (lang) => section.match(new RegExp(`^    ${lang}: "(.*)"$`, 'm'))?.[1];
        return { es: pick('es'), eu: pick('eu'), en: pick('en') };
      };
      return {
        id,
        order: Number(scalar('order')),
        rating: scalar('rating') === undefined ? undefined : Number(scalar('rating')),
        author: scalar('author'),
        original: scalar('original'),
        review: block.match(/^  review:\n    eu: pending-native$/m)?.[0],
        quote: texts('quote'),
        title: texts('title'),
        play_label: texts('play_label'),
      };
    }),
  };
}

describe('testimonials section «Casos de éxito»', () => {
  it('every language renders the section after the services section, at its own anchor', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const copy = copyFile(lang, '08-testimonials');
      const section = testimonialsSection(html);
      expect(section, `/${lang}: the testimonials section renders`).not.toBe('');
      expect(section, `/${lang}: the section id comes from the copy anchor`).toContain(
        `id="${copy.anchor}" data-testimonials`,
      );
      expect(
        html.indexOf('data-testimonials'),
        `/${lang}: the testimonials section follows the services section`,
      ).toBeGreaterThan(html.indexOf('data-services'));
    }
  });

  it('every language renders the heading and its intro as the section lead', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="testimonials-title">${HEADING[lang]}</h2>`,
      );
      expect(section, `/${lang}: the intro renders as the lead`).toContain(INTRO[lang]);
    }
  });

  it('every language renders the nine real Google reviews in order, with real ratings and stars', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards, `/${lang}: nine reviews render`).toHaveLength(9);
      cards.forEach((card, i) => {
        expect(card, `/${lang}: review ${i + 1} has five star icons`).toMatch(/class="star-icon /g);
        expect((card.match(/class="star-icon /g) ?? []).length, `/${lang}: review ${i + 1} has five stars`).toBe(5);
      });
    }
  });

  it('neither the relative age nor the «Reseña de Google» label renders in any language', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards, `/${lang}: nine review cards`).toHaveLength(9);
      for (const [i, card] of cards.entries()) {
        expect(card, `/${lang}: review ${i + 1} has no age markup`).not.toContain('quote-age');
        expect(card, `/${lang}: review ${i + 1} has no label markup`).not.toContain('quote-source');
        expect(card, `/${lang}: review ${i + 1} has no meta row`).not.toContain('quote-meta');
        expect(card, `/${lang}: review ${i + 1} does not show the Google label`).not.toContain(
          REMOVED_LABELS[lang],
        );
        for (const age of REMOVED_AGES[lang]) {
          expect(card, `/${lang}: review ${i + 1} does not show the relative age «${age}»`).not.toContain(
            age,
          );
        }
      }
    }
  });

  it('/es/ carries the nine Spanish reviews of Log L3 verbatim with their real Google ratings', () => {
    const cards = testimonialCards(testimonialsSection(pages.es));
    ES_REVIEWS.forEach(([author, rating, quote], i) => {
      const card = cards[i];
      expect(card, `es review ${i + 1}: quote verbatim`).toContain(`<blockquote>«${quote}»</blockquote>`);
      expect(card, `es review ${i + 1}: author verbatim`).toContain(`<cite>${author}</cite>`);
      expect(card, `es review ${i + 1}: accessible star text`).toContain(
        `role="img" aria-label="${rating} de 5 estrellas"`,
      );
      expect((card.match(/class="star-icon filled"/g) ?? []).length, `es review ${i + 1}: filled stars match rating`).toBe(rating);
      expect((card.match(/class="star-icon empty"/g) ?? []).length, `es review ${i + 1}: empty stars match rating`).toBe(5 - rating);
    });
    const luis = cards[1];
    expect(luis, 'Luis Gorospe keeps his real 4-star rating, never rounded up').toContain(
      'aria-label="4 de 5 estrellas"',
    );
  });

  it('the data file holds the nine reviews with es/eu/en drafts, original: es and eu pending-native', () => {
    const data = readDataFile('src/content/testimonials.yaml');
    expect(data.raw, 'no mock values remain in testimonials.yaml').not.toMatch(/^\s*mocks:/m);
    expect(data.items, 'nine review items').toHaveLength(9);
    expect(data.raw, 'the removed age field is gone from testimonials.yaml').not.toMatch(/^\s*age:/m);
    ES_REVIEWS.forEach(([author, rating, quote], i) => {
      const item = data.items[i];
      expect(item.author, `item ${i + 1}: author`).toBe(author);
      expect(item.rating, `item ${i + 1}: real rating`).toBe(rating);
      expect(item.original, `item ${i + 1}: the original language is Spanish`).toBe('es');
      expect(item.review, `item ${i + 1}: eu draft keeps its pending-native marker`).toBeTruthy();
      expect(item.quote.es, `item ${i + 1}: Spanish quote verbatim`).toBe(quote);
      for (const lang of LANGS) {
        expect(item.quote[lang], `item ${i + 1}: ${lang} quote draft`).toBeTruthy();
      }
    });
    expect(data.items[4].quote.es, 'Ainara keeps «Eskerrik asko!» as written').toContain('Eskerrik asko!');
    expect(data.items[4].quote.es, 'Ainara keeps «Jesus» as written').toContain('Jesus ');
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      data.items.forEach((item, i) => {
        expect(cards[i], `/${lang}: review ${i + 1} renders the file quote`).toContain(
          `<blockquote>«${item.quote[lang]}»</blockquote>`,
        );
        expect(cards[i], `/${lang}: review ${i + 1} renders the file author`).toContain(
          `<cite>${item.author}</cite>`,
        );
        expect(cards[i], `/${lang}: review ${i + 1} renders the accessible star text`).toContain(
          `role="img" aria-label="${REVIEW_COPY[lang].stars(item.rating)}"`,
        );
      });
    }
  });

  it('every language renders the aggregate rating and the Google reviews link below the cards', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the aggregate renders as plain text`).toContain(
        `<p class="reviews-summary">${REVIEW_COPY[lang].summary}</p>`,
      );
      expect(
        section.indexOf('class="reviews-link"'),
        `/${lang}: the Google reviews link sits below the quote mosaic`,
      ).toBeGreaterThan(section.indexOf('data-testimonials-mosaic'));
      expect(section, `/${lang}: the Google reviews link renders`).toContain(
        `<a href="${GOOGLE_REVIEWS_URL}" target="_blank" rel="noopener">`,
      );
      expect(section, `/${lang}: the Google reviews link label`).toContain(REVIEW_COPY[lang].cta);
      const link = section.match(
        new RegExp(`<a href="${escapeRegExp(GOOGLE_REVIEWS_URL)}"[\\s\\S]*?</a>`),
      )?.[0];
      expect(link, `/${lang}: the Google G mark is inline SVG`).toContain('<svg class="google-g"');
      expect(link, `/${lang}: the Google G mark is decorative`).toContain('aria-hidden="true"');
    }
  });

  it('the review copy lives in each 08-testimonials draft, without the removed label', () => {
    for (const lang of LANGS) {
      const raw = copyFile(lang, '08-testimonials').raw;
      expect(raw, `/${lang}: no removed reviews label`).not.toContain('reviews_label');
      expect(raw, `/${lang}: reviews call to action`).toContain(`reviews_cta: "${REVIEW_COPY[lang].cta}"`);
      expect(raw, `/${lang}: aggregate summary`).toContain(`rating_summary: "${REVIEW_COPY[lang].summary}"`);
      expect(raw, `/${lang}: Google reviews URL`).toContain(`reviews_url: "${GOOGLE_REVIEWS_URL}"`);
    }
  });

  it('every language renders eight video testimonial facades in order with local thumbnails and play labels', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      const slots = videoSlots(section);
      expect(slots, `/${lang}: eight video slots`).toHaveLength(8);
      VIDEOS[lang].forEach(([id, title, playLabel], i) => {
        const slot = slots[i];
        expect(slot, `/${lang}: slot ${i + 1} is a button facade`).toContain('type="button"');
        expect(slot, `/${lang}: slot ${i + 1} carries its video id`).toContain(`data-video-id="${id}"`);
        expect(slot, `/${lang}: slot ${i + 1} carries its title`).toContain(`data-video-title="${title}"`);
        expect(slot, `/${lang}: slot ${i + 1} accessible name`).toContain(`aria-label="${playLabel}"`);
        expect(slot, `/${lang}: slot ${i + 1} has a visible play affordance`).toContain('class="video-play"');
        const src = slot.match(/<img[^>]*\ssrc="([^"]+)"/)?.[1];
        expect(src, `/${lang}: slot ${i + 1} thumbnail is served locally`).toMatch(/^\/_astro\//);
        expect(src, `/${lang}: slot ${i + 1} thumbnail is the video's own file`).toContain(id);
        expect(src, `/${lang}: slot ${i + 1} thumbnail is a jpg`).toMatch(/\.jpg$/);
        expect(existsSync(join(DIST, src.slice(1))), `/${lang}: slot ${i + 1} thumbnail ${src} is built`).toBe(true);
        expect(slot, `/${lang}: slot ${i + 1} thumbnail loads lazily`).toContain('loading="lazy"');
      });
    }
  });

  it('the eight thumbnails are downloaded into src/assets/photos/testimonials', () => {
    for (const id of VIDEO_IDS) {
      const file = join('src', 'assets', 'photos', 'testimonials', `${id}.jpg`);
      expect(existsSync(file), `${file} exists`).toBe(true);
      expect(statSync(file).size, `${file} is a real image`).toBeGreaterThan(2000);
      const head = readFileSync(file).subarray(0, 2);
      expect(head, `${file} is a JPEG`).toEqual(Buffer.from([0xff, 0xd8]));
    }
  });

  it('the video data file holds the eight ids in order with es/eu/en titles and play labels', () => {
    const data = readDataFile('src/content/videos.yaml');
    expect(data.items, 'eight video items').toHaveLength(8);
    VIDEO_IDS.forEach((id, i) => {
      const item = data.items[i];
      expect(item.id, `video ${i + 1}: id`).toBe(id);
      expect(item.order, `video ${i + 1}: order`).toBe(i + 1);
      expect(item.review, `video ${i + 1}: eu draft keeps pending-native`).toBeTruthy();
      for (const lang of LANGS) {
        const [, title, playLabel] = VIDEOS[lang][i];
        expect(item.title[lang], `video ${i + 1}: ${lang} title`).toBe(title);
        expect(item.play_label[lang], `video ${i + 1}: ${lang} play label`).toBe(playLabel);
      }
    });
  });

  it('nothing loads from YouTube or Google on page load: no iframe, no external resource', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const section = testimonialsSection(html);
      expect(section, `/${lang}: no iframe in the resting markup`).not.toContain('<iframe');
      expect(section, `/${lang}: no youtube-nocookie URL in the resting markup`).not.toContain('youtube-nocookie');
      expect(section, `/${lang}: no third-party image or frame src`).not.toMatch(
        /\ssrc="(?:https?:)?\/\/(?:[^"]*\.)?(?:youtube|ytimg|google)/i,
      );
      expect(html, `/${lang}: no ytimg request`).not.toContain('i.ytimg.com');
      expect(html, `/${lang}: no third-party resource src`).not.toMatch(
        /<script[^>]+\ssrc="https?:|<img[^>]+\ssrc="https?:|<iframe/i,
      );
      expect(section, `/${lang}: no old provisional testimonial still`).not.toContain('provisional-');
    }
  });

  it('the click-to-load script swaps the facade for a lazy vertical youtube-nocookie iframe', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: the script ships`).not.toBe('');
      expect(script, `/${lang}: click handler on the facade`).toMatch(/addEventListener\(['"]click['"]/);
      expect(script, `/${lang}: creates an iframe on click`).toMatch(/createElement\(['"]iframe['"]\)/);
      expect(script, `/${lang}: loads from the no-cookie host`).toContain('youtube-nocookie.com/embed/');
      expect(script, `/${lang}: autoplay parameter`).toContain('autoplay=1');
      expect(script, `/${lang}: rel parameter`).toContain('rel=0');
      expect(script, `/${lang}: playsinline parameter`).toContain('playsinline=1');
      expect(script, `/${lang}: allows autoplay and encrypted media`).toMatch(/autoplay;[\s'"]*encrypted-media/);
      expect(script, `/${lang}: iframe loads lazily`).toMatch(/loading\s*=\s*['"]lazy['"]|setAttribute\(['"]loading['"],\s*['"]lazy['"]\)/);
      expect(script, `/${lang}: iframe carries the video title`).toMatch(/\.title\s*=|setAttribute\(['"]title['"]/);
      expect(script, `/${lang}: the iframe replaces the facade`).toContain('replaceWith');
    }
  });

  it('every language renders the channel link to the YouTube shorts, new tab with rel noopener', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the channel link renders`).toContain(
        `<a href="${CHANNEL_URL}" target="_blank" rel="noopener">${CHANNEL_CTA[lang]}</a>`,
      );
    }
  });

  it('the section ships no «Foto provisional» chip or design annotation', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: no provisional chip`).not.toContain('Foto provisional');
      expect(section, `/${lang}: no video chip`).not.toContain('Vídeo provisional');
      expect(section, `/${lang}: no provisional chip span`).not.toContain('class="provisional"');
    }
  });

  it('the review cards are italic with stars and no label or age rules, and the play button has a focus ring', () => {
    const css = builtCss();
    expect(hasDecl(css, '.quote blockquote', 'font-style', /^italic$/), 'the quote is italic').toBe(true);
    expect(declRules(css, '.quote-source').length, 'the removed label rule is gone').toBe(0);
    expect(declRules(css, '.quote-age').length, 'the removed age rule is gone').toBe(0);
    expect(declRules(css, '.quote-meta').length, 'the removed meta row rule is gone').toBe(0);
    expect(hasDecl(css, '.stars', 'display', /^flex$/), 'the stars are an inline icon row').toBe(true);
    expect(hasDecl(css, '.video-facade:focus-visible', 'outline', /var\(--bi-focus\)/), 'the facade has a focus ring').toBe(true);
    expect(hasDecl(css, '.video-slot img', 'object-fit', /^cover$/), 'the thumbnail crops to the 9:16 slot').toBe(true);
    expect(hasDecl(css, '.video-slot', 'aspect-ratio', /9\s*\/\s*16/), 'the slots are 9:16').toBe(true);
    expect(hasDecl(css, '.video-frame', 'width', /^100%$/), 'the iframe fills the 9:16 slot').toBe(true);
  });
});

// Below 1025px the pinned stage keeps the heading and intro fixed at the top,
// then the shorts rail (9:16 cards about 75vw wide bounded by the small
// viewport height) and the channel link directly below it; the written quote
// strip and the Google aggregate/link follow in flow. Static without script or
// reduced motion keeps the same order: title, videos, channel link, reviews,
// aggregate/link.
describe('mobile «Casos de éxito»', () => {
  let css;
  let tablet;

  beforeAll(() => {
    css = builtCss();
    tablet = mediaCss(css, (header) => header.includes('1024px'));
  });

  it('the testimonials script builds the mobile run, pinned stage and reviews below it', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: builds the mobile run`).toContain("className = 'testi-run'");
      expect(script, `/${lang}: builds the pinned stage`).toContain("className = 'testi-stage'");
      expect(script, `/${lang}: builds the reviews wrapper`).toContain("className = 'testi-reviews'");
      // The heading stays inside the pinned stage, not moved into the flow above the pin.
      expect(script, `/${lang}: keeps the head in the stage`).toContain('stage.appendChild(headWrap)');
      expect(script, `/${lang}: does not move the head into the flow above the pin`).not.toContain(
        'section.insertBefore(flow, section.firstElementChild)',
      );
      // Order inside the stage: title, videos, channel link.
      const headAt = script.indexOf('stage.appendChild(headWrap)');
      const railAt = script.indexOf('stage.appendChild(rail)');
      const ctaAt = script.indexOf('stage.appendChild(cta)');
      expect(headAt, `/${lang}: the title comes first in the stage`).toBeGreaterThan(-1);
      expect(railAt, `/${lang}: the shorts follow the title in the stage`).toBeGreaterThan(headAt);
      expect(ctaAt, `/${lang}: the channel link follows the shorts in the stage`).toBeGreaterThan(railAt);
      // Reviews follow the run: quote strip, then the aggregate and Google link.
      const reviewsAt = script.indexOf('section.appendChild(reviewsWrap)');
      expect(reviewsAt, `/${lang}: the reviews come after the run`).toBeGreaterThan(ctaAt);
      expect(script.indexOf('reviewsWrap.appendChild(reel)'), `/${lang}: the quote strip leads the reviews`).toBeLessThan(
        script.indexOf('reviewsWrap.appendChild(reviews)'),
      );
    }
  });

  it('the mobile stage pins the title at the top and the run carries the scroll travel', () => {
    expect(hasDecl(tablet, 'html.fx .testi-stage', 'position', /^sticky$/), 'the stage is sticky').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-stage', 'top', /^0(px)?$/), 'the stage sticks at the viewport top').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-stage', 'height', /svh/), 'the stage is one small-viewport screen').toBe(true);
    expect(declValue(tablet, 'html.fx .testi-run', 'position'), 'the run anchors the sticky stage').toBe('relative');
    expect(hasDecl(tablet, 'html.fx .testi-run', 'height', /svh/), 'the run is the stage plus its travel').toBe(true);
    expect(hasDecl(tablet, 'html.fx [data-testimonials]', 'padding-top', /./), 'the section keeps its top spacing').toBe(true);
  });

  it('the video rail sweeps horizontally below 1025px and the quote strip is not scroll-transformed', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: the rail keeps its horizontal sweep`).toContain(
        "rail.style.transform = 'translateX('",
      );
      expect(script, `/${lang}: the quote strip is no longer scroll-transformed on mobile`).not.toMatch(
        /mosaic\.style\.transform[^;\n]*translateX/,
      );
    }
  });

  it('title, videos, channel link, reviews and aggregate stay aligned to the same page gutter', () => {
    expect(hasDecl(tablet, 'html.fx .testi-stage > .wrap', 'flex', /^none$/), 'the title sits in the page wrap').toBe(true);
    expect(hasDecl(tablet, 'html.fx .videos-rail', 'padding-inline', /var\(--gut\)/), 'the short rail starts at the page gutter').toBe(true);
    expect(hasDecl(tablet, 'html.fx .channel-cta', 'padding-inline', /var\(--gut\)/), 'the channel link keeps the gutter').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-reviews .testi-reel', 'padding-inline', /var\(--gut\)/), 'the quote strip starts at the gutter').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-reviews .reviews-link', 'padding-inline', /var\(--gut\)/), 'the reviews link keeps the gutter').toBe(true);
  });

  it('the mobile order is title, videos, channel link, reviews, aggregate/link, static and fx', () => {
    const order = (selector) => Number(declValue(tablet, selector, 'order'));
    expect(order('[data-testimonials] .testi-head'), 'the heading block leads the static section').toBeLessThan(
      order('[data-testimonials] .videos-rail'),
    );
    expect(order('[data-testimonials] .videos-rail'), 'the static shorts follow the heading').toBeLessThan(
      order('[data-testimonials] .channel-cta'),
    );
    expect(order('[data-testimonials] .channel-cta'), 'the static channel link sits directly below the videos').toBeLessThan(
      order('[data-testimonials] .testi-reel'),
    );
    expect(order('[data-testimonials] .testi-reel'), 'the static quotes follow the channel link').toBeLessThan(
      order('[data-testimonials] .reviews-link'),
    );
    const script = effectScript(pages.es, 'enhanceTestimonials');
    expect(script.indexOf('stage.appendChild(headWrap)')).toBeLessThan(script.indexOf('stage.appendChild(rail)'));
    expect(script.indexOf('stage.appendChild(rail)')).toBeLessThan(script.indexOf('stage.appendChild(cta)'));
    expect(script.indexOf('section.appendChild(reviewsWrap)')).toBeGreaterThan(script.indexOf('stage.appendChild(cta)'));
    expect(script.indexOf('reviewsWrap.appendChild(reel)')).toBeLessThan(script.indexOf('reviewsWrap.appendChild(reviews)'));
  });

  it('the video slots are big 75vw 9:16 shorts bounded by the small viewport height', () => {
    expect(
      hasDecl(tablet, 'html.fx .video-slot', 'height', /75vw/),
      'the mobile slot targets about 75vw wide through the 9:16 ratio',
    ).toBe(true);
    expect(
      hasDecl(tablet, 'html.fx .video-slot', 'height', /svh/),
      'the slot height is bounded by the small viewport height',
    ).toBe(true);
    expect(declValue(tablet, 'html.fx .video-slot', 'width'), 'the width follows the 9:16 ratio, not a fixed size').toBe('auto');
    expect(
      hasDecl(tablet, '[data-testimonials] .video-slot', 'height', /75vw/),
      'the static mobile slot is the same big short',
    ).toBe(true);
    const script = effectScript(pages.es, 'enhanceTestimonials');
    expect(script, 'the mobile fit measures the pinned stage heading and channel link').toContain('--testi-fit');
    expect(script, 'the mobile fit counts the heading height').toContain('headWrap.offsetHeight');
    expect(script, 'the mobile fit counts the channel link height').toContain('cta.offsetHeight');
    expect(script, 'the mobile fit no longer reserves the reviews below the pin').not.toContain('reviews.offsetHeight');
  });

  it('the strip cards size to their text: no fixed height, fx and static, and they do not stretch', () => {
    const fixedHeight = (selector) => {
      const h = declValue(tablet, selector, 'height');
      return h !== undefined && h !== 'auto';
    };
    expect(declRules(tablet, 'html.fx .testi-reviews .quote').length, 'the fx strip card rule exists').toBeGreaterThan(0);
    expect(fixedHeight('html.fx .testi-reviews .quote'), 'the card height is its text, never fixed').toBe(false);
    expect(declRules(tablet, '[data-testimonials] .quote').length, 'the static strip card rule exists').toBeGreaterThan(0);
    expect(fixedHeight('[data-testimonials] .quote'), 'the static card height is its text').toBe(false);
    expect(
      hasDecl(tablet, 'html.fx .testi-reviews .mosaic', 'align-items', /^(flex-start|start)$/),
      'the cards do not stretch to the strip tallest',
    ).toBe(true);
    expect(
      hasDecl(tablet, 'html.fx .testi-reviews .testi-reel', 'overflow-x', /^auto$/),
      'the quote strip scrolls horizontally below the pinned run',
    ).toBe(true);
  });
});

// Desktop fx run only: the pinned quote mosaic has a soft top and bottom edge,
// so the quotes do not end in a hard line under the intro.
describe('desktop mosaic soft edge', () => {
  const css = builtCss();
  const desktop = mediaCss(css, (header) => header.includes('1025px'));

  it('the clip fades its top and bottom edge, only in the fx run', () => {
    expect(hasDecl(desktop, 'html.fx .testi-reel', 'mask-image', /linear-gradient/), 'the clip fades its edges').toBe(true);
    expect(
      hasDecl(desktop, 'html.fx .testi-reel', '-webkit-mask-image', /linear-gradient/),
      'the prefixed mask for the same fade',
    ).toBe(true);
    const maskSelectors = [...css.matchAll(/([^{}@]+)\{([^{}]*mask-image[^{}]*)\}/g)].map(([, sel]) => sel.trim());
    expect(maskSelectors.length, 'the mask is set somewhere').toBeGreaterThan(0);
    expect(
      maskSelectors.every((sel) => sel.includes('html.fx')),
      'every mask-image rule is scoped to the fx run',
    ).toBe(true);
  });

  it('the mosaic keeps its first and last card clear of the fade, with vertical padding inside the run', () => {
    expect(declValue(desktop, 'html.fx .mosaic', 'padding-block'), 'padding inside the moving mosaic').toBeDefined();
  });
});
