import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { entryProblems } from './helpers/styles-entry.mjs';

// The cascade order of the landing. Changing it changes the built CSS.
const ORDER = [
  'layout.css',
  'header.css',
  'hero.css',
  'footer.css',
  'who.css',
  'approach.css',
  'services.css',
  'testimonials.css',
  'closing.css',
  'contacto.css',
  'sobre-mi.css',
  'responsive-scroll.css',
  'responsive-layout.css',
  'responsive-phone.css',
  'motion.css',
];

describe('styles entry', () => {
  it('imports each section file once, in the cascade order, and every other style file is loaded by the entry', () => {
    const entryText = readFileSync(join('src', 'styles', 'site.css'), 'utf8');
    const layoutText = readFileSync(join('src', 'layouts', 'BaseLayout.astro'), 'utf8');
    const styleFiles = readdirSync(join('src', 'styles')).filter((f) => f.endsWith('.css'));
    const standalone = [...layoutText.matchAll(/\.\.\/styles\/([\w-]+\.css)/g)]
      .map((m) => m[1])
      .filter((f) => f !== 'site.css');

    expect(entryProblems({ entryText, order: ORDER, styleFiles, standalone })).toEqual([]);
  });
});
