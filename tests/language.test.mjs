import { describe, expect, it } from 'vitest';
import {
  MANUAL_CHOICE_KEY,
  pickRedirectPath,
  resolveLanguage,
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
});
