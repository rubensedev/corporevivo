import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as scrollProgress from '../src/scripts/scroll-progress.mjs';

// Every inline script on a page shares one global scope. The scroll helper is the
// one intended repeat: the approach and services scripts each carry a copy, which
// is harmless because the copies are identical. Any other function name declared
// by two scripts would silently replace the other script's function.
const SHARED_HELPER_NAMES = new Set(Object.keys(scrollProgress));

const DIST_HTML = fileURLToPath(new URL('../dist/es/index.html', import.meta.url));

function inlineBodies(html) {
  return [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
}

// Function declarations at the script's base indentation (its top-level statements).
function topLevelFunctionNames(body) {
  const lines = body.split('\n').filter((line) => line.trim() !== '');
  const indent = (line) => line.match(/^\s*/)[0].length;
  const base = Math.min(...lines.map(indent));
  return lines
    .filter((line) => indent(line) === base)
    .map((line) => line.match(/^\s*function\s+([A-Za-z_$][\w$]*)\s*\(/)?.[1])
    .filter(Boolean);
}

// Names declared as top-level functions by more than one script, minus the shared helper.
function clashingNames(bodies) {
  const declaredBy = new Map();
  bodies.forEach((body, index) => {
    for (const name of new Set(topLevelFunctionNames(body))) {
      declaredBy.set(name, [...(declaredBy.get(name) ?? []), index]);
    }
  });
  return [...declaredBy]
    .filter(([name, scripts]) => scripts.length > 1 && !SHARED_HELPER_NAMES.has(name))
    .map(([name]) => name);
}

describe('global names of the inline scripts', () => {
  it('detects a top-level function that two scripts declare', () => {
    expect(clashingNames(['function drawBar() {}', 'function drawBar() {}'])).toEqual(['drawBar']);
  });

  it('allows the shared helper to be declared by two scripts', () => {
    expect(clashingNames(['function clamp01(v) { return v; }', 'function clamp01(v) { return v; }'])).toEqual([]);
  });

  it('ignores nested function declarations', () => {
    expect(
      clashingNames(['function run() {\n  function drawBar() {}\n}', 'function drawBar() {}']),
    ).toEqual([]);
  });

  it('no two inline scripts on the Spanish page declare the same top-level function, except the shared helper', () => {
    const bodies = inlineBodies(readFileSync(DIST_HTML, 'utf8'));
    expect(bodies.length).toBeGreaterThan(1);
    expect(clashingNames(bodies)).toEqual([]);
  });
});
