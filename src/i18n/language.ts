// The supported language codes as a type: the keys of the LANGUAGE_PATHS table
// the pages and the sitemap read (src/i18n/language.mjs), so the type cannot
// drift from the table. Type-only module: the runtime table stays in the .mjs
// the browser scripts are inlined from.
import type { LANGUAGE_PATHS } from './language.mjs';

/** A language code the site ships: `es`, `eu` or `en`. */
export type Language = keyof typeof LANGUAGE_PATHS;
