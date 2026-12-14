# Vendored fonts for the design-system board

The gentle-design artboard rules forbid external URLs, so the board vendors the
project's own self-hosted variable fonts from `node_modules/@fontsource-variable/`
(same packages the site loads, see `src/styles/base.css`). Both are OFL-1.1.

| File | Source | Version | sha256 | Licence |
|---|---|---|---|---|
| `bricolage-grotesque-latin-standard-normal.woff2` | `@fontsource-variable/bricolage-grotesque`, file `files/bricolage-grotesque-latin-standard-normal.woff2` (axes opsz, wdth, wght — matches kit A `fonts.md`: opsz 48, wdth 100, wght 600) | 5.3.2 | `a756882d8a7802ebd4663b4544a62ebedafc7227c1c159ab95eea61393af3f8e` | `LICENSE.BricolageGrotesque` |
| `source-sans-3-latin-wght-normal.woff2` | `@fontsource-variable/source-sans-3`, file `files/source-sans-3-latin-wght-normal.woff2` (axis wght) | 5.3.2 | `19143dca075972bc84e3fd9eab7416dd40cc565dccb2435a044bdfabe060c7d5` | `LICENSE.SourceSans3` |

Loaded same-origin from `design/system.html` with a relative path (`./fonts/…`).
If the files are missing, the board falls back to system stacks and still renders.
