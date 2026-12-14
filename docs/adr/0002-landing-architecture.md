# 0002 — Landing architecture

## Status

Accepted.

## Context

CorporeVivo needs a public landing page before anything else is built. The owner asked, before any code: "Necesito determinar antes, la arquitectura del proyecto, qué tecnologías va a usar, etc." The forces at work:

- The owner maintains the site "Yo con ayuda de un agente" — no CMS, no team of editors.
- The audience is in Donostia and the site must serve Spanish, Euskera and English from day one: "Todos desde el día 1".
- The owner wants "máxima visibilidad" for AI assistants, which rules out anything that hides content from their crawlers.
- The budget is "Solo el dominio (todo lo demás gratis)".
- Hosting and corporate email are still undecided (#5): "Para el hosting aún no lo tengo claro, quiero comparar ya que necesitaré un email corporativo…".

## Decision

The landing is a **static site generated with Astro, living at the repository root** (not a subdirectory). Content is written as **Astro content collections inside the repository** — there is no CMS.

On top of that base:

- **Languages.** Spanish, Euskera and English from day one, default Spanish, detected from the device with this fallback table:

  | Device language | Resolves to |
  | --- | --- |
  | eu, eu-ES | `/eu/` |
  | Spanish and Spain's other local languages (es, ca, gl, ast, …) | `/es/` |
  | Everything else (en, fr, de, …) | `/en/` |
  | Empty or missing header | `/es/` |

  Owner rule: "quiero que se detecte el idioma que tenga el dispositivo. Para los idiomas locales de español hacer fallback a castellano si no se tiene euskera. Para todo lo demás, fallback en inglés." When the browser sends no language (empty or missing `Accept-Language`), serve **Spanish** (`/es/`), consistent with Spanish as the default language. The device languages are read in preference order and the first recognised tag decides (owner decision on #8: "El primero que reconozcamos (como ahora)") — so `['ca', 'eu']` resolves to `/es/`: a later Basque preference does not undo an earlier recognised tag, and only tags that map to no rule are skipped (so `['en-GB', 'eu-ES']` still reaches `/eu/`). Routing details (switcher, crawler safety) are specified in #8.

- **Scripts.** Zero client JS by default: the root `/` runs one inline detection script while hosting (#5) is open, and the language switcher adds one inline script per language page to remember a manual choice. Every other page ships zero JS, and the root lists links to all three languages in plain HTML, so crawlers are never trapped by the redirect. An edge `Accept-Language` redirect replaces the root script once #5 picks a host that supports it.

- **Site origin.** `https://corporevivo.com` is the provisional origin the build configures as `site`, for the absolute hreflang URLs of the language pages and the `sitemap.xml` listed from the same language source. The domain is still open in #5; a later ADR records the final origin.

- **Structure.** Multi-page with dedicated navigation, not a single page. Owner, verbatim: "Está pensado para ser one single page o página con navegación dedicada? Me gustaría que fuera con navegación dedicada". The owner first picked "Inicio + 5 páginas" (Inicio, Método, Sesiones y precios, Horarios, Sobre nosotros, Contacto), then reworked the navigation on 2026-12-14: "Por ahora vamos a dividir las secciones en: (inicio, que será el logo), método, servicios, sobre mi, contacto. El cta no irá aquí" — the navigation carries Método, Servicios, Sobre mí and Contacto, Inicio is reached through the logo, and the navigation carries no CTA. Every page exists under each language route (`/es/`, `/es/metodo/`, … — proposed per-language slugs in [landing-product.md](../knowledge/landing-product.md)).

- **Booking.** TidyCal ("Quiero usar tidycal") behind the «Reserva tu valoración inicial» CTA. Product detail: [landing-product.md](../knowledge/landing-product.md).

- **Analytics.** Cookieless: "Sin cookies: Plausible / Umami / Cloudflare Web Analytics (sin banner)" — no cookie banner needed. Final choice is made in #20.

- **AI crawlers.** Allowed, training included: "Permitir todos, también para entrenamiento (máxima visibilidad)". Policy and checklist: [ai-discoverability.md](../knowledge/ai-discoverability.md).

- **Theme.** Light and dark, following the device: "me gustaría tener en cuenta un modo oscuro, y una opción para que detecte el tema del dispositivo".

- **Budget.** The domain only; everything else free.

**Hosting is only proposed.** Cloudflare Pages is the candidate, but the decision — like the domain and the corporate email — stays open in #5. A later ADR will record the hosting decision and supersede this section of ADR 0002.

## Consequences

- No CMS means every copy change is a repository change; simple to review, impossible to do from a phone.
- A static output makes cookieless analytics and "allow all AI crawlers" trivial: there is no server state to protect.
- Because the site is multi-page, the sitemap carries one URL per page per language, and each language version of a page is an `hreflang` alternate of the others (see [ai-discoverability.md](../knowledge/ai-discoverability.md)).
- Astro's static output plus the language table means language pages are pre-rendered; device detection happens only at the root redirect (see #8), and the sitemap is generated at build time from the same language source as the pages.
- The provisional site origin means every absolute hreflang URL and the sitemap are regenerated against the final domain once #5 decides it.
- The hosting question is deliberately unresolved: nothing in this ADR may be read as choosing Cloudflare Pages.
- Free-tier hosting constrains what the build pipeline (#21) can afford: preview builds and edge language redirects must fit the chosen host's free limits.
