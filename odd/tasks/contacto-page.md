# Contacto page (#56)

Branch `feat/56-contacto-page` from `develop`. Design record: `design/contacto/01-dos-columnas.html` (commit 62e2391; the only kept artboard, mock data).
Read until `## Log`; the Log records the owner's words and decisions.

## Specs

- S1 — Issue #56 scope, verbatim from the issue: "Design and build the page, in es, eu and en (rules of #8), on the confirmed brand and home direction". Content: "contact options (WhatsApp with the personal pre-filled message, email, phone), address with «Frente al polideportivo de Benta Berri» and a map that loads nothing from Google until the visitor acts (see #17/#18), opening hours, FAQ (FAQPage structured data for #17), and the booking path. Social accounts @corporevivo and @jesus_integral."
- S2 — Build it in Astro with copy in `src/content/` (es source, eu and en drafts), reusing the header, footer and tokens; "every booking CTA reads «gratis» only where true and links as the home does (the conversion landing is #50)"; "no mock value at launch (docs/knowledge/site-copy.md)".
- S3 — "Header and footer navigation point to the real page (replace the placeholder links)."
- S4 — Checks from the issue: "Responsive checks at 360, 390, 820 and 1440 px in a real browser; `nub run check`, tests, build and `node tools/check-docs.mjs` pass; behaviour documented in `docs/knowledge/landing-behaviour.md`."
- S5 — Layout follows artboard 01 as commented by the owner: heading only «Contacto» with the place in the copy below («Estamos en Donostia, frente al polideportivo de Benta Berri»); channels block inside a card; booking block in a card with title «Valoración inicial gratuita» and body "El primer paso no es hacer más. Es empezar a escucharte." / "Si quieres cuidar tu cuerpo, mejorar tu movilidad o recuperar confianza en el movimiento, podemos empezar por conocerte." plus «gratuita y sin compromiso»; hours in a card; channel dividers only below each row; Instagram icons in a circle like the other channels; the map shows the studio location; the FAQ lead links «escríbeme por WhatsApp» to wa.me with the message «Hola Jesús, ¿me puedes resolver una duda sobre CorporeVivo?» (message not displayed).
- S6 — Owner, verbatim: "You have the phone number in the repo, use current email in the repo." (phone, WhatsApp number and email come from existing repo data, not new mocks; "You have already location": the studio location already in the repo).
- S7 — FAQ, verbatim, exactly these three (replacing the six mock ones):
  - Q1 "¿Necesito estar en buena forma para empezar?" A1 "No. En CorporeVivo cada proceso se adapta al punto de partida de cada persona. No importa tu edad, experiencia o condición física actual. Lo importante es tener la disposición de empezar y comprometerte con tu proceso."
  - Q2 "¿Qué diferencia a CorporeVivo de un gimnasio tradicional?" A2 "Aquí no vienes únicamente a entrenar. Te acompaño a recuperar una mejor relación con tu cuerpo a través del movimiento consciente, combinando fuerza, movilidad, respiración y educación corporal para mejorar tu bienestar y tu calidad de vida."
  - Q3 "¿Cómo sé cuál es el acompañamiento más adecuado para mí?" A3 "Todo comienza con una primera valoración. En esa sesión analizaremos tus necesidades, objetivos y punto de partida para recomendarte el nivel de acompañamiento que mejor se adapte a ti, respetando siempre tu ritmo y tus circunstancias."
