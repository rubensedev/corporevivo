import { describe, expect, it } from 'vitest';
import { activeStepIndex, stepFromProgress } from '../src/scripts/approach-steps.mjs';

// The approach step marker: which step's dot is lit for the current scroll.
// The read line is 45 % of the viewport height; the viewport here is 800 px,
// so the line sits at 360 px.
const viewportHeight = 800;

describe('approach step markers', () => {
  it('lights the last step whose top has crossed the read line', () => {
    expect(
      activeStepIndex({ stepTops: [-500, -100, 200, 600], viewportHeight, sectionBottom: 2000 }),
    ).toBe(2);
  });

  it('a step whose top sits exactly on the read line counts as crossed', () => {
    expect(activeStepIndex({ stepTops: [100, 360, 700], viewportHeight, sectionBottom: 2000 })).toBe(1);
    expect(activeStepIndex({ stepTops: [100, 361, 700], viewportHeight, sectionBottom: 2000 })).toBe(0);
  });

  it('before any step crosses the line, the first step stays lit', () => {
    expect(activeStepIndex({ stepTops: [500, 700], viewportHeight, sectionBottom: 2000 })).toBe(0);
  });

  it('once the section bottom is on screen the last step is lit, even if its top never crossed', () => {
    expect(activeStepIndex({ stepTops: [-900, 500, 900], viewportHeight, sectionBottom: 500 })).toBe(2);
  });

  it('the section bottom counts when it is within 1 px below the viewport, not 2 px', () => {
    expect(activeStepIndex({ stepTops: [-900, 500, 900], viewportHeight, sectionBottom: 801 })).toBe(2);
    expect(activeStepIndex({ stepTops: [-900, 500, 900], viewportHeight, sectionBottom: 802 })).toBe(0);
  });

  it('with no section element (sectionBottom null) only the step tops decide', () => {
    expect(activeStepIndex({ stepTops: [-900, 500], viewportHeight, sectionBottom: null })).toBe(0);
  });
});

// The step mapping the scroll uses: progress 0..1 through the five steps gives
// five equal bands, so a coarse scroll sweep still reaches every step in order.
describe('stepFromProgress', () => {
  it('reaches every step 1..5 in order when progress sweeps 0..1 in coarse increments', () => {
    const seen = [];
    for (let i = 0; i <= 10; i++) {
      const index = stepFromProgress(i / 10, 5);
      if (seen[seen.length - 1] !== index) seen.push(index);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4]);
  });

  it('also hits every step at a quarter-step sweep and keeps the ends clamped', () => {
    expect([0, 0.25, 0.5, 0.75, 1].map((p) => stepFromProgress(p, 5))).toEqual([0, 1, 2, 3, 4]);
    expect(stepFromProgress(-0.5, 5)).toBe(0);
    expect(stepFromProgress(1.5, 5)).toBe(4);
    expect(stepFromProgress(0.5, 1)).toBe(0);
  });
});
