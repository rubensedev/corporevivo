import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DIST,
  LANGS,
  TIDYCAL,
  builtCss,
  copyFile,
  declValue,
  effectScript,
  exactDeclRules,
  growsIn,
  hasDecl,
  mediaCss,
  readPages,
} from './helpers/landing.mjs';

let pages;
let css;

beforeAll(() => {
  pages = readPages();
  css = builtCss();
});

// Services section «Un enfoque diferente del movimiento»: intro and six photo
// cards (Ground, Entrenamiento bodyweight, Functional+, Clubbells, Yoga
// restaurativo and K-Stretch), Spanish verbatim from the owner's list (spec S5
// of odd/tasks/home-real-content.md). Card content (name, blurb, link label,
// photo and alt) comes from the `sessions` data file (src/content/sessions.yaml),
// each item holding es, eu and en side by side, so changing a service text is a
// content-only change. eu and en are drafts (the eu strings carry the
// pending-native marker in the data file). The photos are the owner's real
// photos from src/assets/photos/provisional/ (spec S6).
const SERVICES = {
  es: {
    heading: 'Un enfoque diferente del movimiento',
    intro:
      'Propuestas distintas que se complementan y comparten una misma filosofía: el movimiento como herramienta de conocimiento, desarrollo y cuidado personal.',
    cards: [
      [
        'Ground',
        'Organización neuromotriz y aprendizaje del movimiento.',
        'Ver Ground',
        'ground',
        'Tres personas en un estudio de movimiento: un hombre en cuclillas sobre una colchoneta con los brazos extendidos y dos mujeres de pie con los brazos abiertos',
      ],
      [
        'Entrenamiento bodyweight',
        'Movilidad, fuerza, coordinación y control a través del propio peso corporal.',
        'Ver Entrenamiento bodyweight',
        'bodyweight',
        'Hombre en equilibrio sobre las manos en postura de cuervo sobre una colchoneta, en un estudio con pared de piedra y kettlebells',
      ],
      [
        'Functional+',
        'Fuerza, estabilidad y transferencia a la vida cotidiana.',
        'Ver Functional+',
        'functional+',
        'Dos mujeres entrenando con kettlebells en un estudio de movimiento',
      ],
      [
        'Clubbells',
        'Integramos distintas herramientas y metodologías para desarrollar una capacidad corporal más completa.',
        'Ver Clubbells',
        'clubbells',
        'Hombre de pie sobre una colchoneta sosteniendo un clubbell con ambas manos en un estudio de movimiento',
      ],
      [
        'Yoga restaurativo',
        'Respiración, regulación y alineación.',
        'Ver Yoga restaurativo',
        'yoga',
        'Tres personas en postura de triángulo sobre esterillas de yoga con bloques, en un estudio luminoso',
      ],
      [
        'K-Stretch',
        'Entrenamiento postural y liberación miofascial.',
        'Ver K-Stretch',
        'kstretch',
        'Mujer tumbada en una tabla inclinada de madera con los brazos extendidos, acompañada por un entrenador en un estudio de movimiento',
      ],
    ],
  },
  eu: {
    heading: 'Mugimenduaren ikuspegi desberdina',
    intro:
      'Elkar osatzen duten praktikak, filosofia berarekin: mugimendua ezagutzeko, garatzeko eta zaintzeko tresna gisa.',
    cards: [
      [
        'Ground',
        'Antolakuntza neuromotorea eta mugimenduaren ikaskuntza.',
        'Ground ikusi',
        'ground',
        'Hiru pertsona mugimendu-estudio batean: gizon bat kukubilkatuta mat batean besoak luzatuta, eta bi emakume zutik besoak zabalik',
      ],
      [
        'Gorputz-pisuko entrenamendua',
        'Mugikortasuna, indarra, koordinazioa eta kontrola gorputz-pisuaren bidez.',
        'Gorputz-pisuko entrenamendua ikusi',
        'bodyweight',
        'Gizon bat eskuekin orekan, bele-jarreran, mat batean, harrizko horma eta kettlebell-ak dituen estudio batean',
      ],
      [
        'Functional+',
        'Indarra, egonkortasuna eta eguneroko bizitzara transferentzia.',
        'Functional+ ikusi',
        'functional+',
        'Bi emakume kettlebell-ekin entrenatzen mugimendu-estudio batean',
      ],
      [
        'Clubbells',
        'Tresna eta metodologia desberdinak elkartzen ditugu gorputz-gaitasun osoagoa garatzeko.',
        'Clubbells ikusi',
        'clubbells',
        'Gizon bat zutik mat batean, clubbell bat bi eskuekin eusten, mugimendu-estudio batean',
      ],
      [
        'Yoga restauratiboa',
        'Arnasketa, erregulazioa eta lerrokatzea.',
        'Yoga restauratiboa ikusi',
        'yoga',
        'Hiru pertsona triangelu-jarreran yoga-esterilla eta blokeekin, estudio argitsu batean',
      ],
      [
        'K-Stretch',
        'Entrenamendu posturala eta liberazio miofasziala.',
        'K-Stretch ikusi',
        'kstretch',
        'Emakume bat egurrezko ohol makurtu batean etzanda, besoak luzatuta, entrenatzaile batekin batera mugimendu-estudio batean',
      ],
    ],
  },
  en: {
    heading: 'A different approach to movement',
    intro:
      'Different practices that complement each other and share one philosophy: movement as a tool for knowing, developing and caring for yourself.',
    cards: [
      [
        'Ground',
        'Neuromotor organisation and movement learning.',
        'See Ground',
        'ground',
        'Three people in a movement studio: a man squatting on a mat with his arms outstretched and two women standing with their arms open',
      ],
      [
        'Bodyweight training',
        'Mobility, strength, coordination and control through your own bodyweight.',
        'See Bodyweight training',
        'bodyweight',
        'A man balancing on his hands in a crow pose on a mat in a studio with a stone wall and kettlebells',
      ],
      [
        'Functional+',
        'Strength, stability and transfer to everyday life.',
        'See Functional+',
        'functional+',
        'Two women training with kettlebells in a movement studio',
      ],
      [
        'Clubbells',
        'We bring together different tools and methodologies to develop a more complete physical capacity.',
        'See Clubbells',
        'clubbells',
        'A man standing on a mat holding a clubbell with both hands in a movement studio',
      ],
      [
        'Restorative yoga',
        'Breathing, regulation and alignment.',
        'See Restorative yoga',
        'yoga',
        'Three people in a triangle pose on yoga mats with blocks in a bright studio',
      ],
      [
        'K-Stretch',
        'Postural training and myofascial release.',
        'See K-Stretch',
        'kstretch',
        'A woman lying on an inclined wooden stretch board with her arms extended, accompanied by a trainer in a movement studio',
      ],
    ],
  },
};

