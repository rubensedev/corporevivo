import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const LANGS = ['es', 'eu', 'en'];
const LANGUAGE_PATHS = { es: '/es/', eu: '/eu/', en: '/en/' };

// The booking CTA is a placeholder until the real TidyCal URL exists (#16):
// every built CTA links to the current language's home in a new tab. The
// TidyCal URL must not ship until #16 lands (docs/knowledge/site-copy.md).
const TIDYCAL = 'tidycal.com';

// Minimal frontmatter reader for the copy drafts (no YAML dependency): the
// tests read the same source the pages render, so a copy change cannot
// silently break the pages the tests pin.
function copyFile(lang, name) {
  const raw = readFileSync(
    join('src', 'content', 'copy', lang, `${name}.md`),
    'utf8',
  );
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const scalar = (key) =>
    fm.match(new RegExp(`^\\s*${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  const list = (key) =>
    [...fm.matchAll(new RegExp(`^  - "(.*?)"\\s*$`, 'gm'))].map((m) => m[1]);
  return {
    raw,
    title: scalar('title'),
    subtitle: scalar('subtitle'),
    ctaLabel: scalar('label'),
    ctaHref: scalar('href'),
    anchor: scalar('anchor'),
  };
}

let pages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(join(DIST, lang, 'index.html'), 'utf8')]),
  );
});

// All anchor hrefs (in-page `#…` links) of an element with the given tag.
function anchorHrefs(html, tag = 'a') {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*href="#([^"]*)"`, 'g'))].map(
    (m) => m[1],
  );
}

describe('home sections from the copy drafts, per language (spec S6)', () => {
  for (const lang of LANGS) {
    it(`/es/, /eu/ and /en/: /${lang}/ renders hero, who-it-is-for and approach`, () => {
      const hero = copyFile(lang, '01-hero');
      const who = copyFile(lang, '02-who-it-is-for');
      const approach = copyFile(lang, '03-approach');

      expect(pages[lang]).toContain(`<h1 id="hero-title">${hero.title}</h1>`);
      expect(pages[lang]).toContain(`<h2 id="who-title">${who.title}</h2>`);
      expect(pages[lang]).toContain(`<h2 id="approach-title">${approach.title}</h2>`);
      // One section per source file, ids coming from the copy anchors.
      expect(pages[lang]).toContain(`id="${who.anchor}"`);
      expect(pages[lang]).toContain(`id="${approach.anchor}"`);
    });
  }
});

describe('in-page anchor integrity', () => {
  it('every remaining in-page anchor link lands on an existing id in the same page', () => {
    for (const lang of LANGS) {
      const ids = new Set(
        [...pages[lang].matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
      );
      const hashes = [...new Set(anchorHrefs(pages[lang]))];
      expect(hashes.length, 'the page carries in-page anchor links').toBeGreaterThan(0);
      for (const hash of hashes) {
        expect(
          ids.has(hash),
          `/lang page: link to #${hash} must point to an existing id`,
        ).toBe(true);
      }
    }
  });
});

// The navigation rework (2026-12-14 owner decision, spec S3 of
// odd/tasks/landing-header-hero.md): the header shows all four artboard
// links and every one redirects to the current language's home — a
// placeholder until the dedicated pages exist (#13–#15).
describe('navigation to the language home, all four artboard links (spec S3)', () => {
  const NAV = {
    es: ['Método', 'Servicios', 'Sobre mí', 'Contacto'],
    eu: ['Metodoa', 'Zerbitzuak', 'Niri buruz', 'Kontaktua'],
    en: ['Method', 'Services', 'About me', 'Contact'],
  };

  // Desktop bar minus the mobile-menu panel: the panel lives inside the
  // header element too, so it must not leak switcher entries into the bar.
  function desktopBar(html) {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    return header.replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
  }

  function menuPanel(html) {
    return html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
  }

  it('the desktop header bar shows the four links, each to the current language home', () => {
    for (const lang of LANGS) {
      const bar = desktopBar(pages[lang]);
      for (const label of NAV[lang]) {
        const link = bar.match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1];
        expect(link, `/lang: nav link ${label} renders`).toBeTruthy();
        expect(link, `/lang: ${label} links to the language home`).toContain(
          `href="${LANGUAGE_PATHS[lang]}"`,
        );
        expect(link, `/lang: ${label} is not an in-page anchor`).not.toContain(
          'href="#',
        );
      }
    }
  });

  it('the desktop bar marks the links as placeholders for #13–#15', () => {
    for (const lang of LANGS) {
      const header = pages[lang].match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
      expect(header).toContain('#13–#15');
    }
  });

  it('the mobile menu shows the same four links to the language home', () => {
    for (const lang of LANGS) {
      const panel = menuPanel(pages[lang]);
      for (const label of NAV[lang]) {
        const link = panel.match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1];
        expect(link, `/lang: menu link ${label} renders`).toBeTruthy();
        expect(link, `/lang: ${label} links to the language home`).toContain(
          `href="${LANGUAGE_PATHS[lang]}"`,
        );
      }
    }
  });

  it('no nav entry points at the not-yet-built pages of #13–#15', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toMatch(/metodo\/|servicios\/|sobre-mi\/|contacto\//);
    }
  });
});

