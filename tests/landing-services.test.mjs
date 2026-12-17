import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  LANGS,
  TIDYCAL,
  builtCss,
  copyFile,
  declValue,
  effectScript,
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

// Services section «Un enfoque diferente del movimiento»: intro and five photo
// cards (Ground, Functional+ (PNM), trabajo restaurativo y postural, K-Stretch
// and the booking card «Valoración inicial»), Spanish verbatim. Card content
// (name, blurb, link label, photo and alt) comes from the `sessions` data file
// (src/content/sessions.yaml), each item holding es, eu and en side by side, so
// changing a service text is a content-only change. eu and en are drafts (the eu
// strings carry the pending-native marker in the data file).
const SERVICES = {
  es: {
    heading: 'Un enfoque diferente del movimiento',
    intro:
      'Propuestas distintas que se complementan y comparten una misma filosofía: el movimiento como herramienta de conocimiento, desarrollo y cuidado personal.',
    cards: [
      ['Ground', 'Suelo y peso corporal para explorar patrones básicos de movimiento: movilidad, coordinación, estabilidad y fuerza.', 'Ver Ground', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Fuerza y capacidades físicas desde la Programación Neuromotriz, con kettlebells, clubbells y el propio peso corporal.', 'Ver Functional+', 'provisional-session-kettlebells-pair'],
      ['Trabajo restaurativo y postural', 'Un espacio para bajar el ritmo, atender la respiración y reorganizar el cuerpo con calma.', 'Ver trabajo restaurativo', 'provisional-contact-breathing'],
      ['K-Stretch', 'Trabajo de las cadenas musculares en posiciones específicas, para una mayor conciencia corporal y un trabajo postural adaptado.', 'Ver K-Stretch', 'provisional-session-stretching-mat'],
      ['Valoración inicial', 'El primer paso: conversar, conocer tu historia y explorar tu punto de partida.', 'Reserva tu valoración inicial', 'provisional-session-one-to-one-assessment'],
    ],
  },
  eu: {
    heading: 'Mugimenduaren ikuspegi desberdina',
    intro:
      'Elkar osatzen duten praktikak, filosofia berarekin: mugimendua ezagutzeko, garatzeko eta zaintzeko tresna gisa.',
    cards: [
      ['Ground', 'Lurra eta gorputz-pisuak oinarritzat hartuta mugimendu-eredu basikoak lantzea: mugikortasuna, koordinazioa, egonkortasuna eta indarra.', 'Ground ikusi', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Programazio Neuromotorrean oinarritutako indarra eta gaitasun fisikoak, kettlebell, clubbell eta gorputz-pisuarekin.', 'Functional+ (PNM) ikusi', 'provisional-session-kettlebells-pair'],
      ['Lan restauratibo eta posturala', 'Doadiago egoteko espazioa: arreta, arnasketa eta gorputza lasaitasunez berrantolatzea.', 'Lan restauratiboa ikusi', 'provisional-contact-breathing'],
      ['K-Stretch', 'Kate muskularrak posizio espezifikoen bidez lantzea, gorputz-kontzientzia handiagoa lortzeko eta lan posturala egokituz.', 'K-Stretch ikusi', 'provisional-session-stretching-mat'],
      ['Hasierako ebaluazioa', 'Lehen urratsa: hitz egin, zure historia ezagutu eta zure abiapuntua aztertzea.', 'Erreserbatu hasierako ebaluazioa', 'provisional-session-one-to-one-assessment'],
    ],
  },
  en: {
    heading: 'A different approach to movement',
    intro:
      'Different practices that complement each other and share one philosophy: movement as a tool for knowing, developing and caring for yourself.',
    cards: [
      ['Ground', 'Floor and bodyweight work to explore basic movement patterns: mobility, coordination, stability and strength.', 'See Ground', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Strength and physical abilities built on Neuromotor Programming, using kettlebells, clubbells and your own bodyweight.', 'See Functional+ (PNM)', 'provisional-session-kettlebells-pair'],
      ['Restorative and postural work', 'A space to slow down, pay attention to breathing and reorganise the body with calm.', 'See restorative work', 'provisional-contact-breathing'],
      ['K-Stretch', 'Work on the muscular chains through specific positions, for greater body awareness and adapted postural work.', 'See K-Stretch', 'provisional-session-stretching-mat'],
      ['Initial assessment', 'The first step: talk, get to know your story and explore your starting point.', 'Book your initial assessment', 'provisional-session-one-to-one-assessment'],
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

  it('every language renders exactly five cards, each with name, blurb, link label and photo, in display order', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards, `/${lang}: five cards render`).toHaveLength(5);
      SERVICES[lang].cards.forEach(([name, blurb, label, photo], i) => {
        expect(cards[i], `/${lang}: card ${i + 1} shows the service name`).toContain(
          `<span class="svc-name">${name}</span>`,
        );
        expect(cards[i], `/${lang}: card ${i + 1} shows the blurb`).toContain(blurb);
        expect(cards[i], `/${lang}: card ${i + 1} shows the link label`).toContain(
          `<span class="svc-btn">${label}</span>`,
        );
        expect(cards[i], `/${lang}: card ${i + 1} shows the photo`).toContain(photo);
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

  it('the four service cards link to the current language home, same tab', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards.length, `/${lang}: cards render`).toBe(5);
      // The four service placeholders open in the same tab; the fifth card
      // (the booking action) has its own new-tab test below.
      for (const card of cards.slice(0, 4)) {
        expect(card, `/${lang}: card links to the language home`).toContain(
          `href="/${lang}/"`,
        );
        expect(card, `/${lang}: the placeholder opens in the same tab`).not.toContain(
          'target=',
        );
      }
    }
  });

  it('the fifth card is the booking action: language home in a new tab with rel noopener and no TidyCal', () => {
    for (const lang of LANGS) {
      const fifth = servicesCards(servicesSection(pages[lang]))[4];
      expect(fifth, `/${lang}: the booking card renders`).toBeTruthy();
      expect(fifth, `/${lang}: the booking card links to the language home`).toContain(
        `href="/${lang}/"`,
      );
      expect(fifth, `/${lang}: the booking card opens a new tab`).toContain('target="_blank"');
      expect(fifth, `/${lang}: the booking card is rel noopener`).toContain('rel="noopener"');
      expect(fifth, `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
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
    expect(raw.match(/^- id:/gm), 'five session items').toHaveLength(5);
    for (const lang of LANGS) {
      for (const [name, blurb] of SERVICES[lang].cards) {
        expect(raw, `sessions.yaml: ${lang} card name ${name}`).toContain(`"${name}"`);
        expect(raw, `sessions.yaml: ${lang} blurb of ${name}`).toContain(blurb);
      }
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

  it('the scroll script reads the pin flow position from the section padding, not a sibling', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      const fn = page.slice(page.indexOf('function enhanceServicesTrack'));
      expect(fn, `/${lang}/: the pin is the first child, so its flow position is the section padding`).toContain(
        'paddingTop',
      );
      expect(fn, `/${lang}/: no sibling heading is measured any more`).not.toContain('previousElementSibling');
    }
  });
});

// On touch a card shows only photo and name; a tap reveals its blurb and button
// (aria-expanded for screen readers).
describe('services cards on touch', () => {
  it('the services cards carry the tap-reveal state and aria-expanded', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      // Every card names its hidden panel; the panel carries the id.
      expect(section.match(/aria-controls="svc-panel-/g) ?? [], `/${lang}: five aria-controls`).toHaveLength(5);
      expect(section.match(/id="svc-panel-/g) ?? [], `/${lang}: five panel ids`).toHaveLength(5);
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
