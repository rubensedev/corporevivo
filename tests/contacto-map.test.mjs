import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mapEmbedUrl } from '../src/scripts/contacto-map.mjs';

// Contacto page default-loaded studio map (#56, specs S9, S12): the keyless
// embed URL rule, built from the Google place name plus the already-published
// street and district (no coordinates), and the location drafts it serves.
const PLACE = 'CORPOREVIVO';
const STREET = 'Zarautz Kalea';
const DISTRICT = 'Antiguo–Benta Berri, Donostia / San Sebastián';
const QUERY = `${PLACE} ${STREET} ${DISTRICT}`;
const EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(QUERY)}&output=embed`;
const MAPS_URL = 'https://maps.app.goo.gl/7YbRJiiqREWFkVAf8';

describe('mapEmbedUrl', () => {
  it('builds the keyless Google Maps embed URL from the place name and published street/district, with no coordinates', () => {
    const url = mapEmbedUrl(QUERY);
    expect(url).toBe(EMBED_URL);
    expect(url).toContain('CORPOREVIVO');
    expect(url).toContain('&output=embed');
    expect(url).not.toMatch(/@-?\d|ll=-?\d|center=-?\d|43\.3|-2\.00/);
  });

  it('encodes punctuation and accents so the query cannot break the URL', () => {
    expect(mapEmbedUrl('a&b=c / d')).toBe(
      'https://www.google.com/maps?q=a%26b%3Dc%20%2F%20d&output=embed',
    );
  });

  it('throws when the query is empty', () => {
    expect(() => mapEmbedUrl('')).toThrow();
    expect(() => mapEmbedUrl('   ')).toThrow();
  });
});

describe('contacto location copy map fields', () => {
  for (const lang of ['es', 'eu', 'en']) {
    const raw = readFileSync(join('src', 'content', 'copy', lang, '10-location.md'), 'utf8');
    const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const scalar = (key) => fm.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];

    it(`${lang}: map_embed is the default-loaded embed URL built from place name, street and district`, () => {
      expect(scalar('street')).toBe(STREET);
      expect(scalar('district')).toBe(DISTRICT);
      expect(scalar('map_embed')).toBe(mapEmbedUrl(QUERY));
      expect(scalar('map_embed')).not.toContain('goo.gl');
    });

    it(`${lang}: the Maps link is the owner's location link`, () => {
      expect(scalar('maps_url')).toBe(MAPS_URL);
    });

    it(`${lang}: no click-to-load leftovers remain in the draft`, () => {
      expect(raw).not.toContain('map_load:');
    });
  }
});
