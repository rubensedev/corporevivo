# CorporeVivo design system (board for the three landing directions)

Light theme first (ODD `odd/tasks/landing-directions.md` S3); the chosen artboard
(02 «Bloques limpios») now also carries the dark theme and the footer switch (S11,
T4) — see «Dark theme» below. This file was produced by gentle-design's "Design
system sync" from the project's design sources and is the token reference every
artboard under `design/<slug>/` must follow.

**Sources read (never edited):**

- `brand-identity/corporevivo/kit/A/tokens/tokens.css` — colour tokens (kit A, "Current brush").
- `src/styles/tokens.css` — verbatim copy of kit A colour tokens (ADR 0003); site CSS only uses these.
- `brand-identity/corporevivo/kit/A/tokens/fonts.css` — font custom properties (kit A).
- `src/styles/base.css` — site font stack (variable-font family names) and heading treatment.
- `brand-identity/corporevivo/kit/A/tokens/tokens.dtcg.json` — same colour values in DTCG form.
- `brand-identity/corporevivo/kit/A/fonts.md` — display/text roles, weights, axes, licences.
- `brand-identity/corporevivo/kit/A/pages/06-colours.png` — colour proportions and tint rules.
- `brand-identity/corporevivo/kit/A/pages/07-typography.png` — brand type hierarchy.
- `brand-identity/corporevivo/kit/A/pages/02-idea.png` — brand idea and personality.
- `brand-identity/corporevivo/kit/A/logo/manifest.json` — logo masters and versions.

**Found vs proposed.** The kit ships colour tokens and font tokens only — no spacing
scale, no type scale, no radius, shadow or motion tokens. Sections marked **Proposed**
are derived for the landing from tasteskill (`design-taste-frontend`) and the brand
guidelines; the owner has not approved them yet. Everything marked **Found** is copied
from the sources above, token for token.

Source-path legend used in the tables below:

- **K** = `brand-identity/corporevivo/kit/A/tokens/tokens.css` (identical copy: `src/styles/tokens.css`)
- **KF** = `brand-identity/corporevivo/kit/A/tokens/fonts.css`
- **B** = `src/styles/base.css`
- **G06** = `kit/A/pages/06-colours.png`, **G07** = `kit/A/pages/07-typography.png`

---

## Brand attributes

Owner: **cercana, serena, viva** (close, serene, alive). Kit A idea page (G02) places the
brand quiet-not-loud, between friend and authority, leaning contemporary; "the owner's
pictogram is the brand", and the watercolour orange is the measured warmth none of the
inspiration sites print. Consequences for the landing: calm neutral grounds, one warm
accent used sparingly, real photographs carrying the life (viva), no neon, no dark-mode
drama this round.

## Colour

All found in **K** (light theme; the file also carries a `[data-theme="dark"]` block and a
`prefers-color-scheme` block, out of scope this round per S3). Colour proportions from
G06: band heights show how much of each colour a typical page uses — **large areas take
the ground and the primary; the accent stays small**. Tints (80 / 50 / 20 %) are for
charts and backgrounds only, never for text.

### Core roles

