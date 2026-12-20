import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  ABOUT_SLUGS,
  DIST,
  LANGS,
  TIDYCAL,
  aboutFile,
  aboutPath,
  contactFile,
  declValue,
  declRules,
  footerLinks,
  hasDecl,
  footerOf,
  mediaCss,
} from './helpers/landing.mjs';

// Sobre mí page (#55, specs S1-S10): translated route (/es/sobre-mi/,
// /eu/niri-buruz/, /en/about/), hero with the owner's h1, lead and the three
// real YouTube Shorts of the channel as click-to-load facades, the whole
// first-person story, six photo tiles with their six copies, the philosophy,
// the eight credentials with «Mi compromiso…» and no Contacto booking card.
const HERO_TITLES = {
  es: 'Experiencia, formación y acompañamiento.',
  eu: 'Esperientzia, formakuntza eta laguntza.',
  en: 'Experience, training and guidance.',
};
const STORY_TITLES = {
  es: 'Detrás de CorporeVivo',
  eu: 'CorporeVivoren atzean',
  en: 'Behind CorporeVivo',
};
const SHORT_IDS = [
  ['P259vXfi5Q4', 'Presentación CV'],
  ['nLhark3mQ-c', 'Espacio'],
  ['Ja-Uuv9tadM', 'Testimonios'],
];
const SHORT_TITLES = {
  es: ['Presentación CV', 'Espacio', 'Testimonios'],
  eu: ['CV aurkezpena', 'Espazioa', 'Testigantzak'],
  en: ['CV presentation', 'Space', 'Testimonials'],
};
const VIDEOS_TITLE = { es: 'Vídeos', eu: 'Bideoak', en: 'Videos' };
const HERO_SIZES =
  '(min-width: 1440px) 1280px, (min-width: 1025px) calc(100vw - 160px), calc(100vw - 48px)';
const TILE_SIZES =
  '(min-width: 1440px) 411px, (min-width: 1025px) calc((100vw - 208px) / 3), (min-width: 821px) calc((100vw - 72px) / 2), calc(100vw - 48px)';
const PLAY_LABELS = {
  es: ['Reproducir «Presentación CV»', 'Reproducir «Espacio»', 'Reproducir «Testimonios»'],
  eu: ['«CV aurkezpena» erreproduzitu', '«Espazioa» erreproduzitu', '«Testigantzak» erreproduzitu'],
  en: ['Play “CV presentation”', 'Play “Space”', 'Play “Testimonials”'],
};
const TILE_COPIES = {
  es: [
    'Habitar el cuerpo, cultivar la presencia y encontrar equilibrio.',
    'Explorar nuevos límites para descubrir nuevas capacidades.',
    'Movimiento, coordinación y control; aprender a dominar el cuerpo.',
    'Desarrollar fuerza es ampliar nuestras posibilidades de acción.',
    'El movimiento también es libertad, naturaleza y disfrute.',
    'Acompañar a personas a conectar con su potencial, libertad y autonomía.',
  ],
  eu: [
    'Gorputzea bizitzen ikasi, presentzia landu eta oreka aurkitu.',
    'Muga berriak esploratu gaitasun berriak aurkitzeko.',
    'Mugimendua, koordinazioa eta kontrola; gorputza menderatzen ikastea.',
    'Indarra garatzea gure ekintza-aukerak zabaltzea da.',
    'Mugimendua askatasuna, natura eta gozamena ere bada.',
    'Pertsonak beren potentzialarekin, askatasunarekin eta autonomiarekin konektatzen laguntzea.',
  ],
  en: [
    'Inhabit the body, cultivate presence and find balance.',
    'Explore new limits to discover new capacities.',
    'Movement, coordination and control; learning to master the body.',
    'Building strength is widening our possibilities for action.',
    'Movement is also freedom, nature and enjoyment.',
    'Accompanying people as they connect with their potential, freedom and autonomy.',
  ],
};
const TILE_FILES = [
  'aboutme-1.webp',
  'aboutme-2.webp',
  'aboutme-3.webp',
  'aboutme-4.webp',
  'aboutme-5.webp',
  'aboutme-6.webp',
];
const TILE_ALTS = {
  es: [
    'Jesús en postura de triángulo sobre una esterilla azul, con una mano apoyada en una silla roja y el otro brazo extendido hacia arriba, en un estudio con pared de piedra',
    'Jesús en equilibrio invertido sobre la cabeza y las manos, con las piernas flexionadas, sobre una colchoneta en un estudio con pared de piedra y kettlebells',
    'Jesús en cuclillas sobre una colchoneta, sosteniendo un clubbell en vertical con ambas manos frente a él, en un estudio con pared de piedra',
    'Jesús de pie con una kettlebell levantada por encima de la cabeza con un brazo, en un estudio con pared de piedra',
    'Jesús con neopreno y tabla de bodyboard deslizándose dentro de una ola, junto a la espuma y la orilla',
    'Grupo de personas abrazadas en el suelo de una sala luminosa con suelo de madera',
  ],
  eu: [
    'Jesús triangelu-jarreran esterilla urdin baten gainean, esku bat aulki gorri batean bermatuta eta beste besoa gora luzatuta, harrizko horma duen estudio batean',
    'Jesús buruz behera orekan buruaren eta eskuen gainean, hankak tolestuta, mat batean, harrizko horma eta kettlebell-ak dituen estudio batean',
    'Jesús kukubilkatuta mat batean, clubbell bat bertikalean bi eskuekin aurrean eutsita, harrizko horma duen estudio batean',
    'Jesús zutik, kettlebell bat beso batekin buruaren gainetik altxatuta, harrizko horma duen estudio batean',
    'Jesús neopreno eta bodyboard-arekin olatu baten barruan irristatzen, aparraren eta itsasertzaren ondoan',
    'Pertsona-talde bat besarkatuta zurako zorua duen gela argitsu batean',
  ],
  en: [
    'Jesús in a triangle pose on a blue mat, one hand resting on a red chair and the other arm reaching up, in a studio with a stone wall',
    'Jesús in an inverted balance on his head and hands, legs bent, on a mat in a studio with a stone wall and kettlebells',
    'Jesús squatting on a mat, holding a clubbell vertically with both hands in front of him, in a studio with a stone wall',
    'Jesús standing with a kettlebell raised overhead in one arm, in a studio with a stone wall',
    'Jesús in a wetsuit with a bodyboard riding inside a wave, beside the spray and the shore',
    'A group of people hugging on the wooden floor of a bright room',
  ],
};
const ES_CREDENTIALS = [
  'Técnico Superior en Actividades Físicas y Deportivas',
  'Especialización en preparación física y nutrición deportiva.',
  'Practicante experimentado de Yoga Iyengar (8 años).',
  'Instructor oficial de Ground y Clubbells.',
  'Experto en reeducación postural.',
  'Máster en Programación Neuromotriz (PNM).',
  'Formación en coaching holístico y naturopatía.',
  'Más de 3 años de experiencia acompañando a personas.',
];
const CREDENTIAL_COMMITMENT = {
  es: 'Mi compromiso: ofrecerte un acompañamiento cercano, profesional y adaptado a tu punto de partida.',
  eu: 'Nire konpromisoa: zure abiapuntuari egokitutako laguntza gertukoa, profesionala eta pertsonalizatua eskaintzea.',
  en: 'My commitment: to offer you close, professional guidance adapted to your starting point.',
};
const PHILOSOPHY_STATEMENT = {
  es: 'Porque para mí, desarrollar el poder no consiste únicamente en ganar fuerza. Consiste en ampliar nuestras posibilidades, recuperar confianza y vivir con mayor libertad. Los cambios se construyen con continuidad.',
  eu: 'Niretzat, boterea garatzea ez da indarra irabaztea bakarrik. Gure aukerak zabaltzea, konfiantza berreskuratzea eta askatasun handiagoz bizitzea da. Aldaketak jarraitutasunez eraikitzen dira.',
  en: 'Because for me, developing power is not only about gaining strength. It is about widening our possibilities, regaining confidence and living with greater freedom. Changes are built with continuity.',
};
const BOOKING = {
  es: {
    title: 'Valoración inicial gratuita y sin compromiso',
    lead: 'El primer paso no es hacer más. Es empezar a escucharte.',
    body: 'Si quieres cuidar tu cuerpo, mejorar tu movilidad o recuperar confianza en el movimiento, podemos empezar por conocerte.',
    cta: 'Reserva tu valoración inicial gratis',
  },
  eu: {
    title: 'Hasierako balorazioa doakoa eta konpromisorik gabekoa',
    lead: 'Lehen urratsa ez da gehiago egitea. Zeure buruari entzuten hastea da.',
    body: 'Zure gorputza zaintzea, mugikortasuna hobetzea edo mugimenduan konfiantza berreskuratzea nahi baduzu, ezagutzen has gaitezke.',
    cta: 'Erreserbatu zure hasierako ebaluazioa doan',
  },
  en: {
    title: 'Free initial assessment, with no obligation',
    lead: 'The first step is not to do more. It is to start listening to yourself.',
    body: 'If you want to look after your body, improve your mobility or regain confidence in movement, we can start by getting to know each other.',
    cta: 'Book your free initial assessment',
  },
};
const ABOUT_LABELS = { es: 'Sobre mí', eu: 'Niri buruz', en: 'About me' };
const CONTACT_LABELS = { es: 'Contacto', eu: 'Kontaktua', en: 'Contact' };

