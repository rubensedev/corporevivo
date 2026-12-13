import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

describe('README documents the nub workflow', () => {
  let readme;

  it('loads', async () => {
    readme = await readFile('README.md', 'utf8');
    expect(readme).toContain('## Working on this project');
  });

  it.each([
    'nub install',
    'nub add',
    'nub run build',
    'nub run lint',
    'nub run test',
    'nubx',
  ])('mentions %s', async (command) => {
    readme ??= await readFile('README.md', 'utf8');
    expect(readme).toContain(command);
  });
});
