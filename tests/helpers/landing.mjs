import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Shared by the landing test files (tests/landing-*.test.mjs). Vitest collects
// only *.test.mjs, so this module is imported by the tests and never run.

export const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
export const LANGS = ['es', 'eu', 'en'];
export const LANGUAGE_PATHS = { es: '/es/', eu: '/eu/', en: '/en/' };

// The translated Contact slug of each language (spec S1 of
// odd/tasks/translated-routes.md), pinned literally here so a change to the
// central table (src/i18n/slugs.mjs) breaks the tests that read the built pages.
export const CONTACT_SLUGS = { es: 'contacto', eu: 'harremana', en: 'contact' };
export const contactPath = (lang) => `/${lang}/${CONTACT_SLUGS[lang]}/`;
export const contactFile = (lang) => join(DIST, lang, CONTACT_SLUGS[lang], 'index.html');

// The translated Sobre mí slug of each language (#55, spec S2), pinned
// literally here so a change to the central table breaks the tests that read
// the built pages.
export const ABOUT_SLUGS = { es: 'sobre-mi', eu: 'niri-buruz', en: 'about' };
export const aboutPath = (lang) => `/${lang}/${ABOUT_SLUGS[lang]}/`;
export const aboutFile = (lang) => join(DIST, lang, ABOUT_SLUGS[lang], 'index.html');

// The booking CTA is a placeholder until the real TidyCal URL exists: every
// built CTA links to the current language's home in a new tab. The TidyCal URL
// must not ship before then (docs/knowledge/site-copy.md).
export const TIDYCAL = 'tidycal.com';

// Minimal frontmatter reader for the copy drafts (no YAML dependency): the
// tests read the same source the pages render, so a copy change cannot
// silently break the pages the tests pin.
export function copyFile(lang, name) {
  const raw = readFileSync(join('src', 'content', 'copy', lang, `${name}.md`), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const scalar = (key) =>
    fm.match(new RegExp(`^\\s*${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  return {
    raw,
    title: scalar('title'),
    subtitle: scalar('subtitle'),
    ctaLabel: scalar('label'),
    ctaHref: scalar('href'),
    anchor: scalar('anchor'),
    whatsappMessage: scalar('whatsapp_message'),
    addressNote: scalar('address_note'),
  };
}

// The built HTML of each language home, keyed by language.
export function readPages() {
  return Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(join(DIST, lang, 'index.html'), 'utf8')]),
  );
}

// All anchor hrefs (in-page `#…` links) of an element with the given tag.
export function anchorHrefs(html, tag = 'a') {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*href="#([^"]*)"`, 'g'))].map((m) => m[1]);
}

export const footerOf = (html) => html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';

// Every <a> of an HTML fragment: its href, target, rel and visible text.
export function footerLinks(html) {
  const attr = (attrs, name) => attrs.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: attr(m[1], 'href'),
    target: attr(m[1], 'target'),
    rel: attr(m[1], 'rel'),
    text: m[2].replace(/<[^>]+>/g, '').trim(),
  }));
}

// The mobile menu panel: it carries the theme switch and the language switcher.
export function menuOf(html) {
  return html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
}

// The inline script that runs one client-side effect, from its function name.
export function effectScript(page, fn) {
  return (
    page.match(new RegExp(`<script>[\\s\\S]*?function ${fn}[\\s\\S]*?<\\/script>`))?.[0] ?? ''
  );
}

// Every built stylesheet, joined: the CSS text the landing tests read.
export function builtCss() {
  return readdirSync(DIST, { recursive: true })
    .filter((file) => String(file).endsWith('.css'))
    .map((file) => readFileSync(join(DIST, String(file)), 'utf8'))
    .join('\n');
}

// The bodies of every @media block whose header passes `test`, joined. Blocks
// may be split or nested by the minifier, so the test sees each body on its own.
export function mediaCss(css, test) {
  const bodies = [];
  let from = 0;
  for (;;) {
    const start = css.indexOf('@media', from);
    if (start === -1) break;
    const open = css.indexOf('{', start);
    let depth = 0;
    let end = open;
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++;
      if (css[i] === '}') {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (test(css.slice(start, open))) bodies.push(css.slice(open + 1, end));
    from = end + 1;
  }
  return bodies.join('\n');
}

// Selector text without the minifier's spacing: `a > b`, `a>b` and `a,b` are compared alike.
const squash = (text) => text.replace(/\s*([>+~,()])\s*/g, '$1').replace(/\s+/g, ' ').trim();

// A declaration block as a Map of property → value (the last one wins).
export function parseDecls(body) {
  const decls = new Map();
  for (const chunk of body.split(';')) {
    const colon = chunk.indexOf(':');
    if (colon > 0) decls.set(chunk.slice(0, colon).trim().toLowerCase(), chunk.slice(colon + 1).trim());
  }
  return decls;
}

// The declaration maps of every rule that lists `selector` among its
// comma-separated selectors. Merged selector lists and reordered declarations
// therefore match the same rule. The minifier scopes nested rules with their
// ancestor (`.footer-social:hover` is written `.footer .footer-social:hover`),
// so a selector also matches a rule whose selector ends with it.
export function declRules(css, selector) {
  const want = squash(selector);
  const matches = (part) => {
    const text = squash(part);
    return text === want || text.endsWith(` ${want}`);
  };
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, list]) => list.split(',').some(matches))
    .map(([, , body]) => parseDecls(body));
}

// Like declRules, but only rules whose selector list names `selector` exactly,
// with no scoped ancestor (`.svc-btn` does not match `html.fx .svc-btn`).
export function exactDeclRules(css, selector) {
  const want = squash(selector);
  const matches = (part) => squash(part) === want;
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, list]) => list.split(',').some(matches))
    .map(([, , body]) => parseDecls(body));
}

// Whether a rule for `selector` sets `prop` to a value matching `pattern`.
export function hasDecl(css, selector, prop, pattern = /.*/) {
  return declRules(css, selector).some((d) => d.has(prop) && pattern.test(d.get(prop)));
}

// The first value of `prop` that a rule for `selector` sets, or undefined.
export function declValue(css, selector, prop) {
  return declRules(css, selector)
    .map((d) => d.get(prop))
    .find((value) => value !== undefined);
}

// Whether the `flex` of a rule for `selector` lets the item grow:
// `auto` and `1 1 auto` grow, `none` and `0 0 auto` do not.
export function growsIn(css, selector) {
  return declRules(css, selector).some((d) => {
    const value = d.get('flex');
    if (value === undefined || value === 'none') return false;
    if (value === 'auto') return true;
    return (parseFloat(value) || 0) > 0;
  });
}

// The top-level tokens of a track list: spaces inside parentheses do not split.
export function tracks(value) {
  const out = [];
  let depth = 0;
  let token = '';
  for (const ch of value.trim()) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (/\s/.test(ch) && depth === 0) {
      if (token) out.push(token);
      token = '';
    } else {
      token += ch;
    }
  }
  if (token) out.push(token);
  return out;
}