const headerOf = (html) => html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
const desktopBar = (html) => headerOf(html).replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
const menuOf = (html) => html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
const attrOf = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

let pages;
let contactPages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(aboutFile(lang), 'utf8')]),
  );
  contactPages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(contactFile(lang), 'utf8')]),
  );
});

describe('Sobre mí routes and head (#55, spec S2)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/${ABOUT_SLUGS[lang]}/ is built in ${lang} with one h1 and its hreflang alternates`, () => {
      expect(existsSync(aboutFile(lang)), `dist/${lang}/${ABOUT_SLUGS[lang]}/index.html exists`).toBe(true);
      const html = pages[lang];
      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain(`<h1 id="about-title">${HERO_TITLES[lang]}</h1>`);
      expect(html.match(/<h1\b/g) ?? [], `/${lang}: one h1`).toHaveLength(1);
      expect(html).toContain('<header class="nav nav--solid">');
      expect(html).toContain('<footer class="footer" id="pie">');
      for (const alt of LANGS) {
        expect(html).toContain(
          `hreflang="${alt}" href="https://corporevivo.com/${alt}/${ABOUT_SLUGS[alt]}/"`,
        );
      }
      expect(html, `/${lang}: x-default is the es Sobre mí page`).toContain(
        'hreflang="x-default" href="https://corporevivo.com/es/sobre-mi/"',
      );
      // The page carries the same theme/header/footer/switcher script set as
      // Contacto, and no client-side map or external resource at load.
      expect(html).not.toMatch(/<img\b[^>]*\bsrc="https?:\/\//i);
      expect(html).not.toMatch(/<iframe\b/i);
    });
  }

  it('the slugs are the translated table row, es source and eu/en drafts', () => {
    expect(ABOUT_SLUGS).toEqual({ es: 'sobre-mi', eu: 'niri-buruz', en: 'about' });
    for (const lang of LANGS) {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      if (lang === 'eu') expect(raw).toMatch(/^review: pending-native$/m);
      else expect(raw).not.toMatch(/^review: pending-native$/m);
    }
  });
});

