# Landing product scope

What the landing page must contain, agreed with the owner on 2026-12-12. Architecture decisions live in [ADR 0002](../adr/0002-landing-architecture.md) (stack, languages, analytics) and [ADR 0003](../adr/0003-styling-approach.md) (styling); how AI assistants find the site lives in [ai-discoverability.md](ai-discoverability.md). The work is tracked as the roadmap #3 and its children.

The artboard `design/landing/02-bloques-limpios.html` is the visual reference only; the behaviour (scroll and load effects) is specified in [landing-behaviour.md](landing-behaviour.md), and a behaviour change touches the site and that document, never the artboard.

## Minimum sections

Owner list, verbatim:

> "Hero + CTA reservar valoración, Para quién es (no encajo en el gimnasio), Enfoque / método, Sesiones / servicios, Precios, Horarios, Sobre nosotros / equipo, Testimonios, FAQ, Ubicación + mapa, Contacto / reserva"

Note the positioning inside it: "no encajo en el gimnasio" — the site says who it is *not* for.

## Site structure

The site is multi-page with dedicated navigation, not a single page. Owner, verbatim:

> "Está pensado para ser one single page o página con navegación dedicada? Me gustaría que fuera con navegación dedicada"

The owner first picked "Inicio + 5 páginas" (2026-12-13): Inicio (hero, para quién es, testimonios, CTA), Método, Sesiones y precios, Horarios, Sobre nosotros, Contacto (con FAQ y mapa).

The navigation was reworked on 2026-12-14. Owner, verbatim:

> "Por ahora vamos a dividir las secciones en: (inicio, que será el logo), método, servicios, sobre mi, contacto. El cta no irá aquí"

So the navigation carries four items — Método, Servicios, Sobre mí, Contacto — and Inicio is reached through the logo; the navigation carries no CTA item.

