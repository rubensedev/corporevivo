import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inlineScript } from '../src/scripts/inline-module.ts';
import contactoMapSource from '../src/scripts/contacto-map.mjs?raw';

// Contacto page click-to-load studio map (#56, T2, specs S1, S5): the pure
// embed URL rule of the inlined script and the location draft it serves, run
// the way the page runs them (the module body composed by inlineScript, its
// trailing export stripped).
const { mapEmbedUrl } = new Function(
  inlineScript([{ name: 'contacto-map.mjs', source: contactoMapSource }], ['return { mapEmbedUrl };']),
)();

const ADDRESS = 'Zarautz Kalea, 33, 20018 Donostia / San Sebastián, Gipuzkoa';
const EMBED_URL =
  'https://www.google.com/maps?q=Zarautz%20Kalea%2C%2033%2C%2020018%20Donostia%20%2F%20San%20Sebasti%C3%A1n%2C%20Gipuzkoa&output=embed';

describe('mapEmbedUrl', () => {
  it('builds the keyless Google Maps embed URL from the published address, with no coordinates', () => {
    const url = mapEmbedUrl(ADDRESS);
    expect(url).toBe(EMBED_URL);
    expect(url).toContain('&output=embed');
    expect(url).not.toMatch(/@-?\d|ll=-?\d|center=-?\d/);
  });

  it('encodes punctuation and accents so the address cannot break the URL', () => {
    expect(mapEmbedUrl('a&b=c / d')).toBe(
      'https://www.google.com/maps?q=a%26b%3Dc%20%2F%20d&output=embed',
    );
  });

  it('throws when the address is empty', () => {
    expect(() => mapEmbedUrl('')).toThrow();
    expect(() => mapEmbedUrl('   ')).toThrow();
  });
});

describe('contacto map script', () => {
  it('composes into a classic inline script with no export statement', () => {
    const composed = inlineScript(
      [{ name: 'contacto-map.mjs', source: contactoMapSource }],
      ['enhanceContactoMap();'],
    );
    expect(composed).not.toMatch(/^export\b/m);
    expect(() => new Function(composed)).not.toThrow();
  });
});

describe('contacto location copy map embed', () => {
  for (const lang of ['es', 'eu', 'en']) {
    it(`${lang}: map_embed is the embed URL built from the published address, not the short link`, () => {
      const raw = readFileSync(join('src', 'content', 'copy', lang, '10-location.md'), 'utf8');
      const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const scalar = (key) => fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
      expect(scalar('address')).toBe(ADDRESS);
      expect(scalar('map_embed')).toBe(mapEmbedUrl(ADDRESS));
      expect(scalar('map_embed')).not.toContain('goo.gl');
    });
  }
});