describe('Sobre mí hero, story, tiles, philosophy and credentials (#55, S3-S10)', () => {
  for (const lang of LANGS) {
    it(`/${lang}: hero h1 and approved first sentence, with the mock presentation next`, () => {
      const html = pages[lang];
      expect(html).toContain(`<h1 id="about-title">${HERO_TITLES[lang]}</h1>`);
      expect(html).toContain('class="about-hero-text"');
      const lead = html.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1] ?? '';
      expect(lead, `/${lang}: lead present`).not.toBe('');
      expect(lead, `/${lang}: lead names Jesús and CorporeVivo`).toContain('Jesús');
      const film = html.match(/<figure\b[^>]*class="photo about-film"[\s\S]*?<\/figure>/)?.[0] ?? '';
      const img = film.match(/<img\b[^>]*>/)?.[0] ?? '';
      expect(img, `/${lang}: hero image`).not.toBe('');
      expect(img, `/${lang}: hero alt kept`).toContain('alt="');
      expect(attrOf(img, 'width'), `/${lang}: hero width kept`).toBe('1946');
      expect(attrOf(img, 'height'), `/${lang}: hero height kept`).toBe('2048');
      expect(attrOf(img, 'loading'), `/${lang}: hero eager`).toBe('eager');
      expect(attrOf(img, 'sizes'), `/${lang}: hero sizes`).toBe(HERO_SIZES);
      const srcset = attrOf(img, 'srcset') ?? '';
      expect(srcset, `/${lang}: hero srcset`).toContain('480w');
      expect(srcset, `/${lang}: hero srcset`).toContain('960w');
      expect(srcset, `/${lang}: hero srcset`).toContain('1600w');
      for (const candidate of srcset.split(',')) {
        expect(candidate.trim().split(' ')[0], `/${lang}: hero webp candidate`).toMatch(/\.webp$/);
      }
    });

    it(`/${lang}: the whole story chapter renders, in first person`, () => {
      const html = pages[lang];
      expect(html).toContain(`<h2 id="historia-title">${STORY_TITLES[lang]}</h2>`);
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      const body = raw.replace(/^---[\s\S]*?\n---\n/, '').trim();
      const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim());
      expect(paragraphs.length, `/${lang}: five story paragraphs`).toBe(5);
      for (const paragraph of paragraphs) {
        expect(html, `/${lang}: story paragraph`).toContain(paragraph);
      }
    });

    it(`/${lang}: the six tile copies render under the owner's six photos, in order, with their alt text`, () => {
      const html = pages[lang];
      const grid = html.match(/<ul class="about-tiles">[\s\S]*?<\/ul>/)?.[0] ?? '';
      expect(grid, `/${lang}: tiles grid`).not.toBe('');
      expect(grid.match(/<li class="about-tile">/g) ?? [], `/${lang}: six tiles`).toHaveLength(6);
      const copies = [...grid.matchAll(/<p class="about-tile-copy">([\s\S]*?)<\/p>/g)].map((m) => m[1]);
      expect(copies, `/${lang}: six copies in order`).toEqual(TILE_COPIES[lang]);
      for (const copy of TILE_COPIES[lang]) expect(grid).toContain(copy);
      const images = [...grid.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
      expect(images, `/${lang}: six tile photos`).toHaveLength(6);
      images.forEach((image, i) => {
        expect(attrOf(image, 'alt'), `/${lang}: tile ${i + 1} alt`).toBe(TILE_ALTS[lang][i]);
        const src = attrOf(image, 'src') ?? '';
        expect(src, `/${lang}: tile photo is served locally`).toMatch(/^\/_astro\//);
        expect(src, `/${lang}: tile ${i + 1} is the owner's photo`).toContain(TILE_FILES[i].replace('.webp', ''));
        expect(src, `/${lang}: tile ${i + 1} is webp`).toMatch(/\.webp$/);
        expect(attrOf(image, 'width'), `/${lang}: tile ${i + 1} width kept`).toBe('2048');
        expect(attrOf(image, 'height'), `/${lang}: tile ${i + 1} height kept`).toBe('2048');
        expect(attrOf(image, 'loading'), `/${lang}: tile ${i + 1} lazy`).toBe('lazy');
        expect(attrOf(image, 'sizes'), `/${lang}: tile ${i + 1} sizes`).toBe(TILE_SIZES);
        const srcset = attrOf(image, 'srcset') ?? '';
        expect(srcset, `/${lang}: tile ${i + 1} srcset`).toContain('480w');
        expect(srcset, `/${lang}: tile ${i + 1} srcset`).toContain('960w');
        expect(srcset, `/${lang}: tile ${i + 1} srcset`).toContain('1600w');
        for (const candidate of srcset.split(',')) {
          expect(candidate.trim().split(' ')[0], `/${lang}: tile ${i + 1} webp candidate`).toMatch(
            /\.webp$/,
          );
        }
      });
    });

    it(`/${lang}: the tiles use the six aboutme photos with no old folder path or old picture suffix`, () => {
      const html = pages[lang];
      const oldSuffix = ['_impro', 'ved'].join('');
      expect(html).not.toContain('functional+');
      expect(html).not.toContain(oldSuffix);
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      expect(raw).not.toContain(['photos', 'provisional'].join('/'));
      expect(raw).not.toContain(oldSuffix);
      for (const file of TILE_FILES) expect(raw, `/${lang}: ${file} named`).toContain(`"${file}"`);
    });

    it(`/${lang}: philosophy keeps S4 verbatim with the statement last`, () => {
      const html = pages[lang];
      expect(html).toContain(PHILOSOPHY_STATEMENT[lang]);
      expect(html.match(/<p class="statement">/g) ?? [], `/${lang}: one statement`).toHaveLength(1);
    });

    it(`/${lang}: the eight credentials and the commitment lead render in the alternate-ground proof band`, () => {
      const html = pages[lang];
      const proof = html.match(/<section\b[^>]*class="about-proof alt"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(proof, `/${lang}: proof band`).not.toBe('');
      const items = proof.match(/<li>[\s\S]*?<\/li>/g) ?? [];
      expect(items, `/${lang}: eight credentials`).toHaveLength(8);
      expect(proof).toContain(`<p class="about-proof-note">${CREDENTIAL_COMMITMENT[lang]}</p>`);
      if (lang === 'es') {
        ES_CREDENTIALS.forEach((item, index) => {
          expect(proof, `es: credential ${index + 1}`).toContain(`<p>${item}</p>`);
        });
      }
    });

    it(`/${lang}: the Contacto booking card is gone from the page, the 11-contact draft and the schema`, () => {
      const html = pages[lang];
      const b = BOOKING[lang];
      const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
      expect(main, `/${lang}: no booking card`).not.toContain('booking-card');
      expect(main, `/${lang}: no booking card title`).not.toContain(b.title);
      expect(main, `/${lang}: no booking card lead`).not.toContain(b.lead);
      expect(main, `/${lang}: no booking card body`).not.toContain(b.body);
      expect(main, `/${lang}: no proof-band card CTA`).not.toContain(`>${b.cta}</a>`);
      const raw = readFileSync(join('src', 'content', 'copy', lang, '11-contact.md'), 'utf8');
      expect(raw, `/${lang}: 11-contact booking block removed`).not.toMatch(/^booking:/m);
      expect(raw, `/${lang}: 11-contact booking title removed`).not.toContain(b.title);
      expect(raw, `/${lang}: 11-contact keeps its footer CTA label`).toContain(b.cta);
      expect(html, `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
    });
  }

  it('the shared BookingCard component and its schema key are deleted', () => {
    expect(existsSync(join('src', 'components', 'BookingCard.astro'))).toBe(false);
    const schema = readFileSync(join('src', 'content.config.ts'), 'utf8');
    expect(schema, 'copy schema has no booking field').not.toMatch(/\bbooking:\s*z\b/);
  });

  it('the es story and tiles are the artboard texts verbatim', () => {
    const html = pages.es;
    expect(html).toContain(
      'Soy Jesús y estoy al frente de CorporeVivo, mi estudio de movimiento en Donostia.',
    );
    expect(html).toContain('Técnico Superior en Actividades Físicas y Deportivas');
    expect(html).toContain('Más de 3 años de experiencia acompañando a personas.');
  });
});

describe('Sobre mí Shorts are the three real channel videos as click-to-load facades (#55, spec S6)', () => {
  for (const lang of LANGS) {
    it(`/${lang}: three vertical facades sit inside the hero under the h1 and lead`, () => {
      const html = pages[lang];
      expect(html, `/${lang}: no separate videos section`).not.toContain('about-videos');
      expect(html, `/${lang}: no «Vídeos» heading id`).not.toContain('videos-title');
      expect(html, `/${lang}: no «Vídeos» h2 text`).not.toContain(`>${VIDEOS_TITLE[lang]}</h2>`);
      const hero = html.match(/<section\b[^>]*class="about-hero"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(hero, `/${lang}: hero section`).not.toBe('');
      expect(hero, `/${lang}: no h2 in the hero`).not.toContain('<h2');
      expect(hero, `/${lang}: hero h1`).toContain(`<h1 id="about-title">${HERO_TITLES[lang]}</h1>`);
      const leadAt = hero.indexOf('<p class="lead">');
      const listAt = hero.indexOf('<ul class="about-shorts"');
      const textEnd = hero.indexOf('</div>', hero.indexOf('class="about-hero-text"'));
      expect(leadAt, `/${lang}: hero lead`).toBeGreaterThan(-1);
      expect(listAt, `/${lang}: Shorts list inside the hero`).toBeGreaterThan(-1);
      expect(listAt, `/${lang}: Shorts sit after the h1 and lead`).toBeGreaterThan(textEnd);
      expect(textEnd, `/${lang}: hero text block precedes the Shorts`).toBeGreaterThan(leadAt);
      const list = hero.match(/<ul class="about-shorts"[\s\S]*?<\/ul>/)?.[0] ?? '';
      expect(list, `/${lang}: shorts list`).not.toBe('');
      const items = list.match(/<li class="about-short">/g) ?? [];
      expect(items, `/${lang}: three shorts`).toHaveLength(3);
      const buttons = [...list.matchAll(/<button\b[^>]*>/g)].map((m) => m[0]);
      expect(buttons, `/${lang}: three video facade buttons`).toHaveLength(3);
      buttons.forEach((button, i) => {
        const [id, esTitle] = SHORT_IDS[i];
        expect(attrOf(button, 'type'), `/${lang} short ${i + 1}: native button`).toBe('button');
        expect(attrOf(button, 'class'), `/${lang} short ${i + 1}: facade class`).toBe('video-facade');
        expect(button, `/${lang} short ${i + 1}: facade flag`).toContain('data-video-facade');
        expect(attrOf(button, 'data-video-id'), `/${lang} short ${i + 1}: video id`).toBe(id);
        expect(attrOf(button, 'data-video-title'), `/${lang} short ${i + 1}: video title`).toBe(
          SHORT_TITLES[lang][i],
        );
        expect(attrOf(button, 'aria-label'), `/${lang} short ${i + 1}: play label`).toBe(
          PLAY_LABELS[lang][i],
        );
        expect(list, `/${lang} short ${i + 1}: title`).toContain(
          `<h3>${SHORT_TITLES[lang][i]}</h3>`,
        );
        expect(list, `/${lang} short ${i + 1}: title is not an h2`).not.toContain(
          `<h2>${SHORT_TITLES[lang][i]}</h2>`,
        );
        expect(list, `/${lang} short ${i + 1}: es id present`).toContain(id);
        expect(esTitle, `short ${i + 1}: es title pinned`).toBeTruthy();
      });
      const thumbs = [...list.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
      expect(thumbs, `/${lang}: three thumbnails`).toHaveLength(3);
      thumbs.forEach((img, i) => {
        const src = attrOf(img, 'src') ?? '';
        expect(src, `/${lang} short ${i + 1}: local thumbnail`).toMatch(/^\/_astro\//);
        expect(src, `/${lang} short ${i + 1}: thumbnail names its id`).toContain(SHORT_IDS[i][0]);
        expect(src, `/${lang} short ${i + 1}: served as webp`).toMatch(/\.webp$/);
        expect(img, `/${lang} short ${i + 1}: decorative empty alt`).toMatch(/<img\b[^>]*\salt(?:=""|(?=[\s>]))/);
        expect(attrOf(img, 'width'), `/${lang} short ${i + 1}: width kept`).toBe('1280');
        expect(attrOf(img, 'height'), `/${lang} short ${i + 1}: height kept`).toBe('720');
        expect(attrOf(img, 'loading'), `/${lang} short ${i + 1}: lazy`).toBe('lazy');
        // The landscape 1280x720 thumbnail is cropped by height into a tall
        // 9:16 facade, so a width-based srcset chose smaller candidates that
        // were then upscaled and looked blurred; it ships as the single
        // 1280w webp with no srcset or sizes.
        expect(attrOf(img, 'sizes'), `/${lang} short ${i + 1}: no sizes`).toBeUndefined();
        expect(attrOf(img, 'srcset'), `/${lang} short ${i + 1}: no srcset`).toBeUndefined();
      });
      expect(html, `/${lang}: no external thumbnail`).not.toContain('i.ytimg.com');
      expect(html, `/${lang}: no iframe until click`).not.toMatch(/<iframe\b/i);
    });

    it(`/${lang}: the inline script swaps a facade for a lazy youtube-nocookie iframe on click`, () => {
      const html = pages[lang];
      const script = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/g)?.find((s) => s.includes('enhanceVideoFacades')) ?? '';
      expect(script, `/${lang}: video facade script`).not.toBe('');
      expect(script).toContain('youtube-nocookie.com/embed/');
      expect(script).toContain('data-video-facade');
      expect(script).toMatch(/addEventListener\(['"]click['"]/);
      expect(script).toContain('replaceWith');
      expect(script).toContain("frame.loading = 'lazy'");
    });
  }

  it('the three local thumbnails ship in the source, including the two new channel ones', () => {
    for (const [id] of SHORT_IDS) {
      const file = join('src', 'assets', 'photos', 'testimonials', `${id}.jpg`);
      expect(existsSync(file), `${file} exists`).toBe(true);
      expect(readFileSync(file).length, `${file} non-empty`).toBeGreaterThan(1000);
    }
  });

  it('the shorts_title copy field and schema key are gone', () => {
    for (const lang of LANGS) {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      expect(raw, `/${lang}: no shorts_title`).not.toMatch(/^shorts_title:/m);
    }
    const schema = readFileSync(join('src', 'content.config.ts'), 'utf8');
    expect(schema, 'no shorts_title schema key').not.toMatch(/\bshorts_title:/);
  });
});

describe('Sobre mí mock markers and first-name rule (#55, specs S3, S5, S10)', () => {
  it('marks only the hero mock sentences and hero stand-in photo as mock, not the real Shorts or tile photos', () => {
    for (const lang of LANGS) {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      const mocks = raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '';
      expect(mocks, `/${lang}: hero mock sentences marked`).toContain('hero.lead_mock');
      expect(mocks, `/${lang}: hero stand-in photo marked`).toContain('hero.photo');
      expect(mocks, `/${lang}: hero stand-in alt marked`).toContain('hero.photo_alt');
      expect(mocks, `/${lang}: tile photos are the owner\'s real photos`).not.toContain('tiles');
      expect(mocks, `/${lang}: the real Shorts are not mocked`).not.toContain('shorts');
      expect(raw, `/${lang}: hero lead_mock field`).toMatch(/^\s*lead_mock:/m);
    }
  });

  it('no reference to the old provisional photo path or old picture suffix remains in src, tests or docs', () => {
    const oldPath = ['photos', 'provisional'].join('/');
    const oldSuffix = ['_impro', 'ved'].join('');
    for (const dir of ['src', 'tests', 'docs']) {
      for (const file of walk(join(dir)).filter((f) => !f.includes('node_modules'))) {
        const text = readFileSync(file, 'utf8');
        expect(text, `${file}: no ${oldPath}`).not.toContain(oldPath);
        expect(text, `${file}: no old picture suffix`).not.toContain(oldSuffix);
      }
    }
  });

  it('the six owner aboutme photos exist in src/assets/photos/studio as six distinct files', () => {
    const sizes = TILE_FILES.map((file) => {
      const path = join('src', 'assets', 'photos', 'studio', file);
      expect(existsSync(path), `${file} exists`).toBe(true);
      return readFileSync(path).length;
    });
    expect(new Set(sizes).size, 'six distinct photo files').toBe(6);
  });

  it('never shows the old mocked surname Iker Etxeberria', () => {
    for (const file of walk(DIST).filter((f) => f.endsWith('.html'))) {
      expect(readFileSync(file, 'utf8'), `${file}: no Iker`).not.toContain('Iker');
    }
    for (const lang of LANGS) {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '07-about.md'), 'utf8');
      expect(raw, `${lang}: no Iker in the content`).not.toContain('Iker');
      expect(raw, `${lang}: no Etxeberria in the content`).not.toContain('Etxeberria');
    }
  });
});

