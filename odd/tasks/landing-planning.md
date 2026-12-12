# CorporeVivo landing planning

Feature: plan the landing page (architecture, technologies, product scope, AI discoverability), record it in `docs/`, and break it into GitHub issues. No site code is written here.
Read this file until `## Log`. Run gh with `GH_CONFIG_DIR="/c/Users/ruben/AppData/Roaming/GitHub CLI"`. Brand work lives in `odd/tasks/brand-identity.md` (issue #1, untouched by this feature).

## Specs

- S1 — Documentation: "Necesito determinar antes, la arquitectura del proyecto, qué tecnologías va a usar, etc. Y que quede todo reflejado en el sistema de documentación ya creado." Every new document is registered in `docs/index.md`; `node tools/check-docs.mjs` passes.
- S2 — Issues: "vuelca la información creado issues de github bien definidos para no perdernos en un mar de ideas". Each issue carries exactly one `type:*`, one `priority:*`, one `impact:*`; problem, outcome, acceptance criteria, dependencies.
- S3 — Artboards: "crear 3 opciones en gentle-design artboard", using gentle-ai skills and `design-taste-frontend`, "basándose en la línea de diseño ya creada". Owner: "Esperar a que elija el set y hacer 3 opciones con él"; options differ by "Dirección completa (layout, ritmo, uso de foto)".
- S4 — Minimum sections: "Hero + CTA reservar valoración, Para quién es (no encajo en el gimnasio), Enfoque / método, Sesiones / servicios, Precios, Horarios, Sobre nosotros / equipo, Testimonios, FAQ, Ubicación + mapa, Contacto / reserva".
- S5 — Inspiration, verbatim:
  "1. https://onepersonaltraining.co.uk/ Me gusta el hero, muy profesional e invita informarse, pero hay poco contraste para seleccionar y navegar por la web
  2. https://www.bloklondon.com/ Me gusta cómo están distribuidas las secciones, se ve todo mucho más limpio
  3. https://www.equinox.com/ Me gustan los efectos y cómo aparecen los elementos al hacer scroll. Además también me gusta el footer, dónde se ve el nombre de la marca cortado por la mitad. Parecido a la web de tasteskill.dev, cómo se hace el scroll y el footer con el nombre de la marca"
- S6 — Languages: Español, Euskera, Inglés; default Español; "Todos desde el día 1". "quiero que se detecte el idioma que tenga el dispositivo. Para los idiomas locales de español hacer fallback a castellano si no se tiene euskera. Para todo lo demás, fallback en inglés." Euskera copy reviewed by the owner or someone close ("Yo o alguien cercano").
- S7 — AI discoverability: "completamente optimizada para agentes de ia y llms (que puedan encontrar la web con facilidad las apps como gemini, claude, gpt, etc)". AI crawlers: "Permitir todos, también para entrenamiento (máxima visibilidad)".
- S8 — Domain: corporevivo.com "Si es el de mi workspace, pero no puedo administrarlo. Apúntalo en el issue porque he de investigarlo". Fallback: "De momento podría ser, corporevivo.es, pero lo dejamos anotado solamente".
- S9 — Hosting and email: "Para el hosting aún no lo tengo claro, quiero comparar ya que necesitaré un email corporativo y actualmente tengo una suscripción de google workspace, quiero analizarlo todo detenidamente, déjalo anotado en el issue correspondiente". Proposed: Cloudflare Pages. Budget: "Solo el dominio (todo lo demás gratis)".
- S10 — Stack: Astro; content in the repo, no CMS ("Yo con ayuda de un agente"); analytics "Sin cookies: Plausible / Umami / Cloudflare Web Analytics (sin banner)".
- S11 — Styling: owner asked "Por qué me recomiendas css en vez de tailwind, dame una explicación, me gustaría saber cuál es mejor opción"; after the comparison table chose "CSS propio con tokens de marca (recomendado)". ADR 0003 accepted, with the comparison as context.
- S12 — Booking: "Quiero usar tidycal".
- S13 — Theme: "me gustaría tener en cuenta un modo oscuro, y una opción para que detecte el tema del dispositivo".
- S14 — Google Business Profile: "Tengo ficha de google business, pero tengo que analizarla y optimizarla. Anótalo en el issue correspondiente". Links: https://maps.app.goo.gl/bv62j5JbMxi23bSL8, https://www.instagram.com/corporevivo/
- S15 — Legal texts: "Hay que redactarlos (borrador para revisar)".
- S16 — Photography: "tengo ya sesión de fotos. Pero de momento, añade fotos provisionales de stock para hacerme una idea".
- S17 — Copy: "Borrador del agente que yo reviso".
- S18 — Issue #1: "No tocar el #1".

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S2-S18 | parent: create the epic and child issues with gh | done: epic #3, children #4-#21 |
| T2 | S1, S3-S17 | gentle-ai-worker: ADR 0002, ADR 0003 (accepted: CSS tokens), landing-product.md, ai-discoverability.md, router rows | 92fe2a5 |
| T3 | S1 | parent: spot check, commit on `docs/4-landing-architecture` | 92fe2a5 (check-docs ok; native assess: passive, no review due) |

## Log

- L1 (2026-12-12, owner): "Quiero hacer una landing para CorporeVivo, he creado el diseño con la skill de brand-identity (aún está en ello). Ahora quiero crear cómo debe ser la web usando las skills propias del flujo de gentle-ai y de design-taste-frontend, basándose en la línea de diseño ya creada y creando 3 opciones en gentle-design artboard. Necesito determinar antes, la arquitectura del proyecto, qué tecnologías va a usar, etc. Y que quede todo reflejado en el sistema de documentación ya creado. Hazme las preguntas necesarias para aclararlo todo. También en algún sitio quedará reflejado qué quiero que tenga como mínimo la landing de secciones, webs de inspiración que he encontrado, idiomas de la web, completamente optimizada para agentes de ia y llms (que puedan encontrar la web con facilidad las apps como gemini, claude, gpt, etc). Aún no tengo dominio, pero me tendrás que aconsejar cuál usar. Todo lo que se te ocurraque pueda necesitar, hazme las preguntas necesarias y vuelca la información creado issues de github bien definidos para no perdernos en un mar de ideas"
- L2 (2026-12-12): discovery form answers recorded in S3-S17. Evidence: corporevivo.com registered 2024-08-11, expires 2027-08-11, Google Cloud DNS nameservers; the old site lives at `sites.google.com/corporevivo.com/...` (a Workspace domain). corporevivo.es and corporevivo.eus had no NS records on 2026-12-12.
- L3 (2026-12-12): owner answers: domain S8, Euskera reviewer S6, issue #1 S18; styling question cancelled because the option previews did not render ("No me sale ninguna opción para ver la expliacción y decidir"); comparison shown as a table; owner chose CSS tokens (S11).
- L4 (2026-12-12): issues created: epic #3; #4 docs (approved via `tools/approve-issue.mjs` with the owner's sentence "Y que quede todo reflejado en el sistema de documentación ya creado."); #5 hosting/domain/email; #6 scaffold; #7 artboards (blocked by #1); #8 i18n; #9 theme; #10 copy; #11 photos; #12-#15 sections; #16 TidyCal; #17 AI/search discoverability; #18 Google Business Profile; #19 legal; #20 analytics; #21 CI. All except #4 carry `status:needs-triage`. Issue #1 untouched (S18). Branch `docs/4-landing-architecture` cut from origin/develop.
- L5 (2026-12-12, owner): empty or missing Accept-Language → "Español"; recorded as a comment on #8. Docs committed in 92fe2a5.
- L6 (2026-12-12, owner): "Añade al issue correspondiente o crea uno nuevo en el que se tenga en cuenta que le quiero añadir a la web testimonios e incluso tengo testimonios en video que están subidos al canal de youtube https://www.youtube.com/@CORPOREVIVO-j6d/shorts". #14 updated (text + video testimonials, click-to-load youtube-nocookie, captions/transcripts, VideoObject); comments on #7 and #19. docs updated in the next commit on docs/4-landing-architecture.
- L7 (2026-12-12, owner): "Cuándo termines haz commit y push de lo referente a este issue". Commit 76811a0 (video testimonials docs); branch docs/4-landing-architecture pushed to origin (92fe2a5, 76811a0). No PR opened.
