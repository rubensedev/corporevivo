# CorporeVivo landing directions (issue #7)

Feature: three complete design directions for the landing as gentle-design artboards, desktop light theme first; the owner picks one. No site code is written here.
Read this file until `## Log`. Branch `feat/7-landing-directions` from origin/develop (main worktree). Designs live under `design/<slug>/`. Product scope: `docs/knowledge/landing-product.md`; copy: `src/content/copy/es/` (`docs/knowledge/site-copy.md`); photos: `src/assets/photos/provisional/` (`docs/knowledge/photography.md`); brand: `brand-identity/corporevivo/kit/A/` (read-only), tokens also in `src/styles/tokens.css`.

## Specs

- S1 — Directions, verbatim from the owner (odd/tasks/landing-planning.md S3): "crear 3 opciones en gentle-design artboard", using gentle-ai skills and `design-taste-frontend`, "basándose en la línea de diseño ya creada". "Esperar a que elija el set y hacer 3 opciones con él" (set A chosen in #1); options differ by "Dirección completa (layout, ritmo, uso de foto)".
- S2 — Skills, verbatim: "Recuerda usar taste skill, es así?" → `design-taste-frontend` (tasteskill, `.agents/skills/design-taste-frontend/SKILL.md`) together with gentle-design and gentle-ui-design.
- S3 — Scope of this round, verbatim: "Vale, primero vayamos en claro para las 3, cuándo tengamos versión definitiva avanzamos a lo demás." → three directions, desktop, light theme only. Dark theme and mobile come later, only for the chosen direction.
- S4 — Minimum sections, verbatim: "Hero + CTA reservar valoración, Para quién es (no encajo en el gimnasio), Enfoque / método, Sesiones / servicios, Precios, Horarios, Sobre nosotros / equipo, Testimonios, FAQ, Ubicación + mapa, Contacto / reserva".
- S5 — Inspiration, verbatim:
  "1. https://onepersonaltraining.co.uk/ Me gusta el hero, muy profesional e invita informarse, pero hay poco contraste para seleccionar y navegar por la web
  2. https://www.bloklondon.com/ Me gusta cómo están distribuidas las secciones, se ve todo mucho más limpio
  3. https://www.equinox.com/ Me gustan los efectos y cómo aparecen los elementos al hacer scroll. Además también me gusta el footer, dónde se ve el nombre de la marca cortado por la mitad. Parecido a la web de tasteskill.dev, cómo se hace el scroll y el footer con el nombre de la marca"
  Each direction states which inspiration it borrows from; the onepersonaltraining hero is taken "with better contrast" for navigation (issue #7).
- S6 — Video testimonials (issue #7 comment): "Each of the three directions must include a testimonial block that fits 9:16 video (poster image with play button, click-to-load)." Source: https://www.youtube.com/@CORPOREVIVO-j6d/shorts
- S7 — Photos: "Provisional licensed stock photos, labelled provisional" (issue #7), from #11.
- S9 — Site structure, verbatim: "Está pensado para ser one single page o página con navegación dedicada? Me gustaría que fuera con navegación dedicada". Owner picked: "Inicio + 5 páginas" — Inicio (hero, para quién es, testimonios, CTA), Método, Sesiones y precios, Horarios, Sobre nosotros, Contacto (con FAQ y mapa). Artboards this round: "Solo el inicio" (3 artboards, one home page per direction, with the full navigation to the five pages); inner pages are designed after the pick. The S4 sections are distributed across these pages.
- S10 — Owner pick and rework, verbatim source: the 19 canvas comments in `design/landing/comments.json` (ids agadujee, n2fisax5, rmte2zcq, 7xgnvt31, mvsklhn0, zmbugcbw, zy32ha6f, qufhbuxd, 3rqvulae, px2s8cx1, yogtyxy6, 8kk5vwwe, q1wz7ixv, arezy6mt, l3xurft6, 5xlckrvp, wuqi2zgy, dzaons57, 6n6lmzpo) and their screenshots in `design/landing/.screenshots/`. Pick: "Quiero mantener solo el diseño de bloques limpios, los otros dos descártalos". Navigation: "Por ahora vamos a dividir las secciones en: (inicio, que será el logo), método, servicios, sobre mi, contacto. El cta no irá aquí" — supersedes the S9 nav items for now.
- S8 — Acceptance (issue #7): "Three artboards open on the gentle-design canvas." and "Owner pick recorded."

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1, S2 | gentle-ai-worker: gentle-design "Design system sync" → `design/system.md` (+ system board) from set A | done (uncommitted) |
| T2 | S1-S8 | gentle-ai-worker: three directions, desktop light, under `design/<slug>/`; open on canvas | pending |
| T3 | S8 | parent: owner pick recorded on #7 and here | pending |

## Log

- L1 (2026-12-13, owner): "Qué necesitas para comenzar con #7, a parte de aprobarte?" then "Vale, primero vayamos en claro para las 3, cuándo tengamos versión definitiva avanzamos a lo demás. Recuerda usar taste skill, es así?" — #7 approved via `tools/approve-issue.mjs` with the second sentence.
- L2 (2026-12-13): gentle_design list: no designs, no `design/system.md`; design sources detected: kit A tokens and fonts, `src/styles/base.css`, `src/styles/tokens.css`. 13 provisional photos in `src/assets/photos/provisional/`.
- L3 (2026-12-13): T1 done. `design/system.md`, `design/system.html` (1440px light board), `design/system/fonts/` (vendored variable fonts + licences). Sources: kit A tokens/fonts/guidelines p.07, `src/styles/tokens.css`, `src/styles/base.css`. Proposed (not yet owner-approved): type scale (display 64, h2 40, h3 28, lead 20, body 18, small 14, label 13, stat 40, tabular figures for prices/schedules), spacing 4–128 with nav 72 / section 120/72 / wrap 1280, radius 8/12/20 + pill buttons, motion 150/250/400ms, one dealt scroll moment. Discrepancy: guidelines put H3 in the text face, base.css keeps all headings in the display face; code wins.
- L4 (2026-12-13, owner): S9 (multi-page with dedicated navigation; Inicio + 5 páginas; artboards: home only). T2 writer steered mid-run. Docs (`docs/knowledge/landing-product.md`) to record the page structure.
- L5 (2026-12-13, owner): "En el artboard 1 se están pisando los elementos" (sections overlapping). The single T2 writer was still in the taste gate after ~1h; owner asked to split ("abre tres worker que se dediquen cada uno a cada artboard"). T2 split into three parallel writers, one per artboard (01-editorial-calida, 02-bloques-limpios, 03-revelado-continuo), each fixing the overlap class and running consistency.mjs + copy-lint.mjs with an isolated profile (no shared gate/.taste-skill writes). Parent runs the shared taste gate once at the end.
- L6 (2026-12-13): three writers done; overlap/geometry checks all PASS (no section-height/one-section/hero-screen/container-edges/overlap FAILs). Parent ran the taste gate once per artboard: 01 GATE FAIL 22, 02 GATE FAIL 30, 03 GATE FAIL 35 (all round 1 of 3; residuals are non-overlap taste items: copy-headline/headings [owner-verbatim, waived], phone-number, hero-fold, moments, button-styles). Design still needs the owner pick before driving the chosen one to PASS and adding dark+mobile.
- L7 (2026-12-14, owner): 19 canvas comments on 02 → S10. Pick: 02 «Bloques limpios»; 01 and 03 discarded (kept in git history by the snapshot commit; 03 is the source for the «para quién es» and «El enfoque: movimiento consciente» sections the owner reuses). Hero background mock is a photo from onepersonaltraining.co.uk the owner supplied (`.screenshots/rmte2zcq.jpg`): mock only, third-party, never shipped to the site; `.screenshots/` (third-party references) not committed. Open: where Horarios and prices live now that the nav is método, servicios, sobre mí, contacto.
