import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

// Issue #31: the documented command set must expose a way to serve the site
// (`nub run dev`, `nub run preview`) instead of calling
// `node_modules/.bin/astro dev` behind the project's back. The assertions go
// through the public artefacts: package.json scripts and the command rows in
// README.md, CONTRIBUTING.md and AGENTS.md.

const DOCS = ['README.md', 'CONTRIBUTING.md', 'AGENTS.md'];

describe('package.json defines the serve scripts', () => {
  it('defines dev and preview with the astro invocations', async () => {
    const pkg = JSON.parse(await readFile('package.json', 'utf8'));
    expect(pkg.scripts.dev).toBe('astro dev');
    expect(pkg.scripts.preview).toBe('astro preview');
  });
});

describe('the docs list the two new commands', () => {
  for (const doc of DOCS) {
    it(`${doc} lists nub run dev and nub run preview`, async () => {
      const lines = (await readFile(doc, 'utf8')).split('\n');
      expect(
        lines.some((line) => line.includes('nub run dev')),
        `${doc} must list \`nub run dev\``,
      ).toBe(true);
      expect(
        lines.some((line) => line.includes('nub run preview')),
        `${doc} must list \`nub run preview\``,
      ).toBe(true);
    });
  }
});