// Language switcher placement (2026-12-14 owner decision, spec S6):
// removed from the desktop header bar, kept in the mobile menu panel and
// in a minimal footer (the full footer is #15).
describe('language switcher lives in the mobile menu and the footer (spec S6)', () => {
  it('the desktop header bar carries no language switcher', () => {
    for (const lang of LANGS) {
      const header = pages[lang].match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
      const bar = header.replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
      expect(bar).not.toContain('language-switcher');
    }
  });

  it('the mobile menu panel carries the switcher', () => {
    for (const lang of LANGS) {
      const panel = pages[lang].match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(panel, '/lang: switcher in the mobile menu').toContain('language-switcher');
    }
  });

  it('a minimal footer carries the switcher', () => {
    for (const lang of LANGS) {
      const footer = pages[lang].match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
      expect(footer, '/lang: the page has a footer').not.toBe('');
      expect(footer, '/lang: switcher in the footer').toContain('language-switcher');
    }
  });
});

// Hero subtitle (owner request, spec S8): the short "space" line replaces
// the long first subtitle in every language; eu stays a draft pending
// native review (its file keeps review: pending-native).
describe('hero subtitle, short space line (spec S8)', () => {
  const SUBTITLES = {
    es: 'Un espacio donde el movimiento, la fuerza y la conciencia se unen para que te muevas mejor.',
    en: 'A space where movement, strength and awareness come together to help you move better.',
    eu: 'Mugimendua, indarra eta kontzientzia elkartzen diren espazioa, hobeto mugi zaitezen.',
  };

  it('01-hero.md carries the exact subtitle string', () => {
    for (const lang of LANGS) {
      expect(copyFile(lang, '01-hero').subtitle).toBe(SUBTITLES[lang]);
    }
  });

  it('the hero renders the subtitle as its lead', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).toContain(`<p class="lead">${SUBTITLES[lang]}</p>`);
    }
  });

  it('subtitle is not a mock value (not listed in the mocks: key)', () => {
    for (const lang of LANGS) {
      const mocks = copyFile(lang, '01-hero').raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '';
      expect(mocks).not.toContain('subtitle');
    }
  });
});

// Who it is for closing line (owner request, spec S9 of
// odd/tasks/landing-header-hero.md, 2026-12-14): the closing body paragraph
// is retired from the copy drafts and the closing-line slot under the rule
// shows the not_for text — exactly once per section, in every language.
describe('who-it-is-for closing line is the not_for text (spec S9)', () => {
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

// Header over the hero (spec S7): transparent bar, one-ink light logo and
// light links while the hero crosses the bar. The header's inline script
// ships inside the header element, before the hero markup — a call at
// parse time sees no #hero and the bar would stay opaque for ever
// (the owner's white-bar screenshot); the read must wait for the DOM.
describe('header over the hero (spec S7)', () => {
  it('the header script reads the hero only after the DOM is complete', () => {
    for (const lang of LANGS) {
      const script = pages[lang].match(
        /<script>[\s\S]*?IntersectionObserver[\s\S]*?<\/script>/,
      )?.[0];
      expect(script, '/lang: the header behaviour script ships').toBeTruthy();
      expect(script, '/lang: hero detection waits for the DOM').toContain(
        'DOMContentLoaded',
      );
    }
  });

  // Hero photo (owner decision, 2026-12-14, superseding "keep the licensed
  // stock photo"): the artboard's own reference photo, a third-party
  // unlicensed image for the test build only — it must be replaced before
  // any public launch.
  it('the hero bg photo is the artboard reference photo, full-bleed behind the bar', () => {
    for (const lang of LANGS) {
      const hero = pages[lang].match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(hero, '/lang: the hero carries the artboard reference photo').toContain(
        'mock-hero-reference',
      );
      expect(hero).not.toContain('provisional-hero-adults-studio-stretch');
    }
  });
});

describe('booking CTA is a home-link placeholder, new tab (spec S4)', () => {
  for (const lang of LANGS) {
    it(`on /${lang}/ the hero CTA links to the language home, target=_blank, rel=noopener`, () => {
      const hero = copyFile(lang, '01-hero');
      expect(hero.ctaHref, 'the copy keeps the placeholder href').toBe(LANGUAGE_PATHS[lang]);

      const cta = pages[lang].match(
        new RegExp(`<a\\b([^>]*)>[^<]*${hero.ctaLabel}`),
      )?.[1];
      expect(cta, 'the hero renders the booking CTA').toBeTruthy();
      expect(cta).toContain(`href="${LANGUAGE_PATHS[lang]}"`);
      expect(cta).toContain('target="_blank"');
      expect(cta).toContain('rel="noopener"');
      expect(cta).not.toContain(TIDYCAL);
    });
  }

  it('no built link points at the TidyCal URL before #16 exists', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toContain(TIDYCAL);
    }
  });
});

describe('light theme only (spec S5)', () => {
  it('the pages ship no theme switch and no dark-theme markup', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toMatch(/name="tema|cv-theme|data-theme="dark"/);
      expect(pages[lang]).not.toMatch(/theme-switch/);
    }
  });

  // Automatic dark mode is deferred to #9: until then the site renders light
  // even on dark-preference devices, so no built CSS may swap the tokens.
  it('the built CSS contains no automatic dark-mode rule', () => {
    const cssFiles = readdirSync(DIST, { recursive: true }).filter((f) =>
      f.endsWith('.css'),
    );
    expect(cssFiles.length, 'the build emits CSS files').toBeGreaterThan(0);
    for (const file of cssFiles) {
      expect(
        readFileSync(join(DIST, file), 'utf8'),
        `${file} must not switch tokens on prefers-color-scheme: dark`,
      ).not.toMatch(/prefers-color-scheme\s*:\s*dark/);
    }
  });
});
