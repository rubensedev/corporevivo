import { describe, expect, it } from 'vitest';
import { barHidden, heroCoversBar, menuTabTarget, nextGoingDown } from '../src/scripts/site-header.mjs';

// The header's pure decisions. The browser runs them inside the composed script
// (tests/inline-script.test.mjs), where the DOM reads stay in the enhance function.

describe('heroCoversBar', () => {
  it('the bar is transparent while the hero bottom is below the bar bottom', () => {
    expect(heroCoversBar({ heroBottom: 800, barHeight: 65 })).toBe(true);
    expect(heroCoversBar({ heroBottom: 66, barHeight: 65 })).toBe(true);
  });

  it('the bar is opaque from the moment the hero bottom reaches the bar bottom', () => {
    expect(heroCoversBar({ heroBottom: 65, barHeight: 65 })).toBe(false);
    expect(heroCoversBar({ heroBottom: 0, barHeight: 65 })).toBe(false);
  });
});

describe('nextGoingDown', () => {
  it('a larger offset is scrolling down, a smaller one scrolling up', () => {
    expect(nextGoingDown({ y: 300, lastY: 200, goingDown: false })).toBe(true);
    expect(nextGoingDown({ y: 100, lastY: 200, goingDown: true })).toBe(false);
  });

  it('an unchanged offset keeps the previous direction', () => {
    expect(nextGoingDown({ y: 200, lastY: 200, goingDown: true })).toBe(true);
    expect(nextGoingDown({ y: 200, lastY: 200, goingDown: false })).toBe(false);
  });
});

describe('barHidden', () => {
  const hidden = (overrides) =>
    barHidden({ closingTop: -10, goingDown: true, focused: false, menuOpen: false, ...overrides });

  it('hides only once the closing section top has reached the viewport top, and only while scrolling down', () => {
    expect(hidden({ closingTop: 0 })).toBe(true);
    expect(hidden({ closingTop: 1 })).toBe(false);
    expect(hidden({ goingDown: false })).toBe(false);
  });

  it('a focused header link keeps the bar visible', () => {
    expect(hidden({ focused: true })).toBe(false);
  });

  it('an open mobile menu keeps the bar visible', () => {
    expect(hidden({ menuOpen: true })).toBe(false);
  });
});

// The mobile menu's focus group is the button followed by the panel's links and
// inputs; length 4 here. The Tab wrap pulls focus back in at either end.
describe('menuTabTarget', () => {
  const length = 4;

  it('Tab on the last item wraps to the first', () => {
    expect(menuTabTarget({ length, index: 3, shiftKey: false })).toBe(0);
  });

  it('Shift+Tab on the first item wraps to the last', () => {
    expect(menuTabTarget({ length, index: 0, shiftKey: true })).toBe(3);
  });

  it('a focus outside the group is pulled in: Tab to the first item, Shift+Tab to the last', () => {
    expect(menuTabTarget({ length, index: -1, shiftKey: false })).toBe(0);
    expect(menuTabTarget({ length, index: -1, shiftKey: true })).toBe(3);
  });

  it('between the first and last item the browser moves focus itself (null)', () => {
    expect(menuTabTarget({ length, index: 1, shiftKey: false })).toBeNull();
    expect(menuTabTarget({ length, index: 2, shiftKey: true })).toBeNull();
  });
});
