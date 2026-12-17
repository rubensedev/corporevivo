import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: ['./tests/global-setup.mjs'],
    // Sibling git worktrees live under .worktrees/: they are other checkouts,
    // so their tests must not be collected by `nub run test`.
    exclude: [...configDefaults.exclude, '.worktrees/**'],
  },
});
