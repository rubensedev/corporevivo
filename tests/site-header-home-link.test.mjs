import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { CONTACT_SLUGS, DIST, LANGS, contactFile, menuOf } from './helpers/landing.mjs';

// Spec S14 of odd/tasks/contacto-page.md (owner L13): every page except the
// home shows a Home link in the header (desktop bar and mobile menu) pointing
// at that language's home; the home itself hides it because the logo scrolls
// to the top of the page (spec S20). The header links keep the current
// language.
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
    LANGS.map((lang) => [lang, readFileSync(contactFile(lang), 'utf8')]),
  );
});

describe('Home link in the header on inner pages (spec S14)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/${CONTACT_SLUGS[lang]}/: the desktop nav shows Home first in the left group, then Método`, () => {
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

    it(`/${lang}/${CONTACT_SLUGS[lang]}/: the mobile menu shows Home first and links to that language's home`, () => {
      const list = menuList(contactPages[lang]);
      const home = anchor(HOME_LINK[lang], lang);
      expect(list, `/${lang}: menu list holds the Home link`).toContain(`<li>${home}</li>`);
      expect(
        list.replace(/^<ul[^>]*>/, '').startsWith(`<li>${home}</li>`),
        `/${lang}: Home is the first menu item`,
      ).toBe(true);
      expect(menuOf(contactPages[lang]), `/${lang}: Home is in the mobile menu`).toContain(home);
    });

    it(`/${lang}/${CONTACT_SLUGS[lang]}/: the Home link is the header's way home, not the logo`, () => {
      const logo = headerOf(contactPages[lang]).match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';
      expect(logo, `/${lang}: the logo does not navigate home on an inner page`).not.toContain(
        `href="/${lang}/"`,
      );
      expect(desktopBar(contactPages[lang]), `/${lang}: the Home link is the way home`).toContain(
        anchor(HOME_LINK[lang], lang),
      );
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

// Spec S20 (owner L17, verbatim: "Header: the logo always scroll to the top of
// the current page, only on inner pages display Home on the header to go to
// home"), superseding S18: the logo links `#top` on the home and on inner
// pages, so every page carries a `#top` target of its own; the Home link
// (spec S14) is the only header way to the language home. The home keeps
// `aria-current="page"` on the logo, an inner page carries none.
const logoTag = (html) => headerOf(html).match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';
const topTargets = (html) => html.match(/id="top"/g) ?? [];

describe('Header logo link (spec S20)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/${CONTACT_SLUGS[lang]}/: the logo scrolls to the top of this page through its #top target`, () => {
      const html = contactPages[lang];
      const logo = logoTag(html);
      expect(logo, `/${lang}: the inner-page logo links #top`).toContain('href="#top"');
      expect(logo, `/${lang}: the inner-page logo is not marked as the current page`).not.toContain(
        'aria-current',
      );
      expect(topTargets(html), `/${lang}: the Contacto page carries one #top target`).toHaveLength(1);
      // The target sits above every section of the page, so the click scrolls to
      // the very top of the document and not to a block halfway down.
      const target = html.search(/id="top"/);
      const firstSection = html.search(/<section\b/);
      expect(firstSection, `/${lang}: the page renders sections`).toBeGreaterThan(-1);
      expect(
        target,
        `/${lang}: the #top target comes before the first section of the page`,
      ).toBeLessThan(firstSection);
    });

    it(`/${lang}/${CONTACT_SLUGS[lang]}/: the skip link and the FAQ anchor stay intact`, () => {
      const html = contactPages[lang];
      expect(html, `/${lang}: the skip link still points at the main content`).toContain(
        'href="#contenido"',
      );
      expect(html, `/${lang}: the main content keeps its id`).toContain('id="contenido"');
      expect(html, `/${lang}: the FAQ section keeps its #preguntas anchor`).toContain(
        'id="preguntas"',
      );
    });

    it(`/${lang}/ (home): the logo keeps #top, aria-current="page" and the hero's #top target`, () => {
      const home = readFileSync(join(DIST, lang, 'index.html'), 'utf8');
      const logo = logoTag(home);
      expect(logo, `/${lang}: the home logo keeps the #top anchor`).toContain('href="#top"');
      expect(logo, `/${lang}: the home logo is the current page`).toContain('aria-current="page"');
      expect(topTargets(home), `/${lang}: the home carries its one #top target`).toHaveLength(1);
      expect(home, `/${lang}: the home's hero is the #top target`).toContain(
        '<section class="hero" id="top"',
      );
    });
  }
});
