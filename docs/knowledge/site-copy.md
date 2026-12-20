# Site copy

Owner document for the landing copy drafts (issue #10). What the site must contain is owned by [landing-product.md](landing-product.md); this document owns where the copy lives and how it is structured.

## Where the copy lives

`src/content/copy/<lang>/<NN-section>.md` — plain Markdown with YAML frontmatter, one file per section, ready to register as Astro content collections when the scaffold exists (issue #6, [ADR 0002](../adr/0002-landing-architecture.md)). Nothing imports these files yet: the Astro scaffold does not exist.

- `es/` — Spanish, the **source**. When copy changes, change Spanish first, then port to `en` and `eu`.
- `en/` — English, a faithful natural adaptation, not a literal translation.
- `eu/` — Basque, an unreviewed draft (see below).

Sections, one file per section (11 files per language, same `NN-name` in every language):

`01-hero`, `02-who-it-is-for`, `03-approach`, `04-sessions`, `05-prices`, `06-schedule`, `07-about`, `08-testimonials`, `09-faq`, `10-location`, `11-contact`

The section list is the owner's minimum list, verbatim in [landing-product.md](landing-product.md). The site is multi-page with dedicated navigation (recorded in [landing-product.md](landing-product.md): Inicio is reached through the logo; the navigation carries Método, Servicios, Sobre mí and Contacto, with no CTA item); the section files map to the pages like this:

| Page | Section files |
| --- | --- |
| Inicio | `01-hero`, `02-who-it-is-for`, `03-approach`, the services section (`04-sessions` heading and intro; the cards come from the `sessions` collection, see below), `08-testimonials` |
| Método | `03-approach` |
| Servicios | `05-prices`, `06-schedule`; the `04-sessions` body prose elaborates the services when that page is designed |
| Sobre mí | `07-about` |
| Contacto | `09-faq`, `10-location`, `11-contact` |

The primary CTA is «Reserva tu valoración inicial gratis» / "Book your free initial assessment" (eu: «Erreserbatu zure hasierako ebaluazioa doan»): the navigation carries no CTA, so it lives in the hero (01) and contact (11) sections, and every page keeps it reachable in its closing section (exact placement pending the design). The free claim is spec S10 of [home-real-content](../../odd/tasks/home-real-content.md): see [Footer WhatsApp, address note, two Instagram accounts and the free claim](#footer-whatsapp-address-note-two-instagram-accounts-and-the-free-claim-specs-s9-and-s10-of-home-real-content).

## Prose per language, lists in one data file

Owner decision (2026-12-15, L6 of [odd/tasks/home-sections.md](../../odd/tasks/home-sections.md)). The owner asked why the site used so many small content files: "Why is this way to work? Creating a lot of sources files, is it a more expensive (in time and tokens) and messy work?" and "Is it the correct way to place content on a landing page like this, to have multiple content files?". The decision, accepted on the parent's recommendation:

- **Prose sections stay one Markdown file per section per language** (`src/content/copy/<lang>/<NN-section>.md`, the drafts above).
- **Short structured list collections are one data file per collection**, read with Astro's `file()` loader, with the languages side by side: each item holds its non-text fields once (`id`, `order`, and the item's own fields such as `photo`, `wide`, `mocks`) and every text field as an object with `es`, `eu` and `en`. es is the source; the eu strings keep the pending-native marker per item as `review: { eu: pending-native }`.

The structured collections built so far follow it: the services cards in `src/content/sessions.yaml` (#13), the written Google reviews in `src/content/testimonials.yaml` (#49) and the video testimonials in `src/content/videos.yaml` (#49). `order` is the item's position (the old per-language file numbers `01-`, `02-`, …).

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
| 03-approach | `subtitle`, `steps` (list of `title`, `description`), `cta` (closing link «Conoce el método →»; `href` is the language home until the method page exists) |
| 04-sessions | `intro` (the card data lives in the `sessions` collection, not in this file) |
| 05-prices | `intro`, `prices` (list of `name`, `price`, `unit`, `note`) |
| 06-schedule | `intro`, `schedule` (list of `day`, `hours`) |
| 07-about | `page_title`, `page_lead`, `title`, `hero` (`title`, `lead`, `lead_mock`, `photo`, `photo_alt`), `shorts` (list of `id`, `title`, `copy`, `play_label`), `tiles` (list of `photo`, `alt`, `copy`), `philosophy` (`title`, `paragraphs`, `statement`), `credentials` (`title`, `commitment`, `items`); body is the first-person story |
| 08-testimonials | `intro`, `video_cta`, `video_url`, `reviews_cta`, `reviews_url`, `rating_summary` (the reviews live in the `testimonials` collection and the videos in the `videos` collection, see below) |
| 09-faq | `intro`, `faq` (list of `q`, `a`) |
| 10-location | `address`, `neighborhood`, `street`, `district`, `maps_url`, `map_link`, `map_iframe_title`, `map_embed`, `instagram`, `youtube` |
| 11-contact | `cta` (`label`, `href`), `phone`, `phone_href`, `whatsapp_message`, `email`, `instagram`, `address`, `footer` (`groups`, `nav`, `reservar`, `instagram`, `youtube`, `whatsapp`, `address`, `address_note`, `city`, `copyright`, `legal`, `credit`; the footer of every page, see below) |

The Markdown body carries the narrative prose of each section; the frontmatter carries the structured data. The services card texts are short blurbs in the `sessions` collection; the `04-sessions` body elaborates for the future Servicios page.

### Services section (spec S5 of odd/tasks/home-real-content.md)

Owner request (2026-12-17, spec S5 of [home-real-content](../../odd/tasks/home-real-content.md)): "Services are: Ground , Entrenamiento bodyweight, Functional + , Clubbells, Yoga restaurativo, K-stretch. These are all services [Image #3] Remove valoración inicial from services".

The home services section «Un enfoque diferente del movimiento» keeps the heading and intro of the `#servicios` section of `design/landing/02-bloques-limpios.html` — heading «Un enfoque diferente del movimiento» and intro «Propuestas distintas que se complementan y comparten una misma filosofía: el movimiento como herramienta de conocimiento, desarrollo y cuidado personal.» (the intro names no count, so it stays true for six) — and shows exactly the owner's six cards, in this order, each with the owner's Spanish blurb verbatim: Ground («Organización neuromotriz y aprendizaje del movimiento.»), Entrenamiento bodyweight («Movilidad, fuerza, coordinación y control a través del propio peso corporal.»), Functional+ («Fuerza, estabilidad y transferencia a la vida cotidiana.»), Clubbells («Integramos distintas herramientas y metodologías para desarrollar una capacidad corporal más completa.»), Yoga restaurativo («Respiración, regulación y alineación.») and K-Stretch («Entrenamiento postural y liberación miofascial.»). The artboard's old card list (Functional+ (PNM), Trabajo restaurativo y postural, the fifth card «Valoración inicial») is retired. eu and en are drafts; the eu strings keep the pending-native marker (`review: { eu: pending-native }` in each item). The card link labels are «Ver <name>» in es («Ground ikusi», etc. in eu; "See …" in en).

The card content lives in the `sessions` collection data file `src/content/sessions.yaml`, one item per card (es is the source; `order` is the card order, the rule of [Prose per language, lists in one data file](#prose-per-language-lists-in-one-data-file)). Each item carries `id`, `order`, `photo` (one of the owner photos in `src/assets/photos/studio/` — `ground.webp`, `bodyweight.webp`, `functional+.webp`, `clubbells.webp`, `yoga.webp`, `kstretch.webp`; spec S6) and the text fields `name`, `blurb`, `link_label` and `alt` (the photo's real alt text in each language, from the photography owner-photos table) as `es`/`eu`/`en` objects. Changing a service text is a content-only change. The former fifth card's `booking: true` flag is gone with the card: no services card is a booking action.

The card links are placeholders per S5 (carried over from #12): all six service cards point to the current language home, same tab, with a code comment in the component naming the missing Servicios page, until that page exists. The booking placeholder rule (current language home in a new tab with `target="_blank" rel="noopener"` and a code comment naming #16) still applies to the booking CTAs: the hero CTA, the closing section CTA and the footer booking button; it no longer applies to any services card. No «Foto provisional» chips ship.

### Hero subtitle (spec S8 of odd/tasks/landing-header-hero.md)

Owner request, verbatim (2026-12-14): "Improve this copy and give me a shorter version of it to use as a 'subtitle': Un espacio donde el movimiento, la fuerza y la conciencia se integran para ayudarte a moverte mejor, reducir limitaciones y desarrollar un cuerpo fuerte, adaptable y funcional." and "It should talk about the space something like: Un espacio donde el movimiento, la fuerza y la conciencia se integran...but I do not like to repeat cuerpo".

### Testimonials section: real Google reviews and YouTube videos (#49, specs S7 and S8 of odd/tasks/home-real-content.md)

The home testimonials section «Casos de éxito» keeps the heading, the intro and the channel link «Ver más testimonios en el canal →» of the artboard section. The intro is now true: the section shows the owner's real written and video testimonials.

Owner decision (2026-12-17, Log L10 of [home-real-content](../../odd/tasks/home-real-content.md)): the intro «Historias reales, con el permiso de quien las cuenta.» is replaced by a longer one that covers both the videos and the written Google reviews. es, verbatim: «Historias contadas por sus protagonistas. Escucha en sus propias palabras cómo empezaron y qué ha cambiado, o lee las reseñas que han dejado en Google.» en: "Stories told by the people who lived them. Hear in their own words how they started and what has changed, or read the reviews they have left on Google." eu (draft, pending-native): «Beren protagonistek kontatutako istorioak. Entzun beren hitzetan nola hasi ziren eta zer aldatu den, edo irakurri Google-n utzi dituzten iritziak.» The same Spanish text is the static intro of the artboard's `#testimonios` section.

**Written reviews (spec S8, Log L3 + L6 of [home-real-content](../../odd/tasks/home-real-content.md)).** The nine real Google reviews recorded in Log L3 replace the ten artboard mock quotes. They live in the `testimonials` collection data file `src/content/testimonials.yaml`, one item per review, with es/eu/en side by side (the rule of [Prose per language, lists in one data file](#prose-per-language-lists-in-one-data-file)). Each item carries `id`, `order`, `rating` (the real Google rating: Luis Gorospe 4 stars, the rest 5, never rounded up), `original: es` (the original review is Spanish), `quote`, `author`, and the eu pending-native marker in `review`. Spanish is verbatim from Log L3, with only the obvious doubled comma of Andone's review fixed; «Jesus» and «Eskerrik asko!» stay as written. eu and en are faithful drafts. No review is a mock: the items carry no `mocks:` key.

Each review card shows five star icons filled per the real rating with accessible text «5 de 5 estrellas» (or «4 de 5 estrellas»), the italic quote in guillemets and the author name. The relative age Google shows and the small uppercase label «Reseña de Google» were removed from every card (owner Log L7 of [home-real-content](../../odd/tasks/home-real-content.md)). The cards size to their text. Below the cards, the aggregate «4,9 · 21 valoraciones en Google» (`rating_summary`) sits near the link «Ver todas las reseñas en Google» (`reviews_cta`, `reviews_url`) with the inline Google «G» mark (`aria-hidden`), opening the Google Maps listing in a new tab with `rel="noopener"`. eu and en translate the link and aggregate as drafts. Nothing loads from Google until the visitor follows the link; no third-party resource ships on the page.

**Video testimonials (spec S7, Log L4).** The eight real YouTube Shorts of Log L4 — Thalita, Ainari, Yosune, Luis, Gabri, Maite, Oihana and the compilation «Testimonios», in that order — replace the three provisional stills. They live in the `videos` collection data file `src/content/videos.yaml`, one item per video with `id`, `order`, `title` (es/eu/en) and `play_label` (es/eu/en, e.g. «Reproducir testimonio de Thalita»); the eu drafts keep the pending-native marker in `review`. Each video's thumbnail is the owner's own video still, downloaded once from YouTube and served locally from `src/assets/photos/testimonials/<id>.jpg` ([photography.md](photography.md)). The rail is a click-to-load privacy facade: a native button with the accessible name from `play_label`, a visible play affordance and a focus ring; nothing loads from YouTube or Google on page load. On click, tap or Enter/Space the script replaces the facade with a lazy 9:16 iframe `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&playsinline=1` (allow `autoplay; encrypted-media`, title from `title`). The channel link `video_cta`/`video_url` opens the YouTube shorts channel in a new tab with `rel="noopener"`. The desktop pinned horizontal rail and the mobile shorts-first pinned screen (S9/S10 of [home-sections](../../odd/tasks/home-sections.md)) keep working with the eight videos; the behaviour is owned by [landing-behaviour.md](landing-behaviour.md).

### Closing section from the artboard (spec S4 of odd/tasks/home-sections.md)

Owner request (2026-12-15), verbatim: "Approve 13 to 15, ask me if you need anything and start implementing. Remember to do it like artboard says, copys, design, etc".

The home closing section «Da el primer paso» adopts the `#cierre` section of `design/landing/02-bloques-limpios.html`: the heading («Da el primer paso») and the booking CTA of the artboard, whose Spanish label now carries the free claim of #49 spec S10: «Reserva tu valoración inicial gratis» (see [Footer WhatsApp, address note, two Instagram accounts and the free claim](#footer-whatsapp-address-note-two-instagram-accounts-and-the-free-claim-specs-s9-and-s10-of-home-real-content)). eu and en are drafts; the eu copy keeps the pending-native marker (`review: pending-native` in its file).

The copy (title, CTA label and the `anchor: cierre` field) comes from the `11-contact` drafts — the same section the Contacto page will render (the artboard shows no other text in this section). The CTA is a booking placeholder per S5 (carried over from #12): until the TidyCal URL exists (#16) it points to the current language home in a new tab with `target="_blank" rel="noopener"` and a code comment naming #16, the same booking placeholder rule as the hero CTA; the draft's mocked `cta.href` (TidyCal, declared in its `mocks:` key) does not ship. The CTA retires as the footer's top edge enters the screen (the artboard's og0ld5gh phase), which needs the #pie footer of T3b on the page.

### Footer WhatsApp, address note, two Instagram accounts and the free claim (specs S9 and S10 of home-real-content)

Owner request (2026-12-17, spec S9 of [home-real-content](../../odd/tasks/home-real-content.md)), verbatim: "Footer. To the phone number, add a custom link to whatsapp with a custom message that an user could fin very interesting to send and very personal. Also add whatsapp logo to Síguenos section. For address ad this helpful copy Frente al polideportivo de Benta Berri. For instagram, add two accounts, current and @jesus_integral".

- **WhatsApp link with the pre-filled message:** the number is the phone's (`34611130657`, the digits of `phone_href` without the plus), and the link is `https://wa.me/34611130657?text=<url-encoded message>`. The message lives in the `whatsapp_message` field of each language's `11-contact` draft; the footer URL-encodes it (`encodeURIComponent`). It is a personal message a visitor would really send, in the first person: they saw CorporeVivo, they say how they feel, and they ask about the free initial assessment. es: «Hola Jesús, te escribo desde la web de CorporeVivo. Llevo tiempo sin sentirme a gusto en mi cuerpo y nunca he encajado en un gimnasio. ¿Te parece si hablamos de la valoración inicial gratuita?». en: "Hi Jesús, I'm writing from the CorporeVivo website. I haven't felt at home in my body for a while, and I've never really fitted in at a gym. Could we talk about the free initial assessment?". eu (draft pending native): «Kaixo Jesús, CorporeVivo-ren webgunetik idazten dizut. Aspalditik ez naiz nire gorputzean gustura sentitzen, eta ez dut inoiz gimnasioan nire tokia aurkitu. Doako hasierako ebaluazioaz hitz egin dezakegu?». Two links open that chat, both in a new tab with `rel="noopener"`: the visible phone number in the contact block, which is itself the WhatsApp link with the accessible name `WhatsApp: 611 13 06 57` (owner Log L8 of [home-real-content](../../odd/tasks/home-real-content.md)), and the WhatsApp mark in «Síguenos», `aria-label` «WhatsApp». There is no `tel:` link in the footer and no separate «WhatsApp» text link under the phone: the number links to WhatsApp, not to a phone call. `phone_href` stays in the `11-contact` drafts as the source of the number's digits (and the footer copy contract) but is not rendered as a `tel:` link.
- **Address note:** `footer.address_note` renders as a plain `<p class="footer-address-note">` under the address link, inside the contact block; the address keeps its single Google Maps link. es «Frente al polideportivo de Benta Berri», eu «Benta Berri kiroldegiaren parean» (draft), en "Opposite the Benta Berri sports centre".
- **Two Instagram accounts:** see the Social bullet of [Footer of every page](#footer-of-every-page-38-spec-s115-of-footer-theme) above.
- **The free claim (spec S10):** the owner's words, verbatim: "cta link should go to a new linked landing professional landing. Maybe cta buttons/actions should have a claim that it's free?". The landing is #50 (not approved); here only the claim ships, on the three booking CTAs, with the same wording in each language: the hero CTA (`01-hero.md` `cta.label`), the closing CTA (`11-contact.md` `cta.label`) and the footer's «Actúa» button (`11-contact.md` `footer.reservar`) read «Reserva tu valoración inicial gratis» / «Erreserbatu zure hasierako ebaluazioa doan» / "Book your free initial assessment". Their link targets do not change: they stay the placeholder language-home links until #50. The claim covers the initial assessment only (free in the prices draft, see [Mock data](#mock-data)); the trial session and the guide belong to #50 and are claimed free nowhere. The artboard's closing section carries no other text, so the optional «Sin compromiso» line near the closing CTA does not ship.

### Footer of every page (#38, spec S1–S15 of [footer-theme](../../odd/tasks/footer-theme.md))

The footer is common to every page. `src/layouts/BaseLayout.astro` renders it on the language pages and on the root `/` page, in the page's language, and loads the `11-contact` copy for that language itself (the root page renders in es). The layout is the owner's sketch (spec S9): a contact block on the left, the headed groups on the right (Explora beside Actúa, with Síguenos directly below Actúa, left-aligned, at every width; owner Log L8), a thin divider, then the bottom bar; the big logo row closes the page (spec S1, kept with its reveal script).

The copy comes from the `footer:` block of the `11-contact` drafts (`groups`, `nav`, `reservar`, `instagram`, `youtube`, `address`, `city`, `copyright`, `legal`, `credit`), with `phone`, `phone_href` and `email` at the top level of the same drafts. Each `nav` item carries a stable `page` key (`home`, `approach`, `services`, `about`, `faq`, `contact`) and its localized `label`; the footer resolves the route from `page`, never from the translated label. eu and en are drafts; the eu copy keeps the pending-native marker.

- **Contact block (spec S3):** the address lines «Zarautz Kalea, 33» and «20018 Donostia / San Sebastián» open Google Maps (https://maps.app.goo.gl/bv62j5JbMxi23bSL8) in a new tab. Nothing loads from Google Maps until the visitor follows the link (tracked with the Google Business Profile of #18). Under the address sits the landmark note `address_note` as plain text («Frente al polideportivo de Benta Berri», #49 spec S9). The phone number is the WhatsApp link to the same number with the pre-filled message (#49 spec S9, see below; owner Log L8 removed the `tel:` link and the separate WhatsApp text link), and the email is a `mailto:` link.
- **Groups (spec S4):** «Explora» with the six site-map labels (Inicio, Método, Servicios, Sobre mí, FAQ, Contacto), «Actúa» with the booking button (`reservar`), and «Síguenos» with the two Instagram accounts, YouTube and WhatsApp. «Síguenos» sits directly below «Actúa», left-aligned with it, at every width (owner Log L8): desktop and tablet use two group columns (Explora | Actúa with Síguenos under it) beside the contact block, and phones stack the three groups in one column. The real social URLs (see [Real facts already used](#real-facts-already-used)) open in a new tab with `rel="noopener"`. Online services are not listed yet (owner decision: "Not yet").
- **Placeholders (spec S5 of odd/tasks/home-sections.md, carried over):** every section link points to the language home, same tab, until the pages of #13–#15 exist. «Reserva ahora» opens the language home in a new tab with `target="_blank" rel="noopener"` until the TidyCal URL exists (#16); the component carries a code comment naming #16. Round 2 (spec S14, owner L9): it is a styled primary button (`footer-cta`, the site's `.btn-primary` look) in the «Actúa» group; the target is unchanged.
- **Social (spec S15, owner L9; #49 spec S9):** «Síguenos» shows four links, their marks in white (`--bi-on-ext-1`) as inline SVG (`src/components/icons/InstagramMark.astro`, `YouTubeMark.astro`, `WhatsAppMark.astro`), all `aria-hidden`. The two Instagram accounts — https://www.instagram.com/corporevivo/ (`@corporevivo`) and https://www.instagram.com/jesus_integral/ (`@jesus_integral`) — share the same mark and show their handle as the link's visible text (`.footer-social-handle`) so the two are told apart; their `aria-label` is `Instagram <handle>`, the footer's `instagram` word plus the handle. The YouTube and WhatsApp links carry a short visible label (`.footer-social-label`, the `youtube` and `whatsapp` strings) that shows on phones and stays hidden on tablet and desktop, where they remain icon-only; their `aria-label` keeps the accessible name, so no hidden redundant text ships. On phones (≤640 px) the four links form a left-aligned two-column grid under «Síguenos» whose left edge is the «Actúa» heading and button and the «Síguenos» heading (owner Log L8 follow-up): row 1 the two Instagram handles, row 2 YouTube and WhatsApp, equal item heights, no orphan mark and no wrapped handle at 320–430 px. The marks are the official one-ink glyphs of Simple Icons (CC0-1.0, 24x24 viewBox, one path each; Instagram about 1.9 KB, YouTube about 0.4 KB and WhatsApp about 1.3 KB as SVG), named in each component; they replaced a heavier set taken from the repository icon kit (owner question, L26).
- **Credit (spec S5):** «Con mucho ❤️, de @rubensedev» in es, translated in eu and en. The `{author}` placeholder of `credit` is the link to https://github.com/rubensedev, in a new tab with `rel="noopener"`.
- **Bottom bar (spec S5–S7, S19):** three columns. The credit sits on the left. The © line («© CorporeVivo · Estudio de movimiento en Donostia.») is centred, and the two legal labels «Aviso legal · Privacidad» sit on their own line below it (`footer-legal` and `footer-legal-links`), plain text with no link until the legal pages exist (#19). On the right, the language switcher is above the theme switch, both right-aligned. Tablet and phone stack the bar: the centre block, then the switchers (language above theme), then the credit, all centred. The footer's theme switch is icon-only (spec S12, owner L9); the mobile menu keeps the icon with its label.
- **Theme switch (spec S8, S12):** `<ThemeSwitcher name="tema" iconOnly />`. The group name `tema` is the one the no-script `:has()` rules in `src/styles/layout.css` and `src/styles/footer.css` key on; the mobile menu keeps `tema-menu`. The behaviour is described in [Theme](landing-behaviour.md#theme) and is not repeated here. The footer's labels take the footer's own light inks (`footer.css`), since the page's text inks flip in the light theme.
- **Open:** spec S6 gives the example «© <year> CorporeVivo · Aviso legal · Privacidad»; the draft copyright has no year and carries the studio line («© CorporeVivo · Estudio de movimiento en Donostia.»). The draft is kept as written until the owner decides on the year and the line.

The logo reveal (the letters and the pictogram rise from below, kq48ltim/e9qqo8r8/mliopds4) is an artboard scroll effect that needs script; it ships like the other artboard effects: without script or under reduced motion the static resting state shows the whole logo. It runs on the root page too. Round 2 (spec S10, owner L13): the logo row stays in normal flow at the bottom of the page and the reveal is a two-second, three-phase animation that starts when the bottom is reached, and the footer fills at least the viewport with its top block centred in the free height (spec S11); the behaviour is in [landing-behaviour](landing-behaviour.md) («Footer letter reveal» and «Footer fills the screen»).

The contact email is `jesus@corporevivo.com` (owner L9, spec S13); it is owner-supplied, so the 11-contact drafts no longer list `email` under `mocks:`. The artboard's pictogram file (`symbol-only.svg`) is missing from the artboard assets folder; the component ships the kit's `master-symbol.svg`, which the artboard's design comment names as its source, recoloured to the one white ink of that comment.

### Hero subtitle (spec S8 of odd/tasks/landing-header-hero.md)

Owner request, verbatim (2026-12-14): "Improve this copy and give me a shorter version of it to use as a 'subtitle': Un espacio donde el movimiento, la fuerza y la conciencia se integran para ayudarte a moverte mejor, reducir limitaciones y desarrollar un cuerpo fuerte, adaptable y funcional." and "It should talk about the space something like: Un espacio donde el movimiento, la fuerza y la conciencia se integran...but I do not like to repeat cuerpo".

The `subtitle` frontmatter key of `01-hero.md` now carries the short "space" line, replacing the long location-and-welcome subtitle the hero shipped first (that text is retired, not mocked):

- es: «Un espacio donde el movimiento, la fuerza y la conciencia se unen para que te muevas mejor.»
- en: "A space where movement, strength and awareness come together to help you move better."
- eu: «Mugimendua, indarra eta kontzientzia elkartzen diren espazioa, hobeto mugi zaitezen.»

The subtitle is copy, not a mock value: no `01-hero.md` lists it in its `mocks:` key. The eu string is a draft pending native review (its file keeps `review: pending-native`).

### Who it is for closing line (spec S9 of odd/tasks/landing-header-hero.md)

Owner request, verbatim (2026-12-14): "For the next section, the same, apply the artboard design to ui, with the same copy, except for one change: remove this copy, place --> Si buscas un plan idéntico para todo el mundo y resultados que solo se midan en pesos y repeticiones, este no es tu sitio."

The closing body paragraph — «En CorporeVivo cada proceso se construye desde tu punto de partida y a tu ritmo: …» and its eu/en equivalents — is retired from the `02-who-it-is-for.md` drafts. The small closing line under the not-for rule (the artboard's `.not-for` slot) shows the `not_for` frontmatter text instead, and that text appears exactly once in the section, in es, eu and en. The `not_for` field stays a list in the frontmatter contract.

### Approach section from the artboard (spec S10 of odd/tasks/landing-header-hero.md)

Owner request, verbatim (2026-12-14): "Do the same for the next section" and "Also bullets are not properly developed in the ui".

The approach section adopts the artboard's copy (design/landing/02-bloques-limpios.html, «Tu proceso empieza por conocerte»): Spanish is taken verbatim from the artboard — heading, subtitle («No hay dos cuerpos iguales. Tampoco debería haber dos procesos iguales.»), body paragraph («En CorporeVivo no empezamos con una rutina estándar. …») and the five steps Escucho tu historia, Comprendo tu cuerpo, Diseño tu propuesta, Trabajamos progresivamente, Evaluamos tu evolución, each with its description. eu and en are drafts (eu keeps `review: pending-native`).

The frontmatter shape changes with it: the old `principles` list (four standalone sentences) is replaced by `steps`, a list of `title` + `description`, and the section gains a `subtitle`. The three narrative paragraphs the drafts carried before (the lead about conscious movement, the sessions paragraph, the longevity paragraph) are retired: the artboard shows a single body paragraph, and no current body copy remains unless the artboard shows it.

### Hero background photo (spec S7 of odd/tasks/landing-header-hero.md)

Owner decision, verbatim (2026-12-14, superseding "Keep the licensed stock photo"): "Do not forget to add the bg image from the artwork". The hero background is the artboard's own reference photo, `design/landing/assets/mock-hero-reference.jpg` — borrowed from onepersonaltraining.co.uk and **third-party, unlicensed**. It ships as `src/assets/photos/studio/mock-hero-reference.jpg` for the **test build only** and must be replaced before any public launch; the licensed provisional stock photo `provisional-hero-adults-studio-stretch.jpg` stays in the same folder as the replacement (issue #11 owns the photo integration).

### Sobre mí page (#55, specs S2-S10)

The Sobre mí page at `/es/sobre-mi/`, `/eu/niri-buruz/` and `/en/about/` renders from `src/content/copy/<lang>/07-about.md` (es source; eu and en drafts, the eu draft keeping `review: pending-native`). The copy is the owner-approved artboard text (`design/sobre-mi/03-relato-continuo.html`), in the first person everywhere. The body carries the whole story chapter in first person (football, knee injuries, bodyboard, 2019 turning point, Iyengar yoga, broadening training, integrated way of accompanying); the frontmatter holds `page_title`, `page_lead`, `title` (the story heading «Detrás de CorporeVivo»), `hero` (h1 `title`, the approved first `lead` sentence, `lead_mock`, stand-in `photo` and `photo_alt`), `shorts` (the three real channel Shorts, each with its own `title`; they sit inside the hero section under the h1 and lead, with no separate «Vídeos» heading or `shorts_title` field — owner polish), `tiles` (the owner's real six photos `aboutme-1.webp` … `aboutme-6.webp`, each with its descriptive `alt` and the owner's six tile copies), `philosophy` (`title`, four `paragraphs` + the closing `statement`, S4 verbatim), and `credentials` (`title`, the `commitment` lead under the heading, and the eight owner `credentials`, S3 verbatim). The owner is «Jesús» only: the old invented surname and its caption are removed from every draft and never ship.

The three Shorts are real, not mock: Presentación CV (`P259vXfi5Q4`), Espacio (`nLhark3mQ-c`) and Testimonios (`Ja-Uuv9tadM`), from the owner's YouTube channel, with `title`, support `copy` and accessible `play_label` in each language. They render through the home's click-to-load facade (`video-facade.mjs`): local thumbnail in `src/assets/photos/testimonials/<id>.jpg`, native button with a play affordance and focus ring, then a lazy `youtube-nocookie.com` iframe on click. Nothing loads from YouTube until the visitor plays a video.

The mock values of this page are listed in each draft's `mocks:` key: the hero's second and third sentences (`hero.lead_mock`; the first sentence and the h1 are real), the hero stand-in photo and its alt text (`hero.photo`, `hero.photo_alt`), and the page title/description (`page_title`, `page_lead`). The six tile photos (`aboutme-1.webp` … `aboutme-6.webp`, in `src/assets/photos/studio/`) are the owner's real photos with their per-language alt text, and the six tile copies, the story, the philosophy, the credentials and the three Shorts are real. The booking card is removed from Sobre mí and Contacto (owner polish): `BookingCard.astro`, its CSS and the `11-contact` `booking` block and schema key are gone; the header/footer «Sobre mí» links point at `pagePath(lang, 'about')`.

## Mock data

Every invented value — prices, schedule hours, photo captions/stand-in photos, TidyCal URL, group sizes, spoken languages — ships as a realistic mock value so the copy reads as a real site (decision of 2026-12-13, task T5 of [landing-content](../../odd/tasks/landing-content.md), spec S3). Mock values are never presented as confirmed facts: the table below is the record of what the owner must confirm or replace. Files containing any mock value list the affected field paths in a `mocks:` key — frontmatter in the copy drafts, an item key in the data files (body text, when applicable, is listed as `body`); files with no mock carry no `mocks:` key. The data files carry the key the same way. The testimonials are no longer mock values: the written reviews are the real Google reviews of spec S8 and the videos are the owner's own YouTube Shorts of spec S7, so neither data file carries `mocks:`.

The mock values are identical across `es`, `en` and `eu` — same prices, hours, names and URLs; only the wording is translated.

| Field (file) | Mock value | The owner must confirm |
| --- | --- | --- |
| Booking URL (09-faq, 11-contact `cta.href`) | https://tidycal.com/corporevivo/valoracion-inicial | the real TidyCal booking link |

The booking CTAs built so far (the hero of #12; `01-hero.md` `cta.href`; the closing section and the footer booking button of #38) do not link to the TidyCal URL yet: per the owner (2026-12-14, decision S4 of odd/tasks/landing-header-hero.md) every booking CTA links to the current language's home in a new tab (`target="_blank" rel="noopener"`) as a placeholder, with the final tab behaviour already in place, until the real TidyCal URL exists (#16). Each language's `01-hero.md` carries that placeholder in its `cta.href` (still listed in its `mocks:` key) and the components ship it with a code comment. The not-yet-rendered section (09-faq) still carries the TidyCal mock in its draft, and the rendered closing section's `11-contact.md` keeps its mocked `cta.href` unshipped; the same placeholder rule applies until #16 lands. |
| Initial assessment (05 `prices`) | free, 45-minute session | whether it is free, and its length |
| Individual session (05 `prices`) | 45 € per session | the real price |
| Session bundle (05 `prices`) | 380 €, 10 sessions | the real price and number of sessions |
| Small group (05 `prices`) | 110 €/month (2 sessions/week) or 140 €/month (3 sessions/week) | the real fees and frequencies |
| Weekly schedule (06 `schedule`) | Mon–Fri mornings 7:30, 9:30, 11:00; Mon–Fri evenings 17:30, 19:00, 20:15; Saturday 10:00 | the real timetable |
| Group size (09 `faq`) | maximum 6 people per group | the real maximum |
| Languages (09 `faq`) | Spanish and Basque; English on request | the languages the sessions are taught in |
| About hero mock sentences (07-about `hero.lead_mock`) | the current second and third presentation sentences (the first sentence «Soy Jesús…» is real) | the owner's final about-page presentation |
| About hero stand-in photo and alt text (07-about `hero.photo`, `hero.photo_alt`) | provisional owner-photo stand-in `yoga.webp` from `src/assets/photos/studio/` with its alt text | the real hero photo of the about page and its alt text |
| About page title and description (07-about `page_title`, `page_lead`) | «Sobre mí — CorporeVivo» and the current description | the final page title and meta description |

**No mock value remains at launch.** Before launch the owner confirms or replaces every value in the table above; a file stops being mocked only when its `mocks:` key is updated or removed with it. Find the files that still declare mocks:

```bash
grep -rln "mocks:" src/content
```

## Real facts already used

These are confirmed, not placeholders:

- Address: Zarautz Kalea, 33, 20018 Donostia / San Sebastián (Antiguo–Benta Berri).
- Instagram: https://www.instagram.com/corporevivo/ (@corporevivo) and https://www.instagram.com/jesus_integral/ (@jesus_integral)
- Google Maps: https://maps.app.goo.gl/bv62j5JbMxi23bSL8 (footer, hero) and https://maps.app.goo.gl/7YbRJiiqREWFkVAf8 (Contacto page, owner L8 of [contacto-page](../../odd/tasks/contacto-page.md)); both resolve to the same CORPOREVIVO place in Donostia.
- YouTube: https://www.youtube.com/@CORPOREVIVO-j6d/shorts
The eight real video testimonials (Log L4 of [home-real-content](../../odd/tasks/home-real-content.md)): TESTIMONIO THALITA `fGnZ_eA4T8o`, AINARI `Gqn4ntUOhZw`, YOSUNE `d1LXK2brxUI`, LUIS `-cSAZy5_gCQ`, GABRI `Vl9OPD_VDew`, MAITE `08s6NphtGtY`, OIHANA `u6e6K438mqk`, TESTIMONIOS `Ja-Uuv9tadM`.
The three real Sobre mí Shorts (owner update 2026-12-19, spec S6 of [sobre-mi-page](../../odd/tasks/sobre-mi-page.md)): Presentación CV `P259vXfi5Q4`, Espacio `nLhark3mQ-c` and Testimonios `Ja-Uuv9tadM` (shared with the compilation), each with its local thumbnail in `src/assets/photos/testimonials/<id>.jpg` ([photography.md](photography.md)).
- Google reviews: [CORPOREVIVO on Google Maps](https://www.google.com/maps/place/CORPOREVIVO/@43.3100782,-2.0046153,17z/data=!4m6!3m5!1s0xd51b1a50378a14d:0x5630ab77bad6d6a!8m2!3d43.3100782!4d-2.0046153!16s%2Fg%2F11wx8rm2kc), 4.9 average and 21 ratings (owner-supplied screenshots, Log L3 of [home-real-content](../../odd/tasks/home-real-content.md)); the nine published reviews are reproduced verbatim in Spanish.
- Phone: 611 13 06 57 (confirmed by the owner, 2026-12-13; `phone_href: "tel:+34611130657"` in `11-contact` keeps the dialable form as the source of the digits, without shipping a `tel:` link since owner Log L8; the same number in international form without the plus, `34611130657`, is the WhatsApp link's number).

## Source of facts

- Interview with the founder, https://euskadiactual.com/corporevivo/ (2026-12-11): story, training background, methods (Ground, Functional+/PNM, restorative/postural work, K-Stretch), philosophy, audience, address. It was used and improved into copy; nothing is quoted verbatim.
- Everything else ships as a mock until the owner supplies it; the full list of mocked values and what each needs from the owner is the table under [Mock data](#mock-data).

## Tone

Close, calm, alive, for people who never felt at home in a gym (spec S4). Second person, no shouting, no fitness-guru language; the "no encajo en el gimnasio" positioning is carried in `02-who-it-is-for`.

## Basque review status

`eu/` drafts are machine-drafted and **not** reviewed: each copy file carries `review: pending-native`, and each item of the structured list data files carries `review: { eu: pending-native }`. Per the owner, the Basque copy is reviewed by the owner or someone close before it ships (spec S2 / landing-product.md). Before launch, every pending-native marker must be resolved; find them with:

```bash
grep -rln "pending-native" src/content
```
