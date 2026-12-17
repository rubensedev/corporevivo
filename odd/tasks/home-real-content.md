# Home real content (#49)

Replaces mock/provisional content on the home with real material and fixes found in the #49 audit. Branch `feat/49-home-real-content` from `develop`. gh: `GH_CONFIG_DIR="C:/Users/ruben/AppData/Roaming/GitHub CLI"`. nub: `npm exec --package=@nubjs/nub@^0.11.3 -- nub run <script>`. The new conversion landing is a separate issue (#50, not approved): home CTAs keep the placeholder link until it is.

## Specs

- S1 — Owner request, verbatim: "favicon should be the corporevivo logo".
- S2 — "¿Sientes que no encajas en el gimnasio? section:" — answer to the clarification: "Use section1 photo" (`src/assets/photos/provisional/section1.webp`).
- S3 — "Tu proceso empieza por conocerte: In this section, sometimes numbers are skipped, I want scroll goes step by step to each bullet point".
- S4 — "Un enfoque diferente del movimiento. In this section sometimes, the title is hidden [Image #2]" (a large empty dark gap with the title/intro missing between the approach and the services cards).
- S5 — "Services are: Ground , Entrenamiento bodyweight, Functional + , Clubbells, Yoga restaurativo, K-stretch. These are all services [Image #3] Remove valoración inicial from services". Copy under each name in the owner's image: Ground «Organización neuromotriz y aprendizaje del movimiento.»; Entrenamiento bodyweight «Movilidad, fuerza, coordinación y control a través del propio peso corporal.»; Functional+ «Fuerza, estabilidad y transferencia a la vida cotidiana.»; Clubbells «Integramos distintas herramientas y metodologías para desarrollar una capacidad corporal más completa.»; Yoga restaurativo «Respiración, regulación y alineación.»; K-Stretch «Entrenamiento postural y liberación miofascial.»
- S6 — "All new pictures are in the repo, replace mocked pictures, except for hero bg". New files: `src/assets/photos/provisional/{ground,bodyweight,functional+,clubbells,yoga,kstretch,section1,section2}.webp`; section1 → who-it-is-for, section2 → approach (parent mapping, owner may correct). The hero keeps `mock-hero-reference.jpg`.
- S7 — "For video testimonials, get all videos named testimonio from here https://www.youtube.com/@CORPOREVIVO-j6d/shorts".
- S8 — "For writed reviews take from google maps reviews (use ego lite browser if needed). Place 5 stars and a link to see reviews on google." with an example card: stars, italic quote, author name, small caps label, and a link «Ver todas las reseñas en Google» with the Google G.
- S9 — "Footer. To the phone number, add a custom link to whatsapp with a custom message that an user could fin very interesting to send and very personal. Also add whatsapp logo to Síguenos section. For address ad this helpful copy Frente al polideportivo de Benta Berri. For instagram, add two accounts, current and @jesus_integral".
- S10 — "cta link should go to a new linked landing professional landing. Maybe cta buttons/actions should have a claim that it's free?" Landing = #50 (not approved). Here: only the free claim on CTAs where true (valoración inicial gratuita), links unchanged.
- S11 — Owner: "If you need to check something use ego lite browser and do responsive design checks there too. Ask me if you need to clarify something".

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T0 | S7, S8 | parent: collect real testimonio videos and Google reviews (data only) | pending |
| T1 | S1, S2, S3, S4, S6 | gentle-ai-worker: favicon, section photos, approach step scroll, hidden services title | pending |
| T2 | S5, S6 | gentle-ai-worker: six services, remove Valoración inicial, new photos | pending |
| T3 | S7, S8 | gentle-ai-worker: real video testimonials + Google reviews with stars and link | pending |
| T4 | S9, S10 | gentle-ai-worker: footer WhatsApp, address copy, two Instagram accounts, free claim | pending |

Sequential: shared `site.css`, `index.astro`, `content.config.ts`.

## Log

- L1 — Owner request (2026-12-17), verbatim: see S1-S11 (the full message is quoted there). Approval of #49: "Approve and tell me what do you need" via `tools/approve-issue.mjs 49`.
- L2 — Owner answers: gym section → "Use section1 photo"; #50 approval → "Not yet".
