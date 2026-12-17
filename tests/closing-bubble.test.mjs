import { describe, expect, it } from 'vitest';
import { inlineScript } from '../src/scripts/inline-module.ts';
import closingBubbleSource from '../src/scripts/closing-bubble.mjs?raw';
import scrollProgressSource from '../src/scripts/scroll-progress.mjs?raw';

// The closing scroll's pure parts, run the way the page runs them: the shared helper
// first, then the module, composed by inlineScript, so clamp01 and runProgress
// resolve as they do in the browser.
const { bubbleY, closingProgress, hexToRgb, lerpColor } = new Function(
  inlineScript(
    [
      { name: 'scroll-progress.mjs', source: scrollProgressSource },
      { name: 'closing-bubble.mjs', source: closingBubbleSource },
    ],
    ['return { bubbleY, closingProgress, hexToRgb, lerpColor };'],
  ),
)();

describe('closingProgress', () => {
  // An 800 px viewport over a 1700 px section: the pinned run is 900 px.
  const at = (sectionTop) =>
    closingProgress({ sectionTop, sectionHeight: 1700, viewportHeight: 800 });

  it('is 0 while the section top is still below the viewport top', () => {
    expect(at(0)).toBe(0);
    expect(at(100)).toBe(0);
  });

  it('grows linearly over the run and is 1 once the run is over', () => {
    expect(at(-450)).toBe(0.5);
    expect(at(-900)).toBe(1);
    expect(at(-2000)).toBe(1);
  });

  it('is 0 when the section is no taller than the viewport (no run)', () => {
    expect(closingProgress({ sectionTop: -300, sectionHeight: 800, viewportHeight: 800 })).toBe(0);
  });
});

// The bubble sits below the bottom edge at rest, reaches the centre line at the
// peak (0.4 to 0.55) and drops back below it on the retreat (0.55 to 0.95).
describe('bubbleY', () => {
  // 390×844: the fade radius is 110 % of the larger side, 928.4 px, so the rest
  // position is 844 + 928.4 = 1772.4 px and the centre line is 422 px.
  const phone = (progress) => bubbleY({ progress, innerWidth: 390, innerHeight: 844 });

  it('rests below the bottom edge before the bubble grows', () => {
    expect(phone(0)).toBeCloseTo(1772.4, 1);
  });

  it('is on the centre line at the peak', () => {
    expect(phone(0.4)).toBeCloseTo(422, 1);
    expect(phone(0.5)).toBeCloseTo(422, 1);
    expect(phone(0.55)).toBeCloseTo(422, 1);
  });

  it('is halfway while it grows, at progress 0.2', () => {
    expect(phone(0.2)).toBeCloseTo(1097.2, 1);
  });

  it('is back below the bottom edge at the end of the run', () => {
    expect(phone(1)).toBeCloseTo(1772.4, 1);
  });

  it('takes the larger viewport side for the radius (a landscape desktop)', () => {
    expect(bubbleY({ progress: 0, innerWidth: 1440, innerHeight: 900 })).toBeCloseTo(2484, 1);
  });
});

describe('hexToRgb', () => {
  it('reads a six-digit hex colour, in either case', () => {
    expect(hexToRgb('#ef7c13')).toEqual([239, 124, 19]);
    expect(hexToRgb('#EF7C13')).toEqual([239, 124, 19]);
  });

  it('reads anything else as black, as the token reader always has', () => {
    expect(hexToRgb('')).toEqual([0, 0, 0]);
    expect(hexToRgb('rgb(1, 2, 3)')).toEqual([0, 0, 0]);
    expect(hexToRgb('#fff')).toEqual([0, 0, 0]);
  });
});

describe('lerpColor', () => {
  it('blends two colours by t and rounds each channel', () => {
    expect(lerpColor([0, 0, 0], [255, 255, 255], 0)).toBe('rgb(0,0,0)');
    expect(lerpColor([0, 0, 0], [255, 255, 255], 0.5)).toBe('rgb(128,128,128)');
    expect(lerpColor([0, 0, 0], [255, 255, 255], 1)).toBe('rgb(255,255,255)');
  });
});