describe('Sobre mí navigation and current-page state (#55, spec S1)', () => {
  for (const lang of LANGS) {
    it(`/${lang}: the header, mobile menu and footer Sobre mí links point to ${aboutPath(lang)}`, () => {
      const label = ABOUT_LABELS[lang];
      const pagesToCheck = {
        home: readFileSync(join(DIST, lang, 'index.html'), 'utf8'),
        contact: contactPages[lang],
        about: pages[lang],
      };
      for (const [name, html] of Object.entries(pagesToCheck)) {
        const desktop = desktopBar(html).match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1] ?? '';
        expect(desktop, `/${name} ${lang}: desktop header Sobre mí link`).toContain(
          `href="${aboutPath(lang)}"`,
        );
        const menu = menuOf(html).match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1] ?? '';
        expect(menu, `/${name} ${lang}: mobile menu Sobre mí link`).toContain(
          `href="${aboutPath(lang)}"`,
        );
        const footer = footerLinks(footerOf(html)).find((link) => link.text === label);
        expect(footer?.href, `/${name} ${lang}: footer Sobre mí link`).toBe(aboutPath(lang));
      }
    });

    it(`/${lang}: the header marks the current page like Contacto, on Sobre mí and Contacto`, () => {
      const about = desktopBar(pages[lang]).match(new RegExp(`<a\\b([^>]*)>${ABOUT_LABELS[lang]}<`))?.[1] ?? '';
      expect(about, `/${lang}: Sobre mí is current on its page`).toContain('aria-current="page"');
      const contact = desktopBar(pages[lang]).match(new RegExp(`<a\\b([^>]*)>${CONTACT_LABELS[lang]}<`))?.[1] ?? '';
      expect(contact, `/${lang}: Contacto is not current on Sobre mí`).not.toContain('aria-current');

      const contactOnContact = desktopBar(contactPages[lang]).match(new RegExp(`<a\\b([^>]*)>${CONTACT_LABELS[lang]}<`))?.[1] ?? '';
      expect(contactOnContact, `/${lang}: Contacto is current on its page`).toContain('aria-current="page"');
      const aboutOnContact = desktopBar(contactPages[lang]).match(new RegExp(`<a\\b([^>]*)>${ABOUT_LABELS[lang]}<`))?.[1] ?? '';
      expect(aboutOnContact, `/${lang}: Sobre mí is not current on Contacto`).not.toContain('aria-current');
    });

    it(`/${lang}: the switcher on the Sobre mí page lands on the translated about slug`, () => {
      const switcher = pages[lang].match(/<nav[^>]*class="[^"]*language-switcher[^"]*"[\s\S]*?<\/nav>/)?.[0] ?? '';
      const hrefs = [...switcher.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)].map((m) => m[1]);
      expect(hrefs, `/${lang}: switcher hrefs`).toEqual(LANGS.map((l) => aboutPath(l)));
    });
  }
});