- S8 — Opening hours, from the owner's screenshot (Google listing): Monday 10 am–8 pm, Tuesday 10 am–8 pm, Wednesday 10 am–8 pm, Thursday 10 am–8 pm, Friday 10 am–8 pm, Saturday Closed, Sunday Closed.
- S9 — «that is the location, map should be loaded by default»: the Contacto map loads by default (no click), showing THIS place (https://maps.app.goo.gl/7YbRJiiqREWFkVAf8 resolves to the place «CORPOREVIVO» in Donostia). This supersedes the click-to-load part of S1/#56 by the owner's order, recorded as such; privacy consequence: Google loads on page view.
- S10 — «If I click on contact it not redirects to contact page»: every Contacto link in header (desktop and mobile menu) and footer, in es/eu/en, goes to the real page /{lang}/contacto/ (also from the root page and the home).
- S11 — «header should be behave like in home, when reaching the footer it hides, scrolling up it displays»: the Contacto page header behaves exactly like the home's.
- S12 — «Whatsapp input should be an input, to edit the message before sending it»: the WhatsApp message is an editable input (textarea) pre-filled with the personal message; the visitor edits it and sends it through the WhatsApp button.
- S13 — Owner, verbatim (with a screenshot of the booking card showing the title «Valoración inicial gratuita», the lead «El primer paso no es hacer más. Es empezar a escucharte.», the body and the small note «La valoración inicial es gratuita y sin compromiso.»): "Add sin compromiso to the title". The booking card title in es reads «Valoración inicial gratuita y sin compromiso»; eu and en drafts carry the equivalent title in their note's wording (eu «Hasierako balorazioa doakoa eta konpromisorik gabekoa», keeping `review: pending-native`; en "Free initial assessment, with no obligation"). The small note line repeated the title, so it is removed (`booking.note`, its paragraph and schema field).

## Tasks

- T1 — S1,S2,S5,S6,S7,S8: content in src/content (es source, eu/en drafts) + route src/pages/[lang]/contacto.astro with contact, booking and hours cards, FAQ; tests; route: gentle-ai-worker. Commit: 21b3201
- T2 — S1,S5: click-to-load studio map facade (nothing from Google until the click) and FAQPage JSON-LD; tests; route: gentle-ai-worker. Commit: 9a78a8e
- T3 — S3,S4,S9,S10,S11,S12: replace the Contacto placeholder links in header and footer in es/eu/en, default-loaded studio map, editable WhatsApp message, Contacto header hide/show at the footer, document behaviour in docs/knowledge/landing-behaviour.md (+ router row only if a new doc), full checks; route: gentle-ai-worker. Commit: 2bb0864
- T4 — S4: verification in a real browser at 360, 390, 820, 1440, light and dark, es/eu/en; route: parent + gentle-ai-worker. Commit:

## Log

- L1 (user's original request, verbatim): "I wan to star creating the contact section, search the issue (use engram to use gh) and tell me what do you need"
- L2: "Start by creating the artboard with all mocked data, even images if needed, then I'll give you the rest"
- L3: "Solve all comments, discard all artboards except for artboard 1"
- L4: "When done commit that style and plan any step through the final pr"
- L5: the owner's message with S6, S7, S8 above (phone and email from the repo; FAQ texts; hours screenshot).
- L6: artboard design/contacto/ (01-dos-columnas.html chosen; 02 and 03 discarded) committed as 62e2391.
- L7: T2 done — click-to-load studio map facade inside `[data-contacto-map]` (localized native «Cargar mapa» button, focus ring, lazy iframe built from the published `10-location` address with title and `referrerpolicy`; nothing from Google until the click, Maps link kept, no-JS keeps the facade) and per-language FAQPage JSON-LD generated from the three `09-faq` entries; tests, `docs/knowledge/landing-behaviour.md` Contacto and the `tests/no-scripts.test.mjs` allowlist updated.
- L8 (owner, verbatim): "https://maps.app.goo.gl/7YbRJiiqREWFkVAf8 that is the location, map should be loaded by default
If I click on contact it not redirects to contact page
header should be behave like in home, when reaching the footer it hides, scrolling up it displays"
- L9 (owner, verbatim): "Whatsapp input should be an input, to edit the message before sending it" (owner screenshot: the WhatsApp channel row of the contact card, with the pre-filled message shown as a read-only quoted box above the «Escribir por WhatsApp» button).
- L10: S9–S12 recorded from the owner's feedback (L8, L9); S9 supersedes the click-to-load part of S1/#56 (Google loads on page view); T3 now covers S3, S4 and S9–S12; T2 commit 9a78a8e recorded.
- L11 (owner, verbatim, with a screenshot of the Contacto booking card showing title «Valoración inicial gratuita», lead «El primer paso no es hacer más. Es empezar a escucharte.», body and note «La valoración inicial es gratuita y sin compromiso.»): "Add sin compromiso to the title" — recorded as S13.
