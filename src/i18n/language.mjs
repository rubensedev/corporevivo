// Language resolver and switcher logic for CorporeVivo — issue #8, ADR 0002
// fallback table.
//
// Pure ESM module: no Node or import-time side effects. The unit tests import
// it directly; at build time the same source is inlined verbatim (by stripping
// its single trailing export statement) into the root page and, for the T2
// switcher, into every language page — each with a different entry call
// (`detectRedirect()` / `enhanceSwitcher()`) appended after the body. The
// browser therefore runs byte-for-byte the logic the tests cover, with no
// duplicate copy of the table or of the switcher mapping.
//
// The `detect*` / `enhance*` / `remember*` entry points touch `window` and
// `document` but are never called at import time; the pure functions they wrap
// are what the tests cover.

// The central slug table (#58, spec S2): the same file the routes, the header,
// the footer and the sitemap read. The inliner composes it ahead of this module
// and drops the import line, so the browser runs one table, never a copy.
import { PAGE_SLUGS, pageBySlug } from './slugs.mjs';

// Rule for an ordered list of device language tags (navigator.languages /
// Accept-Language order, most preferred first): walk the list and decide on
// the first tag that maps to a supported rule — eu* → eu, es* or one of
// Spain's other local languages → es. Tags that map to neither are skipped,
// because a later preference can still name a supported language; if no tag
// does:
//   - empty or missing list → es (spec S4: the device told us nothing, and
//     Spanish is the default language);
//   - list with only unsupported tags → en ("everything else").

// Spain's local languages other than Basque, keyed by primary subtag (the
// part before the first "-" of a tag like "ca-ES"): Catalan (ca), Galician
// (gl), Galician-Asturian (glc), Asturian (ast), Occitan/Aranese (oc),
// Aragonese (an), Extremaduran (ext). The set stays open — the ADR writes
// "…" — but anything unknown resolves to en, never to es.
const SPAIN_LOCAL = new Set(['ca', 'gl', 'glc', 'ast', 'oc', 'an', 'ext']);

const LANGUAGE_PATHS = { es: '/es/', eu: '/eu/', en: '/en/' };

// localStorage key for the language switcher's remembered manual choice (T2).
// A remembered choice always wins over device detection.
const MANUAL_CHOICE_KEY = 'corporevivo:language';

function primarySubtag(tag) {
  return String(tag).trim().toLowerCase().split('-')[0];
}

function resolveLanguage(tags) {
  let sawTag = false;
  for (const tag of Array.isArray(tags) ? tags : []) {
    const primary = primarySubtag(tag);
    if (!primary) continue;
    sawTag = true;
    if (primary === 'eu') return 'eu';
    if (primary === 'es' || SPAIN_LOCAL.has(primary)) return 'es';
  }
  return sawTag ? 'en' : 'es';
}

// The root `/` redirect decision (spec S3): a remembered manual choice wins
// over detection; an invalid remembered value falls back to detection.
function pickRedirectPath({ manualChoice = null, languages = [] } = {}) {
  if (manualChoice && LANGUAGE_PATHS[manualChoice]) {
    return LANGUAGE_PATHS[manualChoice];
  }
  return LANGUAGE_PATHS[resolveLanguage(languages)];
}

// The switcher's path mapping (spec S5 of odd/tasks/i18n.md; the translated
// slugs of spec S4 of #58): the equivalent page of `path` in `targetLang`. The
// language is the first path segment (`/es/…`), and the slug of a page the
// central table translates (src/i18n/slugs.mjs) is swapped for the target
// language's slug — the es slug of Contact becomes the eu one and then the en
// one.
// An inner page with no table row keeps its slug, so future pages keep working
// without changes here. Returns null for a path outside the language routes or
// an unsupported target language.
function switchPath({ path, targetLang }) {
  if (!LANGUAGE_PATHS[targetLang]) return null;
  const segments = String(path).split('/');
  const sourceLang = segments[1];
  if (!LANGUAGE_PATHS[sourceLang]) return null;
  segments[1] = targetLang;
  const page = pageBySlug(sourceLang, segments[2]);
  if (page) segments[2] = PAGE_SLUGS[page][targetLang];
  return segments.join('/');
}

// The switcher link for a target language: the equivalent path plus the
// current section anchor, so switching keeps the same section (spec S5).
// `hash` is the anchor name without the leading '#'; without one the plain
// equivalent link is returned — the no-JS behaviour.
function switchHref({ path, targetLang, hash = '' }) {
  const target = switchPath({ path, targetLang });
  if (!target) return null;
  return hash ? `${target}#${hash}` : target;
}

// The storage entry the switcher writes when the visitor picks a language
// (spec S5): the shared MANUAL_CHOICE_KEY and the chosen language code, the
// same shape the root redirect reads. The pure shape is what the tests cover.
function choiceEntry(lang) {
  if (!LANGUAGE_PATHS[lang]) return null;
  return { key: MANUAL_CHOICE_KEY, value: lang };
}

// Runs only in the browser, from the inline script on the language pages.
function rememberChoice(lang) {
  const entry = choiceEntry(lang);
  if (!entry) return;
  try {
    window.localStorage.setItem(entry.key, entry.value);
  } catch {
    // Storage can be unavailable (private mode, blocked); the link still
    // navigates and detection simply keeps deciding next time.
  }
}

// Runs only in the browser, from the inline script on the language pages:
// rewrites each switcher link to carry the current section anchor (when
// present) and stores the manual choice on click, so it wins over detection
// on the next root visit (spec S5).
function enhanceSwitcher() {
  const hash = window.location.hash.slice(1);
  for (const link of document.querySelectorAll('[data-switch-language]')) {
    const targetLang = link.getAttribute('data-switch-language');
    if (hash) {
      const withHash = switchHref({
        path: link.getAttribute('href'),
        targetLang,
        hash,
      });
      if (withHash) link.setAttribute('href', withHash);
    }
    link.addEventListener('click', () => rememberChoice(targetLang));
  }
}

// Runs only in the browser, from the inlined script on the root page.
function detectRedirect() {
  let manualChoice = null;
  try {
    manualChoice = window.localStorage.getItem(MANUAL_CHOICE_KEY);
  } catch {
    // Storage can be unavailable (private mode, blocked); detection proceeds.
  }
  const languages = navigator.languages?.length
    ? [...navigator.languages]
    : navigator.language
      ? [navigator.language]
      : [];
  window.location.replace(pickRedirectPath({ manualChoice, languages }));
}

export {
  LANGUAGE_PATHS,
  MANUAL_CHOICE_KEY,
  choiceEntry,
  detectRedirect,
  enhanceSwitcher,
  pickRedirectPath,
  rememberChoice,
  resolveLanguage,
  switchHref,
  switchPath,
};
