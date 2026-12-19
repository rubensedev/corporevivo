import { describe, expect, it } from 'vitest';
import { inlineScript } from '../src/scripts/inline-module.ts';
import languageSource from '../src/i18n/language.mjs?raw';
import slugsSource from '../src/i18n/slugs.mjs?raw';
import approachStepsSource from '../src/scripts/approach-steps.mjs?raw';
import scrollProgressSource from '../src/scripts/scroll-progress.mjs?raw';
import videoFacadeSource from '../src/scripts/video-facade.mjs?raw';
import servicesTrackSource from '../src/scripts/services-track.mjs?raw';
import testimonialsTrackSource from '../src/scripts/testimonials-track.mjs?raw';
import closingBubbleSource from '../src/scripts/closing-bubble.mjs?raw';
import siteHeaderSource from '../src/scripts/site-header.mjs?raw';
import footerLogoSource from '../src/scripts/footer-logo.mjs?raw';

// The inline scripts, composed from the real module files the way their components
// compose them: the shared helper first, then the component module, then the entry call.
const approachScript = inlineScript(
  [
    { name: 'scroll-progress.mjs', source: scrollProgressSource },
    { name: 'approach-steps.mjs', source: approachStepsSource },
  ],
  ['enhanceApproachSteps();'],
);
const servicesScript = inlineScript(
  [
    { name: 'scroll-progress.mjs', source: scrollProgressSource },
    { name: 'services-track.mjs', source: servicesTrackSource },
  ],
  ['enhanceServicesTrack();'],
);
const testimonialsScript = inlineScript(
  [
    { name: 'scroll-progress.mjs', source: scrollProgressSource },
    { name: 'video-facade.mjs', source: videoFacadeSource },
    { name: 'testimonials-track.mjs', source: testimonialsTrackSource },
  ],
  ['enhanceTestimonials();'],
);
const closingScript = inlineScript(
  [
    { name: 'scroll-progress.mjs', source: scrollProgressSource },
    { name: 'closing-bubble.mjs', source: closingBubbleSource },
  ],
  ['enhanceClosing();'],
);
const headerScript = inlineScript(
  [{ name: 'site-header.mjs', source: siteHeaderSource }],
  [
    "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhanceSiteHeader);",
    'else enhanceSiteHeader();',
  ],
);
const footerScript = inlineScript(
  [{ name: 'footer-logo.mjs', source: footerLogoSource }],
  ['enhanceFooterName();'],
);
// #58 (spec S2): the language script is composed with the central slug table
// first, so the browser switcher reads the same table the pages render.
const switcherScript = inlineScript(
  [
    { name: 'slugs.mjs', source: slugsSource },
    { name: 'language.mjs', source: languageSource },
  ],
  ['enhanceSwitcher();'],
);

describe('composed inline scripts', () => {
  for (const [label, script, entry] of [
    ['approach', approachScript, 'enhanceApproachSteps'],
    ['services', servicesScript, 'enhanceServicesTrack'],
    ['testimonials', testimonialsScript, 'enhanceTestimonials'],
    ['closing', closingScript, 'enhanceClosing'],
    ['header', headerScript, 'enhanceSiteHeader'],
    ['footer', footerScript, 'enhanceFooterName'],
    ['switcher', switcherScript, 'enhanceSwitcher'],
  ]) {
    it(`${label}: no export statement reaches the browser`, () => {
      expect(script).not.toMatch(/^export\b/m);
    });

    it(`${label}: ${entry} is defined once and called once`, () => {
      expect(script.match(new RegExp(`^function ${entry}\\(`, 'gm'))).toHaveLength(1);
      expect(script.match(new RegExp(`\\b${entry}\\(\\);`, 'g'))).toHaveLength(1);
    });

    it(`${label}: the script parses as a classic script`, () => {
      expect(() => new Function(script)).not.toThrow();
    });
  }
});

// The switcher's browser logic maps a translated slug (spec S4 of
// odd/tasks/translated-routes.md), so the composed script must carry the slug
// table inlined once and no import statement.
describe('the composed language and slug script', () => {
  it('carries the slug table once and no import statement', () => {
    expect(switcherScript).not.toMatch(/^import\b/m);
    expect(switcherScript.match(/const PAGE_SLUGS\b/g) ?? []).toHaveLength(1);
    expect(switcherScript).toContain("'harremana'");
    expect(() => new Function(switcherScript)).not.toThrow();
  });
});

describe('inlineScript', () => {
  it('joins the module bodies, their trailing export statement stripped, then the entry calls', () => {
    const source = 'function a() {}\nexport { a };\n';
    expect(inlineScript([{ name: 'm.mjs', source }], ['a();'])).toBe('function a() {}\na();');
  });

  it('throws, naming the module, when a source has no trailing export statement', () => {
    expect(() => inlineScript([{ name: 'bad.mjs', source: 'function a() {}' }], [])).toThrow(/bad\.mjs/);
  });

  it('throws, naming the module, when an export statement remains after stripping', () => {
    const source = 'function a() {}\nexport { a };\nexport const b = 1;';
    expect(() => inlineScript([{ name: 'twice.mjs', source }], [])).toThrow(/twice\.mjs/);
  });

  // A module composed with a sibling module (the slug table before the language
  // script, spec S2 of odd/tasks/translated-routes.md) drops its import of that
  // sibling: the names resolve because the sibling body is inlined first.
  it('drops the import of a module composed before it', () => {
    const table = "const TABLE = { es: 'contacto' };\nexport { TABLE };\n";
    const user =
      "import { TABLE } from './table.mjs';\nfunction path() { return TABLE.es; }\nexport { path };\n";
    expect(
      inlineScript(
        [
          { name: 'table.mjs', source: table },
          { name: 'user.mjs', source: user },
        ],
        ['path();'],
      ),
    ).toBe("const TABLE = { es: 'contacto' };\nfunction path() { return TABLE.es; }\npath();");
  });

  it('throws, naming the module, when the imported module is not composed before it', () => {
    const user =
      "import { TABLE } from './table.mjs';\nfunction path() { return TABLE.es; }\nexport { path };\n";
    expect(() => inlineScript([{ name: 'user.mjs', source: user }], ['path();'])).toThrow(
      /user\.mjs/,
    );
    expect(() =>
      inlineScript(
        [
          { name: 'user.mjs', source: user },
          { name: 'table.mjs', source: 'const TABLE = {};\nexport { TABLE };\n' },
        ],
        ['path();'],
      ),
    ).toThrow(/user\.mjs/);
  });

  it('throws, naming the module, when an import statement remains after stripping', () => {
    const source = "import { x } from '../x.mjs';\nfunction a() {}\nexport { a };\n";
    expect(() => inlineScript([{ name: 'user.mjs', source }], ['a();'])).toThrow(/user\.mjs/);
  });
});
