import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DIST,
  LANGS,
  aboutFile,
  builtCss,
  contactFile,
  declValue,
  hasDecl,
} from './helpers/landing.mjs';

// Owner polish (T2): on every page except the language homes the header is
// always the solid opaque bar, at every width, scroll position and theme; only
// the language homes keep the transparent-over-hero behaviour. The decision is
// keyed off the existing isHome prop: inner pages render `nav--solid` and the
// header script skips the over-hero observer there.

const headerTag = (html) => html.match(/<header\b[^>]*>/)?.[0] ?? '';
const headerScript = (html) =>
  [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
    .find((script) => script.includes('enhanceSiteHeader')) ?? '';

describe('solid header on inner pages, transparent over the hero only on the home', () => {
  for (const lang of LANGS) {
    it(`/${lang}/contacto/ and /${lang}/sobre-mi/: the header renders in its solid state`, () => {
      for (const file of [contactFile(lang), aboutFile(lang)]) {
        const html = readFileSync(file, 'utf8');
        const tag = headerTag(html);
        expect(tag, `${file}: a header element`).not.toBe('');
        expect(tag, `${file}: header carries the solid class`).toMatch(/class="[^"]*\bnav--solid\b/);
        expect(headerScript(html), `${file}: script keys the over-hero state off the solid class`).toContain(
          'nav--solid',
        );
      }
    });

    it(`/${lang}/ (home): the header does not render in the solid state and keeps the over-hero behaviour`, () => {
      const html = readFileSync(join(DIST, lang, 'index.html'), 'utf8');
      const tag = headerTag(html);
      expect(tag, `/${lang}/: a header element`).not.toBe('');
      expect(tag, `/${lang}/: no solid class on the home`).not.toMatch(/class="[^"]*\bnav--solid\b/);
      expect(tag, `/${lang}/: base nav class kept`).toMatch(/class="[^"]*\bnav\b/);
      expect(html, `/${lang}/: hero still the #top target`).toMatch(/<section class="hero" id="top"/);
    });
  }

  it('the solid class keeps the opaque bar with its border in CSS, while nav--hero stays available for the home', () => {
    const css = builtCss();
    expect(
      declValue(css, '.nav.nav--solid', 'background-color'),
      'solid bar takes the opaque background token',
    ).toBe('var(--bi-background)');
    expect(
      declValue(css, '.nav.nav--solid', 'border-bottom-color'),
      'solid bar keeps its border',
    ).toBe('var(--bi-border)');
    expect(
      hasDecl(css, '.nav.nav--solid::before', 'opacity', /^0$/) ||
        hasDecl(css, '.nav.nav--solid:before', 'opacity', /^0$/),
      'no hero veil over the solid bar',
    ).toBe(true);
    expect(
      declValue(css, '.nav.nav--hero', 'background-color'),
      'the home keeps the transparent-over-hero bar',
    ).toMatch(/^(transparent|#0000)$/);
  });
});