| Token | Value | Usage |
|---|---|---|
| `--bi-background` | `#ffffff` | page ground |
| `--bi-surface` | `#fcfaf8` | cards, raised panels |
| `--bi-surface-alt` | `#f5f2f1` | alternating section ground |
| `--bi-border` | `#e9e5e3` | hairlines, card borders |
| `--bi-text` | `#241912` | body and heading ink (guidelines "Ink") |
| `--bi-text-muted` | `#5e534b` | labels, meta, secondary text (7.4:1 on white) |
| `--bi-primary` | `#ef7c13` | Ember orange — primary areas, filled buttons |
| `--bi-on-primary` | `#160d08` | text on primary (≈6.9:1) |
| `--bi-accent` | `#f9b217` | Ochre gold — small areas only |
| `--bi-on-accent` | `#160d08` | text on accent |
| `--bi-link` | `#a25107` | link text (5.6:1 on white) |
| `--bi-focus` | `#c4640a` | focus ring |
| `--bi-success` | `#08795e` | success states |
| `--bi-warning` | `#895d06` | warning states |
| `--bi-danger` | `#b4312b` | errors, destructive |
| `--bi-info` | `#196aaf` | informational states |
| `--bi-ext-1` | `#1e1e1e` | Brush black, supporting |
| `--bi-on-ext-1` | `#ffffff` | text on Brush black |
| `--bi-brand-1` | `#ef7c13` | Ember orange (core colour) |
| `--bi-brand-2` | `#f9b217` | Ochre gold (accent, small areas) |
| `--bi-brand-3` | `#1e1e1e` | Brush black (supporting) |

Source: K for all rows.

### Primary scale (Ember orange)

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `--bi-primary-50` | `#fff5f0` | | `--bi-primary-600` | `#c4640a` |
| `--bi-primary-100` | `#ffebdf` | | `--bi-primary-700` | `#a25107` |
| `--bi-primary-200` | `#fed7bf` | | `--bi-primary-800` | `#854204` |
| `--bi-primary-300` | `#feba8e` | | `--bi-primary-900` | `#703603` |
| `--bi-primary-400` | `#fc9345` | | `--bi-primary-950` | `#421d01` |
| `--bi-primary-500` | `#ef7c13` | | | |

Source: K.

### Neutral scale (warm)

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `--bi-neutral-50` | `#fcfaf8` | | `--bi-neutral-600` | `#5e534b` |
| `--bi-neutral-100` | `#f5f2f1` | | `--bi-neutral-700` | `#4b3e36` |
| `--bi-neutral-200` | `#e9e5e3` | | `--bi-neutral-800` | `#342922` |
| `--bi-neutral-300` | `#d8d3d0` | | `--bi-neutral-900` | `#241912` |
| `--bi-neutral-400` | `#a89f9a` | | `--bi-neutral-950` | `#160d08` |
| `--bi-neutral-500` | `#7c706a` | | | |

Source: K.

### Accent scale (Ochre gold)

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `--bi-accent-50` | `#fff7e7` | | `--bi-accent-600` | `#a86a09` |
| `--bi-accent-100` | `#ffebc7` | | `--bi-accent-700` | `#8e5506` |
| `--bi-accent-200` | `#fed488` | | `--bi-accent-800` | `#784504` |
| `--bi-accent-300` | `#f9b217` | | `--bi-accent-900` | `#673803` |
| `--bi-accent-400` | `#dc9711` | | `--bi-accent-950` | `#401e02` |
| `--bi-accent-500` | `#c8850d` | | | |

Source: K.

### Status and grey scales

`--bi-success-*` (50 `#ecfcf5` … 950 `#073025`), `--bi-warning-*` (50 `#fbf8e5` … 950
`#3c210e`), `--bi-danger-*` (50 `#fff5f3` … 950 `#471713`), `--bi-info-*` (50 `#f2f8ff`
… 950 `#0c2a46`) and `--bi-ext-1-*` (50 `#f7f7f7` … 950 `#1e1e1e`) — full 50–950 scales
in K; used only for form errors, status lines and neutral grey bands, never as page
decoration. Source: K.

### Usage rules (from G06 + tasteskill)

- The interface stays 90–95 % neutral; colour comes from the photographs and one accent.
- Large areas: ground (`--bi-background`, `--bi-surface-alt`) and Ember orange
  (`--bi-primary`). The accent (`--bi-accent`, Ochre gold) stays small — under ~3 % of a
  screen.
- Text on primary/accent is always `--bi-on-primary` (`#160d08`), never white and never a
  tint.
