import { describe, expect, it } from 'vitest';
import {
  MANUAL_CHOICE_KEY,
  choiceEntry,
  pickRedirectPath,
  resolveLanguage,
  switchHref,
  switchPath,
} from '../src/i18n/language.mjs';

// Fallback table of issue #8 (spec S7, ADR 0002): one row per case the
// acceptance criteria name, plus missing input. Input is an ordered list of
// device language tags, in navigator.languages / Accept-Language order.
describe('language fallback table (issue #8 spec S7)', () => {
  const table = [
    { input: ['eu'], expected: 'eu' },
    { input: ['eu-ES'], expected: 'eu' },
    { input: ['es-ES'], expected: 'es' },
    { input: ['ca'], expected: 'es' },
    { input: ['gl'], expected: 'es' },
    { input: ['fr'], expected: 'en' },
    { input: ['de'], expected: 'en' },
    { input: ['en-GB'], expected: 'en' },
    { input: [], expected: 'es' }, // empty header → es (spec S4)
  ];

  for (const { input, expected } of table) {
    it(`resolves ${JSON.stringify(input)} to ${expected}`, () => {
      expect(resolveLanguage(input)).toBe(expected);
    });
  }

  it('resolves missing input to es (spec S4)', () => {
    expect(resolveLanguage(undefined)).toBe('es');
    expect(resolveLanguage(null)).toBe('es');
  });

  it('resolves a preference-ordered list on its first supported tag', () => {
    expect(resolveLanguage(['es-ES', 'eu'])).toBe('es');
    expect(resolveLanguage(['fr', 'ca'])).toBe('es');
    expect(resolveLanguage(['en-GB', 'eu-ES'])).toBe('eu');
  });
});

// The root `/` redirect (T1): a remembered manual choice (the localStorage key
// T2's switcher writes) always wins over device detection.
describe('root redirect choice', () => {
  it('a remembered manual choice wins over detection', () => {
    expect(pickRedirectPath({ manualChoice: 'eu', languages: ['es-ES'] })).toBe('/eu/');
    expect(pickRedirectPath({ manualChoice: 'en', languages: ['es-ES'] })).toBe('/en/');
  });

  it('without a manual choice, detection decides', () => {
    expect(pickRedirectPath({ manualChoice: null, languages: ['eu-ES'] })).toBe('/eu/');
    expect(pickRedirectPath({ manualChoice: null, languages: [] })).toBe('/es/');
  });

  it('an invalid remembered choice falls back to detection', () => {
    expect(pickRedirectPath({ manualChoice: 'fr', languages: ['es-ES'] })).toBe('/es/');
  });

  it('defines the manual-choice localStorage key', () => {
    expect(MANUAL_CHOICE_KEY).toBe('corporevivo:language');
  });

  it('stores the choice under the shared key with the chosen language code', () => {
    expect(choiceEntry('eu')).toEqual({ key: 'corporevivo:language', value: 'eu' });
    expect(choiceEntry('es')).toEqual({ key: MANUAL_CHOICE_KEY, value: 'es' });
    expect(choiceEntry('en')).toEqual({ key: MANUAL_CHOICE_KEY, value: 'en' });
  });

  it('refuses to store an unsupported language', () => {
    expect(choiceEntry('fr')).toBeNull();
  });
});

// The switcher's path mapping (spec S5): the equivalent page of the current
// path in the target language. The language is the first path segment, and
// inner pages keep the same slug in every language, so only that segment
// changes and future inner pages keep working without changes here.
describe('switcher path mapping', () => {
  it('maps the language home pages', () => {
    expect(switchPath({ path: '/es/', targetLang: 'eu' })).toBe('/eu/');
    expect(switchPath({ path: '/es/', targetLang: 'en' })).toBe('/en/');
    expect(switchPath({ path: '/eu/', targetLang: 'es' })).toBe('/es/');
    expect(switchPath({ path: '/en/', targetLang: 'eu' })).toBe('/eu/');
  });

  it('keeps the slug of inner pages', () => {
    expect(switchPath({ path: '/es/secciones/ritual/', targetLang: 'eu' })).toBe(
      '/eu/secciones/ritual/',
    );
    expect(switchPath({ path: '/en/sections/ritual', targetLang: 'es' })).toBe('/es/sections/ritual');
  });

  it('rejects paths outside the language routes', () => {
    expect(switchPath({ path: '/', targetLang: 'eu' })).toBeNull();
    expect(switchPath({ path: '/about/', targetLang: 'eu' })).toBeNull();
  });

  it('rejects an unsupported target language', () => {
    expect(switchPath({ path: '/es/', targetLang: 'fr' })).toBeNull();
  });
});

// Switching keeps the same section (spec S5): the link carries the current
// section anchor; without a hash it stays the plain equivalent link.
describe('switcher links keep the section', () => {
  it('appends the section anchor to the equivalent path', () => {
    expect(switchHref({ path: '/es/', targetLang: 'eu', hash: 'intro' })).toBe('/eu/#intro');
    expect(switchHref({ path: '/es/secciones/ritual/', targetLang: 'en', hash: 'horario' })).toBe(
      '/en/secciones/ritual/#horario',
    );
  });

  it('returns the plain equivalent link without a section', () => {
    expect(switchHref({ path: '/es/', targetLang: 'eu', hash: '' })).toBe('/eu/');
    expect(switchHref({ path: '/es/', targetLang: 'eu' })).toBe('/eu/');
  });

  it('propagates an unmappable path', () => {
    expect(switchHref({ path: '/', targetLang: 'eu', hash: 'intro' })).toBeNull();
  });
});