**Interim navigation — home links until the pages exist** (owner decision on #12, 2026-12-14, odd/tasks/landing-header-hero.md S3, replacing the earlier anchor decision: "Show all links, but they should redirect to the home page, not an internal link"): the header shows the artboard's four links now, in the artboard groups — Método, Servicios left; Sobre mí, Contacto right — and every one links to the current language's home (`/es/`, `/eu/`, `/en/`) as a placeholder until the dedicated pages exist (#13–#15). Contacto and Sobre mí now go to their real built pages (see the route table below); Método and Servicios keep the placeholder. The mobile menu carries the same four links. Section anchor ids live in the copy drafts (`anchor` frontmatter key, per language: es `#enfoque`, eu `#ikuspuntua`, en `#approach` for Método) as the sections' own ids on the home page.

**Language switcher placement** (owner decision on #12, 2026-12-14, odd/tasks/landing-header-hero.md S6: "Inside the mobile menu and the footer"): the switcher is not in the desktop header bar; it lives in the mobile menu panel and, until the full footer arrives with #15, in a minimal footer that holds only the switcher.

The minimum sections above are distributed across the pages:

| Page | Sections from the minimum list |
| --- | --- |
| Inicio | Hero + CTA reservar valoración, Para quién es, Testimonios |
| Método | Enfoque / método |
| Servicios | Sesiones / servicios, Precios, Horarios |
| Sobre mí | Sobre nosotros / equipo |
| Contacto | FAQ, Ubicación + mapa, Contacto / reserva |

Prices and schedule live in Servicios. Owner, verbatim (2026-12-14):

> "Horarios y precios irán en servicios correcto, hay un apartado que es un programa online con diferentes paquetes que no se aún dónde colocarlo, si en servicios o una página exclusiva https://app.harbiz.io/l/corporevivo"

**Open decision — online program placement:** inside Servicios or on its own page. Evidence (Harbiz page read 2026-12-14): three online packages are sold on https://app.harbiz.io/l/corporevivo — ORIGEN (curso anual + acompañamiento, 990 € pago único), PNM + GROUND (entrenamiento inteligente, 299 €) and GROUND 9 meses (movimiento natural, 199 €); checkout lives on Harbiz («Empezar»).

**Primary CTA and the navigation:** the navigation carries no CTA ("El cta no irá aquí"). «Reserva tu valoración inicial gratis» stays reachable from every page: it lives in the hero of Inicio and in the closing/reserve section of every other page. The exact placement per page is pending the design.

Routes per language, following [ADR 0002](../adr/0002-landing-architecture.md)'s `/es/`, `/eu/`, `/en/` prefix and the translated slugs of [ADR 0005](../adr/0005-translated-slugs.md). The Contacto and Sobre mí slugs are decided and built (#56/#58, #55); the other inner pages are **proposed, pending owner approval** and are added as one row of the central slug table each (`src/i18n/slugs.mjs`, [landing-behaviour.md](landing-behaviour.md#routes-and-translated-slugs)):

| Page | es | eu | en |
| --- | --- | --- | --- |
| Inicio | `/es/` | `/eu/` | `/en/` |
| Método | `/es/metodo/` | `/eu/metodoa/` | `/en/method/` |
| Servicios | `/es/servicios/` | `/eu/zerbitzuak/` | `/en/services/` |
| Sobre mí (built: `/es/sobre-mi/`, `/eu/niri-buruz/`, `/en/about/`, #55) | `/es/sobre-mi/` | `/eu/niri-buruz/` | `/en/about/` |
| Contacto (built: `/es/contacto/`, `/eu/harremana/`, `/en/contact/`) | `/es/contacto/` | `/eu/harremana/` | `/en/contact/` |

## Primary CTA

**"Book your free initial assessment" / «Reserva tu valoración inicial gratis»**, linked to TidyCal. The hero carries it; the closing/reserve section of every page repeats it. The navigation carries no CTA (see [Site structure](#site-structure)); its exact placement per page is pending the design.

## Inspiration sites

Owner comments, verbatim (the three design directions in #7 each borrow from these):

> 1. https://onepersonaltraining.co.uk/ Me gusta el hero, muy profesional e invita informarse, pero hay poco contraste para seleccionar y navegar por la web
> 2. https://www.bloklondon.com/ Me gusta cómo están distribuidas las secciones, se ve todo mucho más limpio
> 3. https://www.equinox.com/ Me gustan los efectos y cómo aparecen los elementos al hacer scroll. Además también me gusta el footer, dónde se ve el nombre de la marca cortado por la mitad. Parecido a la web de tasteskill.dev, cómo se hace el scroll y el footer con el nombre de la marca

## Languages

Spanish, Euskera and English "Todos desde el día 1", default Spanish. Device detection and the fallback table are recorded in [ADR 0002](../adr/0002-landing-architecture.md). The language routes `/es/`, `/eu/` and `/en/` ship as full static pages with hreflang alternates, and `sitemap.xml` lists every language URL; crawlers and visitors without JavaScript always reach real pages listing all three (#8). The Euskera copy is reviewed by "Yo o alguien cercano" — the owner or someone close — before it ships.

## Copy

Drafted by the agent and reviewed by the owner: "Borrador del agente que yo reviso". Produced in Spanish, Basque and English (#10). The drafts live under `src/content/copy/`; where they live, their frontmatter contract, the mock data rule and the Basque review status are owned by [site-copy.md](site-copy.md).

## Photography

The owner already has a photo shoot: "tengo ya sesión de fotos. Pero de momento, añade fotos provisionales de stock para hacerme una idea". The owner's shoot is integrated (the six service photos, two section photos and, since 2026-12-19, the six about-page photos in `src/assets/photos/studio/`). Only the hero background (`mock-hero-reference.jpg`) remains a stand-in and must be replaced before launch; see [photography.md](photography.md).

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

TidyCal, owner's words: "Quiero usar tidycal". It powers the «Reserva tu valoración inicial gratis» CTA.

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
