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

- The first test build ships on the Cloudflare subdomain (`.workers.dev` or `.pages.dev`) as a public link, with `X-Robots-Tag: noindex` on the subdomain only, so the future custom domain stays indexable.
- The build runs from the GitHub repository. The preferred path is Cloudflare's own Git integration with nub installed in the build command; if that fails, the build and deploy run from GitHub Actions (#21) and Cloudflare only serves `dist/`.
- The custom domain, its DNS and the Google Workspace mail records stay in issue #36. When that lands, the DNS moves to Cloudflare, with a no-email-downtime plan written first (the Workspace MX/SPF/DKIM/DMARC records are recreated in Cloudflare DNS before the nameservers change).

## Consequences

- The site origin remains the provisional `https://corporevivo.com` in `astro.config.mjs` until #36 resolves the domain; the subdomain is only for the test build, and it is `noindex`ed so search results do not capture it.
- The inline root language-detection script (ADR 0002) can be replaced by an edge `Accept-Language` redirect once the deployment is in place (#21).
- Cookieless analytics can come from Cloudflare Web Analytics when #20 is decided.
- This ADR supersedes the "Hosting is only proposed" paragraph of ADR 0002. ADR 0002 remains accepted for everything else it states.
