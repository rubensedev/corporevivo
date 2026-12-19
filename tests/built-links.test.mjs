import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { ABOUT_SLUGS, CONTACT_SLUGS, LANGS } from './helpers/landing.mjs';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

// Every internal link of every built page (#58, spec S7: "every internal link
// points to an existing built page; no broken link in dist"). The walk reads
// the real output: a page that links to a URL the build never produced, or to
// an anchor its target page does not carry, fails here.

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const toPosix = (path) => path.split('\\').join('/');

let files;
let htmlFiles;

beforeAll(() => {
  files = walk(DIST).map((file) => toPosix(relative(DIST, file)));
  htmlFiles = files.filter((file) => file.endsWith('.html'));
});

// The built file an internal URL points at: a directory route resolves to its
// index.html, a bare file (asset) to itself.
function targetOf(urlPath) {
  const rel = urlPath.replace(/^\//, '');
  if (rel === '') return 'index.html';
  if (rel.endsWith('/')) {
    const page = `${rel}index.html`;
    return files.includes(page) ? page : null;
  }
  if (files.includes(rel)) return rel;
  const page = `${rel}/index.html`;
  return files.includes(page) ? page : null;
}

function idsOf(file) {
  return new Set(
    [...readFileSync(join(DIST, file), 'utf8').matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
  );
}

// Every href of every built page that stays on the site (no scheme, no
// protocol-relative URL), with the file it appears on.
function internalHrefs() {
  const found = [];
  for (const file of htmlFiles) {
    const html = readFileSync(join(DIST, file), 'utf8');
    for (const match of html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
      const href = match[1].replace(/&amp;/g, '&');
      if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) continue;
      found.push({ file, href });
    }
  }
  return found;
}

describe('internal links of the built output', () => {
  it('every internal href points at an existing built page or file, and its anchor at an existing id', () => {
    const problems = [];
    for (const { file, href } of internalHrefs()) {
      const [urlPath, ...rest] = href.split('#');
      const anchor = rest.join('#');
      if (urlPath === '') {
        // Same-page anchor.
        if (anchor && !idsOf(file).has(anchor)) problems.push(`${file}: #${anchor} has no target`);
        continue;
      }
      if (!urlPath.startsWith('/')) {
        problems.push(`${file}: relative href ${href} is not a site-absolute internal link`);
        continue;
      }
      const target = targetOf(urlPath);
      if (!target) {
        problems.push(`${file}: ${href} points at no built page or file`);
        continue;
      }
      if (anchor && target.endsWith('.html') && !idsOf(target).has(anchor)) {
        problems.push(`${file}: ${href} points at #${anchor}, missing on ${target}`);
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  it('every built page is reachable from the language homes and their inner pages', () => {
    const linked = new Set(
      internalHrefs()
        .map(({ href }) => targetOf(href.split('#')[0]))
        .filter(Boolean),
    );
    for (const lang of LANGS) {
      expect(linked.has(`${lang}/index.html`), `${lang} home is linked`).toBe(true);
      expect(
        linked.has(`${lang}/${CONTACT_SLUGS[lang]}/index.html`),
        `${lang} Contact page is linked`,
      ).toBe(true);
      expect(
        linked.has(`${lang}/${ABOUT_SLUGS[lang]}/index.html`),
        `${lang} Sobre mí page is linked`,
      ).toBe(true);
    }
  });
});

describe('translated Contact routes in the built output (#58, specs S1 and S7)', () => {
  it('builds each Contact page at its own translated slug', () => {
    for (const lang of LANGS) {
      const file = join(DIST, lang, CONTACT_SLUGS[lang], 'index.html');
      expect(existsSync(file), `dist/${lang}/${CONTACT_SLUGS[lang]}/index.html exists`).toBe(true);
      const html = readFileSync(file, 'utf8');
      expect(html, `/${lang}/${CONTACT_SLUGS[lang]}/ is a page of its own language`).toContain(
        `<html lang="${lang}"`,
      );
    }
  });

  it('the old untranslated eu and en Contact URLs no longer exist', () => {
    for (const lang of ['eu', 'en']) {
      expect(
        existsSync(join(DIST, lang, 'contacto', 'index.html')),
        `dist/${lang}/contacto/index.html is gone`,
      ).toBe(false);
    }
    const stale = internalHrefs().filter(({ href }) =>
      ['/eu/contacto/', '/en/contacto/'].some((old) => href === old || href.startsWith(`${old}#`)),
    );
    expect(stale, JSON.stringify(stale)).toEqual([]);
  });
});
