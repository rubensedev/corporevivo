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

// Client-JS allowlist, decision D1 of odd/tasks/i18n.md (issue #8): the only
// scripts shipped are the root `/` language-detection script and the language
// switcher script on every language page (T2), both inlined at build time from
// src/i18n/language.mjs — the same tested module body, a different entry call.
// The markers identify the entry call of each script.
const ALLOWED_SCRIPTS = [
  { file: 'index.html', description: 'root language detection', marker: 'detectRedirect' },
  { file: join('es', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher' },
  { file: join('eu', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher' },
  { file: join('en', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher' },
];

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

  it(
    'ships zero client JS outside the D1 allowlist: no <script> on any built page',
    () => {
      for (const file of htmlFiles) {
        const html = readFileSync(file, 'utf8');
        const relPath = relative(DIST, file);
        const scriptCount = (html.match(/<script\b/gi) ?? []).length;
        const allowed = ALLOWED_SCRIPTS.find((entry) => entry.file === relPath);
        if (!allowed) {
          expect(
            scriptCount,
            `${relPath} must have no <script>`,
          ).toBe(0);
          continue;
        }
        expect(
          scriptCount,
          `${relPath} must ship exactly one <script>: ${allowed.description}`,
        ).toBe(1);
        const script = html.match(/<script\b[\s\S]*?<\/script>/i)?.[0] ?? '';
        expect(
          script.includes(allowed.marker),
          `${relPath} script must be the ${allowed.description} script`,
        ).toBe(true);
      }
    },
  );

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
