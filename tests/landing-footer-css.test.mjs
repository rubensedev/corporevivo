import { beforeAll, describe, expect, it } from 'vitest';
import {
  LANGS,
  builtCss,
  declRules,
  declValue,
  effectScript,
  growsIn,
  hasDecl,
  readPages,
  tracks,
} from './helpers/landing.mjs';

let pages;
let css;

beforeAll(() => {
  pages = readPages();
  css = builtCss();
});

// The footer's layout and the logo cut, read from the built CSS (T3 and T4 of
// odd/tasks/footer-theme.md, owner L13, L18, L19). Values are matched by what
// they do (a grow factor, a clamp, an order), not by the minifier's spelling.
describe('footer built CSS', () => {
  it('S11: the footer fills at least the viewport height, svh over a vh fallback', () => {
    expect(hasDecl(css, '.footer', 'min-height', /vh$/), 'footer min-height in viewport units').toBe(true);
    expect(hasDecl(css, '.footer', 'min-height', /100svh/), 'svh where supported').toBe(true);
  });

  it('S10: the footer clips sideways without becoming a scroll container', () => {
    const rules = declRules(css, '.footer');
    expect(rules.some((d) => d.has('overflow-x')), 'the footer sets its sideways overflow').toBe(true);
    expect(rules.some((d) => d.get('overflow') === 'hidden'), 'not overflow hidden').toBe(false);
  });

  it('L13 (owner): the logo row sits in normal flow, not sticky, with no solid cover over the content', () => {
    const rules = declRules(css, '.footer-name-row');
    expect(rules.length, 'the logo row rule exists').toBeGreaterThan(0);
    expect(rules.some((d) => d.get('position') === 'sticky'), 'not sticky').toBe(false);
    expect(rules.some((d) => d.has('z-index')), 'no stacking over the footer content').toBe(false);
    expect(rules.some((d) => d.has('background-color')), 'transparent, no solid cover').toBe(false);
  });

  it('S15: the social marks lift on hover', () => {
    expect(hasDecl(css, '.footer-social:hover', 'transform', /translateY/), 'hover lifts the link').toBe(true);
  });

  it('S19: the bottom bar is a three-column grid; on tablet and phone the centre block leads, then the switches, then the credit', () => {
    expect(hasDecl(css, '.footer-bottom', 'display', /^grid$/), 'bottom bar is a grid').toBe(true);
    const columns = declValue(css, '.footer-bottom', 'grid-template-columns') ?? '';
    expect(tracks(columns), 'three columns: credit, centre block, switches').toHaveLength(3);
    const order = (selector) => Number(declValue(css, selector, 'order'));
    expect(order('.footer-centre'), 'the centre block leads the stack').toBeLessThan(order('.footer-switches'));
    expect(order('.footer-switches'), 'the switches come before the credit').toBeLessThan(order('.footer-credit'));
    expect(
      declRules(css, '.footer-switches').some((d) => d.get('flex-direction') === 'column'),
      'the switches stack in one column',
    ).toBe(true);
  });

  it('S12: the theme radios stay focusable (not display:none) and the selected option has a styled state', () => {
    const radios = declRules(css, '.theme-opt input');
    expect(radios.length, 'the radio rule exists').toBeGreaterThan(0);
    expect(radios.some((d) => d.get('display') === 'none'), 'the radios stay in the tab order').toBe(false);
    expect(declRules(css, '.theme-opt:has(input:checked)').length, 'the selected option is styled').toBeGreaterThan(0);
  });

  it('L13: the top block takes the free height and centres its content', () => {
    expect(growsIn(css, '.footer-top'), 'the top block grows into the free height').toBe(true);
    expect(
      declRules(css, '.footer-top').some((d) => d.get('align-content') === 'center'),
      'the block is centred in that height',
    ).toBe(true);
  });

  it('L13: without script the whole logo shows: the hidden start state is only the armed class', () => {
    expect(hasDecl(css, '.footer-name--armed>span', 'opacity', /^0$/), 'the armed logo starts hidden').toBe(true);
    expect(hasDecl(css, '.footer-name--armed.is-in>span', 'opacity', /^1$/), 'the arrived state shows it').toBe(true);
    expect(
      hasDecl(css, '.footer-name--armed.is-in>span', 'transition', /1\.2s/),
      'the arrived state settles the three phases',
    ).toBe(true);
  });

  it('the footer logo is cut below its full height at every width (desktop, tablet and phone)', () => {
    const cuts = declRules(css, '.footer-name-row').map((d) => d.get('height') ?? '');
    expect(cuts.filter((h) => /^calc\(clamp\(/.test(h)).length, 'the cut at desktop/tablet and phone').toBeGreaterThanOrEqual(2);
  });
});

// The logo reveal is time-based: the script arms it, and it plays on arrival
// at the page end. Static without script or under reduced motion.
describe('footer logo reveal (T4, owner L13)', () => {
  it('the reveal is time-based: armed by the script, triggered on arrival at the page end', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(page, `/${lang}/: the logo reveal observes the logo row`).toContain('IntersectionObserver');
      expect(page, `/${lang}/: the armed state is set by the script`).toContain('footer-name--armed');
      expect(page, `/${lang}/: the trigger class toggles on arrival`).toContain("'is-in'");
      expect(page, `/${lang}/: the reveal resets only when the row is mostly out of view (hysteresis)`).toMatch(
        /intersectionRatio < 0\.15/,
      );
    }
  });

  it('the letter reveal script ships at every width', () => {
    for (const lang of LANGS) {
      expect(effectScript(pages[lang], 'enhanceFooterName'), `/${lang}/: the letter reveal ships`).toContain(
        'enhanceFooterName',
      );
    }
  });
});