function servicesSection(html) {
  return html.match(/<section id="[^"]*" data-services[\s\S]*?<\/section>/)?.[0] ?? '';
}

function servicesCards(block) {
  return block.match(/<a class="svc-card"[\s\S]*?<\/a>/g) ?? [];
}


describe('services section «Un enfoque diferente del movimiento»', () => {
  it('every language renders the section after the approach section, at its own anchor', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const copy = copyFile(lang, '04-sessions');
      const approachAnchor = copyFile(lang, '03-approach').anchor;
      const section = servicesSection(html);
      expect(section, `/${lang}: the services section renders`).not.toBe('');
      expect(section, `/${lang}: the section id comes from the copy anchor`).toContain(
        `<section id="${copy.anchor}" data-services`,
      );
      // Placed after the approach section.
      expect(
        html.indexOf('data-services'),
        `/${lang}: the services section follows the approach section`,
      ).toBeGreaterThan(html.indexOf(`id="${approachAnchor}"`));
    }
  });

  it('every language renders the heading and its intro as the section lead', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="services-title">${SERVICES[lang].heading}</h2>`,
      );
      expect(section, `/${lang}: the intro renders as the lead`).toContain(
        `<p class="lead services-lead">${SERVICES[lang].intro}</p>`,
      );
    }
  });

  it('every language renders exactly six cards, each with name, blurb, link label, photo and alt, in display order', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards, `/${lang}: six cards render`).toHaveLength(6);
      SERVICES[lang].cards.forEach(([name, blurb, label, photo, alt], i) => {
        expect(cards[i], `/${lang}: card ${i + 1} shows the service name`).toContain(
          `<span class="svc-name">${name}</span>`,
        );
        expect(cards[i], `/${lang}: card ${i + 1} shows the blurb`).toContain(blurb);
        expect(cards[i], `/${lang}: card ${i + 1} shows the link label`).toContain(
          `<span class="svc-btn">${label}</span>`,
        );
        // Vite sanitises the `+` of functional+.webp in the built file name,
        // so the emitted URL keeps the base name with a +, - or _ separator.
        expect(cards[i], `/${lang}: card ${i + 1} shows the owner photo`).toMatch(
          new RegExp(`src="[^"]*${photo.replace('+', '[+_-]?')}[^"]*\\.webp`),
        );
        expect(cards[i], `/${lang}: card ${i + 1} carries the real alt text`).toContain(
          `alt="${alt}"`,
        );
      });
    }
  });

  it('every card photo URL resolves to a built asset, including functional+.webp', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards, `/${lang}: six cards render`).toHaveLength(6);
      cards.forEach((card, i) => {
        const src = card.match(/<img src="([^"]+)"/)?.[1];
        expect(src, `/${lang}: card ${i + 1} has an image src`).toBeTruthy();
        expect(existsSync(join(DIST, src)), `/${lang}: card ${i + 1} photo ${src} is built`).toBe(true);
      });
    }
  });

  it('/es/ carries the Spanish copy verbatim: heading, intro, card names and blurbs', () => {
    const section = servicesSection(pages.es);
    expect(section).toContain(`<h2 id="services-title">${SERVICES.es.heading}</h2>`);
    expect(section).toContain(SERVICES.es.intro);
    for (const [name, blurb] of SERVICES.es.cards) {
      expect(section).toContain(`<span class="svc-name">${name}</span>`);
      expect(section).toContain(blurb);
    }
  });

  it('the «Valoración inicial» booking card is gone from the section, data and schema', () => {
    const REMOVED = {
      es: 'Valoración inicial',
      eu: 'Hasierako ebaluazioa',
      en: 'Initial assessment',
    };
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: no booking card name`).not.toContain(REMOVED[lang]);
      expect(section, `/${lang}: no booking CTA label`).not.toContain('svc-btn">Reserva');
      expect(section, `/${lang}: no booking placeholder new-tab link`).not.toContain('target=');
    }
    const raw = readFileSync(join('src', 'content', 'sessions.yaml'), 'utf8');
    expect(raw, 'sessions.yaml: no booking flag').not.toContain('booking:');
    expect(raw, 'sessions.yaml: no initial-assessment item').not.toContain('initial-assessment');
    const schema = readFileSync(join('src', 'content.config.ts'), 'utf8');
    expect(schema, 'content schema: no booking field on sessions').not.toContain(
      'booking: z.boolean()',
    );
  });

  it('every service card links to the current language home, same tab', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards.length, `/${lang}: six cards render`).toBe(6);
      for (const card of cards) {
        expect(card, `/${lang}: card links to the language home`).toContain(
          `href="/${lang}/"`,
        );
        expect(card, `/${lang}: the placeholder opens in the same tab`).not.toContain(
          'target=',
        );
        expect(card, `/${lang}: the placeholder has no rel`).not.toContain('rel=');
        expect(card, `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
      }
    }
  });

  it('the card links are marked as placeholders for the Servicios page in a code comment', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: placeholder comment ships`).toContain('spec S5');
      expect(section, `/${lang}: the comment names the missing page`).toContain('Servicios page');
    }
  });

  it('the section ships no «Foto provisional» chip or design annotation', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: no provisional chip`).not.toContain('Foto provisional');
      expect(section, `/${lang}: no provisional chip span`).not.toContain('class="provisional"');
    }
  });

  it('card content comes from the sessions data file, languages side by side', () => {
    const raw = readFileSync(join('src', 'content', 'sessions.yaml'), 'utf8');
    expect(raw.match(/^- id:/gm), 'six session items').toHaveLength(6);
    for (const lang of LANGS) {
      for (const [name, blurb] of SERVICES[lang].cards) {
        expect(raw, `sessions.yaml: ${lang} card name ${name}`).toContain(`"${name}"`);
        expect(raw, `sessions.yaml: ${lang} blurb of ${name}`).toContain(blurb);
      }
    }
  });

  it('every photo named by sessions.yaml exists as an owner webp in the photos folder', () => {
    const raw = readFileSync(join('src', 'content', 'sessions.yaml'), 'utf8');
    const photos = [...raw.matchAll(/^\s*photo:\s*(\S+)\s*$/gm)].map((m) => m[1]);
    expect(photos, 'six photo references').toHaveLength(6);
    for (const photo of photos) {
      expect(photo, 'the photo is a webp').toMatch(/\.webp$/);
      expect(existsSync(join('src', 'assets', 'photos', 'provisional', photo)), photo).toBe(true);
    }
  });
});

