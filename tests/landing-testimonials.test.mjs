import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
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

// Testimonials section «Casos de éxito» (#14, spec S3 of
// odd/tasks/home-sections.md): a mosaic of written testimonials (quote,
// first name, age and context) and the link «Ver más testimonios en el
// canal →», from the chosen artboard design/landing/02-bloques-limpios.html
// (#testimonios). The es strings below are verbatim from the artboard's
// mosaic; eu and en are drafts. The quotes come from the `testimonials`
// data file (src/content/testimonials.yaml), each item holding es, eu and
// en side by side, so adding a testimonial is a content-only change. No
// video embed ships (#33): the
// artboard's three 9:16 video slots keep their provisional stills only.
const TESTIMONIALS = {
  es: {
    heading: 'Casos de éxito',
    intro: 'Historias reales, con el permiso de quien las cuenta.',
    cta: 'Ver más testimonios en el canal →',
    cards: [
      ['Después de muchos años sin hacer nada pensaba que ya era tarde para empezar. En la valoración me sentí escuchada y sin ningún juicio.', 'Miren G., 52 años, vuelve al ejercicio después de años'],
      ['Llegué con miedo a la rodilla y a estropear algo. Aquí cada ejercicio tiene su explicación y se adapta a cómo estoy cada día.', 'Jon A., 46 años, molestias de rodilla'],
      ['Jubilada, con ganas de cuidarme y de seguir activa. Me encanta el grupo pequeño y la calma con la que se trabaja. Sigo subiendo escaleras sin pensar y bailando en las bodas, pero mejor acompañada.', 'Ainhoa L., 68 años, jubilada activa'],
      ['Ya no me levanto rígido cada mañana.', 'Iker B., 39 años, rigidez matinal'],
      ['En el gimnasio me sentía un número. Aquí voy a mi ritmo y noto los avances semana a semana.', 'Maialen F., 44 años, dejaba el gimnasio cada mes'],
      ['Entiendo por fin por qué me dolía la espalda: trabajo sentado y nunca había aprendido a moverme.', 'Pello A., 58 años, trabajo de oficina'],
      ['Entreno fuerza desde hace años, pero aquí entendí mi cadera y mi respiración; mis sesiones han mejorado.', 'Nerea T., 31 años, ya entrenaba en el gimnasio'],
      ['Con miedo a lesionarme llevaba dos años sin hacer apenas ejercicio. La valoración inicial me dio un punto de partida realista y, por primera vez, un plan que puedo sostener.', 'Unai S., 35 años, vuelta tras una lesión'],
      ['Con 71 años he recuperado el movimiento del hombro y la confianza para volver a nadar. Nadie me apura y cada sesión se adapta a cómo amanezco.', 'José Mari R., 71 años, jubilado'],
      ['Me costaba bajar al suelo y levantarme, y había dejado de intentarlo. Ahora trabajo en el suelo cada semana, con calma y sin prisa, y he vuelto a jugar con mi nieta en el parque sin miedo a quedarme atrapada en el suelo. Nunca me he sentido un caso raro ni un número: cada ejercicio se explica, se entiende para qué sirve y se adapta a cómo amanezco ese día.', 'Carmen M., 66 años, rigidez generalizada'],
    ],
  },
  eu: {
    heading: 'Arrakasta kasuak',
    intro: 'Benetako istorioak, haiek kontatzen dutenen baimenarekin.',
    cta: 'Kanalean testigantza gehiago ikusi →',
    cards: [
      ['Urte askotan ezer egin gabe ibili ondoren, beranduegia zela uste nuen hasitzako. Ebaluazioan entzuna sentitu nuen, epairik gabe.', 'Miren G., 52 urte, urte askoren ondoren ariketara itzulia'],
      ['Belaunaren beldurrez eta zerbait apurtzearen beldurrez heldu nintzen. Hemen ariketa bakoitzak bere azalpena du eta egunero nola nagoenaren arabera egokitzen da.', 'Jon A., 46 urte, belauneko deserosotasunak'],
      ['Pensionatua, neure burua zaintzea eta aktibo jarraitzea gustoko ditut. Talde txikia eta lan egiteko lasaitasuna maite ditut. Eskailerak pentsatu gabe igotzen jarraitzen dut eta ezteietan dantzatzen, baina hobeki lagundurik.', 'Ainhoa L., 68 urte, pensionatu aktiboa'],
      ['Ez dut goeroetan zurrun jaikitzen.', 'Iker B., 39 urte, goizeko zurruntasuna'],
      ['Gimnasian zenbaki bat sentitzen nintzen. Hemen nire erritmoan noa eta aurrerapena nabaritzen dut astero.', 'Maialen F., 44 urte, gimnasioa uzten zuen hilero'],
      ['Azkenik ulertzen dut zergatik min egiten zidan bizkarrak: eserita lan egiten dut eta inoiz ez nuen mugitzen ikasi.', 'Pello A., 58 urte, bulegoko lana'],
      ['Indarra urteetan entrenatu dut, baina hemen nire aldaka eta arnasketa ulertu ditut; nire saioak hobetu egin dira.', 'Nerea T., 31 urte, gimnasioan entrenatzen zen dagoeneko'],
      ['Lesioaren beldurrez, ia ezer egin gabe ibili nintzen bi urtez. Hasierako ebaluazioak abiapuntu errealista eman dit eta, lehenengo aldiz, mantendu ditudan plan bat.', 'Unai S., 35 urte, lesio baten ondoren itzulia'],
      ['71 urterekin sorbaldaren mugimendua berreskuratu dut eta igeri egiteko konfiantza. Inork ez dit azkartzen eta saio bakoitza nola esnatzen nuenean egokitzen da.', 'José Mari R., 71 urte, pensionatua'],
      ['Lurrera jaistea eta igotzea kostatzen zitzaidan, eta saiatzeari utzi nion. Orain astero lurrean lantzen dut, lasai eta presarik gabe, eta berriro jolasten dut nire bilobarekin parkean, lurrean harrapatuta geratzeko beldurrik gabe. Inoiz ez dut kasu bitxi edo zenbaki bat sentitu: ariketa bakoitza azaltzen da, zergatik den ulertzen da eta egunero nola esnatzen nuenean egokitzen da.', 'Carmen M., 66 urte, zurruntasun orokorra'],
    ],
  },
  en: {
    heading: 'Success stories',
    intro: 'Real stories, shared with the permission of the people behind them.',
    cta: 'More testimonials on the channel →',
    cards: [
      ['After many years without exercising, I thought it was too late to start. At the assessment I felt listened to, with no judgement at all.', 'Miren G., 52, back to exercise after years'],
      ['I came afraid for my knee and afraid of breaking something. Here every exercise has its explanation and is adapted to how I am each day.', 'Jon A., 46, knee discomfort'],
      ['Retired, keen to take care of myself and stay active. I love the small group and the calm pace of the work. I still climb the stairs without thinking and dance at weddings — but better accompanied now.', 'Ainhoa L., 68, active retiree'],
      ['I no longer wake up stiff every morning.', 'Iker B., 39, morning stiffness'],
      ['At the gym I felt like a number. Here I go at my own pace and notice the progress week by week.', 'Maialen F., 44, left the gym every month'],
      ['I finally understand why my back hurt: I work sitting down and had never learned to move.', 'Pello A., 58, office work'],
      ['I had trained strength for years, but here I understood my hip and my breathing; my sessions have improved.', 'Nerea T., 31, already trained at the gym'],
      ['Afraid of getting injured, I had barely exercised for two years. The initial assessment gave me a realistic starting point and, for the first time, a plan I can sustain.', 'Unai S., 35, back after an injury'],
      ['At 71 I have recovered the movement of my shoulder and the confidence to swim again. Nobody rushes me and each session adapts to how I wake up.', 'José Mari R., 71, retired'],
      ['Getting down to the floor and back up was hard, and I had stopped trying. Now I work on the floor every week, calmly and without hurry, and I play with my granddaughter in the park again without fear of getting stuck on the floor. I have never felt like a strange case or a number: every exercise is explained, you understand what it is for and it adapts to how I wake up that day.', 'Carmen M., 66, generalised stiffness'],
    ],
  },
};
const CHANNEL_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';

