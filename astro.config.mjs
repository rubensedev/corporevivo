// @ts-check
import { existsSync, readdirSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// The @fontsource-variable packages are installed by nub as symlinks into its
// global package store outside the project root, so the dev server's
// fs.allow rejects their woff2 files with 403. Setting `allow` replaces
// Vite's default list, so the project root is kept explicitly and each font
// package's real (resolved) directory is added. Strict mode stays on, and
// plain (non-symlinked) installs already live under the project root.
const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const fontPackages = join(projectRoot, 'node_modules', '@fontsource-variable');
const fontRoots = existsSync(fontPackages)
  ? readdirSync(fontPackages).map((name) => realpathSync(join(fontPackages, name)))
  : [];

// Static Astro site at the repository root per ADR 0002.
// Theme toggle (#9), booking (#16), analytics (#20) and the AI-crawler
// policy (#17) are later issues; the scaffold lays only the base.
export default defineConfig({
  // Provisional origin per decision D2 of odd/tasks/i18n.md (#8): the domain
  // is still open in #5, so https://corporevivo.com is used until then. It is
  // needed for the absolute hreflang URLs of the language pages and, later,
  // for the sitemap (T3).
  site: 'https://corporevivo.com',
  vite: {
    server: {
      fs: {
        allow: [projectRoot, ...fontRoots],
      },
    },
  },
});