// The services pin holds the heading and the intro with the card track, so the
// title stays while the cards sweep beneath it. Read from the built HTML and CSS.
describe('services pinned on the title', () => {
  it('the heading and the intro sit inside the pin, before the card track', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      const pinAt = section.indexOf('<div class="services-pin">');
      const headAt = section.indexOf(`<h2 id="services-title">${SERVICES[lang].heading}</h2>`);
      const introAt = section.indexOf(`<p class="lead services-lead">${SERVICES[lang].intro}</p>`);
      const trackAt = section.indexOf('data-services-track');
      expect(pinAt, `/${lang}: the pin element renders`).toBeGreaterThan(-1);
      expect(headAt, `/${lang}: the heading is inside the pin`).toBeGreaterThan(pinAt);
      expect(introAt, `/${lang}: the intro is inside the pin`).toBeGreaterThan(headAt);
      expect(trackAt, `/${lang}: the card track follows the intro in the pin`).toBeGreaterThan(introAt);
      const openTagEnd = section.indexOf('>') + 1;
      expect(section.slice(openTagEnd, pinAt), `/${lang}: nothing before the pin in the section`).not.toContain(
        'services-title',
      );
      expect(section, `/${lang}: the section is still labelled by the heading`).toContain(
        'aria-labelledby="services-title"',
      );
    }
  });

  it('the pinned block is a column: the title anchored on top, the track taking the rest and centring the cards', () => {
    expect(hasDecl(css, 'html.fx .services-pin', 'display', /^flex$/), 'the pin is a flex box').toBe(true);
    expect(hasDecl(css, 'html.fx .services-pin', 'flex-direction', /^column$/), 'the pin stacks its title and track').toBe(true);
    expect(hasDecl(css, 'html.fx .services-pin', 'justify-content', /^(flex-start|start|safe center)$/), 'the title starts at the pin top instead of centring overflow above it').toBe(true);
    expect(growsIn(css, 'html.fx .services-track'), 'the track takes the height left under the title').toBe(true);
    expect(hasDecl(css, 'html.fx .services-track', 'min-height', /^0/), 'the track can shrink to the remaining height').toBe(true);
  });

  // Owner S4: the title disappeared behind the pin's overflow: hidden when the
  // centred flex column was taller than the pinned screen. The heading must
  // never be pushed above the pin top (every width 360-1920) and the cards are
  // capped by the track so they cannot grow into the title.
  it('the pin cannot clip the heading above its top when heading and cards are taller than the pinned screen', () => {
    expect(hasDecl(css, 'html.fx .services-pin', 'justify-content', /^center$/), 'plain center would push the overflow above the pin top').toBe(false);
    expect(hasDecl(css, 'html.fx .svc-card', 'max-height', /^100%$/), 'cards are capped by the track they sit in').toBe(true);
    expect(hasDecl(css, 'html.fx .services-pin > .wrap', 'flex', /^(none|0 0 auto)$/), 'the heading block never shrinks').toBe(true);
    expect(hasDecl(css, 'html.fx .services-head', 'margin-bottom', /./), 'the heading keeps its gap to the track').toBe(true);
    const tablet = mediaCss(css, (header) => header.includes('1024px'));
    expect(declValue(tablet, 'html.fx .services-pin', 'justify-content'), 'the tablet/phone pin keeps the safe anchor').not.toBe('center');
  });

  // The card height follows the screen height and is bounded (a clamp), on
  // desktop and on the tablet/phone pinned run.
  it('the pinned cards scale with the screen height, bounded by a clamp, on desktop and tablet', () => {
    const tablet = mediaCss(css, (header) => header.includes('1024px'));
    expect(hasDecl(css, 'html.fx .svc-card', 'height', /^clamp\(.*svh/), 'desktop: bounded by the screen height').toBe(true);
    expect(hasDecl(tablet, 'html.fx .svc-card', 'height', /^clamp\(.*svh/), 'tablet and phone: bounded by the screen height').toBe(true);
    expect(hasDecl(css, 'html.fx .svc-card', 'aspect-ratio', /./), 'the card keeps its photo proportion').toBe(true);
  });

  it('the static grid is three columns on desktop (six cards, 3+3), one column below 1025px', () => {
    expect(hasDecl(css, '.services-track', 'grid-template-columns', /repeat\(3,\s*1fr\)/), 'desktop static grid: three columns').toBe(true);
    const tablet = mediaCss(css, (header) => header.includes('1024px'));
    expect(hasDecl(tablet, '.services-track', 'grid-template-columns', /^1fr$/), '≤1024px static grid: one column').toBe(true);
  });

  it('the scroll script reads the pin flow position from the section padding, not a sibling', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      const fn = page.slice(page.indexOf('function enhanceServicesTrack'));
      expect(fn, `/${lang}/: the pin is the first child, so its flow position is the section padding`).toContain(
        'paddingTop',
      );
      expect(fn, `/${lang}/: no sibling heading is measured any more`).not.toContain('previousElementSibling');
      expect(fn, `/${lang}/: the track measures its own overflow, not a fixed card count`).toContain('track.scrollWidth');
    }
  });
});

