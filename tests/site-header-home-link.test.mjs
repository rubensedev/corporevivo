import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIST, LANGS, menuOf } from './helpers/landing.mjs';

// Spec S14 of odd/tasks/contacto-page.md (owner L13): every page except the
// home shows a Home link in the header (desktop bar and mobile menu) pointing
// at that language's home; the home itself hides it because the logo links
// home. The header links keep the current language.
const HOME_LINK = { es: 'Inicio', eu: 'Hasiera', en: 'Home' };
const APPROACH_LINK = { es: 'Método', eu: 'Metodoa', en: 'Method' };

const headerOf = (html) => html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
const desktopBar = (html) => headerOf(html).replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
const startGroup = (html) =>
  desktopBar(html).match(/<ul class="site-nav-group site-nav-group--start">[\s\S]*?<\/ul>/)?.[0] ?? '';
const menuList = (html) => menuOf(html).match(/<ul class="menu-list">[\s\S]*?<\/ul>/)?.[0] ?? '';
const anchor = (text, lang) => `<a href="/${lang}/">${text}</a>`;

let contactPages;

beforeAll(() => {
  contactPages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(join(DIST, lang, 'contacto', 'index.html'), 'utf8')]),
  );
});

describe('Home link in the header on inner pages (spec S14)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/contacto/: the desktop nav shows Home first in the left group, then Método`, () => {
      const bar = desktopBar(contactPages[lang]);
      const group = startGroup(contactPages[lang]);
      const home = anchor(HOME_LINK[lang], lang);
      expect(group, `/${lang}: left group holds the Home link`).toContain(home);
      expect(group, `/${lang}: left group holds the approach link`).toContain(
        anchor(APPROACH_LINK[lang], lang),
      );
      expect(group.indexOf(home), `/${lang}: Home comes before Método`).toBeLessThan(
        group.indexOf(anchor(APPROACH_LINK[lang], lang)),
      );
      expect(
        group.replace(/^<ul[^>]*>/, '').startsWith(`<li>${home}</li>`),
        `/${lang}: Home is the first item`,
      ).toBe(true);
      expect(bar, `/${lang}: desktop bar carries the Home link`).toContain(home);
    });

    it(`/${lang}/contacto/: the mobile menu shows Home first and links to that language's home`, () => {
      const list = menuList(contactPages[lang]);
      const home = anchor(HOME_LINK[lang], lang);
      expect(list, `/${lang}: menu list holds the Home link`).toContain(`<li>${home}</li>`);
      expect(
        list.replace(/^<ul[^>]*>/, '').startsWith(`<li>${home}</li>`),
        `/${lang}: Home is the first menu item`,
      ).toBe(true);
      expect(menuOf(contactPages[lang]), `/${lang}: Home is in the mobile menu`).toContain(home);
    });

    it(`/${lang}/contacto/: the logo still links to that language's home`, () => {
      const logo = headerOf(contactPages[lang]).match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';
      expect(logo, `/${lang}: the logo links home on an inner page`).toContain(`href="/${lang}/"`);
    });

    it(`/${lang}/ (home): the header does not show the Home link`, () => {
      const home = readFileSync(join(DIST, lang, 'index.html'), 'utf8');
      const homeLink = anchor(HOME_LINK[lang], lang);
      expect(desktopBar(home), `/${lang}: no Home link in the desktop bar`).not.toContain(homeLink);
      expect(menuOf(home), `/${lang}: no Home link in the mobile menu`).not.toContain(homeLink);
      // The four existing links stay untouched.
      expect(desktopBar(home)).toContain(anchor(APPROACH_LINK[lang], lang));
      expect(menuOf(home)).toContain(anchor(APPROACH_LINK[lang], lang));
    });
  }

  it('the root page has no header, so it carries no header Home link', () => {
    const root = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(root).not.toContain('<header');
    expect(root).not.toContain('site-nav-group');
    expect(root).not.toContain('mobile-menu');
  });
});

// Spec S18 (owner L15, verbatim: "If I click on header logo just go to top"):
// on an inner page the header logo navigates to the language home; on the
// homes it keeps scrolling to the top through the hero's `#top` anchor. The
// old markup put `href="#top"` on every page, which only scrolls to the top of
// the page the visitor is already on (there is no `#top` element on Contacto).
const logoTag = (html) => headerOf(html).match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';

describe('Header logo link (spec S18)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/contacto/: the logo navigates to /${lang}/ and no header link points at #top`, () => {
      const html = contactPages[lang];
      const logo = logoTag(html);
      expect(logo, `/${lang}: the inner-page logo links the language home`).toContain(
        `href="/${lang}/"`,
      );
      expect(logo, `/${lang}: the inner-page logo is not marked as the current page`).not.toContain(
        'aria-current',
      );
      expect(headerOf(html), `/${lang}: no header anchor on the inner page is #top`).not.toContain(
        'href="#top"',
      );
    });

    it(`/${lang}/ (home): the logo still scrolls to the top of the home`, () => {
      const home = readFileSync(join(DIST, lang, 'index.html'), 'utf8');
      const logo = logoTag(home);
      expect(logo, `/${lang}: the home logo keeps the #top anchor`).toContain('href="#top"');
      expect(logo, `/${lang}: the home logo is the current page`).toContain('aria-current="page"');
      expect(home, `/${lang}: the home carries the #top element the logo points at`).toContain(
        'id="top"',
      );
    });
  }
});
