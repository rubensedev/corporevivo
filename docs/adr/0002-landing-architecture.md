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

  Owner rule: "quiero que se detecte el idioma que tenga el dispositivo. Para los idiomas locales de español hacer fallback a castellano si no se tiene euskera. Para todo lo demás, fallback en inglés." Routing details (switcher, crawler safety) are specified in #8.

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
- Astro's static output plus the language table means language pages are pre-rendered; device detection happens only at the root redirect (see #8).
- Because the site is multi-page, the sitemap carries one URL per page per language, and each language version of a page is an `hreflang` alternate of the others (see [ai-discoverability.md](../knowledge/ai-discoverability.md)).
- The hosting question is deliberately unresolved: nothing in this ADR may be read as choosing Cloudflare Pages.
- Free-tier hosting constrains what the build pipeline (#21) can afford: preview builds and edge language redirects must fit the chosen host's free limits.
