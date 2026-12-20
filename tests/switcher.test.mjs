import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { ABOUT_SLUGS, CONTACT_SLUGS } from './helpers/landing.mjs';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Language names are written in their own language.
const LANGUAGES = [
  { code: 'es', name: 'Español' },
  { code: 'eu', name: 'Euskara' },
  { code: 'en', name: 'English' },
];

// The Contact page of each language, at its translated slug (#58, spec S1).
const CONTACT_HREFS = ['/es/contacto/', '/eu/harremana/', '/en/contact/'];
// The Sobre mí page of each language, at its translated slug (#55, spec S2).
const ABOUT_HREFS = ['/es/sobre-mi/', '/eu/niri-buruz/', '/en/about/'];

let pages;
let contactPages;
let aboutPages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGUAGES.map(({ code }) => [
      code,
      readFileSync(join(DIST, code, 'index.html'), 'utf8'),
    ]),
  );
  contactPages = Object.fromEntries(
    LANGUAGES.map(({ code }) => [
      code,
      readFileSync(join(DIST, code, CONTACT_SLUGS[code], 'index.html'), 'utf8'),
    ]),
  );
  aboutPages = Object.fromEntries(
    LANGUAGES.map(({ code }) => [
      code,
      readFileSync(join(DIST, code, ABOUT_SLUGS[code], 'index.html'), 'utf8'),
    ]),
  );
});

// Extract the <a> elements of the switcher nav from the built page. The
// switcher links are plain anchors (they work with JS disabled); the inline
// script only enhances them.
function switcherLinks(html) {
  const nav = html.match(/<nav[^>]*class="[^"]*language-switcher[^"]*"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
  return [...nav.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map((match) => ({
    attrs: match[1],
    text: match[2],
    href: match[1].match(/href="([^"]*)"/)?.[1],
    lang: match[1].match(/\slang="([^"]*)"/)?.[1],
    hreflang: match[1].match(/hreflang="([^"]*)"/)?.[1],
    dataLang: match[1].match(/data-switch-language="([^"]*)"/)?.[1],
    current: match[1].includes('aria-current="page"'),
  }));
}

describe('language switcher on every language page', () => {
  it('renders a named, accessible switcher nav', () => {
    for (const { code } of LANGUAGES) {
      expect(pages[code]).toMatch(
        /<nav[^>]*class="[^"]*language-switcher[^"]*"[^>]*aria-label="[^"]+"[^>]*>/,
      );
    }
  });

  for (const { code } of LANGUAGES) {
    it(`on /${code}/ each language links to its equivalent page in its own name`, () => {
      const links = switcherLinks(pages[code]);
      expect(links.map((link) => link.dataLang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.href)).toEqual(['/es/', '/eu/', '/en/']);
      expect(links.map((link) => link.lang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.hreflang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.text)).toEqual(['Español', 'Euskara', 'English']);
    });

    it(`on /${code}/ only the current language carries aria-current="page"`, () => {
      const links = switcherLinks(pages[code]);
      expect(links.filter((link) => link.current).map((link) => link.dataLang)).toEqual([code]);
    });
  }
});

// #58 (spec S4): on an inner page the switcher lands on the same page in the
// other language, at that language's translated slug — never on the home.
describe('language switcher on the translated Contact page', () => {
  for (const { code } of LANGUAGES) {
    it(`on /${code}/${CONTACT_SLUGS[code]}/ every language links to its own Contact slug`, () => {
      const links = switcherLinks(contactPages[code]);
      expect(links.map((link) => link.dataLang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.href)).toEqual(CONTACT_HREFS);
      expect(links.map((link) => link.lang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.text)).toEqual(['Español', 'Euskara', 'English']);
    });

    it(`on /${code}/${CONTACT_SLUGS[code]}/ only the current language carries aria-current="page"`, () => {
      const links = switcherLinks(contactPages[code]);
      expect(links.filter((link) => link.current).map((link) => link.dataLang)).toEqual([code]);
    });

    it(`on /${code}/${CONTACT_SLUGS[code]}/ no switcher link falls back to a language home`, () => {
      const links = switcherLinks(contactPages[code]);
      expect(links.map((link) => link.href)).not.toContain('/es/');
      expect(links.map((link) => link.href)).not.toContain('/eu/');
      expect(links.map((link) => link.href)).not.toContain('/en/');
    });
  }
});

// #55 (spec S2): the Sobre mí page translates its slug through the same table.
describe('language switcher on the translated Sobre mí page', () => {
  for (const { code } of LANGUAGES) {
    it(`on /${code}/${ABOUT_SLUGS[code]}/ every language links to its own Sobre mí slug`, () => {
      const links = switcherLinks(aboutPages[code]);
      expect(links.map((link) => link.dataLang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.href)).toEqual(ABOUT_HREFS);
      expect(links.map((link) => link.lang)).toEqual(['es', 'eu', 'en']);
      expect(links.map((link) => link.text)).toEqual(['Español', 'Euskara', 'English']);
    });

    it(`on /${code}/${ABOUT_SLUGS[code]}/ only the current language carries aria-current="page"`, () => {
      const links = switcherLinks(aboutPages[code]);
      expect(links.filter((link) => link.current).map((link) => link.dataLang)).toEqual([code]);
    });
  }
});
