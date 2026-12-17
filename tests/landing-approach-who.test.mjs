import { beforeAll, describe, expect, it } from 'vitest';
import { LANGS, LANGUAGE_PATHS, builtCss, copyFile, declValue, hasDecl, mediaCss, readPages } from './helpers/landing.mjs';

let pages;
let css;

beforeAll(() => {
  pages = readPages();
  css = builtCss();
});

// The closing-line slot shows the not_for text, exactly once per section, in
// every language.
describe('who-it-is-for closing line is the not_for text', () => {
  const NOT_FOR = {
    es: 'Si buscas un plan idéntico para todo el mundo y resultados que solo se midan en pesos y repeticiones, este no es tu sitio.',
    eu: 'Denontzat berdina den plan bat eta pisuetan eta errepikapenetan neurtzen diren emaitzak bilatzen badituzu, hau ez da zure lekua.',
    en: 'If you are looking for an identical plan for everyone, with results measured only in weights and repetitions, this is not your place.',
  };
  const REMOVED = {
    es: 'cada proceso se construye desde tu punto de partida y a tu ritmo',
    eu: 'prozesu bakoitza zure abiapuntutik eta zure erritmoan eraikitzen da',
    en: 'every process is built from your starting point and at your own pace',
  };

  it('the copy draft no longer carries the removed closing paragraph', () => {
    for (const lang of LANGS) {
      const who = copyFile(lang, '02-who-it-is-for');
      expect(who.raw, `/${lang}: the removed paragraph is out of the copy draft`).not.toContain(
        REMOVED[lang],
      );
    }
  });

  const REMOVED_PROSE = {
    es: 'Aquí cada persona tiene una historia',
    eu: 'Hemen pertsona bakoitzak bere historia',
    en: 'Here, every person has their own story',
  };

  it('the "every person has a story" paragraph is gone from copy and page', () => {
    for (const lang of LANGS) {
      const who = copyFile(lang, '02-who-it-is-for');
      expect(who.raw, `/${lang}: paragraph out of the copy draft`).not.toContain(REMOVED_PROSE[lang]);
      expect(pages[lang], `/${lang}: paragraph out of the page`).not.toContain(REMOVED_PROSE[lang]);
    }
  });

  it('the closing-line slot shows the not_for text and nothing else', () => {
    for (const lang of LANGS) {
      const block = pages[lang].match(/<div class="not-for">[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(block, `/${lang}: the closing-line slot renders`).toContain(
        `<p class="small">${NOT_FOR[lang]}</p>`,
      );
      expect(block, `/${lang}: the slot holds exactly one small line`).toMatch(
        /^<div class="not-for">\s*<p class="small">[^<]*<\/p>\s*<\/div>$/,
      );
      expect(block, `/${lang}: the removed paragraph is not in the closing slot`).not.toContain(
        REMOVED[lang],
      );
    }
  });

  it('the not_for text appears exactly once on the page', () => {
    for (const lang of LANGS) {
      const count = pages[lang].split(NOT_FOR[lang]).length - 1;
      expect(count, `/${lang}: not_for renders exactly once`).toBe(1);
    }
  });

  it('the removed paragraph is not rendered anywhere on the page', () => {
    for (const lang of LANGS) {
      expect(pages[lang], `/${lang}: the removed paragraph is absent`).not.toContain(
        REMOVED[lang],
      );
    }
  });
});

// The right column is a vertical timeline of five steps, each a «01 /» numeral,
// an h3 title and a description. Spanish is verbatim from the design source;
// the eu and en strings are drafts (eu keeps review: pending-native).
describe('approach timeline of five steps', () => {
  const ES_HEADING = 'Tu proceso empieza por conocerte';
  const ES_SUBTITLE =
    'No hay dos cuerpos iguales. Tampoco debería haber dos procesos iguales.';
  const ES_BODY =
    'En CorporeVivo no empezamos con una rutina estándar. Primero escucho, observo y comprendo tu punto de partida para proponerte un trabajo adaptado a tus necesidades y objetivos.';
  const STEPS = {
    es: [
      [
        'Escucho tu historia',
        'Una entrevista personal para conocer tu situación actual, tus necesidades, tus antecedentes y aquello que quieres conseguir.',
      ],
      [
        'Comprendo tu cuerpo',
        'Realizamos una exploración individual de tu movilidad, postura y capacidades de movimiento. Utilizamos herramientas específicas, como K-Stretch cuando está indicado.',
      ],
      [
        'Diseño tu propuesta',
        'Identifico tus prioridades y selecciono las herramientas de trabajo más adecuadas para ti. Te explico cómo podemos avanzar y por qué.',
      ],
      [
        'Trabajamos progresivamente',
        'Comienzas un proceso adaptado a tu punto de partida, mediante sesiones individuales o grupos reducidos, con acompañamiento cercano.',
      ],
      [
        'Evaluamos tu evolución',
        'Revisamos tus avances, ajustamos el trabajo y desarrollamos progresivamente tu capacidad, confianza y autonomía.',
      ],
    ],
    eu: [
      [
        'Zure historia entzuten dut',
        'Elkarrizketa pertsonal bat zure uneko egoera, beharrak, aurrekariak eta lortu nahi duzun guztia ezagutzeko.',
      ],
      [
        'Zure gorputza ulertzen dut',
        'Zure mugikortasuna, jarrera eta mugimendu-gaitasunak banaka arakatzen ditugu. Tresna espezifikoak erabiltzen ditugu, adibidez K-Stretch adierazita dagoenean.',
      ],
      [
        'Zure proposamena diseinatzen dut',
        'Zure lehentasunak identifikatzen ditut eta zuretzako egokienak diren lan-tresnak aukeratzen ditut. Nola aurrera egin dezakegun eta zergatik azaltzen dizut.',
      ],
      [
        'Progresiboki lantzen dugu',
        'Zure abiapuntuari egokitutako prozesua hasten duzu, saio indibidualen edo talde txikien bidez, hurbileko laguntzarekin.',
      ],
      [
        'Zure eboluzioa ebaluatzen dugu',
        'Zure aurrerapenak aztertzen ditugu, lana doitzen dugu eta zure gaitasuna, konfiantza eta autonomia pixkanaka garatzen ditugu.',
      ],
    ],
    en: [
      [
        'I listen to your story',
        'A personal interview to learn about your current situation, your needs, your background and what you want to achieve.',
      ],
      [
        'I get to know your body',
        'We carry out an individual exploration of your mobility, posture and movement capabilities. We use specific tools, such as K-Stretch when indicated.',
      ],
      [
        'I design your proposal',
        'I identify your priorities and select the working tools that suit you best. I explain how we can progress and why.',
      ],
      [
        'We work progressively',
        'You start a process adapted to your starting point, through individual sessions or small groups, with close guidance.',
      ],
      [
        'We evaluate your progress',
        'We review your progress, adjust the work and progressively build your capability, confidence and autonomy.',
      ],
    ],
  };

  function stepsList(html) {
    return html.match(/<ol class="steps"[\s\S]*?<\/ol>/)?.[0] ?? '';
  }

  function stepItems(block) {
    return block.match(/<li class="step">[\s\S]*?<\/li>/g) ?? [];
  }

  it('every language renders five steps, each with numeral, h3 title and description', () => {
    for (const lang of LANGS) {
      const items = stepItems(stepsList(pages[lang]));
      expect(items, `/${lang}: five steps render`).toHaveLength(5);
      STEPS[lang].forEach(([title, description], i) => {
        const num = String(i + 1).padStart(2, '0');
        expect(items[i], `/${lang}: step ${num} numeral renders`).toContain(
          `<span class="idx">${num} /</span>`,
        );
        expect(items[i], `/${lang}: step ${num} h3 title renders`).toContain(
          `<h3>${title}</h3>`,
        );
        expect(items[i], `/${lang}: step ${num} description renders`).toContain(
          `<p>${description}</p>`,
        );
      });
    }
  });

  it('/es/ carries the Spanish copy verbatim: heading, subtitle and body paragraph', () => {
    const section = pages.es.match(/<section id="enfoque"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(section).toContain(`<h2 id="approach-title">${ES_HEADING}</h2>`);
    expect(section).toContain(`<p class="lead approach-lead">${ES_SUBTITLE}</p>`);
    expect(section).toContain(`<p>${ES_BODY}</p>`);
  });

  // The steps close with a text link, not the booking button. Like the nav
  // links, it points to the language home until the method page exists.
  const METHOD_LINK = {
    es: 'Conoce el método →',
    eu: 'Ezagutu metodoa →',
    en: 'Discover the method →',
  };

  it('the steps close with a text link, not the booking button', () => {
    for (const lang of LANGS) {
      const block =
        pages[lang].match(/<div class="approach-steps">[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(block, `/${lang}: no booking button in the steps`).not.toContain('btn-primary');
      const link = block.match(/<p class="steps-cta"><a([^>]*)>([^<]*)<\/a><\/p>/);
      expect(link, `/${lang}: the steps link renders`).toBeTruthy();
      expect(link[2]).toBe(METHOD_LINK[lang]);
      expect(link[1]).toContain(`href="${LANGUAGE_PATHS[lang]}"`);
      expect(link[1]).not.toContain('target=');
    }
  });
});

// The ≤1024px rule gives .approach-steps a positive top margin (a section-rhythm
// gap) so the stacked photo does not sit flush under the first step.
describe('approach steps spaced from the photo on mobile', () => {
  it('the ≤1024px rule gives .approach-steps a non-zero top margin', () => {
    const mobile = mediaCss(css, (header) => header.includes('1024px'));
    expect(
      hasDecl(mobile, '.approach-path .approach-steps', 'margin-top', /^(?!0(px)?$)\S/),
      'the steps clear the stacked photo',
    ).toBe(true);
  });
});

// The owner's real photos replace the provisional stock in the who-it-is-for and
// approach sections (S2, S6 of odd/tasks/home-real-content.md), with alt text
// describing what they show and object-position that keeps the people in frame.
describe('real section photos: who-it-is-for and approach', () => {
  const WHO_ALT = {
    es: 'Hombre de pie sobre una colchoneta, con una kettlebell levantada por encima de la cabeza, en un estudio de movimiento',
    eu: 'Gizon bat zutik mat batean, kettlebell bat buruaren gainetik altxatuta, mugimendu-estudio batean',
    en: 'A man standing on a mat with a kettlebell raised overhead in a movement studio',
  };
  const APPROACH_ALT = {
    es: 'Grupo de personas sentadas y arrodilladas sobre colchonetas en un estudio de movimiento',
    eu: 'Pertsona-talde bat matetan eserita eta belauniko, mugimendu-estudio batean',
    en: 'A group of people sitting and kneeling on mats in a movement studio',
  };

  const whoPhoto = (html) => html.match(/<div class="photo col-b">[\s\S]*?<\/div>/)?.[0] ?? '';
  const approachPhoto = (html) => html.match(/<div class="photo approach-photo">[\s\S]*?<\/div>/)?.[0] ?? '';

  it('every language uses the owner photos instead of the provisional stock', () => {
    for (const lang of LANGS) {
      expect(whoPhoto(pages[lang]), `/${lang}: who photo is section1`).toContain('section1');
      expect(whoPhoto(pages[lang]), `/${lang}: old who stock is gone`).not.toContain('who-its-for');
      expect(approachPhoto(pages[lang]), `/${lang}: approach photo is section2`).toContain('section2');
      expect(approachPhoto(pages[lang]), `/${lang}: old approach stock is gone`).not.toContain('approach-breathing');
    }
  });

  it('every language describes the real photos in its alt text', () => {
    for (const lang of LANGS) {
      expect(whoPhoto(pages[lang]), `/${lang}: who alt`).toContain(`alt="${WHO_ALT[lang]}"`);
      expect(approachPhoto(pages[lang]), `/${lang}: approach alt`).toContain(`alt="${APPROACH_ALT[lang]}"`);
    }
  });

  it('the photos declare their real pixel dimensions', () => {
    for (const lang of LANGS) {
      expect(whoPhoto(pages[lang]), `/${lang}: who dimensions`).toContain('width="1664" height="2386"');
      expect(approachPhoto(pages[lang]), `/${lang}: approach dimensions`).toContain('width="1512" height="2688"');
    }
  });

  it('object-position keeps the people in frame on desktop, tablet and phone', () => {
    expect(hasDecl(css, '.split>.photo img', 'object-position', /^50% 35%$/), 'who photo position').toBe(true);
    expect(hasDecl(css, '.approach-photo img', 'object-position', /^50% 65%$/), 'approach photo position').toBe(true);
    const tablet = mediaCss(css, (header) => header.includes('641px') && header.includes('1024px'));
    expect(hasDecl(tablet, '.split>.photo img', 'object-position', /^50% 25%$/), 'who tablet band').toBe(true);
    expect(hasDecl(tablet, '.approach-photo img', 'object-position', /^50% 65%$/), 'approach tablet band').toBe(true);
  });
});

// At tablet widths the who-it-is-for and approach photos fill their column in a
// height-bounded frame; the phone keeps its own frames. Tick rows («Para ti si»)
// have air.
describe('stacked photos and tick rows at tablet and phone widths', () => {
  const tablet = () => mediaCss(css, (header) => header.includes('641px') && header.includes('1024px'));
  const small = () => mediaCss(css, (header) => header.includes('1024px'));
  const phone = () => mediaCss(css, (header) => header.includes('640px'));

  it('the stacked who-it-is-for photo fills its column and is height-bounded at tablet widths', () => {
    expect(declValue(tablet(), '.split>.photo', 'width'), 'the frame takes the full column width').toBe('100%');
    expect(declValue(tablet(), '.split>.photo', 'max-height'), 'the frame is bounded in height').toBeDefined();
  });

  it('the stacked approach photo fills its column at tablet widths and is no longer capped at 480px', () => {
    expect(declValue(tablet(), '.approach-photo', 'width'), 'the approach frame takes the full column width').toBe('100%');
    expect(declValue(tablet(), '.approach-photo', 'max-height'), 'the approach frame is height-bounded').toBeDefined();
    expect(declValue(tablet(), '.approach-photo', 'max-width'), 'no longer hugging the left edge at 480px').not.toBe('480px');
  });

  it('the phone photos keep their frames (no tablet height bound leaks below 641px)', () => {
    expect(declValue(phone(), '.split>.photo', 'max-height'), 'the who photo has no tablet bound').not.toBe('420px');
    expect(declValue(phone(), '.approach-photo', 'max-height'), 'the approach photo has no tablet bound').not.toBe('420px');
  });

  it('the tick rows have vertical air and room for the check on tablet, and vertical air on the phone', () => {
    expect(declValue(small(), '.fits li', 'padding-block'), 'tablet rows have air above and below').toBeDefined();
    expect(declValue(small(), '.fits li', 'padding-left'), 'the row leaves room for the check').toBeDefined();
    expect(declValue(phone(), '.fits li', 'padding-block'), 'phone rows have air above and below').toBeDefined();
  });
});
