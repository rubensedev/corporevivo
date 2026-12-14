// Language resolver for CorporeVivo — issue #8, ADR 0002 fallback table.
//
// Pure ESM module: no DOM, Node or import-time side effects. The same source
// is imported by the unit tests and, at build time, inlined verbatim into the
// root page (src/pages/index.astro) by stripping its single trailing export
// statement, so the browser runs byte-for-byte the logic the tests cover —
// the table is never duplicated.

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
  MANUAL_CHOICE_KEY,
  detectRedirect,
  pickRedirectPath,
  resolveLanguage,
};
