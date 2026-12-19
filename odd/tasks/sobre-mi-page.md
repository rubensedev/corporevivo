# Sobre mí page (#55)

Branch `feat/55-sobre-mi` from `develop` (after the #58 merge d7825c4). Read until `## Log`; the Log records the owner's words and decisions.

## Specs

- S1 — Issue #55 scope, verbatim: "Design and build the page, in es, eu and en (rules of #8), on the confirmed brand and home direction (`design/landing/02-bloques-limpios.html`, `design/system.md`)." Process, verbatim: "Artboards first with the `gentle-design` skill and the `design-taste-frontend` skill (3 directions by default, desktop light first); the owner picks one." Then: "Build it in Astro with copy in `src/content/` (es source, eu and en drafts), reusing the header, footer and tokens; every booking CTA reads «gratis» only where true and links as the home does (the conversion landing is #50)." "Real photos, videos and data from the owner; no mock value at launch (`docs/knowledge/site-copy.md`)." "Header and footer navigation point to the real page (replace the placeholder links)." "Responsive checks at 360, 390, 820 and 1440 px in a real browser; `nub run check`, tests, build and `node tools/check-docs.mjs` pass; behaviour documented in `docs/knowledge/landing-behaviour.md`."
- S2 — The route uses the translated slug table of #58 (`src/i18n/slugs.mjs`): a new row `about` with es `sobre-mi` (the issue's `/{lang}/sobre-mi`), eu `niri-buruz` and en `about` (drafts, eu pending native review). No new route file: `[lang]/[page].astro`.
- S3 — Owner's minimum content, verbatim (es source):
  Heading block: "Experiencia, formación y acompañamiento."
  Credentials, one per line (the owner's ✅ marks, rendered as a designed list, not emoji):
  - Técnico Superior en Actividades Físicas y Deportivas
  - Especialización en preparación física y nutrición deportiva.
  - Practicante experimentado de Yoga Iyengar (8 años).
  - Instructor oficial de Ground y Clubbells.
  - Experto en reeducación postural.
  - Máster en Programación Neuromotriz (PNM).
  - Formación en coaching holístico y naturopatía.
  - Más de 3 años de experiencia acompañando a personas. Mi compromiso: ofrecerte un acompañamiento cercano, profesional y adaptado a tu punto de partida.
- S4 — Philosophy text, verbatim (es):
  "Mi relación con el movimiento va mucho más allá del entrenamiento.
  A lo largo de mi recorrido he explorado diferentes disciplinas, metodologías y herramientas para comprender mejor el cuerpo y sus posibilidades.
  Mi formación y experiencia en preparación física, programación neuromotriz, Ground, Clubbells y trabajo corporal me han permitido construir una forma propia de acompañar a las personas.
  Pero, sobre todo, sigo aprendiendo desde la práctica, la experimentación y la curiosidad.
  Porque para mí, desarrollar el poder no consiste únicamente en ganar fuerza. Consiste en ampliar nuestras posibilidades, recuperar confianza y vivir con mayor libertad. Los cambios se construyen con continuidad."
- S5 — "At least 6 pictures of myself with a copy each (mock it for now, pictures and copy)": at least six photographs of Jesús, each with its own short copy; mocked for now (stand-in pictures from the repo's provisional photos, mock copy marked as mock in the artboard/content comment, never presented as real data at launch).
- S6 — "Also at least three videos from the youtube channel, they are shorts too: presentación cv, espacio, testimonios (which is a compilation video)": three video slots (vertical Shorts format): «Presentación CV», «Espacio», «Testimonios» (a compilation). Channel https://www.youtube.com/@CORPOREVIVO-j6d. Mock thumbnails until the owner gives the video ids; reuse the home's video component/approach (`src/content/videos.yaml`, TestimonialsSection) rather than a new player.
- S7 — Owner's goal, verbatim: "That section should be stunning and give the user a strong sense of authority from someone that has a wide experience in the matter". Authority comes from structure and craft (credentials made prominent, proof, real photos and videos), never from invented facts, figures, reviews or logos.
- S8 — The `design-taste-frontend` taste rules no longer apply to the artboards or the build (owner L5: gentle-design only). The artboards and the build use the `gentle-design` skill and its tools only; the taste skill, its gate and its checkers are not loaded or run unless the owner explicitly asks in that conversation. The artboards must be robust at 1440, 780 and 390 px: no overlaps, and `min-height` rather than fixed heights. Visual checks are done by the parent with ego-browser, not by the worker.
- S9 — Story chapter (owner L3, verbatim: "Keep the whole story"): the whole personal story of `src/content/copy/es/07-about.md` (football, knee injuries, bodyboard, 2019 turning point, Iyengar yoga, the broadening training, the integrated way of accompanying) appears in full on the page; it is real, not a mock, and must not duplicate the philosophy text of S4.
- S10 — Name (owner L3, verbatim: "Only firstname"): the page shows «Jesús» only, never a surname; the old mocked name «Iker Etxeberria» is removed from the content when the page is built.

## Tasks

- T1 — S1, S3-S8: three artboards (desktop light first) under `design/sobre-mi/` with the gentle-design and taste skills, all data mocked as above; the owner picks one; then record the chosen artboard. Route: gentle-ai-worker. Commit: (artboards 01-ledger-editorial, 02-credenciales-primero, 03-relato-continuo; none chosen yet)
- T2 — S1-S7: build the page in Astro from the chosen artboard (es source, eu/en drafts), slug row, header/footer links, tests, docs. Route: gentle-ai-worker. Commit: (after the owner picks)

## Log

- L1 (owner, verbatim): "- Experiencia, formación y acompañamiento. ✅ Técnico Superior en Actividades Físicas y Deportivas ✅ Especialización en preparación física y nutrición deportiva. ✅ Practicante experimentado de Yoga Iyengar (8 años). ✅ Instructor oficial de Ground y Clubbells. ✅ Experto en reeducación postural. ✅ Máster en Programación Neuromotriz (PNM). ✅ Formación en coaching holístico y naturopatía. ✅ Más de 3 años de experiencia acompañando a personas. Mi compromiso: ofrecerte un acompañamiento cercano, profesional y adaptado a tu punto de partida. - At least 6 pictures of myself with a copy each (mock it for now, pictures and copy) - Mi relación con el movimiento va mucho más allá del entrenamiento. [...philosophy text, S4...] - Also at least three videos from the youtube channel, they are shorts too: presentación cv, espacio, testimonios (which is a compilation video). That is the minimum info I want for about me section, before starting code. Answer me questions I've asked and ask me if you need something. If you need more data, mock it. That section should be stunning and give the user a strong sense of authority from someone that has a wide experience in the matter"
- L2: "You can merge and continue" — #59 merged (d7825c4); #55 started (approved: "Approve issue"). Artboards first, no code until the owner picks one.
- L3 (owner, verbatim): "1. Keep the whole story 2. Only firstname" — answers to: is the personal story of `src/content/copy/*/07-about.md` Jesús's and true (yes: kept in full on the page, verbatim from the es source, as a story chapter, new spec S9) and does the page show a surname (no: first name «Jesús» only, S10).
- L4: T1 done: three artboards in design/sobre-mi/ (kind declared service; BaseLayout hardcodes place, to resolve in T2). copy-lint 0 FAIL / 0 WARN on each; shot at 1440x900.
- L5 (owner, verbatim): "avoid using taste skill for now on unless I tell you explicitly ... Let's use only gentle-design skills and tools." Reason: the taste skill made the artboard work slow and token-heavy, and the first artboards overlapped at non-1440 widths; the rework was stopped. S8 rewritten accordingly; the design system provenance notes and older odd docs stay as they are.
- L6 (owner, verbatim): "I want you to review every artboard of contact and redisign it, only using gentle-ai tools. Do not start any taste skill loop." (confirmed: the Sobre mí artboards). The three artboards were redesigned with gentle-design only: normal flow, no fixed heights, one column at <=820px, vendored taste moments removed. The parent checked them with ego-browser at 1440, 780 and 390 px: 0 overlapping elements, 0 horizontal overflow, all images load. None chosen yet.
- L7: canvas comments oah6y2ui, vyxoe8de, 1n9g35yw, kftpr37c, 7oge6g1h applied. Artboard 03-relato-continuo chosen and 01/02 discarded. Shorts moved under the h1; the Vídeos section and the closing band removed; one «Reserva ahora» at the end of the credentials band; chapters on the 02 grid with the six owner copies below the photos. Parent ego-browser check at 1440/780/390: 0 overlaps, 0 overflow, 0 broken images.
- L8: 8 canvas comments applied (haiy9l8i, hckg6xo7, l4f25q56, 23blus4q, a2u5dwyd, ho2a6k0t, cp2yvcsd, cladjbm3): copy in the first person, new MOCK hero presentation, Contacto booking card in the credentials band, photo tiles inside Detrás de CorporeVivo. Parent ego-browser check at 1440/780/390: 0 overlaps, 0 overflow, 0 broken images.
- L9 (owner, verbatim): "Everything set, start implementing". Artboard design/sobre-mi/03-relato-continuo.html chosen and handed off (01/02 were discarded earlier); T2 started.