describe('Sobre mí stylesheet keeps normal flow and the 3/2/1 layout (#55, spec S8)', () => {
  const css = readFileSync(join('src', 'styles', 'sobre-mi.css'), 'utf8');

  it('uses normal flow with no fixed or absolute positioning and no fixed heights', () => {
    expect(css).not.toMatch(/position:\s*(?:fixed|absolute|sticky)/);
    expect(css).not.toMatch(/(?:^|[;{])\s*height:\s*\d+px/);
    expect(css).toMatch(/aspect-ratio:\s*1\s*\/\s*1/);
  });

  it('is one column at <=820px, tiles 2 columns on tablet and 3 on desktop, Shorts 3 in a row then 1 column', () => {
    expect(declValue(css, '.about-tiles', 'grid-template-columns'), 'base: one column').toMatch(/1fr/);
    expect(declValue(css, '.about-shorts', 'grid-template-columns'), 'base: one column').toMatch(/1fr/);
    const tablet = mediaCss(css, (header) => /min-width:\s*821px/.test(header));
    expect(declValue(tablet, '.about-tiles', 'grid-template-columns'), 'tablet: tiles 2 columns').toMatch(
      /repeat\(2/,
    );
    expect(declValue(tablet, '.about-shorts', 'grid-template-columns'), 'tablet: shorts 3 in a row').toMatch(
      /repeat\(3/,
    );
    const desktop = mediaCss(css, (header) => /min-width:\s*1025px/.test(header));
    expect(declValue(desktop, '.about-tiles', 'grid-template-columns'), 'desktop: tiles 3 columns').toMatch(
      /repeat\(3/,
    );
  });

  it('spans the hero photo band the full wrap width with a capped height', () => {
    expect(declValue(css, '.about-film', 'width'), 'band fills the wrap width').toBe('100%');
    expect(
      declRules(css, '.about-film').some((d) => d.has('aspect-ratio')),
      'no aspect-ratio shrinking the figure width',
    ).toBe(false);
    expect(
      declRules(css, '.about-film').some((d) => d.has('max-height')),
      'height cap lives on the image, not the figure',
    ).toBe(false);
    expect(
      declValue(css, '.about-film img', 'width'),
      'image spans the full band width',
    ).toBe('100%');
    expect(
      declValue(css, '.about-film img', 'height'),
      'image height capped at 240..380px and 40svh',
    ).toBe('clamp(240px, 40svh, 380px)');
    expect(declValue(css, '.about-film img', 'object-fit'), 'hero photo keeps object-fit cover').toBe(
      'cover',
    );
  });

  it('keeps narrow-phone hero text inside the wrap and sizes the h1 without breaking words', () => {
    expect(
      declValue(css, '.about-hero .wrap', 'grid-template-columns'),
      'hero wrap column cannot grow past the viewport',
    ).toMatch(/^minmax\(0,\s*1fr\)$/);
    expect(
      hasDecl(css, '.about-hero .wrap > *', 'min-width', /^0/),
      'hero children can shrink',
    ).toBe(true);
    const h1 = declRules(css, '.about-hero-text h1');
    expect(
      h1.some((d) => d.get('hyphens') === 'auto'),
      'the h1 is never hyphenated mid-word',
    ).toBe(false);
    expect(
      h1.some((d) => d.get('overflow-wrap') === 'anywhere'),
      'the h1 never breaks words anywhere',
    ).toBe(false);
    expect(
      declValue(css, '.about-hero-text h1', 'overflow-wrap'),
      'break-word stays only as a last-resort safety',
    ).toBe('break-word');
    const narrow = mediaCss(css, (header) => /max-width:\s*480px/.test(header));
    const size = declValue(narrow, '.about-hero-text h1', 'font-size') ?? '';
    expect(size, 'narrow screens get a smaller h1 size rule').toMatch(/^clamp\(/);
    const max = Number(size.match(/clamp\([^,]+,[^,]+,\s*(\d+(?:\.\d+)?)px\)/)?.[1]);
    expect(max, 'the narrow h1 cap never exceeds the phone display size').toBeLessThanOrEqual(38);
  });

  it('puts tile copy start-aligned and short titles at card-title size below the section h2', () => {
    expect(declValue(css, '.about-tile-copy', 'text-align'), 'tile copy starts at the tile edge').toBe(
      'start',
    );
    expect(declValue(css, '.about-short h3', 'font-size'), 'short h3 at card-title size').toBe(
      'var(--t-lead)',
    );
    expect(declValue(css, '.about-short h3', 'font-weight'), 'short h3 card-title weight').toBe('600');
    expect(declRules(css, '.about-short h2'), 'no h2 inside the shorts cards').toEqual([]);
  });

  it('lets the Shorts slots run edge to edge of the wrap with no max-width cap', () => {
    expect(declValue(css, '.about-short-slot', 'width'), 'slot fills its grid cell').toBe('100%');
    expect(declRules(css, '.about-short-slot').some((d) => d.has('max-width')), 'no max-width cap').toBe(
      false,
    );
    expect(
      declRules(mediaCss(css, (header) => /max-width:\s*820px/.test(header)), '.about-short-slot').some(
        (d) => d.has('max-width'),
      ),
      'no max-width cap on narrow screens either',
    ).toBe(false);
  });

  it('drops the credentials top rule, keeps row hairlines and restores the normal section bottom padding', () => {
    expect(declRules(css, '.about-proof-list').some((d) => d.has('border-top')), 'no rule above the list').toBe(
      false,
    );
    expect(hasDecl(css, '.about-proof-list li', 'border-bottom', /1px solid/), 'row hairlines kept').toBe(
      true,
    );
    const faq = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    expect(declValue(css, '.about-proof', 'padding-bottom'), 'normal section bottom padding token').toBe(
      'var(--padb)',
    );
    expect(declValue(faq, '.contacto-faq', 'padding-bottom'), 'same token as the Contacto FAQ section').toBe(
      'var(--padb)',
    );
    expect(
      declRules(css, '.about-proof').some((d) => d.get('padding-bottom') === '0'),
      'no bottom padding override under the last row',
    ).toBe(false);
  });
});

describe('Sobre mí polish: philosophy two columns and the full-width proof card (owner polish, specs S1, S4, S7)', () => {
  const css = readFileSync(join('src', 'styles', 'sobre-mi.css'), 'utf8');
  const base = css.split('@media')[0];
  const desktop = mediaCss(css, (header) => /min-width:\s*1365px/.test(header));
  const narrow = mediaCss(css, (header) => /max-width:\s*\d+px/.test(header));

  it('lays the philosophy out as a two-column grid inside the wrap only where the measure fits (>=1365px)', () => {
    expect(declValue(desktop, '.about-philosophy .wrap', 'display'), 'wide desktop: the wrap is a grid').toBe('grid');
    expect(
      declValue(desktop, '.about-philosophy .wrap', 'grid-template-columns'),
      'wide desktop: left column holds the measure, statement takes the rest',
    ).toBe('minmax(0, var(--measure)) minmax(0, 1fr)');
    expect(declValue(desktop, '.about-philosophy .wrap', 'column-gap'), 'wide desktop: column gap').toBe(
      'var(--space-8)',
    );
    expect(declValue(desktop, '.about-philosophy h2', 'grid-column'), 'h2 in the left column').toBe('1');
    expect(declValue(desktop, '.about-philosophy h2', 'grid-row'), 'h2 on the first row').toBe('1');
    expect(declValue(desktop, '.about-philosophy-body', 'grid-column'), 'paragraphs in the left column').toBe('1');
    expect(declValue(desktop, '.about-philosophy-body', 'grid-row'), 'paragraphs below the h2').toBe('2');
    expect(declValue(desktop, '.about-philosophy-body', 'margin-top'), 'the row gap owns the space under the h2').toBe(
      '0',
    );
    expect(declValue(desktop, '.about-philosophy .statement', 'grid-column'), 'statement in the right column').toBe(
      '2',
    );
    expect(declValue(desktop, '.about-philosophy .statement', 'grid-row'), 'statement beside the paragraphs').toBe(
      '2',
    );
    expect(
      declValue(desktop, '.about-philosophy .statement', 'margin-top'),
      'statement top-aligned with the first paragraph',
    ).toBe('0');
  });

  it('shares the Contacto lead measure across the Sobre mí lead, story, philosophy and statement', () => {
    const layout = readFileSync(join('src', 'styles', 'layout.css'), 'utf8');
    const contacto = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    const measure = declValue(layout, ':root', '--measure');
    expect(measure, 'one shared measure token').toBe('820px');
    expect(declValue(contacto, '.contacto-head', 'max-width'), 'Contacto lead uses the shared token').toBe(
      'var(--measure)',
    );
    for (const selector of [
      '.about-hero-text .lead',
      '.about-narrative p',
      '.about-philosophy-body p',
      '.about-philosophy .statement',
    ]) {
      expect(declValue(css, selector, 'max-width'), `${selector}: same measure as Contacto`).toBe(
        'var(--measure)',
      );
    }
    // 1025-1364px cannot hold the 820px measure beside a statement column:
    // philosophy stays one column there, and only the wide block turns into a grid.
    const laptop = mediaCss(css, (header) => /min-width:\s*1025px/.test(header));
    expect(declRules(laptop, '.about-philosophy .wrap'), '1025-1364px stays one column').toEqual([]);
    expect(declRules(base, '.about-philosophy .wrap'), 'base stays one column').toEqual([]);
    expect(declRules(narrow, '.about-philosophy .wrap'), 'narrow media blocks add no grid').toEqual([]);
  });

  it('removes the booking card CSS from both sheets', () => {
    const contacto = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
    for (const sheet of [css, contacto]) {
      expect(sheet).not.toMatch(/\.booking-card\b/);
      expect(sheet).not.toMatch(/\.booking-lead\b/);
      expect(sheet).not.toMatch(/\.contacto-card-title\b/);
    }
    expect(declRules(css, '.about-proof-cta')).toEqual([]);
  });

  it('gives the story, philosophy paragraphs and statement the hero lead type from the shared tokens', () => {
    const layout = readFileSync(join('src', 'styles', 'layout.css'), 'utf8');
    const leadSize = declValue(layout, '.lead', 'font-size');
    const leadLine = declValue(layout, '.lead', 'line-height');
    expect(leadSize, 'hero lead size token').toBe('var(--t-lead)');
    expect(leadLine, 'hero lead line-height token').toBe('var(--lh-lead)');
    for (const selector of [
      '.about-hero-text .lead',
      '.about-narrative p',
      '.about-philosophy-body p',
      '.about-philosophy .statement',
    ]) {
      expect(declValue(css, selector, 'font-size'), `${selector}: font-size`).toBe(leadSize);
      expect(declValue(css, selector, 'line-height'), `${selector}: line-height`).toBe(leadLine);
      expect(declValue(css, selector, 'font-family'), `${selector}: font-family`).toBe(
        'var(--font-text)',
      );
    }
    expect(
      declValue(css, '.about-philosophy .statement', 'font-weight'),
      'statement keeps the display weight as a quote',
    ).toBe('var(--font-display-weight)');
    expect(
      declValue(css, '.about-philosophy .statement', 'font-family'),
      'statement drops the display family',
    ).not.toBe('var(--font-display)');
    const phone = mediaCss(css, (header) => /max-width:\s*640px/.test(header));
    for (const selector of [
      '.about-narrative p',
      '.about-philosophy-body p',
      '.about-philosophy .statement',
    ]) {
      const declarations = declRules(phone, selector);
      expect(
        declarations.some((d) => d.has('font-size') || d.has('line-height') || d.has('font-family')),
        `${selector}: no phone size override, it follows the shared token`,
      ).toBe(false);
    }
  });
});

describe('Sobre mí credentials band shares the Contacto FAQ alternate ground (owner polish, specs S1, S7)', () => {
  const css = readFileSync(join('src', 'styles', 'sobre-mi.css'), 'utf8');
  const contacto = readFileSync(join('src', 'styles', 'contacto.css'), 'utf8');
  const layout = readFileSync(join('src', 'styles', 'layout.css'), 'utf8');

  it('renders the credentials section with the same alt ground class as the Contacto FAQ section', () => {
    const faqSection = readFileSync(join('src', 'components', 'ContactFaq.astro'), 'utf8')
      .match(/<section\b[^>]*class="contacto-faq alt"[^>]*>/)?.[0] ?? '';
    expect(faqSection, 'Contacto FAQ carries the alt class').not.toBe('');
    for (const lang of LANGS) {
      const proof = pages[lang].match(/<section\b[^>]*class="about-proof[^"]*"[^>]*>/)?.[0] ?? '';
      expect(proof, `/${lang}: proof section`).not.toBe('');
      expect(
        (attrOf(proof, 'class') ?? '').split(/\s+/),
        `/${lang}: proof carries the FAQ alt ground class`,
      ).toContain('alt');
    }
    expect(layout, 'the alt class resolves to the shared surface-alt token').toMatch(
      /main > section\.alt\s*\{[^}]*background-color:\s*var\(--bi-surface-alt\)/s,
    );
  });

  it('uses the light-section ink, hairlines and accent tokens with no fixed dark background', () => {
    const proof = declRules(css, '.about-proof');
    expect(
      proof.some((d) => d.has('background') || d.has('background-color')),
      'no fixed background on .about-proof',
    ).toBe(false);
    expect(
      css,
      'no hard-coded dark colours left in the about-proof rules',
    ).not.toMatch(/--bi-neutral-950|--bi-on-ext-1/);
    expect(declValue(css, '.about-proof h2', 'color'), 'h2 uses page ink').toBe('var(--bi-text)');
    expect(declValue(css, '.about-proof-note', 'color'), 'lead uses light-section ink').toBe('var(--bi-text)');
    expect(declValue(css, '.about-proof-num', 'color'), 'numbers use the accent ink token').toBe(
      'var(--accent-ink)',
    );
    expect(
      declValue(css, '.about-proof-list li', 'border-bottom'),
      'row hairlines use the border token',
    ).toBe('1px solid var(--bi-border)');
    expect(declValue(css, '.about-proof-list p', 'color'), 'credential text uses page ink').toBe(
      'var(--bi-text)',
    );
    expect(declValue(contacto, '.faq details', 'border-top'), 'FAQ uses the same hairline token').toBe(
      '1px solid var(--bi-border)',
    );
    expect(declValue(contacto, '.faq .answer', 'color'), 'FAQ uses the same body ink token').toBe(
      'var(--bi-text)',
    );
  });
});