// Owner L8: on the small card the long «Ver Entrenamiento bodyweight» label
// wrapped inside a fully rounded, fixed-height pill with uneven padding. The
// button must centre its text, grow with a wrapped label (no fixed height), keep
// balanced padding and use a rounded rectangle instead of a full pill.
describe('services card button fits long labels', () => {
  it('the base button is a centred rounded rectangle that grows with a wrapped label', () => {
    const base = exactDeclRules(css, '.svc-btn');
    expect(base.length, 'the base .svc-btn rule exists').toBeGreaterThan(0);
    expect(base.some((d) => d.has('height')), 'no fixed height clips a wrapped label').toBe(false);
    expect(base.some((d) => d.get('min-height') === '48px'), 'a 48px minimum height keeps the single-line look').toBe(true);
    expect(base.some((d) => d.get('justify-content') === 'center'), 'the label is centred horizontally').toBe(true);
    expect(base.some((d) => d.get('text-align') === 'center'), 'wrapped lines are centred').toBe(true);
    expect(
      base.some((d) => /^var\(--r-(sm|md)\)$/.test(d.get('border-radius') ?? '')),
      'rounded rectangle, not a full pill (--r-btn)',
    ).toBe(true);
    expect(
      base.some((d) => d.get('padding-block') === 'var(--space-2)'),
      'balanced vertical padding',
    ).toBe(true);
    expect(
      base.some((d) => d.get('padding-inline') === 'var(--space-5)'),
      'horizontal padding keeps the desktop look',
    ).toBe(true);
  });

  it('the phone flat card keeps the same shape without fixing the height', () => {
    const phone = mediaCss(css, (header) => header.includes('640px'));
    const rules = exactDeclRules(phone, '.svc-btn');
    expect(rules.length, 'the phone .svc-btn rule exists').toBeGreaterThan(0);
    expect(rules.some((d) => d.has('height')), 'no fixed phone height clips a wrapped label').toBe(false);
    expect(rules.some((d) => d.get('min-height') === '44px'), 'the phone keeps its 44px minimum height').toBe(true);
    expect(
      rules.some((d) => d.get('padding-inline') === 'var(--space-4)'),
      'the phone horizontal padding matches the card inset',
    ).toBe(true);
  });

  it('the pinned card at ≤1024px lets the button grow too', () => {
    const tablet = mediaCss(css, (header) => header.includes('1024px'));
    const rules = exactDeclRules(tablet, 'html.fx .svc-btn');
    const heights = rules.map((d) => d.get('height')).filter(Boolean);
    expect(heights.at(-1), 'the last pinned height is auto, not a fixed 48px').toBe('auto');
    expect(
      rules.some((d) => d.get('min-height') === '48px'),
      'the pinned card keeps the 48px minimum height',
    ).toBe(true);
  });
});

