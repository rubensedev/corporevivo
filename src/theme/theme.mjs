// Theme choice for CorporeVivo — issue #9, spec S8 of odd/tasks/footer-theme.md.
//
// Pure ESM module: no import-time side effects. The unit tests import it
// directly; at build time its body is inlined verbatim (its single trailing
// export statement stripped) into the <head> of every page, with the entry
// call `applyStoredTheme()` appended, so the browser runs byte-for-byte the
// logic the tests cover. It follows the same contract as
// src/i18n/language.mjs.
//
// Three choices, as on the artboard (design/landing/02-bloques-limpios.html):
//   - 'device' (Automático): no data-theme attribute, so the CSS follows the
//     device's prefers-color-scheme (src/styles/tokens.css, site.css);
//   - 'light' and 'dark': data-theme="light" or "dark" on <html>.
// The remembered choice lives in localStorage under THEME_STORAGE_KEY. Only
// light and dark are written; Automático removes the key, so a later visit
// follows the device again.

const THEME_STORAGE_KEY = 'corporevivo:theme';

// Any value that is not a known choice means "follow the device".
function normalizeThemeChoice(value) {
  return value === 'light' || value === 'dark' ? value : 'device';
}

// The remembered choice. No storage (blocked, or the access itself threw) or
// an unreadable value means no remembered choice: the device decides.
function readStoredTheme(storage) {
  if (!storage) return 'device';
  try {
    return normalizeThemeChoice(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'device';
  }
}

// Remembers a light or dark choice; Automático clears it. A storage that is
// unavailable (private mode, blocked) still lets the switch work for this visit.
function writeStoredTheme(storage, choice) {
  if (!storage) return;
  try {
    if (normalizeThemeChoice(choice) === 'device') {
      storage.removeItem(THEME_STORAGE_KEY);
    } else {
      storage.setItem(THEME_STORAGE_KEY, choice);
    }
  } catch {
    // Storage unavailable: the choice applies to this page only.
  }
}

// Sets or removes the data-theme attribute on the root element.
function applyThemeChoice(root, choice) {
  const value = normalizeThemeChoice(choice);
  if (value === 'device') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', value);
  }
}

// Wires the theme radios on the page. Each radio carries its choice in
// data-theme-choice. The radios are one group whatever their number: the
// mobile menu's copy, and the footer's when it lands, both show the same
// choice. The checked state starts from the applied choice (the root's
// data-theme, set by the head script before paint); a change applies it,
// remembers it and checks the same option in every copy. Assigning `checked`
// fires no change event, so the sync cannot recurse.
function bindThemeSwitches({ root, radios, storage }) {
  const sync = (choice) => {
    for (const radio of radios) {
      radio.checked = radio.getAttribute('data-theme-choice') === choice;
    }
  };
  sync(normalizeThemeChoice(root.getAttribute('data-theme')));
  for (const radio of radios) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      const choice = normalizeThemeChoice(radio.getAttribute('data-theme-choice'));
      applyThemeChoice(root, choice);
      writeStoredTheme(storage, choice);
      sync(choice);
    });
  }
}

// The browser's localStorage, or null when the page cannot reach it.
function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// Runs in the browser from the head script, before the first paint.
function applyStoredTheme() {
  applyThemeChoice(document.documentElement, readStoredTheme(browserStorage()));
}

// Runs in the browser once the DOM is parsed (the head script registers it):
// every switch copy on the page is wired, one copy or several.
function enhanceThemeSwitches() {
  bindThemeSwitches({
    root: document.documentElement,
    radios: [...document.querySelectorAll('input[data-theme-choice]')],
    storage: browserStorage(),
  });
}

export {
  THEME_STORAGE_KEY,
  applyStoredTheme,
  applyThemeChoice,
  bindThemeSwitches,
  enhanceThemeSwitches,
  normalizeThemeChoice,
  readStoredTheme,
  writeStoredTheme,
};