function testimonialsSection(html) {
  return html.match(/<section[^>]*data-testimonials[\s\S]*?<\/section>/)?.[0] ?? '';
}

function testimonialCards(block) {
  return block.match(/<article class="quote[^"]*"[\s\S]*?<\/article>/g) ?? [];
}


describe('testimonials section «Casos de éxito» (spec S3)', () => {
  it('every language renders the section after the services section, at its own anchor', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const copy = copyFile(lang, '08-testimonials');
      const section = testimonialsSection(html);
      expect(section, `/${lang}: the testimonials section renders`).not.toBe('');
      expect(section, `/${lang}: the section id comes from the copy anchor`).toContain(
        `id="${copy.anchor}" data-testimonials`,
      );
      // Placed after the services section (the previous home section of
      // the artboard; the closing section of #15 follows it later).
      expect(
        html.indexOf('data-testimonials'),
        `/${lang}: the testimonials section follows the services section`,
      ).toBeGreaterThan(html.indexOf('data-services'));
    }
  });

  it('every language renders the artboard heading and its intro as the section lead', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="testimonials-title">${TESTIMONIALS[lang].heading}</h2>`,
      );
      expect(section, `/${lang}: the intro renders as the lead`).toContain(TESTIMONIALS[lang].intro);
    }
  });

  it('every language renders ten written testimonials, each with quote, name, age and context, in the artboard order', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards, `/${lang}: ten testimonials render`).toHaveLength(10);
      TESTIMONIALS[lang].cards.forEach(([quote, author], i) => {
        expect(cards[i], `/${lang}: testimonial ${i + 1} shows the quote`).toContain(
          `<blockquote>«${quote}»</blockquote>`,
        );
        expect(cards[i], `/${lang}: testimonial ${i + 1} shows the author`).toContain(
          `<cite>${author}</cite>`,
        );
      });
    }
  });

  it('/es/ carries the artboard copy verbatim: heading, intro and every mosaic quote', () => {
    const section = testimonialsSection(pages.es);
    expect(section).toContain(`<h2 id="testimonials-title">${TESTIMONIALS.es.heading}</h2>`);
    expect(section).toContain(TESTIMONIALS.es.intro);
    for (const [quote] of TESTIMONIALS.es.cards) {
      expect(section).toContain(`<blockquote>«${quote}»</blockquote>`);
    }
  });

  it('the two larger feature quotes of the artboard mosaic render wide', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards[2], `/${lang}: the third quote is the wide feature`).toContain(
        '<article class="quote m-rev wide">',
      );
      expect(cards[9], `/${lang}: the tenth quote is the wide feature`).toContain(
        '<article class="quote m-rev wide">',
      );
    }
  });

  it('every language renders the channel link to the YouTube shorts, new tab with rel noopener', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the channel link renders`).toContain(
        `<a href="${CHANNEL_URL}" target="_blank" rel="noopener">${TESTIMONIALS[lang].cta}</a>`,
      );
    }
  });

  it('the section ships no video embed and no play control (#33 tracks the embeds)', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: no iframe embed`).not.toContain('<iframe');
      expect(section, `/${lang}: no youtube-nocookie embed`).not.toContain('youtube-nocookie');
      expect(section, `/${lang}: no play control`).not.toContain('video-play');
    }
  });

  it('the video rail keeps the artboard three provisional stills as previews', () => {
    const PHOTOS = [
      'provisional-testimonials-background',
      'provisional-session-small-group',
      'provisional-about-studio-placeholder',
    ];
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section.match(/<div class="video-slot">/g) ?? [], `/${lang}: three slots`).toHaveLength(3);
      for (const photo of PHOTOS) {
        expect(section, `/${lang}: the slot photo ${photo} renders`).toContain(photo);
      }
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

  it('the quotes come from the testimonials data file, languages side by side, declared as mocks', () => {
    const raw = readFileSync(join('src', 'content', 'testimonials.yaml'), 'utf8');
    expect(raw.match(/^- id:/gm), 'ten testimonial items').toHaveLength(10);
    expect(raw, 'every testimonial item declares its mocks').toMatch(/^  mocks:/m);
    for (const lang of LANGS) {
      for (const [quote, author] of TESTIMONIALS[lang].cards) {
        expect(raw, `testimonials.yaml: ${lang} quote`).toContain(quote);
        expect(raw, `testimonials.yaml: ${lang} author`).toContain(author);
      }
    }
  });
});

// Owner, 2026-12-15 / L19 / L22: below 1025px the quotes run as a horizontal
// rail, and the mobile «Casos de éxito» section is shorts first, then the
// quote strip, then the channel link. Static without script or reduced motion.
describe('mobile «Casos de éxito» (S9 (b), S10, owner L19, L22)', () => {
  let css;
  let tablet;

  beforeAll(() => {
    css = builtCss();
    tablet = mediaCss(css, (header) => header.includes('1024px'));
  });

  it('(b,c) the testimonials script sweeps the quotes horizontally below 1025px', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: the mosaic sweeps horizontally in its mobile mode`).toMatch(
        /mosaic\.style\.transform[^;\n]*translateX/,
      );
      expect(script, `/${lang}: the rail keeps its horizontal sweep`).toContain(
        "rail.style.transform = 'translateX('",
      );
    }
  });

  it('(b) the written quotes run as one horizontal rail in the fx run, pinned at the top', () => {
    expect(hasDecl(tablet, 'html.fx .mosaic', 'display', /^flex$/), 'the mosaic is a one-row flex rail').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-pin', 'position', /^sticky$/), 'the pin is sticky').toBe(true);
    expect(hasDecl(tablet, 'html.fx .testi-pin', 'height', /svh/), 'the pin is one small-viewport screen').toBe(true);
  });

  it('(a) the heading block keeps the normal section top spacing in flow', () => {
    expect(hasDecl(tablet, 'html.fx [data-testimonials]', 'padding-top', /./), 'the section keeps its top spacing').toBe(true);
  });

  it('(b,c,d) the mobile order is shorts, then quotes, then the channel link, fx and static', () => {
    const order = (selector) => Number(declValue(tablet, selector, 'order'));
    expect(order('html.fx .videos-rail'), 'the shorts lead the pinned screen').toBeLessThan(order('html.fx .testi-reel'));
    expect(order('html.fx .testi-reel'), 'the quotes strip follows the shorts').toBeLessThan(order('html.fx .channel-cta'));
    expect(order('[data-testimonials] .testi-head'), 'the heading block stays first (static)').toBeLessThan(
      order('[data-testimonials] .videos-rail'),
    );
    expect(order('[data-testimonials] .videos-rail'), 'the static shorts lead').toBeLessThan(
      order('[data-testimonials] .testi-reel'),
    );
    expect(order('[data-testimonials] .testi-reel'), 'the static quotes follow the shorts').toBeLessThan(
      order('[data-testimonials] .channel-cta'),
    );
  });

  it('(b) the stills are svh-sized 9:16 cards bounded to fit the pinned screen', () => {
    expect(
      hasDecl(tablet, 'html.fx .video-slot', 'height', /^min\(460px.*svh/),
      'the still height is bounded by the small viewport height',
    ).toBe(true);
    expect(declValue(tablet, 'html.fx .video-slot', 'width'), 'the width follows the 9:16 ratio, not a fixed size').toBe('auto');
  });

  it('(c) the strip cards size to their text: no fixed height, fx and static, and they do not stretch', () => {
    const fixedHeight = (selector) => {
      const h = declValue(tablet, selector, 'height');
      return h !== undefined && h !== 'auto';
    };
    expect(declRules(tablet, 'html.fx .quote').length, 'the fx strip card rule exists').toBeGreaterThan(0);
    expect(fixedHeight('html.fx .quote'), 'the card height is its text, never fixed').toBe(false);
    expect(declRules(tablet, '[data-testimonials] .quote').length, 'the static strip card rule exists').toBeGreaterThan(0);
    expect(fixedHeight('[data-testimonials] .quote'), 'the static card height is its text').toBe(false);
    expect(
      hasDecl(tablet, 'html.fx .mosaic', 'align-items', /^(flex-start|start)$/),
      'the cards do not stretch to the strip tallest',
    ).toBe(true);
  });
});

// S22 (owner L17, desktop only, fx run): the pinned quote mosaic has a soft top
// and bottom edge, so the quotes do not end in a hard line under the intro.
describe('desktop mosaic soft edge (S22, owner L17)', () => {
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
