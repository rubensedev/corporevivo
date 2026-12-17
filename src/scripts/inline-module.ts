// Build-time helper: composes tested browser modules into one classic inline
// script. Each module's single trailing `export { ... };` statement is removed,
// the bodies follow in order, then the entry calls. A module that imports a
// sibling module with a plain relative `import { ... } from './name';` (the
// slug table ahead of the language script, #58) has that import removed too:
// the sibling must be composed before it, and its body inlined first is what
// makes the imported names resolve. A browser rejects an export or an import
// statement, so a source that keeps one after stripping, or that imports a
// sibling missing from the composition, throws.

const TRAILING_EXPORT = /^export \{[\s\S]*?\};\s*$/m;
const LINE_START_EXPORT = /^export\b/m;
const LINE_START_IMPORT = /^import\b/m;
const SIBLING_IMPORT = /^import\s+\{[^}]*\}\s+from\s+'\.\/([^']+)';\s*$/;

export interface InlineModule {
  /** File name, used in error messages. */
  name: string;
  /** Module source, e.g. `import source from './x.mjs?raw'`. */
  source: string;
}

function moduleBody({ name, source }: InlineModule, earlier: readonly string[]): string {
  if (!TRAILING_EXPORT.test(source)) {
    throw new Error(`inline script: ${name} has no trailing export statement`);
  }
  const body = source
    .replace(TRAILING_EXPORT, '')
    .split('\n')
    .filter((line) => {
      const sibling = line.match(SIBLING_IMPORT)?.[1];
      if (!sibling) return true;
      if (!earlier.includes(sibling)) {
        throw new Error(
          `inline script: ${name} imports ./${sibling}, which is not inlined before it`,
        );
      }
      return false;
    })
    .join('\n')
    .trim();
  if (LINE_START_EXPORT.test(body)) {
    throw new Error(`inline script: ${name} still has an export statement after stripping`);
  }
  if (LINE_START_IMPORT.test(body)) {
    throw new Error(`inline script: ${name} still has an import statement after stripping`);
  }
  return body;
}

export function inlineScript(modules: readonly InlineModule[], calls: readonly string[]): string {
  const names = modules.map((module) => module.name);
  return [
    ...modules.map((module, index) => moduleBody(module, names.slice(0, index))),
    ...calls,
  ].join('\n');
}
