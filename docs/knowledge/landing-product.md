# Landing product scope

What the landing page must contain, agreed with the owner on 2026-12-12. Architecture decisions live in [ADR 0002](../adr/0002-landing-architecture.md) (stack, languages, analytics) and [ADR 0003](../adr/0003-styling-approach.md) (styling); how AI assistants find the site lives in [ai-discoverability.md](ai-discoverability.md). The work is tracked as the roadmap #3 and its children.

## Minimum sections

Owner list, verbatim:

> "Hero + CTA reservar valoración, Para quién es (no encajo en el gimnasio), Enfoque / método, Sesiones / servicios, Precios, Horarios, Sobre nosotros / equipo, Testimonios, FAQ, Ubicación + mapa, Contacto / reserva"

Note the positioning inside it: "no encajo en el gimnasio" — the site says who it is *not* for.

## Site structure

The site is multi-page with dedicated navigation, not a single page. Owner, verbatim:

> "Está pensado para ser one single page o página con navegación dedicada? Me gustaría que fuera con navegación dedicada"

The owner picked "Inicio + 5 páginas". The minimum sections above are distributed across the pages:

| Page (navigation item) | Sections from the minimum list |
| --- | --- |
| Inicio | Hero + CTA reservar valoración, Para quién es, Testimonios, CTA |
| Método | Enfoque / método |
| Sesiones y precios | Sesiones / servicios, Precios |
| Horarios | Horarios |
| Sobre nosotros | Sobre nosotros / equipo |
| Contacto | FAQ, Ubicación + mapa, Contacto / reserva |

The navigation has exactly these six items. The primary CTA «Reserva tu valoración inicial» is reachable from every page, not only from Inicio and Contacto.

Proposed routes per language, following [ADR 0002](../adr/0002-landing-architecture.md)'s `/es/`, `/eu/`, `/en/` routing — **proposed, pending owner approval**:

| Page | es | eu | en |
| --- | --- | --- | --- |
| Inicio | `/es/` | `/eu/` | `/en/` |
| Método | `/es/metodo/` | `/eu/metodoa/` | `/en/method/` |
| Sesiones y precios | `/es/sesiones-y-precios/` | `/eu/saioak-eta-prezioak/` | `/en/sessions-and-prices/` |
| Horarios | `/es/horarios/` | `/eu/ordutegiak/` | `/en/schedule/` |
| Sobre nosotros | `/es/sobre-nosotros/` | `/eu/guri-buruz/` | `/en/about/` |
| Contacto | `/es/contacto/` | `/eu/kontaktua/` | `/en/contact/` |

## Primary CTA

**"Book your initial assessment" / «Reserva tu valoración inicial»**, linked to TidyCal. The hero carries it; the contact/reservation section repeats it; the header carries it on every page.

## Inspiration sites

Owner comments, verbatim (the three design directions in #7 each borrow from these):

> 1. https://onepersonaltraining.co.uk/ Me gusta el hero, muy profesional e invita informarse, pero hay poco contraste para seleccionar y navegar por la web
> 2. https://www.bloklondon.com/ Me gusta cómo están distribuidas las secciones, se ve todo mucho más limpio
> 3. https://www.equinox.com/ Me gustan los efectos y cómo aparecen los elementos al hacer scroll. Además también me gusta el footer, dónde se ve el nombre de la marca cortado por la mitad. Parecido a la web de tasteskill.dev, cómo se hace el scroll y el footer con el nombre de la marca

## Languages

Spanish, Euskera and English "Todos desde el día 1", default Spanish. Device detection and the fallback table are recorded in [ADR 0002](../adr/0002-landing-architecture.md). The Euskera copy is reviewed by "Yo o alguien cercano" — the owner or someone close — before it ships.

## Copy

Drafted by the agent and reviewed by the owner: "Borrador del agente que yo reviso". Produced in Spanish, Basque and English (#10). The drafts live under `src/content/copy/`; where they live, their frontmatter contract, the mock data rule and the Basque review status are owned by [site-copy.md](site-copy.md).

## Photography

The owner already has a photo shoot: "tengo ya sesión de fotos. Pero de momento, añade fotos provisionales de stock para hacerme una idea". Stock photos are provisional placeholders until the shoot is integrated.

## Testimonials

Written and video testimonials. Owner, verbatim: "Añade al issue correspondiente o crea uno nuevo en el que se tenga en cuenta que le quiero añadir a la web testimonios e incluso tengo testimonios en video que están subidos al canal de youtube https://www.youtube.com/@CORPOREVIVO-j6d/shorts"

Agreed approach, tracked in #14:

- Written testimonials plus video testimonials from the owner's YouTube Shorts channel, https://www.youtube.com/@CORPOREVIVO-j6d/shorts.
- Click-to-load from `youtube-nocookie.com`: a poster with a play button, player loaded only after the visitor clicks — no third-party requests before a click, so no cookie banner is needed.
- Vertical (9:16) video layout that works on mobile and desktop.
- Captions and a transcript or summary on the page in es/eu/en.
- Each featured video marked up as `VideoObject` JSON-LD.
- Documented consent to reuse each video on the website.
- YouTube (Google) named as the video provider in the privacy policy (#19).

## Theme

Light and dark, with an option that follows the device setting: "me gustaría tener en cuenta un modo oscuro, y una opción para que detecte el tema del dispositivo".

## Booking

TidyCal, owner's words: "Quiero usar tidycal". It powers the «Reserva tu valoración inicial» CTA.

## Legal texts

Not written yet: "Hay que redactarlos (borrador para revisar)" — legal notice, privacy and cookie policies as drafts for the owner to review.

## Business links

- Google Business Profile exists: "Tengo ficha de google business, pero tengo que analizarla y optimizarla. Anótalo en el issue correspondiente."
- Links to publish: https://maps.app.goo.gl/bv62j5JbMxi23bSL8 and https://www.instagram.com/corporevivo/

## Domain

- **corporevivo.com** is probably the owner's Google Workspace domain, but the owner cannot administer it: "Si es el de mi workspace, pero no puedo administrarlo. Apúntalo en el issue porque he de investigarlo." Evidence recorded in #5: registered 2024-08-11, expires 2027-08-11, Google Cloud DNS nameservers, old Google Site at `sites.google.com/corporevivo.com/…`. Decision and recovery plan: #5.
- **corporevivo.es** is the noted fallback only: "De momento podría ser, corporevivo.es, pero lo dejamos anotado solamente".

## Topic → issue map

| Topic | Issues |
| --- | --- |
| Roadmap (all of the above) | #3 |
| Documentation of architecture, product and AI discoverability | #4 |
| Hosting, domain, corporate email | #5 |
| Astro scaffold with brand tokens | #6 |
| Three design directions (artboards) | #7 |
| Languages es/eu/en, device detection | #8 |
| Light and dark theme | #9 |
| Copy drafts | #10 |
| Provisional stock photos, then the owner shoot | #11 |
| Header, hero, who-it-is-for, approach sections | #12 |
| Sessions, prices, schedule sections | #13 |
| About, testimonials, FAQ sections | #14 |
| Location, contact, footer sections | #15 |
| TidyCal booking | #16 |
| AI and search discoverability | #17 |
| Google Business Profile audit | #18 |
| Legal texts | #19 |
| Cookieless analytics | #20 |
| Build and deploy pipeline | #21 |
