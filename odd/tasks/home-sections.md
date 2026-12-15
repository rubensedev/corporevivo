# Home sections: services, testimonials, closing and footer (#13, #14, #15)

Builds the rest of the home from the chosen artboard `design/landing/02-bloques-limpios.html`, after #12 (header, hero, who-it-is-for, approach; PR #34). Branch `feat/13-15-home-sections` from `develop`. Run gh with `GH_CONFIG_DIR="C:/Users/ruben/AppData/Roaming/GitHub CLI"`; issue bodies: `gh issue view 13|14|15`. nub is not on PATH: `npm exec --package=@nubjs/nub@^0.11.3 -- nub run <script>`.

## Specs

- S1 — Owner instruction, verbatim: "Approve 13 to 15, ask me if you need anything and start implementing. Remember to do it like artboard says, copys, design, etc". Each section matches the artboard in layout, copy, photos and behaviour (including its scroll effects, with the artboard's no-JS / reduced-motion resting state), at desktop and mobile. Spanish copy is taken verbatim from the artboard; eu and en are drafted from it (eu marked `pending-native`). No «Foto provisional» chips or other design annotations.
- S2 — #13 outcome, verbatim: "The home section \"Un enfoque diferente del movimiento\" (`#servicios` in the artboard): intro text and four cards (Ground, Functional+ (PNM), Trabajo restaurativo y postural, K-Stretch), each with photo, short description and a link to the Servicios page (placeholder until that page exists). Content read from the `sessions` collection in es/eu/en." Acceptance, verbatim: "Matches the artboard on mobile and desktop." and "Changing a service text is a content-only change."
- S3 — #14 outcome, verbatim: "On the home this issue builds only the section \"Casos de éxito\" (`#testimonios`): written testimonials (quote, first name, age and context) and the link \"Ver más testimonios en el canal →\" to the YouTube channel, as in the artboard." Channel: https://www.youtube.com/@CORPOREVIVO-j6d/shorts. No video embed (tracked in #33). Testimonial texts not confirmed by the owner are mock values and are declared in the file's `mocks:` key per `docs/knowledge/site-copy.md`.
- S4 — #15 outcome, verbatim: "Closing section \"Da el primer paso\" (`#cierre`) with the booking CTA \"Reserva tu valoración inicial\" linking to TidyCal (#16)." and "Footer (`#pie`) as in the artboard: navigation (Método, Servicios, Sobre mí, Contacto, placeholders until those pages exist), Reservar, Instagram (https://www.instagram.com/corporevivo/), YouTube (https://www.youtube.com/@CORPOREVIVO-j6d/shorts), the address linked to Google Maps (https://maps.app.goo.gl/bv62j5JbMxi23bSL8), the copyright line, and the theme switch (Automático / Claro / Oscuro) once #9 lands. Legal links once #19 exists." Acceptance, verbatim: "Matches the artboard on mobile and desktop.", "Name and address identical to the Google Business Profile (#18).", "Nothing loads from Google Maps until the visitor follows the link."
- S5 — Carried over from #12 (odd/tasks/landing-header-hero.md): placeholder links (services cards, footer navigation) point to the current language home (`/es/`, `/eu/`, `/en/`), same tab, with a code comment; booking CTAs (closing section, footer «Reservar») point to the language home in a new tab with `rel="noopener"` until the TidyCal URL exists (#16); light theme only, so the footer ships no theme switch (#9) and no legal links (#19). The language switcher stays in the footer (owner decision on #12: "Inside the mobile menu and the footer"); the minimal switcher-only footer from #12 is replaced by the artboard footer.
- S6 — Every section renders in es, eu and en from its own content; the header nav, hero and earlier sections keep working (existing tests stay green).

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1, S2, S5, S6 | gentle-ai-worker: services section (#13) | 1121d9c |
| T1b | S1, S2, S5 | gentle-ai-worker: services fifth card «Valoración inicial» + «Ver …» contrast fix in artboard and site (L3) | pending |
| T2 | S1, S3, S6 | gentle-ai-worker: testimonials section (#14), after T1 | 4e84e45 |
| T3 | S1, S4, S5, S6 | gentle-ai-worker: closing section and footer (#15), after T2 | pending |

The tasks run one after another: they share `src/pages/[lang]/index.astro`, `src/styles/site.css` and `src/content.config.ts`.

## Log

- L1 — Owner request (2026-12-15), verbatim: "Approve 13 to 15, ask me if you need anything and start implementing. Remember to do it like artboard says, copys, design, etc". Recorded via `tools/approve-issue.mjs 13 14 15`.
- L2 — T1 done in 1121d9c (services, four cards; parent compared 1440 screenshots with the artboard: match). Writer left out the artboard fifth card «Valoración inicial» and flagged the «Ver …» button as near-invisible on mobile (white on cream, same in the artboard): asked the owner. Merged fix/approach-mobile-spacing (5430056, owner: "on mobile version, this section is very close one to another. Fix thad in the artboard and then into the ui") in a12e816; parent observed at 390 px: 48 px gap, all five steps visible; suite 98/98. Terminal error diagnosed as Astro 7 dev-server lock from an old server (no code change; `nub run dev --force`).
- L3 — Owner answers (2026-12-15): fifth card "Add it, like the artboard (Recommended)" (booking placeholder: language home in a new tab until #16); «Ver …» button "Fix it in the artboard and the site (Recommended)" (dark text on the cream button, AA contrast). Task T1b opened; runs after T2 (shared site.css).
- L4 — T2 done in 4e84e45. Parent observed: suite 108/108; dev server /es/: «Casos de éxito», quotes render, channel link to the YouTube shorts in a new tab. Writer's 1440/390 artboard comparison reported identical pinned-run heights; its screenshots were gone when the parent looked. Open owner question: should the three video stills link to the channel until #33?
