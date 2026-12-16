import { describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyThemeChoice,
  bindThemeSwitches,
  normalizeThemeChoice,
  readStoredTheme,
  writeStoredTheme,
} from '../src/theme/theme.mjs';
import themeSource from '../src/theme/theme.mjs?raw';

// Theme choice (issue #9, spec S8 of odd/tasks/footer-theme.md). The module
// is the one body the build inlines into every page's <head> (its trailing
// export statement stripped), so these tests cover the browser's logic.

function fakeRoot(initial = null) {
  const attributes = new Map(initial ? [['data-theme', initial]] : []);
  return {
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, String(value)),
    removeAttribute: (name) => attributes.delete(name),
    attributes,
  };
}

function fakeStorage(initial = {}, { broken = false } = {}) {
  const items = new Map(Object.entries(initial));
  const calls = [];
  const guard = () => {
    if (broken) throw new Error('storage unavailable');
  };
  return {
    items,
    calls,
    getItem: (key) => {
      guard();
      calls.push(['getItem', key]);
      return items.has(key) ? items.get(key) : null;
    },
    setItem: (key, value) => {
      guard();
      calls.push(['setItem', key, value]);
      items.set(key, String(value));
    },
    removeItem: (key) => {
      guard();
      calls.push(['removeItem', key]);
      items.delete(key);
    },
  };
}

// A radio of the switch; `choice` is its data-theme-choice value. `fire()`
// dispatches a change event the way the browser does for a user's pick;
// assigning `checked` alone dispatches nothing.
function fakeRadio(choice, checked = false) {
  const listeners = [];
  return {
    checked,
    getAttribute: (name) => (name === 'data-theme-choice' ? choice : null),
    addEventListener: (type, fn) => {
      if (type === 'change') listeners.push(fn);
    },
    fire() {
      for (const fn of listeners) fn({ target: this });
    },
    pick() {
      this.checked = true;
      this.fire();
    },
  };
}

describe('theme storage key and choices (issue #9, spec S8)', () => {
  it('stores the choice under the corporevivo:theme key', () => {
    expect(THEME_STORAGE_KEY).toBe('corporevivo:theme');
  });

  it('normalises to light, dark or device (Automático); anything else is device', () => {
    expect(normalizeThemeChoice('light')).toBe('light');
    expect(normalizeThemeChoice('dark')).toBe('dark');
    expect(normalizeThemeChoice('device')).toBe('device');
    expect(normalizeThemeChoice(null)).toBe('device');
    expect(normalizeThemeChoice(undefined)).toBe('device');
    expect(normalizeThemeChoice('')).toBe('device');
    expect(normalizeThemeChoice('blue')).toBe('device');
  });
});

describe('remembered choice (issue #9, spec S8)', () => {
  it('reads a stored light or dark choice', () => {
    expect(readStoredTheme(fakeStorage({ 'corporevivo:theme': 'dark' }))).toBe('dark');
    expect(readStoredTheme(fakeStorage({ 'corporevivo:theme': 'light' }))).toBe('light');
  });

  it('an absent, invalid or unreadable value falls back to the device setting', () => {
    expect(readStoredTheme(fakeStorage())).toBe('device');
    expect(readStoredTheme(fakeStorage({ 'corporevivo:theme': 'sepia' }))).toBe('device');
    expect(readStoredTheme(fakeStorage({}, { broken: true }))).toBe('device');
    expect(readStoredTheme(null)).toBe('device');
  });

  it('writes light and dark, and clears the key for Automático so the device decides again', () => {
    const storage = fakeStorage({ 'corporevivo:theme': 'dark' });
    writeStoredTheme(storage, 'light');
    expect(storage.items.get('corporevivo:theme')).toBe('light');
    writeStoredTheme(storage, 'device');
    expect(storage.items.has('corporevivo:theme')).toBe(false);
  });

  it('a storage that throws or is missing never breaks the switch', () => {
    expect(() => writeStoredTheme(fakeStorage({}, { broken: true }), 'dark')).not.toThrow();
    expect(() => writeStoredTheme(null, 'dark')).not.toThrow();
  });
});

describe('applying the choice to <html> (issue #9, spec S8)', () => {
  it('light and dark set data-theme; device and invalid values remove it (the CSS follows the device)', () => {
    const root = fakeRoot('dark');
    applyThemeChoice(root, 'light');
    expect(root.getAttribute('data-theme')).toBe('light');
    applyThemeChoice(root, 'dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    applyThemeChoice(root, 'device');
    expect(root.getAttribute('data-theme')).toBeNull();
    applyThemeChoice(root, 'blue');
    expect(root.getAttribute('data-theme')).toBeNull();
  });
});

describe('the switch: one copy or two, one choice (issue #9, spec S8)', () => {
  it('a single copy shows the applied choice, then applies, remembers and re-checks each pick', () => {
    const root = fakeRoot('dark'); // the head script already applied the stored dark choice
    const storage = fakeStorage({ 'corporevivo:theme': 'dark' });
    const device = fakeRadio('device');
    const light = fakeRadio('light');
    const dark = fakeRadio('dark');
    bindThemeSwitches({ root, radios: [device, light, dark], storage });
    expect([device.checked, light.checked, dark.checked]).toEqual([false, false, true]);

    light.pick();
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(storage.items.get('corporevivo:theme')).toBe('light');
    expect([device.checked, light.checked, dark.checked]).toEqual([false, true, false]);

    device.pick();
    expect(root.getAttribute('data-theme')).toBeNull();
    expect(storage.items.has('corporevivo:theme')).toBe(false);
    expect([device.checked, light.checked, dark.checked]).toEqual([true, false, false]);
  });

  it('with no stored choice and no attribute, Automático is the shown choice', () => {
    const device = fakeRadio('device');
    const dark = fakeRadio('dark');
    bindThemeSwitches({ root: fakeRoot(), radios: [device, dark], storage: fakeStorage() });
    expect([device.checked, dark.checked]).toEqual([true, false]);
  });

  it('two copies (footer and mobile menu) stay in step: a pick in one checks the same option in the other', () => {
    const root = fakeRoot();
    const storage = fakeStorage();
    const footer = [fakeRadio('device', true), fakeRadio('light'), fakeRadio('dark')];
    const menu = [fakeRadio('device', true), fakeRadio('light'), fakeRadio('dark')];
    bindThemeSwitches({ root, radios: [...footer, ...menu], storage });

    menu[2].pick();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(storage.items.get('corporevivo:theme')).toBe('dark');
    expect(footer.map((r) => r.checked)).toEqual([false, false, true]);
    expect(menu.map((r) => r.checked)).toEqual([false, false, true]);
  });

  it('a change event on a radio that is not checked does nothing', () => {
    const root = fakeRoot();
    const storage = fakeStorage();
    const device = fakeRadio('device', true);
    const dark = fakeRadio('dark');
    bindThemeSwitches({ root, radios: [device, dark], storage });
    dark.fire();
    expect(root.getAttribute('data-theme')).toBeNull();
    expect(storage.calls).toEqual([]);
  });
});

describe('inlined body (issue #9, spec S8)', () => {
  it('the module body, without its export statement, compiles as a classic inline script', () => {
    const body = themeSource.replace(/^export \{[\s\S]*?\};\s*$/m, '').trim();
    expect(body).not.toMatch(/^export\b/m);
    expect(() => new Function(body)).not.toThrow();
  });
});
