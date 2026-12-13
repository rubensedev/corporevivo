import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import stylelint from 'stylelint';
import { afterEach, describe, expect, it } from 'vitest';

const { lint } = stylelint;

// stylelint.config.mjs is passed by configFile so the real project config
// also applies to files outside the worktree. Scratch lives in a system
// temp dir, never in the worktree: the tokens-file override matches the
// cwd-relative path 'src/styles/tokens.css', so a temp path is correctly
// NOT exempt from the rules.
const configFile = 'stylelint.config.mjs';

let scratchDir;

afterEach(async () => {
  if (scratchDir) {
    await rm(scratchDir, { recursive: true, force: true });
    scratchDir = undefined;
  }
});

async function scratch(name, content) {
  scratchDir ??= await mkdtemp(join(tmpdir(), 'corporevivo-stylelint-'));
  const path = join(scratchDir, name);
  await writeFile(path, content, 'utf8');
  return path;
}

describe('stylelint token enforcement (ADR 0003)', () => {
  it('rejects a raw colour and a raw spacing value', async () => {
    const result = await lint({ configFile, files: ['tests/fixtures/raw-values.css'] });
    expect(result.errored).toBe(true);
    const messages = result.results.flatMap((r) => r.warnings.map((w) => w.rule));
    expect(messages.length).toBeGreaterThanOrEqual(2);
  });

  it('accepts the copied set A tokens file', async () => {
    // Guards the test itself: the file must exist where the site imports it.
    await readFile('src/styles/tokens.css', 'utf8');
    const result = await lint({ configFile, files: ['src/styles/tokens.css'] });
    expect(result.errored).toBe(false);
  });

  it('accepts CSS-wide keywords and non-colour keywords in colour properties', async () => {
    const path = await scratch(
      'keywords.css',
      'a { color: inherit; }\nb { background: transparent; }\nc { fill: currentColor; }\nd { outline: none; }\ne { color: initial; }\nf { background: unset; }\ng { color: revert; }\nh { background: revert-layer; }\n',
    );
    const result = await lint({ configFile, files: [path] });
    expect(result.errored, result.results.flatMap((r) => r.warnings.map((w) => w.rule)).join(", ")).toBe(false);
  });

  it('still rejects named raw colours next to the allowed keywords', async () => {
    const path = await scratch('named-raw.css', 'a { color: red; }\nb { background: teal; }\n');
    const result = await lint({ configFile, files: [path] });
    expect(result.errored).toBe(true);
  });

  it('does not exempt a same-content copy of the tokens file at another path', async () => {
    const path = await scratch('tokens.css', await readFile('src/styles/tokens.css', 'utf8'));
    const result = await lint({ configFile, files: [path] });
    expect(result.errored, result.results.flatMap((r) => r.warnings.map((w) => w.rule)).join(", ")).toBe(true);
  });

  it('accepts site CSS that only consumes tokens', async () => {
    const path = await scratch(
      'token-only.css',
      'main {\n  background-color: var(--bi-background);\n  color: var(--bi-text);\n  margin: 0;\n  padding: 0;\n}\n',
    );
    const result = await lint({ configFile, files: [path] });
    expect(result.errored, result.results.flatMap((r) => r.warnings.map((w) => w.rule)).join(", ")).toBe(false);
  });
});
