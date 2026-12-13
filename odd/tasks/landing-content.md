# CorporeVivo landing content (copy and provisional photos)

Feature: draft the site copy (#10) and add provisional stock photos (#11) before the Astro scaffold (#6) exists. No site code is written here.
Read this file until `## Log`. Run gh with `GH_CONFIG_DIR="C:/Users/ruben/AppData/Roaming/GitHub CLI"`. Product scope: `docs/knowledge/landing-product.md`; stack: `docs/adr/0002-landing-architecture.md`.

## Specs

- S1 — Copy scope (#10): "El #10 mockea el texto todo lo posible, puedes sacar toda la información que necesites (y mejorarla) de https://euskadiactual.com/corporevivo/". Every minimum section gets copy: "Hero + CTA reservar valoración, Para quién es (no encajo en el gimnasio), Enfoque / método, Sesiones / servicios, Precios, Horarios, Sobre nosotros / equipo, Testimonios, FAQ, Ubicación + mapa, Contacto / reserva". Primary CTA: «Reserva tu valoración inicial» / "Book your initial assessment".
- S2 — Languages (#10): Spanish is the source; English and Basque drafts too. "El euskera se revisará cuándo sea necesario": Basque ships as an unreviewed draft, marked as such.
- S3 — No invented facts (#10 acceptance): "Prices and schedules come from the owner, never invented." Mocked prices, schedules, testimonials, phone, email and team details are allowed only as clearly marked placeholders that a reader cannot mistake for real data.
- S4 — Tone (#10): "close, calm, alive; for people who never felt at home in a gym". Stored as content in the repo (no CMS), ready for the section issues (Astro content collections, ADR 0002).
- S5 — Photos (#11): "#11, lo dejo a tu criterio, ya lo sustituiremos después." Provisional photos "with a licence that allows commercial web use, listed with source and licence in a credits file, marked provisional." Acceptance: "No provisional photo remains at launch."
- S6 — Documentation (AGENTS.md): every new document is registered in `docs/index.md`; `node tools/check-docs.mjs` passes.

## Tasks

| ID | Specs | Route | Branch | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1-S4, S6 | gentle-ai-worker | `docs/10-site-copy` | cddd636 |
| T2 | S5, S6 | gentle-ai-worker | `chore/11-provisional-photos` (worktree `.worktrees/11`) | f3b2294 |
| T3 | S3 (phone confirmed, L6) | gentle-ai-worker | `docs/10-site-copy` | 20eb37a |
| T4 | S5 (clubbell placeholder, L6) | gentle-ai-worker | `chore/11-provisional-photos` (worktree `.worktrees/11`) | 9b7c155 |
| T5 | S3 (mock data, L8) | gentle-ai-worker | `docs/10-mock-data` (worktree `.worktrees/10`) | 0873eaf |

## Log

- L1 — User, 2026-12-13: "El #5 y el #18, lo vamos a dejar para más adelante. El #10 mockea el texto todo lo posible, puedes sacar toda la información que necesites (y mejorarla) de https://euskadiactual.com/corporevivo/. El euskera se revisará cuándo sea necesario. #11, lo dejo a tu criterio, ya lo sustituiremos después. Aprueba #10 y #11, comprueba de nuevo porque si está iniciada la sesión"
- L2 — #10 and #11 approved via `tools/approve-issue.mjs` with instruction "Aprueba #10 y #11". gh works once `GH_CONFIG_DIR` points at the user's config (the shell overrides APPDATA/HOME).
- L3 — #5 and #18 deferred by the owner. Business facts known now: address "Zarautz Kalea, 33, 20018 Donostia / San Sebastián, Gipuzkoa" (Antiguo-Benta Berri), Instagram https://www.instagram.com/corporevivo/, Maps https://maps.app.goo.gl/bv62j5JbMxi23bSL8, YouTube https://www.youtube.com/@CORPOREVIVO-j6d/shorts. Owner's name is not in the article: placeholder.
- L4 — T1 done in cddd636: 33 copy files (11 sections × es/en/eu), 72 [[PLACEHOLDER]] markers, eu `review: pending-native`, docs/knowledge/site-copy.md. Phone 611 13 06 57 seen on the source page stays a placeholder until the owner confirms it. Another session (#6, worktree .worktrees/6) switched the main checkout mid-task; the commit landed on local develop and was moved here; develop reset to origin/develop.
- L5 — T2 done in f3b2294 on chore/11-provisional-photos: 12 Pexels photos (Pexels License; Unsplash blocked automated access) in src/assets/photos/provisional/, credits and es/en/eu alt text in docs/knowledge/photography.md. Gap: no on-brand clubbell photo under a free licence; the owner shoot must cover it.
- L6 — User, 2026-12-13: "Teléfono confirmado y para la foto de clubbels, añade un placeholder, para que no quede el hueco vacío. Abre ambos prs". Phone 611 13 06 57 is real (T3); the clubbell slot gets a visible placeholder image (T4); both branches go to pull requests against develop.
- L7 — T3 done in 20eb37a (phone 611 13 06 57, tel:+34611130657, es/en/eu). T4 done in 9b7c155 (generated clubbell placeholder, 1600x1067, no third-party content). Both branches pushed and opened as pull requests against develop.
- L8 — User, 2026-12-13: "Siguen pendientes de tus datos los precios, los horarios, los testimonios, el email, el enlace de TidyCal, tu nombre, el tamaño de los grupos y los idiomas en que atiendes. Añde mock para todo lo que falte por ahora". Decision (parent): every remaining `[[PLACEHOLDER: …]]` becomes a realistic mock value so the design reads as real; each file lists its mocked fields in frontmatter `mocks: [...]` (replacing `placeholders`), and docs/knowledge/site-copy.md owns the full mock list and the launch rule "No mock value remains at launch" (S3 still holds: mocks are never presented as confirmed facts in the docs).
- L9 — T5 done in 0873eaf: 69 placeholders replaced by mocks identical across es/en/eu; `mocks:` frontmatter in 24 files; mock table and launch rule in docs/knowledge/site-copy.md.
