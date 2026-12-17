import { describe, expect, it } from 'vitest';
import { letterDistance, nameLetters, revealPhase } from '../src/scripts/footer-logo.mjs';

// The footer logo reveal's pure parts. The row arms at half visible and resets
// only below 15 % visible, so the state holds in between.
describe('revealPhase', () => {
  it('a row at least half visible is "in"', () => {
    expect(revealPhase(0.5)).toBe('in');
    expect(revealPhase(1)).toBe('in');
  });

  it('a row below 15 % visible is "out"', () => {
    expect(revealPhase(0.14)).toBe('out');
    expect(revealPhase(0)).toBe('out');
  });

  it('between 15 % and 50 % visible the state holds (null)', () => {
    expect(revealPhase(0.15)).toBeNull();
    expect(revealPhase(0.3)).toBeNull();
    expect(revealPhase(0.49)).toBeNull();
  });
});

// The name is "CorporeVivo": 11 letters, the centre letter is index 5.
describe('letterDistance', () => {
  it('is 0 at the centre letter and 1 at the outermost letters', () => {
    expect(letterDistance({ index: 5, count: 11 })).toBe('0.000');
    expect(letterDistance({ index: 0, count: 11 })).toBe('1.000');
    expect(letterDistance({ index: 10, count: 11 })).toBe('1.000');
  });

  it('grows linearly with the distance to the centre', () => {
    expect(letterDistance({ index: 3, count: 11 })).toBe('0.400');
    expect(letterDistance({ index: 8, count: 11 })).toBe('0.600');
  });

  it('a single letter sits at the centre and reads as the plain value 0', () => {
    expect(letterDistance({ index: 0, count: 1 })).toBe('0');
  });
});

describe('nameLetters', () => {
  it('trims the text and returns one entry per character', () => {
    expect(nameLetters('  CorporeVivo \n')).toEqual(['C', 'o', 'r', 'p', 'o', 'r', 'e', 'V', 'i', 'v', 'o']);
  });

  it('an empty or blank name has no letters', () => {
    expect(nameLetters('')).toEqual([]);
    expect(nameLetters('   ')).toEqual([]);
  });
});
