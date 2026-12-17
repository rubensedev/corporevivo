import { describe, expect, it } from 'vitest';
import { activeStepIndex } from '../src/scripts/approach-steps.mjs';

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
