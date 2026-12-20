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

// Client-JS allowlist: the root `/` language-detection script and, on every
// language page, the language switcher script, both inlined at build time from
// src/i18n/language.mjs (the same tested module body with a different entry
// call). Also allowed, each inlined from its component: the site header script
// (transparent-over-hero header and mobile menu), the approach step markers, the
// hero-entrance head line (one synchronous line that sets html.m-enter before
// the first paint), and the services, testimonials, closing and footer-logo
// scripts (the pinned .fx runs) and the Contacto FAQPage JSON-LD data script.
// The Contacto map loads in a plain iframe and its WhatsApp message is a
// no-JS form, so the page ships no map script (specs S9, S12). The markers
// identify each script.
const ALLOWED_SCRIPTS = [
  { file: 'index.html', description: 'root language detection', marker: 'detectRedirect', count: 1 },
  { file: join('es', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('eu', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('en', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('es', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('eu', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('en', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('es', 'index.html'), description: 'approach step markers', marker: 'enhanceApproachSteps', count: 1 },
  { file: join('eu', 'index.html'), description: 'approach step markers', marker: 'enhanceApproachSteps', count: 1 },
  { file: join('en', 'index.html'), description: 'approach step markers', marker: 'enhanceApproachSteps', count: 1 },
  { file: join('es', 'index.html'), description: 'hero entrance head line', marker: 'm-enter', count: 1 },
  { file: join('eu', 'index.html'), description: 'hero entrance head line', marker: 'm-enter', count: 1 },
  { file: join('en', 'index.html'), description: 'hero entrance head line', marker: 'm-enter', count: 1 },
  { file: join('es', 'index.html'), description: 'services track scroll', marker: 'enhanceServicesTrack', count: 1 },
  { file: join('eu', 'index.html'), description: 'services track scroll', marker: 'enhanceServicesTrack', count: 1 },
  { file: join('en', 'index.html'), description: 'services track scroll', marker: 'enhanceServicesTrack', count: 1 },
  { file: join('es', 'index.html'), description: 'testimonials scroll', marker: 'enhanceTestimonials', count: 1 },
  { file: join('eu', 'index.html'), description: 'testimonials scroll', marker: 'enhanceTestimonials', count: 1 },
  { file: join('en', 'index.html'), description: 'testimonials scroll', marker: 'enhanceTestimonials', count: 1 },
  { file: join('es', 'index.html'), description: 'closing scroll', marker: 'enhanceClosing', count: 1 },
  { file: join('eu', 'index.html'), description: 'closing scroll', marker: 'enhanceClosing', count: 1 },
  { file: join('en', 'index.html'), description: 'closing scroll', marker: 'enhanceClosing', count: 1 },
  { file: join('es', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('eu', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('en', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  // The root page shares the footer, so it carries the logo reveal too.
  { file: 'index.html', description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  // One inline script in <head> on every page, the root `/` included: it applies
  // the remembered light/dark choice before the first paint and wires the theme
  // radios. Inlined from src/theme/theme.mjs, the tested module body.
  { file: 'index.html', description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('es', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('eu', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('en', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('es', 'contacto', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('es', 'contacto', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('es', 'contacto', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('es', 'contacto', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('es', 'contacto', 'index.html'), description: 'FAQPage JSON-LD', marker: 'FAQPage', count: 1 },
  { file: join('eu', 'harremana', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('eu', 'harremana', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('eu', 'harremana', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('eu', 'harremana', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('eu', 'harremana', 'index.html'), description: 'FAQPage JSON-LD', marker: 'FAQPage', count: 1 },
  { file: join('en', 'contact', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('en', 'contact', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('en', 'contact', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('en', 'contact', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('en', 'contact', 'index.html'), description: 'FAQPage JSON-LD', marker: 'FAQPage', count: 1 },
  // Sobre mí page (#55): theme head script, shared header, footer logo reveal,
  // language switcher (the slug table maps its translated route) and the video
  // facade script of its three real Shorts.
  { file: join('es', 'sobre-mi', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('es', 'sobre-mi', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('es', 'sobre-mi', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('es', 'sobre-mi', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('es', 'sobre-mi', 'index.html'), description: 'video facade click-to-load', marker: 'enhanceVideoFacades', count: 1 },
  { file: join('eu', 'niri-buruz', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('eu', 'niri-buruz', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('eu', 'niri-buruz', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('eu', 'niri-buruz', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('eu', 'niri-buruz', 'index.html'), description: 'video facade click-to-load', marker: 'enhanceVideoFacades', count: 1 },
  { file: join('en', 'about', 'index.html'), description: 'theme head script', marker: 'applyStoredTheme', count: 1 },
  { file: join('en', 'about', 'index.html'), description: 'site header (nav + mobile menu)', marker: 'enhanceSiteHeader', count: 1 },
  { file: join('en', 'about', 'index.html'), description: 'footer logo reveal', marker: 'enhanceFooterName', count: 1 },
  { file: join('en', 'about', 'index.html'), description: 'language switcher', marker: 'enhanceSwitcher', count: 1 },
  { file: join('en', 'about', 'index.html'), description: 'video facade click-to-load', marker: 'enhanceVideoFacades', count: 1 },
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
    'ships zero client JS outside the allowlist: no <script> on any built page',
    () => {
      for (const file of htmlFiles) {
        const html = readFileSync(file, 'utf8');
        const relPath = relative(DIST, file);
        const scriptCount = (html.match(/<script\b/gi) ?? []).length;
        const allowedScripts = ALLOWED_SCRIPTS.filter((entry) => entry.file === relPath);
        if (allowedScripts.length === 0) {
          expect(
            scriptCount,
            `${relPath} must have no <script>`,
          ).toBe(0);
          continue;
        }
        expect(
          scriptCount,
          `${relPath} must ship exactly ${allowedScripts.length} <script>: ${allowedScripts.map((s) => s.description).join(', ')}`,
        ).toBe(allowedScripts.length);
        for (const allowed of allowedScripts) {
          const scripts = html.match(/<script\b[\s\S]*?<\/script>/gi) ?? [];
          expect(
            scripts.some((script) => script.includes(allowed.marker)),
            `${relPath} must ship the ${allowed.description} script`,
          ).toBe(true);
        }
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