- Tints (`-50`…`-300`) are backgrounds and charts only, never text.
- Never violet or lavender; the brand warm accent is Ember orange / Ochre gold only.
- **Proposed (artboard overlays):** veils and scrims over photographs mix `--bi-neutral-950` with transparency (`color-mix(in srgb, var(--bi-neutral-950) N%, transparent)`); light ink over a photo or a dark ground is `--bi-on-ext-1`; text on an Ember ground or veil is `--bi-on-primary`. No new colour tokens were needed for these roles.

### Dark theme roles (Found — the kit already ships them)

The kit's `tokens.css` carries a `[data-theme="dark"]` block and a
`prefers-color-scheme: dark` block with the same selectors. These are the dark
core roles, copied token for token into the artboard (source **K**, block
`[data-theme="dark"]`):

| Token | Dark value | Light value (for comparison) |
|---|---|---|
| `--bi-background` | `#160d08` | `#ffffff` |
| `--bi-surface` | `#241912` | `#fcfaf8` |
| `--bi-surface-alt` | `#342922` | `#f5f2f1` |
| `--bi-border` | `#4b3e36` | `#e9e5e3` |
| `--bi-text` | `#f5f2f1` | `#241912` |
| `--bi-text-muted` | `#a89f9a` | `#5e534b` |
| `--bi-primary` | `#ef7c13` (unchanged) | `#ef7c13` |
| `--bi-on-primary` | `#160d08` (unchanged) | `#160d08` |
| `--bi-accent` / `--bi-on-accent` | `#f9b217` / `#160d08` (unchanged) | — |
| `--bi-link` | `#ef7c13` | `#a25107` |
| `--bi-focus` | `#ef7c13` | `#c4640a` |
| `--bi-ext-1` / `--bi-on-ext-1` | `#777777` / `#ffffff` | `#1e1e1e` / `#ffffff` |

The 50–950 scales (primary, neutral, accent, status, ext) do **not** change in
dark — the closing scene and the footer are built on them and work identically in
both themes (orange bubble `--bi-primary`, night `--bi-neutral-950`, brush-ink
CTA `--bi-neutral-950`, cream-over-night `--bi-neutral-50`).

**Proposed dark overlay roles (artboard, no new colours).** A few pieces used
fixed light-scale inks that do not read on the dark grounds (measured against
the kit values below); each becomes a derived role pointing at an existing
token, redefined in the dark token blocks:

| Role | Light | Dark | Why (measured) |
|---|---|---|---|
| `--accent-ink` (fits-kicker, step index, active dot, mock marker) | `--bi-primary-700` | `--bi-primary` | `#a25107` = 3.39:1 on `#160d08`, 2.50:1 on `#342922`; `#ef7c13` = 6.91:1 / 5.09:1 |
| `--note-ink` («para quién es» closing note) | `--bi-neutral-700` | `--bi-text-muted` | `#4b3e36` unreadable on `#342922`; `#a89f9a` = 5.44:1 |
| `--slot-ground` (video slot placeholder ground) | `--bi-ext-1` | `--bi-neutral-950` | the kit's dark `--bi-ext-1` is `#777777` grey — a video slot's poster ground must stay dark like a screen |
| `--photo-btn-ink` (service-card hover button ink) | `--bi-on-primary` | `--bi-text` | `#160d08` on the `#160d08` chip = 1.36:1; `#f5f2f1` = 17.21:1 |
| `--cierre-tinta` (closing title ink before the bubble rises) | `--bi-neutral-950` | `--bi-text-muted` | `#160d08` on the dark alt ground = 1.36:1; `#a89f9a` = 5.44:1 (40px, needs 3:1) |
| `--logo-light-ink` / `--logo-colour` (nav logo display) | `none` / `block` | `block` / `none` | on a dark header ground the kit's one-ink light logo replaces the full-colour lockup (G05 one-ink rule) |

