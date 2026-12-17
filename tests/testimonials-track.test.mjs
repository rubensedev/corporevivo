import { describe, expect, it } from 'vitest';
import { inlineScript } from '../src/scripts/inline-module.ts';
import scrollProgressSource from '../src/scripts/scroll-progress.mjs?raw';
import testimonialsTrackSource from '../src/scripts/testimonials-track.mjs?raw';

// The testimonials scroll's pure parts, run the way the page runs them: the shared
// helper first, then the module, composed by inlineScript, so clamp01 resolves as
// it does in the browser.
const { quoteRevealed, testimonialProgress, videoEmbedUrl } = new Function(
  inlineScript(
    [
      { name: 'scroll-progress.mjs', source: scrollProgressSource },
      { name: 'testimonials-track.mjs', source: testimonialsTrackSource },
    ],
    ['return { quoteRevealed, testimonialProgress, videoEmbedUrl };'],
  ),
)();

describe('testimonialProgress', () => {
  it('desktop: the run is the section top over the scroll total, clamped to 0..1', () => {
    const at = (top) => testimonialProgress({ mobile: false, settled: false, top, pinTop: 0, total: 900, travel: 0 });
    expect(at(-10)).toBe(0);
    expect(at(0)).toBe(0);
    expect(at(450)).toBe(0.5);
    expect(at(900)).toBe(1);
    expect(at(2000)).toBe(1);
  });

  it('mobile: the run starts when the pin reaches the viewport top, pinTop below the section top', () => {
    const at = (top) => testimonialProgress({ mobile: true, settled: false, top, pinTop: 100, total: 0, travel: 400 });
    expect(at(50)).toBe(0);
    expect(at(100)).toBe(0);
    expect(at(300)).toBe(0.5);
    expect(at(900)).toBe(1);
  });

  it('a settled run (nothing to travel) is 0 whatever the scroll position', () => {
    expect(
      testimonialProgress({ mobile: true, settled: true, top: 5000, pinTop: 100, total: 0, travel: 0 }),
    ).toBe(0);
    expect(
      testimonialProgress({ mobile: false, settled: true, top: 5000, pinTop: 0, total: -200, travel: 0 }),
    ).toBe(0);
  });
});

describe('quoteRevealed', () => {
  // Four quotes: the first is revealed past 6 % of the run, then one every 0.7/4 of it.
  const reveal = (index, progress, settled = false) =>
    quoteRevealed({ index, count: 4, progress, settled });

  it('nothing is revealed at the start of the run', () => {
    expect([0, 1, 2, 3].map((i) => reveal(i, 0))).toEqual([false, false, false, false]);
  });

  it('the first quote is revealed past 6 %, the next ones one step (0.175) apart after it', () => {
    expect(reveal(0, 0.07)).toBe(true);
    expect(reveal(1, 0.07)).toBe(false);
    expect(reveal(1, 0.24)).toBe(true);
    expect(reveal(2, 0.24)).toBe(false);
    expect(reveal(3, 0.6)).toBe(true);
  });

  it('a settled run shows every quote, whatever the progress', () => {
    expect([0, 1, 2, 3].map((i) => reveal(i, 0, true))).toEqual([true, true, true, true]);
  });
});

describe('videoEmbedUrl', () => {
  it('builds the very-own youtube-nocookie embed with autoplay, rel=0 and playsinline', () => {
    expect(videoEmbedUrl('fGnZ_eA4T8o')).toBe(
      'https://www.youtube-nocookie.com/embed/fGnZ_eA4T8o?autoplay=1&rel=0&playsinline=1',
    );
  });

  it('encodes the id so an id cannot break the embed URL', () => {
    expect(videoEmbedUrl('a&b?c')).toBe(
      'https://www.youtube-nocookie.com/embed/a%26b%3Fc?autoplay=1&rel=0&playsinline=1',
    );
  });
});
