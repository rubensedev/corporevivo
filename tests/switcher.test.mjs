import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Language names are written in their own language (spec S5).
const LANGUAGES = [
  { code: 'es', name: 'Español' },
  { code: 'eu', name: 'Euskara' },
  { code: 'en', name: 'English' },
];

let pages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGUAGES.map(({ code }) => [
      code,
      readFileSync(join(DIST, code, 'index.html'), 'utf8'),
    ]),
  );
});

// Extract the <a> elements of the switcher nav from the built page. The
// switcher links are plain anchors (they work with JS disabled); the inline
// script of decision D1 only enhances them.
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

describe('language switcher on every language page (spec S5)', () => {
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
