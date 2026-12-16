# 0004 — Hosting on Cloudflare

## Status

Accepted.

## Context

The landing is a static Astro build (ADR 0002). For the first test build the owner wants a public link on a free subdomain that search engines do not index, before the domain decision is made. The owner asked to narrow issue #5 to hosting only: "Solo hosting ahora; dominio y correo después (Recomendado)".

Four hosts were compared against the project's forces: commercial use is allowed (it is a business), everything except the domain must be free, the custom domain must not force the Google Workspace DNS to move, previews per pull request, a way to `noindex` only the test subdomain, an edge `Accept-Language` redirect, and cookieless analytics. The comparison is recorded in issue #5.

- **Vercel** and **GitHub Pages** are disqualified: both forbid commercial use on the free plan.
- **Netlify** allows commercial use and keeps DNS external, but its free plan is a hard 300-credit monthly cap — each production deploy costs 15 credits and bandwidth is metered, so exhausting the cap pauses the site until the next cycle.
- **Cloudflare** allows commercial use and serves static assets without a practical request limit; the trade-off is that a custom domain on Cloudflare requires the domain's DNS to live at Cloudflare.

The owner chose Cloudflare on 2026-12-15: "Cloudflare (Recomendado)".

## Decision

CorporeVivo is hosted on **Cloudflare**, using Workers static assets (Cloudflare's current replacement for Pages).

- The first test build ships on the Cloudflare `workers.dev` address as a public link, with `X-Robots-Tag: noindex` on those addresses only, so the future custom domain stays indexable.
- Cloudflare builds from the GitHub repository with its own Git integration (Workers Builds), using npm and `package-lock.json`: `npm run build`, then `npx wrangler deploy` on the production branch and `npx wrangler preview` on every other branch. nub is not used in Cloudflare (owner, 2026-12-16: "No uses o instales nub en los ajustes de compilación, usa el que tenga mayor compatibilidad"). While the site is a test version the production branch is `develop`. The settings and the repository files that configure the Worker are described in [deployment.md](../knowledge/deployment.md) (#21).
- The custom domain, its DNS and the Google Workspace mail records stay in issue #36. When that lands, the DNS moves to Cloudflare, with a no-email-downtime plan written first (the Workspace MX/SPF/DKIM/DMARC records are recreated in Cloudflare DNS before the nameservers change).

## Consequences

- The site origin remains the provisional `https://corporevivo.com` in `astro.config.mjs` until #36 resolves the domain; the subdomain is only for the test build, and it is `noindex`ed so search results do not capture it.
- The inline root language-detection script (ADR 0002) can be replaced by an edge `Accept-Language` redirect once the deployment is in place (#21).
- Cookieless analytics can come from Cloudflare Web Analytics when #20 is decided.
- This ADR supersedes the "Hosting is only proposed" paragraph of ADR 0002. ADR 0002 remains accepted for everything else it states.
