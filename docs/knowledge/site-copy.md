# Site copy

Owner document for the landing copy drafts (issue #10). What the site must contain is owned by [landing-product.md](landing-product.md); this document owns where the copy lives and how it is structured.

## Where the copy lives

`src/content/copy/<lang>/<NN-section>.md` — plain Markdown with YAML frontmatter, one file per section, ready to register as Astro content collections when the scaffold exists (issue #6, [ADR 0002](../adr/0002-landing-architecture.md)). Nothing imports these files yet: the Astro scaffold does not exist.

- `es/` — Spanish, the **source**. When copy changes, change Spanish first, then port to `en` and `eu`.
- `en/` — English, a faithful natural adaptation, not a literal translation.
- `eu/` — Basque, an unreviewed draft (see below).

Sections, in order (11 files per language, same `NN-name` in every language):

`01-hero`, `02-who-it-is-for`, `03-approach`, `04-sessions`, `05-prices`, `06-schedule`, `07-about`, `08-testimonials`, `09-faq`, `10-location`, `11-contact`

The section list is the owner's minimum list, verbatim in [landing-product.md](landing-product.md). The primary CTA is «Reserva tu valoración inicial» / "Book your initial assessment" and lives in the hero (01) and contact (11) sections.

## Frontmatter contract

Common keys, every file:

- `section` — slug, matching the file name without the `NN-` prefix
- `lang` — `es`, `en` or `eu`
- `title` — the section heading

`eu` files add `review: pending-native` (see Basque status below).

Section-specific structured fields, which the section issues will render as lists or cards:

| Section | Fields |
| --- | --- |
| 01-hero | `subtitle`, `cta` (`label`, `href`), `secondary_cta` |
| 02-who-it-is-for | `fits` (list), `not_for` (list) |
| 03-approach | `principles` (list) |
| 04-sessions | `intro`, `sessions` (list of `name`, `blurb`) |
| 05-prices | `intro`, `prices` (list of `name`, `price`, `unit`, `note`) |
| 06-schedule | `intro`, `schedule` (list of `day`, `hours`) |
| 07-about | `person` (`name`, `role`, `photo_caption`), `credentials` (list) |
| 08-testimonials | `intro`, `testimonials` (list of `quote`, `author`), `video_url` |
| 09-faq | `intro`, `faq` (list of `q`, `a`) |
| 10-location | `address`, `neighborhood`, `maps_url`, `instagram`, `youtube`, `map_embed` |
| 11-contact | `cta` (`label`, `href`), `phone`, `email`, `instagram`, `address` |

The Markdown body carries the narrative prose of each section; the frontmatter carries the structured data. Descriptions in `sessions[].blurb` are short card texts; the body elaborates.

## Placeholder rule

Every invented value — prices, schedule hours, testimonials, phone, email, owner's name, photo captions, TidyCal URL, group sizes, spoken languages — is wrapped in the literal marker `[[PLACEHOLDER: …]]` so no reader can mistake it for real data (spec S3: "Prices and schedules come from the owner, never invented"). Files containing any placeholder also list the affected field names in a `placeholders` frontmatter key.

Find every placeholder, with its file and line:

```bash
grep -rn "\[\[PLACEHOLDER" src/content/copy
```

And the files that declare them:

```bash
grep -rn "placeholders:" src/content/copy
```

## Real facts already used

These are confirmed, not placeholders:

- Address: Zarautz Kalea, 33, 20018 Donostia / San Sebastián (Antiguo–Benta Berri).
- Instagram: https://www.instagram.com/corporevivo/
- Google Maps: https://maps.app.goo.gl/bv62j5JbMxi23bSL8
- YouTube: https://www.youtube.com/@CORPOREVIVO-j6d/shorts

The source article's page also shows a phone number (611 13 06 57, from the business's Google listing). It is not confirmed with the owner, so the phone stays a placeholder until the owner confirms it.

## Source of facts

- Interview with the founder, https://euskadiactual.com/corporevivo/ (2026-12-11): story, training background, methods (Ground, Functional+/PNM, restorative/postural work, K-Stretch), philosophy, audience, address. It was used and improved into copy; nothing is quoted verbatim.
- Everything else is a placeholder until the owner supplies it: prices, schedules, testimonials, phone, email, owner's name, TidyCal URL.

## Tone

Close, calm, alive, for people who never felt at home in a gym (spec S4). Second person, no shouting, no fitness-guru language; the "no encajo en el gimnasio" positioning is carried in `02-who-it-is-for`.

## Basque review status

`eu/` drafts are machine-drafted and **not** reviewed: each file carries `review: pending-native`. Per the owner, the Basque copy is reviewed by the owner or someone close before it ships (spec S2 / landing-product.md). Before launch, every `review: pending-native` must be resolved; find them with:

```bash
grep -rln "review: pending-native" src/content/copy
```
