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
- L3 — Owner supplied the Google Maps reviews (2026-12-17), verbatim from screenshots and pasted text (author | stars | age shown by Google | text). Source for S8; 4.9 average, 21 ratings, link «Ver todas las reseñas en Google» → https://www.google.com/maps/place/CORPOREVIVO/@43.3100782,-2.0046153,17z/data=!4m6!3m5!1s0xd51b1a50378a14d:0x5630ab77bad6d6a!8m2!3d43.3100782!4d-2.0046153!16s%2Fg%2F11wx8rm2kc
  1. Gabriel Malcorra | 5 | hace un mes | "Hace dos meses que comencé en Corporevivo y la experiencia está siendo muy reveladora. Poco a poco, voy tomando mayor conciencia de mi cuerpo, de cómo me muevo y de la importancia de fortalecerlo de manera global. Esto también se está reflejando en la práctica de otros deportes: soy más consciente de mis movimientos y de cómo ejecuto cada gesto, lo que me ayuda a prevenir posibles lesiones. Pero, sobre todo, estoy disfrutando más de cada actividad y sintiéndome cada vez más seguro y confiado en mis capacidades."
  2. Luis Gorospe | 4 | hace 2 meses | "Entrenamiento de movimiento corporal que dá un estímulo diferente a esas partes del cuerpo que de por sí los deportistas ya entrenamos pero de forma más mecánica. Se pone mucho foco al apoyo de pies (descalzos) y manos, y buena alineación de rodillas, cadera y columna. En resumen, consciencia corporal."
  3. maria jose martin | 5 | hace un mes | "Cuando se comprende e integra el ejercicio físico no como deporte sino como salud integral. Un paso más elevado con gratitud hacia Jesús y todo su amor y dedicación al proceso"
  4. Carlos Vázquez Sierra | 5 | hace 3 meses | "Jesús es un referente nacional en el arte del movimiento humano y en la periodización del entrenamiento con diferentes herramientas. No solo se centra en la mejora de capacidades físicas sino que tiene un control total sobre la persona: su mentalidad, sus circunstancias y su contexto general. La gente que viva cerca de Corporevivo tiene suerte de contar con un centro de esta calidad."
  5. Ainara Roman | 5 | hace un mes | "Es un espacio seguro de atención y cuidado. Jesus acompaña tu viaje con amor. Eskerrik asko!"
  6. Andone Nm | 5 | hace 11 meses | "Todo un descubrimiento. Otro modo de mantenerte en forma. El cambio me nace de dentro para fuera, es curioso. Un modo diferente para ganar en respiracion, equilibrio, estabilidad,, renueva mi energia y me da firmeza. Gracias por este tesoro" (typos as published; fix only obvious spacing/punctuation)
  7. Marta | 5 | hace un año | "Centro deportivo con sesiones individuales o en grupos reducidos de distintas modalidades de actividades. Son ejercicios sin cargas o con muy poquito peso, ideales para el fortalecimiento, ganar agilidad, equilibrio y prevención de lesiones. Estoy encantada con el centro y sus entrenadores!!"
  8. Carlo Bindoni | 5 | hace un año | "Hay sitios en los que sudas y te lesionas. De esos google maps está lleno. Luego está Corpore Vivo. Uno de esos pocos sitios en los que sudas y te hacen sentir mejor que nunca. Que sacan tu mejor versión y te hacen tocar con mano la palabra BIENESTAR. ¡Gracias!"
  9. Jesús | 5 | hace un año | "Vengo de una lesión desde hace años tratada por médicos y fisios sin poder hacer nada desde que estoy aquí ya no me da guerra. Muy recomendable."
- L4 — Real testimonio videos (YouTube channel @CORPOREVIVO-j6d, Shorts; title | id): TESTIMONIO THALITA fGnZ_eA4T8o; TESTIMONIO AINARI Gqn4ntUOhZw; TESTIMONIO YOSUNE d1LXK2brxUI; TESTIMONIO LUIS -cSAZy5_gCQ; TESTIMONIO GABRI Vl9OPD_VDew; TESTIMONIO MAITE 08s6NphtGtY; TESTIMONIO OIHANA u6e6K438mqk; TESTIMONIOS (compilation) Ja-Uuv9tadM. Other shorts are not testimonios and are excluded.
- L5 — Owner (2026-12-17), verbatim: "All reviews must have 5 stars". Parent decision: show only reviews that really have 5 stars on Google (items 1, 3-9 of L3); Luis Gorospe's real 4-star review is NOT shown and is never displayed with a changed rating (it would not match Google and would mislead); his video testimonio stays. Eight written reviews, each with five stars, plus the aggregate 4.9 and the «Ver todas las reseñas en Google» link.
- L6 — Owner (2026-12-17), verbatim: "Pues muestra y pon las estrellas reales". Supersedes L5: show all nine reviews of L3, each with its real Google rating (Luis Gorospe 4 stars, the rest 5), never altered. The 4.9 aggregate and the «Ver todas las reseñas en Google» link stay.
- L7 — Owner (2026-12-17), verbatim: "Update artboard with latest design changes, remember to keep artboard as minimal as you can" and "Remove this from each review: hace 3 meses Reseña de Google". Also earlier: "Remove old provisional photos that are not used anymore. Apply rdd normally based on what gentle-ai dictates" (RDD: gentle_review assess says reviewDue false, medium risk, so no native review; re-assess at close). Tasks: T5 review cards lose the relative age and the «Reseña de Google» label (stars, quote, author, aggregate and Google link stay); T6 delete unused provisional photos and bring the artboard design/landing/02-bloques-limpios.html up to date (six services with owner photos, owner photos for who-it-is-for and approach, video testimonials plus real review cards, footer WhatsApp/address/two Instagram accounts, free claim), as small as possible: static visual reference, behaviour lives in docs/knowledge/landing-behaviour.md.
