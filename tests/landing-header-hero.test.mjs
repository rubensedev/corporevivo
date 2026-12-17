import { beforeAll, describe, expect, it } from 'vitest';
import { LANGS, LANGUAGE_PATHS, builtCss, declRules, hasDecl, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// The header shows four nav links, and each one goes to the current language's
// home: a placeholder until the dedicated pages exist.
describe('navigation to the language home, all four nav links', () => {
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

  it('the header marks the nav links as placeholders', () => {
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

  it('no nav entry points at the not-yet-built pages', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toMatch(/metodo\/|servicios\/|sobre-mi\/|contacto\//);
    }
  });
});

// The language switcher is in the mobile menu panel and in the footer, not in
// the desktop header bar.
describe('language switcher lives in the mobile menu and the footer', () => {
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

  it('the footer carries the switcher', () => {
    for (const lang of LANGS) {
      const footer = pages[lang].match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
      expect(footer, '/lang: the page has a footer').not.toBe('');
      expect(footer, '/lang: switcher in the footer').toContain('language-switcher');
    }
  });
});

// Header over the hero: transparent bar, one-ink light logo and light links
// while the hero crosses the bar. The header's inline script ships before the
// hero markup, so a call at parse time sees no #hero and the bar would stay
// opaque; the read must wait for the DOM.
describe('header over the hero', () => {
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

  // The hero photo is a third-party image used for the test build only; it must
  // be replaced before any public launch.
  it('the hero bg photo is the reference photo, full-bleed behind the bar', () => {
    for (const lang of LANGS) {
      const hero = pages[lang].match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(hero, '/lang: the hero carries the reference photo').toContain(
        'mock-hero-reference',
      );
      expect(hero).not.toContain('provisional-hero-adults-studio-stretch');
    }
  });
});

// The hero is exactly the viewport height on every screen height: svh where the
// browser knows it, vh as the fallback, and no pixel cap.
describe('hero height follows the screen', () => {
  it('the hero is the viewport height: svh where supported over a vh fallback, never capped in px', () => {
    const css = builtCss();
    expect(css, 'no capped hero height').not.toMatch(/height:min\(100svh,900px\)/);
    expect(hasDecl(css, '.hero', 'height', /^100vh$/), 'the vh fallback').toBe(true);
    expect(hasDecl(css, '.hero', 'height', /100svh/), 'svh where supported').toBe(true);
    expect(
      declRules(css, '.hero').some((d) => /900px/.test(d.get('height') ?? '')),
      'no px cap on the hero',
    ).toBe(false);
  });
});

// The logo links to #top, the hero section is the #top target, and the page
// scrolls smoothly (reduced motion turns that off in motion.css).
describe('logo returns to the top', () => {
  it('the logo links to #top and the hero section is the #top target', () => {
    for (const lang of LANGS) {
      const logo = pages[lang].match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';
      expect(logo, `/${lang}: the logo links to #top`).toContain('href="#top"');
      expect(pages[lang], `/${lang}: exactly one #top target`).toMatch(
        /<section class="hero" id="top"/,
      );
      expect(pages[lang].match(/id="top"/g) ?? [], `/${lang}: one id="top"`).toHaveLength(1);
    }
  });

  it('the page scrolls smoothly by default', () => {
    expect(hasDecl(builtCss(), 'html', 'scroll-behavior', /^smooth$/)).toBe(true);
  });
});