// On touch a card shows only photo and name; a tap reveals its blurb and button
// (aria-expanded for screen readers).
describe('services cards on touch', () => {
  it('the six services cards carry the tap-reveal state and aria-expanded', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      // Every card names its hidden panel; the panel carries the id.
      expect(section.match(/aria-controls="svc-panel-/g) ?? [], `/${lang}: six aria-controls`).toHaveLength(6);
      expect(section.match(/id="svc-panel-/g) ?? [], `/${lang}: six panel ids`).toHaveLength(6);
      const script = effectScript(pages[lang], 'enhanceServicesTrack');
      expect(script, `/${lang}: the tap state is announced to screen readers`).toContain(
        "setAttribute('aria-expanded'",
      );
      expect(script, `/${lang}: the open state is a class the CSS can show`).toContain('svc-open');
      expect(script, `/${lang}: the first tap never follows the card link`).toContain(
        'preventDefault',
      );
      expect(script, `/${lang}: tapping another card closes the open one`).toContain(
        'closeCards',
      );
    }
  });

  it('the touch CSS: one svh pin under the header, the cards ride the track in a row, an open card shows its blurb', () => {
    const tablet = mediaCss(css, (header) => header.includes('1024px'));
    expect(hasDecl(tablet, 'html.fx .services-pin', 'height', /svh/), 'the mobile pin holds one small-viewport screen').toBe(true);
    expect(declValue(tablet, 'html.fx .svc-card', 'flex'), 'the card rides the track').toBeDefined();
    expect(growsIn(tablet, 'html.fx .svc-card'), 'the card does not grow or shrink in the track').toBe(false);
    expect(hasDecl(tablet, 'html.fx .svc-card', 'position', /^relative$/), 'the card keeps the photo-card overflow shape').toBe(true);
    expect(hasDecl(tablet, 'html.fx .svc-card.svc-open .svc-panel', 'opacity', /^1$/), 'an open card shows its blurb').toBe(true);
  });
});
