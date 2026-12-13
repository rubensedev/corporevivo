import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

let htmlFiles;
let cssFiles;

beforeAll(() => {
  htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
  cssFiles = walk(DIST).filter((f) => f.endsWith('.css'));
});

describe('built public output', () => {
  it('produces HTML files', () => {
    expect(htmlFiles.length).toBeGreaterThan(0);
  });

  it('ships zero client JS: no <script> tags in any built HTML', () => {
    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8');
      expect(html, `${relative(DIST, file)} must have no <script>`).not.toMatch(
        /<script\b/i,
      );
    }
  });

  it('brand token custom properties from set A are present in built CSS', () => {
    const css = cssFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const token of ['--bi-brand-1:', '--bi-background:', '--bi-text:']) {
      expect(css).toContain(token);
    }
    expect(css).toContain('#ef7c13');
  });

  it('fonts are self-hosted: no external font host in built output', () => {
    for (const file of [...htmlFiles, ...cssFiles]) {
      const content = readFileSync(file, 'utf8');
      expect(content, `${relative(DIST, file)} must not load external fonts`).not.toMatch(
        /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|typeface\.js/,
      );
    }
    // Font files are shipped from the site itself.
    const css = cssFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(css).toMatch(/@font-face/);
  });
});
