# Footer redesign (#38) and light/dark theme (#9)

Branch `feat/9-38-footer-theme` from `develop` (ffa037b). Both issues approved on 2026-12-15 with `tools/approve-issue.mjs`, quoting L1.
Read until `## Log`; the Log records the owner's words and decisions.

## Specs

- S1 — Keep, unchanged: "I want to keep the bg colour, the footer logo as it is" — the dark footer background (`--bi-neutral-950`) and the big CorporeVivo logo row cut by the page edge, with its reveal script.
- S2 — The footer is common to every page: "The footer will be common to all pages". It renders from `src/layouts/BaseLayout.astro` (language pages and the root `/` page), in the page's language.
- S3 — Contact block (owner: "Address should also be displayed"; answer "Address + phone + email"): address linked to Google Maps (https://maps.app.goo.gl/bv62j5JbMxi23bSL8, nothing loads from Maps until followed), phone `611 13 06 57` as `tel:+34611130657`, email `hola@corporevivo.com` as `mailto:`.
- S4 — Site map in groups (owner: "The site map, I mean all web sections: inicio, método, servicios, sobre mi, contacto, cta (reserva ahora), instagram, youtube, faq, future sections (online services). Divide it by groups if that make sense"; answer "Proposed groups"): Explora (Inicio, Método, Servicios, Sobre mí, FAQ, Contacto), Actúa (Reserva ahora), Síguenos (Instagram, YouTube). Online services: "Not yet" (not listed). Links follow the existing placeholder rule (S5 of odd/tasks/home-sections.md and the owner's nav decision S3 of odd/tasks/landing-header-hero.md: "Show all links, but they should redirect to the home page, not an internal link"): every section link points to the language home, same tab; Reserva ahora opens the language home in a new tab until TidyCal (#16).
- S5 — Credit line: "I want at least to have my contribution: Con mucho ❤️, de @rubensedev (translated too)", `@rubensedev` linked to https://github.com/rubensedev, in es, eu (draft, pending native review) and en.
- S6 — Legal: "In the future it will have terms and privacy, we can add but with no link"; answer "Bottom bar, after ©": `© <year> CorporeVivo · Aviso legal · Privacidad` (translated), plain text, no link, until #19.
- S7 — Switchers: "I want to set there the language switcher and the theme switcher"; answer "Bottom bar": both sit on the bottom bar of the footer. The language switcher stays in the mobile menu too (owner decision on #12).
- S8 — Theme (#9, owner: "All, we intregate this issue too"): three-way switch Automático / Claro / Oscuro (artboard), Automático follows the device setting (`prefers-color-scheme`), the choice is remembered and applied before first paint (no flash), the switch also appears in the mobile menu (artboard), and every section of the site reads correctly in the dark theme following the artboard's dark roles.
- S9 — Visual direction: the owner's three references (Taste Skill: grouped headed columns, divider, bottom bar with credit left and © plus legal right, big wordmark at the end; Marta Orozco: address, phone and the credit line; ALO: brand/contact block left, links right, quiet legal line).

## Tasks

- T1 — S8: dark theme roles, no-flash head script, theme switch component (footer + mobile menu), dark rules for every section; tests. Route: inline. Commit: pending.
- T2 — S1–S7, S9: footer redesign in BaseLayout, copy schema + es/eu/en copy, tests and docs (site-copy.md). Route: inline. Commit: pending.

## Log

- L1 (2026-12-15, owner): "I want to have a better footer, I want to keep the bg colour, the footer logo as it is, I want to set there the language switcher and the theme switcher (i think there is an issue for theme swticher, let's do it here too). - I want at least to have my contribution: Con mucho ❤️, de @rubensedev (translated too) - In the future it will have terms and privacy, we can add but with no link - The site map, I mean all web sections: inicio, método, servicios, sobre mi, contacto, cta (reserva ahora), instagram, youtube, faq, future sections (online services). Divide it by groups if that make sense - The footer will be common to all pages. Ask me anything to set all of this"
- L2 (owner answers): theme scope "All, we intregate this issue too"; credit link "GitHub profile"; groups "Proposed groups".
- L3 (owner): "Some visual inspirations for footer. Address should also be displayed" (three screenshots: Taste Skill, Marta Orozco, ALO Wellness Club).
- L4 (owner answers): contact "Address + phone + email"; switchers "Bottom bar"; legal "Bottom bar, after ©"; online services "Not yet".
- L5: issue #38 created (type:feature, priority:P2, impact:user-facing); #9 and #38 approved with L1's text via `tools/approve-issue.mjs`.
