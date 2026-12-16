import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIST, LANGS, builtCss, menuOf, readPages } from './helpers/landing.mjs';

let pages;

beforeAll(() => {
  pages = readPages();
});

// Issue #9 (spec S8 of odd/tasks/footer-theme.md): light, dark and automatic
// theme. The artboard's dark roles (design/landing/02-bloques-limpios.html)
// ship in tokens.css and site.css; the three-way switch sits in the mobile
// menu (name "tema-menu"); a head script applies the remembered choice
// before first paint. The footer copy of the switch is T2's (#38).
const THEME_LABELS = {
  es: { group: 'Tema', device: 'Automático', light: 'Claro', dark: 'Oscuro' },
  eu: { group: 'Gaia', device: 'Automatikoa', light: 'Argia', dark: 'Iluna' },
  en: { group: 'Theme', device: 'Automatic', light: 'Light', dark: 'Dark' },
};

describe('theme switch in the mobile menu (issue #9, spec S8)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/: the mobile menu offers Automático, Claro and Oscuro in that order, Automático checked`, () => {
      const panel = menuOf(pages[lang]);
      const labels = THEME_LABELS[lang];
      expect(panel, `/${lang}/: theme group label`).toContain(`<span class="theme-switch-label"`);
      expect(panel).toContain(`>${labels.group}</span>`);
      const inputs = panel.match(/<input\b[^>]*name="tema-menu"[^>]*>/g) ?? [];
      expect(inputs.map((input) => input.match(/value="([^"]*)"/)[1])).toEqual([
        'device',
        'light',
        'dark',
      ]);
      expect(inputs.map((input) => /\schecked[\s=>/]/.test(input))).toEqual([true, false, false]);
      expect(panel).toContain(`theme-opt-text">${labels.device}</span>`);
      expect(panel).toContain(`theme-opt-text">${labels.light}</span>`);
      expect(panel).toContain(`theme-opt-text">${labels.dark}</span>`);
      // Mobile menu: icon + visible label (T3, S12): the three icons ship here too.
      expect(panel.match(/data-icon="(\w+)"/g)).toEqual(['data-icon="monitor"', 'data-icon="sun"', 'data-icon="moon"']);
    });
  }
});

describe('dark theme roles (issue #9, spec S8)', () => {
  it('automatic mode: the device dark preference applies the dark roles unless the visitor chose light', () => {
    const css = builtCss();
    expect(css, 'built CSS has a prefers-color-scheme: dark rule').toMatch(
      /prefers-color-scheme:\s*dark[\s\S]{0,60}?:root:not\(\[data-theme=["']?light["']?\]\)/,
    );
    expect(css, 'the device rule leaves out a light choice made in the page').toMatch(
      /:not\(:has\(input\[name=["']?tema["']?\]\[value=["']?light["']?\]:checked\)\)/,
    );
  });

  it('explicit choice: [data-theme="dark"] and the no-script :has rule carry the dark roles', () => {
    const css = builtCss();
    expect(css).toMatch(/\[data-theme=["']?dark["']?\]\s*\{/);
    expect(css).toMatch(/html:has\(input\[name=["']?tema["']?\]\[value=["']?dark["']?\]:checked\)/);
  });

  it('the artboard role aliases are set in the light root and in all three dark contexts', () => {
    const css = builtCss();
    // The declaration block of every rule whose selector matches `test`.
    const blocks = (test) =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter(([, selector]) => test(selector))
        .map(([, , body]) => body);
    const explicitDark = blocks((s) => /\[data-theme="?dark"?\]/.test(s));
    const noScriptDark = blocks((s) => /html:has\(input\[name="?tema"?\]\[value="?dark"?\]:checked\)/.test(s));
    const deviceDark = blocks((s) => /:root:not\(\[data-theme="?light"?\]\)/.test(s));
    const lightRoot = blocks((s) => s.trim() === ':root');
    const contexts = { ':root': lightRoot, '[data-theme=dark]': explicitDark, 'the :has rule': noScriptDark, 'the device rule': deviceDark };
    for (const alias of [
      '--accent-ink',
      '--note-ink',
      '--photo-btn-ink',
      '--cierre-tinta',
      '--logo-light-ink',
      '--logo-colour',
    ]) {
      for (const [name, bodies] of Object.entries(contexts)) {
        expect(
          bodies.some((body) => body.includes(`${alias}:`)),
          `${alias} is set in ${name}`,
        ).toBe(true);
      }
    }
  });

  it('the header logo swaps through the logo role tokens, and the artboard rules consume the aliases', () => {
    const css = builtCss();
    for (const alias of ['--accent-ink', '--note-ink', '--logo-light-ink', '--logo-colour']) {
      expect(css, `${alias} is consumed by a rule`).toContain(`var(${alias})`);
    }
  });
});

describe('theme head script (issue #9, spec S8)', () => {
  it('every page applies the remembered theme from its <head>, before the first paint', () => {
    for (const file of [...LANGS.map((lang) => join(lang, 'index.html')), 'index.html']) {
      const html = readFileSync(join(DIST, file), 'utf8');
      const head = html.slice(0, html.indexOf('</head>'));
      expect(head, `${file} applies the stored theme in <head>`).toContain('applyStoredTheme');
      expect(head, `${file} reads the corporevivo:theme key`).toContain('corporevivo:theme');
    }
  });
});
