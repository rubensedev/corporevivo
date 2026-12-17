# 0003 — Styling approach

## Status

Accepted.

## Context

Before any markup existed, the owner asked which styling tool the site should use: "Por qué me recomiendas css en vez de tailwind, dame una explicación, me gustaría saber cuál es mejor opción". After the comparison was shown as a table, the owner chose "CSS propio con tokens de marca (recomendado)". This ADR records the comparison so the question stays closed.

**Own CSS with brand tokens:**

- The brand tokens are a single source of truth produced by brand-identity (#1); styling that reads them keeps design and code in step by construction.
- `design-taste-frontend` outputs semantic CSS, so the artboards in #7 and the implementation speak the same language.
- This is one small landing page, not an application with many screens.
- Modern CSS already covers the needs here: `light-dark()` for the device theme (#9), container queries for responsive sections, `@layer` for cascade control.
- Semantic HTML stays semantic — no utility classes in the markup.
- No styling dependency to install, upgrade or fight.

**Tailwind v4's real advantages, acknowledged:**

- Speed of building, especially prototyping.
- Imposed consistency: everyone on a team lands on the same utilities.
- Scale: on a large application with many contributors it pays for itself.

None of those three is this project's situation: one landing page, one brand token set, agent-assisted work.

## Decision

The landing is styled with **own CSS built on the brand tokens from #1**. Tailwind is not installed. Design tokens come from brand-identity and nowhere else; component styles consume the tokens.

## Consequences

- A **stylelint rule enforces the tokens**: colors, spacing and type sizes that are not tokens fail the check, so the brand set (#1) stays the single source of truth.
- New sections are slower to style by hand than with utilities — acceptable at landing size, and the trade was made knowingly.
- No dependency means no upstream upgrades to track for styling.
- **When to revisit:** a blog, a client area or a shop added to the site would change the scale and the calculus; that is the trigger to reopen this decision, not before.

## Layout of the styles

The landing's own CSS is one file per section in `src/styles/` (issue #41). `site.css` is the entry: it imports `layout.css` (shared tokens, theme-role aliases, base, skip link, button, section rhythm, split and photo frame), then the section files (`header.css`, `hero.css`, `footer.css`, `who.css`, `approach.css`, `services.css`, `testimonials.css`, `closing.css`), then the responsive files (`responsive-scroll.css`, `responsive-layout.css`, `responsive-phone.css`) and `motion.css` (reduced motion). The import order is the cascade order and must not change. The file map is in [landing behaviour](../knowledge/landing-behaviour.md#styles-layout). Stylelint covers every file, so the token rule holds for the whole site.
