# AI discoverability

How the landing stays easy for AI assistants (Gemini, Claude, ChatGPT, Perplexity…) and search engines to find and quote. Owner policy, verbatim:

> "completamente optimizada para agentes de ia y llms (que puedan encontrar la web con facilidad las apps como gemini, claude, gpt, etc)"
> "Permitir todos, también para entrenamiento (máxima visibilidad)"

Blocking AI or training crawlers was considered and rejected by the owner — maximum visibility is the goal. Implementation is tracked in #17; the Google Business Profile side in #18. Architecture context: [ADR 0002](../adr/0002-landing-architecture.md); product facts to publish: [landing-product.md](landing-product.md).

## Checklist

| Item | Why it matters for AI assistants |
| --- | --- |
| `robots.txt` allowing search and AI crawlers — GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, CCBot, … | Each assistant has its own fetcher; a blocked bot means the business simply never appears in that assistant's answers. Allowing training crawlers (GPTBot, Google-Extended, CCBot…) is what gets the brand into a model's world knowledge. |
| `sitemap.xml` with `hreflang` alternates and `x-default` — built at build time, listing every language URL (`/es/`, `/eu/`, `/en/`) and every inner page at its translated slug (`/es/contacto/`, `/eu/harremana/`, `/en/contact/`, #58) from the same language and slug tables as the pages; shipped in #8 against the provisional origin of [ADR 0002](../adr/0002-landing-architecture.md) | Assistants need one canonical address per language; hreflang tells them which version to cite for which audience instead of guessing. The site is multi-page, the sitemap carries one URL per page per language — every URL is language-scoped and, for the pages built so far, translated ([ADR 0005](../adr/0005-translated-slugs.md); the remaining inner pages' slugs are proposed pending approval). |
| `/llms.txt` and `llms-full.txt` per language | A curated, small summary of what CorporeVivo is, services, prices, schedule, location and the booking link — the format assistants can ingest whole, without parsing the whole site; the full version gives depth on request. |
| JSON-LD: `HealthClub`/`LocalBusiness` (address, geo, opening hours, `sameAs` to the Google Business Profile and Instagram), `Offer` for prices, `FAQPage`, `Person` for the founder, `VideoObject` for testimonial videos. The site is multi-page, so each type lives on the page that owns the facts: `LocalBusiness` on every page (name, address and phone stay consistent), `Offer` on Servicios (prices and schedule), `Person` on Sobre mí, `FAQPage` on Contacto, `VideoObject` on the Inicio testimonials | Structured data lets assistants extract exact facts — address, hours, prices — instead of approximating from prose, and feeds the same fields search engines use for rich results. `VideoObject` matters because the transcript it points to makes video content readable by AI assistants. |
| Semantic, server-rendered HTML; meta descriptions and Open Graph images per language | Assistant crawlers often do not execute JavaScript; static, semantic HTML is the only markup guaranteed to be seen. Semantic tags also make quoting and grounding reliable. |
| Google Search Console and Bing Webmaster Tools verified, sitemaps submitted | Indexing must be observed, not assumed. Bing's index feeds ChatGPT search and Copilot, so Bing verification reaches assistants that never crawl directly. |
| Name, address and phone consistent everywhere, matching the Google Business Profile (#18) | Assistants cross-check facts between the site, the profile and directories; contradictory data lowers confidence in every answer or produces a wrong address. |
| Post-launch checks: real prompts in ChatGPT, Claude, Gemini and Perplexity, results recorded on #17 | Verification by the owner's own criterion — the site must be findable by the apps the owner named. Recorded results show which fix works. |

## Verification tools

- Rich Results Test and Schema validator must pass (#17 acceptance).
- Every fact in `llms.txt` must match the page and the business profile (#17 acceptance) — an invented fact is worse than a missing one.
