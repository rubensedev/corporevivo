import { beforeAll, describe, expect, it } from 'vitest';
import {
  LANGS,
  builtCss,
  declRules,
  declValue,
  effectScript,
  growsIn,
  hasDecl,
  mediaCss,
  readPages,
  tracks,
} from './helpers/landing.mjs';

let pages;
let css;

beforeAll(() => {
  pages = readPages();
  css = builtCss();
});

// The footer's layout and the logo cut, read from the built CSS. Values are
// matched by what they do (a grow factor, a clamp, an order), not by the
// minifier's spelling.
describe('footer built CSS', () => {
  it('the footer fills at least the viewport height, svh over a vh fallback', () => {
    expect(hasDecl(css, '.footer', 'min-height', /vh$/), 'footer min-height in viewport units').toBe(true);
    expect(hasDecl(css, '.footer', 'min-height', /100svh/), 'svh where supported').toBe(true);
  });

  it('the footer clips sideways without becoming a scroll container', () => {
    const rules = declRules(css, '.footer');
    expect(rules.some((d) => d.has('overflow-x')), 'the footer sets its sideways overflow').toBe(true);
    expect(rules.some((d) => d.get('overflow') === 'hidden'), 'not overflow hidden').toBe(false);
  });

  it('the logo row sits in normal flow, not sticky, with no solid cover over the content', () => {
    const rules = declRules(css, '.footer-name-row');
    expect(rules.length, 'the logo row rule exists').toBeGreaterThan(0);
    expect(rules.some((d) => d.get('position') === 'sticky'), 'not sticky').toBe(false);
    expect(rules.some((d) => d.has('z-index')), 'no stacking over the footer content').toBe(false);
    expect(rules.some((d) => d.has('background-color')), 'transparent, no solid cover').toBe(false);
  });

  it('the social marks lift on hover', () => {
    expect(hasDecl(css, '.footer-social:hover', 'transform', /translateY/), 'hover lifts the link').toBe(true);
  });

  it('the bottom bar is a three-column grid; on tablet and phone the centre block leads, then the switches, then the credit', () => {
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

  it('the theme radios stay focusable (not display:none) and the selected option has a styled state', () => {
    const radios = declRules(css, '.theme-opt input');
    expect(radios.length, 'the radio rule exists').toBeGreaterThan(0);
    expect(radios.some((d) => d.get('display') === 'none'), 'the radios stay in the tab order').toBe(false);
    expect(declRules(css, '.theme-opt:has(input:checked)').length, 'the selected option is styled').toBeGreaterThan(0);
  });

  it('the top block takes the free height and centres its content', () => {
    expect(growsIn(css, '.footer-top'), 'the top block grows into the free height').toBe(true);
    expect(
      declRules(css, '.footer-top').some((d) => d.get('align-content') === 'center'),
      'the block is centred in that height',
    ).toBe(true);
  });

  it('without script the whole logo shows: the hidden start state is only the armed class', () => {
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

// Owner L8: «Síguenos» must sit directly below «Actúa», left-aligned with it,
// at every width: on desktop and tablet the groups are two columns (Explora |
// Actúa with Síguenos under it); on phones they stack in one column.
describe('footer groups layout: Síguenos under Actúa', () => {
  // The minifier writes grid-area shorthand (row / column / span) and turns
  // :nth-child(1) into :first-child, so read the placement out of either form.
  const placement = (source, selector) => {
    const rules = declRules(source, selector);
    const area = rules.map((d) => d.get('grid-area')).find(Boolean);
    if (area) {
      const [rowStart, colStart, rowEnd] = area.replace(/\s+/g, '').split('/');
      return { rowStart, colStart, rowEnd };
    }
    const row = rules.map((d) => d.get('grid-row')).find(Boolean) ?? 'auto';
    const [rowStart, rowEnd] = row.split('/').map((part) => part.trim());
    const colStart = rules.map((d) => d.get('grid-column')).find(Boolean) ?? 'auto';
    return { rowStart, colStart, rowEnd };
  };

  it('the groups are a right-aligned two-column grid: Explora in column 1, Actúa above Síguenos in column 2', () => {
    expect(declValue(css, '.footer-groups', 'display'), 'footer groups are a grid, not a wrapping flex row').toBe('grid');
    expect(
      tracks(declValue(css, '.footer-groups', 'grid-template-columns') ?? ''),
      'two group columns (contact | Explora | Actúa with Síguenos below)',
    ).toHaveLength(2);
    expect(declValue(css, '.footer-groups', 'justify-content'), 'the group grid aligns to the right edge').toBe('flex-end');
    const explore = placement(css, '.footer-group:first-child');
    const actua = placement(css, '.footer-group:nth-child(2)');
    const siguenos = placement(css, '.footer-group:nth-child(3)');
    expect(explore, 'Explora in column 1, spanning both rows').toMatchObject({
      colStart: '1',
      rowStart: '1',
      rowEnd: 'span2',
    });
    expect(actua, 'Actúa in column 2, first row').toMatchObject({ colStart: '2', rowStart: '1' });
    expect(siguenos, 'Síguenos shares the Actúa column, second row').toMatchObject({ colStart: '2', rowStart: '2' });
  });

  it('on phones the groups stack in one column, Síguenos still below Actúa and left-aligned', () => {
    const phone = mediaCss(css, (header) => header.includes('640px'));
    expect(
      declValue(phone, '.footer-groups', 'grid-template-columns') ?? '',
      'phone: one column',
    ).toMatch(/^(1fr|minmax\(0,\s*1fr\)|minmax\(0,\s*100%\))$/);
    expect(
      declValue(phone, '.footer-groups', 'justify-content'),
      'phone: the groups fill the column from the left',
    ).toBe('stretch');
    const explore = placement(phone, '.footer-group:first-child');
    const actua = placement(phone, '.footer-group:nth-child(2)');
    const siguenos = placement(phone, '.footer-group:nth-child(3)');
    for (const [name, spot] of [['Explora', explore], ['Actúa', actua], ['Síguenos', siguenos]]) {
      expect(spot, `phone: ${name} in column 1, auto row`).toMatchObject({ colStart: '1', rowStart: 'auto' });
    }
  });
});

// The logo reveal is time-based: the script arms it, and it plays on arrival
// at the page end. Static without script or under reduced motion.
describe('footer logo reveal', () => {
  it('the reveal is time-based: armed by the script, triggered on arrival at the page end', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(page, `/${lang}/: the logo reveal observes the logo row`).toContain('IntersectionObserver');
      expect(page, `/${lang}/: the armed state is set by the script`).toContain('footer-name--armed');
      expect(page, `/${lang}/: the trigger class toggles on arrival`).toContain("'is-in'");
      expect(page, `/${lang}/: the reveal resets only when the row is mostly out of view (hysteresis)`).toMatch(
        /ratio < 0\.15/,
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
