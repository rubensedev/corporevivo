import { describe, expect, it } from 'vitest';
import { clamp01, motionAllowed, runProgress } from '../src/scripts/scroll-progress.mjs';
import approachStepsSource from '../src/scripts/approach-steps.mjs?raw';
import scrollProgressSource from '../src/scripts/scroll-progress.mjs?raw';
import servicesTrackSource from '../src/scripts/services-track.mjs?raw';
import { inlineScript } from '../src/scripts/inline-module.ts';

// The shared scroll helper's pure parts. The modules are inlined at build time
// (their trailing export statement stripped, the helper first, then the
// component module in the same script), so these tests cover the browser's logic.

describe('clamp01', () => {
  it('keeps a progress between 0 and 1 and passes values in range through', () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0)).toBe(0);
    expect(clamp01(0.25)).toBe(0.25);
    expect(clamp01(1)).toBe(1);
    expect(clamp01(3)).toBe(1);
  });
});

// A pinned run: it starts when the section's top plus its top padding reaches
// the start line, and it is `length` px long.
describe('runProgress', () => {
  const run = (sectionTop) => runProgress({ startLine: 56, sectionTop, paddingTop: 40, length: 900 });

  it('is 0 before the run starts (the section still below its start)', () => {
    expect(run(300)).toBe(0);
    expect(run(16)).toBe(0);
  });

  it('grows linearly with the scroll distance over the run', () => {
    expect(run(-434)).toBe(0.5);
    expect(run(16 - 225)).toBe(0.25);
  });

  it('is 1 at the end of the run and stays 1 past it', () => {
    expect(run(16 - 900)).toBe(1);
    expect(run(-2000)).toBe(1);
  });
});

// The scroll effect runs only where requestAnimationFrame exists and the
// visitor has not asked for reduced motion; otherwise the static markup is the state.
describe('motionAllowed', () => {
  it('allows the effect only with rAF and without reduced motion', () => {
    expect(motionAllowed({ reducedMotion: false, hasRaf: true })).toBe(true);
    expect(motionAllowed({ reducedMotion: true, hasRaf: true })).toBe(false);
    expect(motionAllowed({ reducedMotion: false, hasRaf: false })).toBe(false);
    expect(motionAllowed({ reducedMotion: true, hasRaf: false })).toBe(false);
  });
});

describe('inlined bodies', () => {
  it('the helper and both component modules compile as classic inline scripts, export statements stripped', () => {
    for (const [name, source] of [
      ['scroll-progress.mjs', scrollProgressSource],
      ['approach-steps.mjs', approachStepsSource],
      ['services-track.mjs', servicesTrackSource],
    ]) {
      const body = inlineScript([{ name, source }], []);
      expect(body).not.toMatch(/^export\b/m);
      expect(() => new Function(body)).not.toThrow();
    }
  });
});
