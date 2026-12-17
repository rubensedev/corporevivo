// Build-time helper: composes tested browser modules into one classic inline
// script. Each module's single trailing `export { ... };` statement is removed,
// the bodies follow in order, then the entry calls. A browser rejects an export
// statement, so a source without one, or with one left after stripping, throws.

const TRAILING_EXPORT = /^export \{[\s\S]*?\};\s*$/m;
const LINE_START_EXPORT = /^export\b/m;

export interface InlineModule {
  /** File name, used in error messages. */
  name: string;
  /** Module source, e.g. `import source from './x.mjs?raw'`. */
  source: string;
}

function moduleBody({ name, source }: InlineModule): string {
  if (!TRAILING_EXPORT.test(source)) {
    throw new Error(`inline script: ${name} has no trailing export statement`);
  }
  const body = source.replace(TRAILING_EXPORT, '').trim();
  if (LINE_START_EXPORT.test(body)) {
    throw new Error(`inline script: ${name} still has an export statement after stripping`);
  }
  return body;
}

export function inlineScript(modules: readonly InlineModule[], calls: readonly string[]): string {
  return [...modules.map(moduleBody), ...calls].join('\n');
}
