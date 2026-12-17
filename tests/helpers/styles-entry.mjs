// The landing's CSS entry (src/styles/site.css) checked as text: which files it
// imports, in what order, and which section files it leaves out. Kept pure, so
// a broken copy of the entry can be checked the same way.

// Accepts only `@import './name.css';` forms and reports anything else.
export function entryImports(entryText) {
  const files = [];
  const problems = [];
  for (const [, target] of entryText.matchAll(/@import\s+([^;]+);/g)) {
    const m = target.trim().match(/^(['"])\.\/([\w-]+\.css)\1$/);
    if (m) files.push(m[2]);
    else problems.push(`unrecognised @import: ${target.trim()}`);
  }
  return { files, problems };
}

// order: the expected imports, in cascade order.
// styleFiles: every .css file in src/styles/.
// standalone: sheets BaseLayout loads itself, not through the entry.
export function entryProblems({ entryText, order, styleFiles, standalone }) {
  const { files, problems } = entryImports(entryText);
  const repeated = new Set(files.filter((f, i) => files.indexOf(f) !== i));
  for (const f of repeated) problems.push(`imported more than once: ${f}`);
  if (JSON.stringify(files) !== JSON.stringify(order)) {
    problems.push(`import order is ${files.join(', ')}; expected ${order.join(', ')}`);
  }
  const sections = styleFiles.filter((f) => f !== 'site.css' && !standalone.includes(f));
  for (const f of sections) {
    if (!files.includes(f)) problems.push(`section file not imported by the entry: ${f}`);
  }
  for (const f of files) {
    if (!styleFiles.includes(f)) problems.push(`entry imports a missing file: ${f}`);
  }
  return problems;
}