Key dark contrast pairs (measured, WCAG): text `#f5f2f1` on `#160d08` 17.21:1;
muted `#a89f9a` on `#160d08` 7.39:1, on `#241912` 6.62:1, on `#342922` 5.44:1;
link `#ef7c13` on `#160d08` 6.91:1, on `#342922` 5.09:1; on-primary `#160d08` on
`#ef7c13` 6.91:1; primary-900 on primary 3.41:1 (large); footer links 80% white
12.33:1, legal 75% white 10.91:1; border `#4b3e36` vs `#160d08` 1.86:1 (hairline,
same subtlety as light 1.20:1).

### Theme behaviour (S11 — proposed, applied on the chosen artboard)

- **Default = follow the device.** The page ships no `data-theme` attribute; the
  kit's `prefers-color-scheme: dark` block applies dark when the device asks for
  it. Explicit choice wins over the device.
- **The switch** (owner: "de manera discreta en el footer… En smarphones deberá
  aparecer en el footer y en el menú de navegación") is a quiet radio group —
  **Automático / Claro / Oscuro** — in the footer's legal row, 13px muted text
  with the native radio dot in `--bi-primary`; it never competes with the
  wordmark. Three named options, not light/dark-with-implicit-initial: the owner
  asked for device detection as a first-class option ("una opción para que
  detecte el tema del dispositivo"), so it has its own name.
- **Choice remembered** in `localStorage` key `cv-theme`; **applied before first
  paint** by a synchronous inline `<head>` script that sets `data-theme` on
  `<html>` (no flash). Priority: `?theme=` query parameter (canvas dark board) >
  stored choice > device.
- **Degrades without script:** the switch still works for the session — the
  checked radios apply the same roles through CSS `:has()`
  (`html:has(#tema-oscuro:checked)`; `#tema-claro:checked` is excluded from the
  `prefers-color-scheme` block). Only the persistence needs script.
- **Footer vs dark page ground:** the kit's dark page ground and the footer's
  Brush black are the same `#160d08`. The footer reveal still reads because the
  closing scene holds the lighter `#342922` alt ground while the bubble recedes
  into the `#160d08` night, and the footer continues that night without a seam —
  the dark theme is the subtler version of the same reveal, never a new colour.
- **Mobile (T5):** on phones the switch appears in the footer **and** in the
  navigation menu, as the owner asked in S11. Two copies of the group, two
  names (`name="tema"` footer, `name="tema-menu"` menu) because one radio group
  can only show a selection in one place: script marks the same option in the
  other copy on every change, so they always read in sync. The no-script
  `:has()` fallback matches the footer group by `name`/`value`; the menu needs
  script to open anyway. See «Mobile behaviour» below.

## Typography

### Found font tokens

| Token | Value | Source |
|---|---|---|
| `--font-display` | `"Bricolage Grotesque", sans-serif` | KF; `"Bricolage Grotesque Variable"` in B |
| `--font-display-weight` | `600` | KF |
| `--font-display-tracking` | `0.000em` | KF |
| `--font-display-variation` | `"opsz" 48, "wdth" 100` | KF |
| `--font-text` | `"Source Sans 3", sans-serif` | KF; `"Source Sans 3 Variable"` in B |
| `--font-text-weight` | `400` | KF |
| `--font-text-tracking` | `0.000em` | KF |

Roles from `kit/A/fonts.md` and G07: Bricolage Grotesque 600 = display; Source Sans 3
400 = text; case as written. Both OFL-1.1 (Google). Display axes opsz 48 / wdth 100 /
wght 600 (logo manifest confirms the same instance for the wordmark). Font files are not
in the kit; the site self-hosts them via `@fontsource-variable` (B).

### Found brand type hierarchy (G07)

| Level | Size | Line | Tracking | Role |
|---|---|---|---|---|
| H1 | `64px` | `1.05` | `+0.000em` | Display |
| H2 | `40px` | `1.1` | `+0.000em` | Display |
| H3 | `28px` | `1.2` | `+0.000em` | Text |
| Body | `18px` | `1.5` | `+0.000em` | Text |
| Small | `14px` | `1.45` | `+0.010em` | Text |

**Discrepancy noted:** G07 gives H3 the *Text* family, while `src/styles/base.css` sets
every heading h1–h6 in the display family. The code wins (AGENTS.md); the proposed scale
below keeps H3 in Bricolage Grotesque 600.

### Proposed landing type scale

Derived from the G07 hierarchy plus tasteskill's rhythm levels (lead, label, stat).
Desktop = ≥1024 px, mobile = 390 px reference.

| Token | Desktop | Mobile | Face / weight | Use |
|---|---|---|---|---|
| `--t-display` | `64px / 1.05` | `38px / 1.1` | Bricolage 600, opsz 48 wdth 100 | hero h1 (a dealt hero may set its own larger hero token; G07's 64 stays the system h1) |
| `--t-h2` | `40px / 1.1` | `30px / 1.15` | Bricolage 600 | section headings |
| `--t-h3` | `28px / 1.2` | `22px / 1.25` | Bricolage 600 | sub-headings, quote attributions |
| `--t-lead` | `20px / 1.5` | `18px / 1.5` | Source Sans 3 400 | hero sub-line, section intro |
| `--t-body` | `18px / 1.5` | `16px / 1.5` | Source Sans 3 400 | paragraphs, list text |
| `--t-small` | `14px / 1.45, +0.010em` | `14px / 1.45` | Source Sans 3 400 | notes, meta, legal |
| `--t-label` | `13px / 1.4, weight 500` | `13px / 1.4` | Source Sans 3 500 | labels, buttons' small marks, table heads |
| `--t-stat` | `40px / 1.1` | `28px / 1.2` | Source Sans 3 500, tabular | prices, big numbers, under the h2 |
| `--t-closing-cta` | `clamp(48px, 6.4vw, 92px) / 1.1` | — | Bricolage 600, opsz 48 wdth 100 | the closing CTA (the dealt moment's booking line): the page's one intentional display size beyond the scale; measured so «Reserva tu valoración inicial» stays on one line inside the container from 1025 to 1440 px (the title above it stays `--t-h2`, clearly quieter, per the owner's pick) |

Rules: sentence case everywhere; no tracked capitals; nothing under 13px; readable text
16px or larger at ≥1.5 line height in `--bi-text`; `--bi-text-muted` only for labels,
dates and meta; lines at most 62 characters; one size per kind of element page-wide; a
figure never outgrows the h2.

### Numbers must be legible (prices and schedules)

**Proposed:** every price, time and count uses tabular, lining figures so columns of
prices and session times align:

| Token | Value | Use |
|---|---|---|
| `--tnum` | `font-variant-numeric: tabular-nums lining-nums` | prices (`45 €/mes`), schedule times (`07:30`), durations, counts |

Source Sans 3 supports `tnum` and `lnum`; apply it on price rows, the schedule table,
stats and any numeric column. A number never breaks from its unit (never "45 / €").

## Spacing — Proposed

No spacing tokens exist in any source. Proposed, taken from tasteskill so the
directions inherit its proven rhythm; 4 px base, doubling.

| Token | Value |
|---|---|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `24px` |
| `--space-6` | `32px` |
| `--space-7` | `48px` |
| `--space-8` | `64px` |
| `--space-9` | `96px` |
| `--space-10` | `128px` |

Every margin, gap and padding is one of these steps. Heading to content `48px` (32 on a
phone); cards `24px` apart (12 on a phone).

### Rhythm tokens (Proposed; tasteskill system.md)

Desktop / under 640 px:

| Token | Value | Use |
|---|---|---|
| `--nav` | `72px / 56px` | fixed header height |
| `--padt` | `120px / 96px` | section top padding (the h2 sits here) |
| `--padb` | `72px / 48px` | section bottom padding |
| `--gut` | `80px / 24px` | side margin of `.wrap` |
| `--hgap` | `48px / 24px` | header → hero words gap |
| `--hpadb` | `64px / 24px` | hero bottom padding |
| `.wrap` | `min(100% - 2 * var(--gut), 1280px)` | one container for header, sections, footer |

Grid: 12 columns, 24px gutter (12 under 640 px). Edges: every block starts on the left
line or a column start and ends on a column end; equal left and right content edges.

## Radius — Proposed

No radius tokens exist in the sources. Proposed **soft** family (fits serena/cercana;
the three directions vary layout and photo use, not the token system):

| Token | Value | Use |
|---|---|---|
| `--r-sm` | `8px` | controls, inputs |
| `--r-md` | `12px` | panels, video frames |
| `--r-lg` | `20px` | cards, photo frames |
| `--r-btn` | `999px` (pill) | the one button style |

One radius family per page; photographs keep `--r-lg` (or square corners if a direction
argues for the stricter editorial look — the owner decides at pick time).

## Shadows — Proposed

No shadow tokens exist in the sources; the grounds and hairlines carry the depth instead
(serena). One token for genuinely floating elements only:

| Token | Value | Use |
|---|---|---|
| `--shadow-float` | `0 8px 24px rgba(22, 13, 8, 0.12)` | mobile action bar, the one float card a hero may carry |

Never shadows on cards, buttons or sections — they are separated by ground change and
`--bi-border` hairlines.

## Motion — Proposed

No motion tokens exist in the sources. Proposed from tasteskill's motion layer:

| Token | Value |
|---|---|
| `--dur-fast` | `150ms` |
| `--dur` | `250ms` |
| `--dur-slow` | `400ms` |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |

- The hero enters once on load (`data-enter`), nothing else animates in on scroll.
- Hover: linked cards lift 2px; photos zoom 1.02–1.03 inside their frame; buttons step on
  hover, press on click; underlines draw. No tilt, no parallax on text, no scroll-jacking.
- Card loops cycle 2.5–4 s and restart on hover; anything moving past 5 s gets a pause control.
- Scroll effects (the owner liked Equinox's, S5) live only as one dealt moment inside its
  own section, never as global scroll-linked animation.
- `prefers-reduced-motion: reduce`: every animation rests, nothing stays hidden, the
  hero and moments render their settled state.
- Stagger: at most 80ms between items of one entering group, once.

## Component rules

- **Nav:** `position: fixed`, full width, `--nav` tall, opaque `--bi-background`, 1px
  `--bi-border` hairline underneath from first paint, same at every scroll depth (no
  blur, transparency, shrink or hide). Logo on the left line, the primary action as the
  one button on the right line; 4–6 one-word noun links at `15px / 500`.
- **Logo:** the kit's masters, never redrawn —
  `kit/A/logo/master-primary.svg` (primary lockup), `master-lockup-horizontal.svg`,
  `master-symbol.svg`, `master-wordmark.svg`; full-colour on light grounds, one-ink
  (`one-color-light.svg` / `one-color-dark.svg`) when needed; the watercolour figure is
  never re-traced (kit/A idea page). Favicon set lives beside the masters.
- **Buttons:** exactly one style pair. Primary: filled `--bi-primary`, label
  `--bi-on-primary` 16px. Secondary: 1px `--bi-border` outline, label `--bi-text`.
  Height 48px (the studio is a place: people come to it), side padding 24px, pill
  (`--r-btn`), at most two in a row, full width on a phone. Exactly one filled button per
  view; the primary CTA is «Reserva tu valoración inicial» / "Book your initial
  assessment" (TidyCal link).
- **Links:** `--bi-link`, underline that draws on hover; focus ring `2px --bi-focus`,
  visible at once, never animated away, never hidden under the header.
- **Cards:** `--bi-surface` ground, 1px `--bi-border`, `--r-lg`, no nested boxes; one
  height per card row.
- **Price rows:** `.rows`-style list, 1px rule closing each row, price in `--t-stat`
  or `20px` with `--tnum`, period ("mes", "sesión") never separated from the number.
- **Schedule:** a `dl` of day/time rows, times in `--tnum`; today's row may take weight
  500 only.
- **Forms:** 48px fields, visible `<label for>` above every field, 16px input text,
  errors under their own field in `--bi-danger`, one status line, success only after a
  real send.
- **Video testimonial slot (S6):** a 9:16 poster frame (`--r-md`) with a drawn play
  button, click-to-load from `youtube-nocookie.com`; no third-party request before the
  click; captions/transcript text below in `--t-small`.
- **Photography:** real photographs lead (12–20 on the full landing), one ratio per row
  (4:5, 4:3, 3:2 or 1:1), no captions under them, credits in one footer line. This round
  uses `src/assets/photos/provisional/*` (13 provisional stock files, labelled
  provisional) until the owner's shoot lands (#11).
- **Sections:** one section per screen (or two), h2 first and top-aligned, separated only
  by full-width ground change or space; minimum sections per S4 in
  `odd/tasks/landing-directions.md`.

## Mobile behaviour (S11, T5 — proposed, applied on the chosen artboard)

Reference phone **390×844**, spot-checked at 360 and 430; desktop ≥1025px keeps
the scroll scenes and is pixel-identical at 1440 in both themes. Below 1025px
the page renders its static final states (no pinned scroll scenes), restyled
for the phone:

- **Header:** below 1025px the four links do not fit the 2+logo+2 bar, so the
  bar becomes logo + menu button (44×44 tap target). The panel opens under the
  bar, holds Método / Servicios / Sobre mí / Contacto (56px rows) and a second
  theme switch. Header states carry over: transparent over the hero (light-ink
  logo and button), solid afterwards, hidden from the closing section on —
  except while the menu is open.
- **Menu accessibility:** `aria-expanded`/`aria-controls` on the button; focus
  moves into the panel on open and returns to the button on Escape/close; Tab
  stays between button and panel; `html` scroll is locked while open. The
  focus ring on the first item appears only when the menu was opened with the
  keyboard (pointer taps move focus in silently); the header switches to its
  solid state while the menu is open — theme logo, ink button — even over the
  hero. Without script the menu does not open (the owner's no-script
  requirement is the footer switch, which keeps working through `:has()`).
- **Phone type/spacing** (the mobile column of the tables above): display 38,
  h2 30, h3 22, lead 18, body 16; nav 56, padt 96, padb 48, gut 24.
- **Sections on the phone:** hero exactly one screen (`100svh`, photo,
  headline, full-width CTA, address over a bottom veil for contrast);
  para-quién-es and the 5-step path stacked (the vertical line and active dots
  stay meaningful); service cards become flat cards — photo, name, description
  and link always visible, since touch has no hover; the testimonial mosaic is
  one column with a swipeable 9:16 video rail; the closing section fills the
  screen with title + CTA (the CTA wraps to two lines at 390); the footer
  wordmark is sized to the screen width (13.4vw of its 6.79em total) so the
  page-bottom cut never clips it at the sides.
- **Touch targets:** menu links 56px, theme options and footer links ≥44px
  tall, play buttons 64px.
- **Canvas board:** the mobile board is this same file registered at 390×844
  in `design.json` — one file, two viewports, no wrapper (a nested iframe
  inside an artboard does not load in the real canvas). **No dark board:** the
  page's own switch (footer, and in the menu on phones) shows dark on the same
  board, as the owner asked — a full dark artwork beside a working switch is
  redundant.

## Verification note

Self-check performed on `design/system.html`: every colour and font family it renders is
a token from this file (vendored fonts via `./fonts/`, see
`design/system/fonts/README.md`; system stacks as fallback). The board is 1440px wide,
light theme, and contains no external URLs.
