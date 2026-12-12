# CorporeVivo brand identity

Feature: issue #1 (rubensedev/corporevivo), branch `feat/1-brand-identity`. Three identity sets (keep / refresh / new) built with the `brand-identity` skill in `brand-identity/corporevivo/`, compared by the owner, then a guidelines kit for the chosen set.
Read this file until `## Log`. Issue #1 body is the brief: `gh issue view 1` (run gh with `GH_CONFIG_DIR="/c/Users/ruben/AppData/Roaming/GitHub CLI"`).

## Specs

- S1 — Source of what CorporeVivo is: "Puedes extraer toda la información de qué es corporevivo de esta web: https://euskadiactual.com/corporevivo/". Summary already captured in issue #1, section "What CorporeVivo is".
- S2 — Existing assets: "Adjunto también el logo actual en svg": `C:\My Stuff\temporal\Corporevivo\corporevivo_logo_completo.svg`, `C:\My Stuff\temporal\Corporevivo\corporevivo_pictograma.svg` (also `corporevivo_negro.svg` in the same folder). Copy them into the work folder as sources; never edit the originals.
- S3 — Three sets, one strategy each, for the logo: "En las propuestas que me hagas, una al menos tienes que mantener el logo actual y en otra mejorarlo y en otra crear algo nuevo". Set A keeps the current logo, set B refreshes it, set C is new.
- S4 — Same rule for the palette: "Sigue el mismo protocolo que con los logos". Set A keeps the current orange/ochre + black palette, set B refreshes it, set C is new.
- S5 — Primary audience: "Quien no encaja en el gimnasio" — inactivity, stiffness, fear of injury; tone safe and empathetic.
- S6 — Language: "De momento todo en inglés", clarified as "Ambas cosas": brand kit and website in English (`--langs en`, document language en).
- S7 — CTA: "Reserva tu valoración inicial" → "Book your initial assessment".
- S8 — Numbers: the site shows prices and schedules ("Sí") → `--numbers`.
- S9 — Tagline: "Okey con el tagline" → "Feel at home in your body".
- S10 — No Google Sites extraction: the owner accepted "Sin extraer el sitio": no `site extract`; previews use the skill's mock pages, labelled as mock.
- S11 — Attributes "cercana, serena, viva"; reference brands for differentiation: equinox.com, alomoves.com, gyrotonic.com (read with `site competitors`). No local competitors known ("No tengo información ahora mismo").
- S12 — Provisional copy drafted by the agent and shown to the owner as provisional: brand sentence (e.g. "A movement studio in Donostia for people who never felt at home in a gym") and nav (e.g. "Approach, Sessions, Prices, About, Contact").
- S13 — Never pick for the owner: stop at the checkpoint with the comparison board (skill §5).
- S14 — Set A logo: "Quiero que en la opción A, del logo solo mantengas el pictograma, no el logo más el texto. [...] necesitaré que si añadas el texto de corporevivo al lado, como lo hacen las demás opciones. Es decir, solo quiero que mantengas sin tocar el pictograma de la marga original." Pictogram sources: "Para las de una impresión usa el negro o blanco, para el primario usa el original acuarela" — primary = `corporevivo_pictograma.svg` (watercolour) untouched; one-ink black/white versions = the figure from `corporevivo_negro.svg` without its text, untouched. Drop the old text block ("CORPOREVIVO / Movimiento / Fuerza / Salud"); add the "CorporeVivo" wordmark beside the pictogram, symbol + wordmark like sets B and C.
- S15 — Set A type: "Aplica al A la fuente del C" — Bricolage Grotesque (display, wordmark) + Source Sans 3 (text).
- S16 — Set C icon: "Del C me gusta todo en general, pero veo un problema, si solo quiero usar un logo, como un icono o favicon, qué usaría?" Answer chosen: "Una figura nueva" — redesign the small mark as a new body-on-the-floor figure for favicon/avatar/app icon (16–512 px), coherent with the floor-line wordmark. The rest of set C stays.
- S17 — References: "Te paso algunos ejemplos de webs de inspiración [...] https://www.bloklondon.com/ https://www.thirdspace.london/ Equinox mantenla como referencia, pero alo y Gyrotonic no me gustan"; role chosen: "Las tres inspiran" — Blok, Third Space and Equinox are aesthetic inspiration to move toward; Alo and Gyrotonic are dropped.
- S19 — Watercolour in set A deliverables: "podrías tu manualmente añadir el svg del pictograma a la identidad de marca? Ya que tienes todas las reglas de cómo debiera ser en cuanto a medidas etc? Y sustituir todos los logos que salen en negro por el que realmente es?" Clarified: "La versión multicolor es la de corporevivo_pictograma.svg"; dark ground: "En fondo oscuro déjala tal cual el kit manda (creo que es blanco)"; orange ground: "Negro siempre sobre naranja"; favicon: "para el favicon si fuera fondo naranja y el logo queda blanco se quedaría así", and the orange-ground rule is black, so favicon and app icon stay one-ink black on orange. Rule by ground: light/white/paper ground → untouched watercolour `corporevivo_pictograma.svg` in the same box, scale, clear space and gap to the wordmark as the current one-ink figure; orange or ochre ground → one-ink black; brand dark ground → one-ink white; one-colour/stamp versions → unchanged one-ink.
- S20 — Favicon ground: "aunque como favicon el no me gusta el fondo naranja, quizas pudiera un fondo blanco o transparente" — favicons and app icon move to a white tile with the watercolour (light-ground rule); also export a transparent variant; kit notes the white tile as default (transparent loses the black arcs on dark tabs). Supersedes the favicon part of S19.
- S18 — Set B redo: "No te lo había dicho, pero el B no me ha gustado nada en general, hazlo de nuevo". Discard the current B (mark, type, palette, mechanism) and build a new B. It keeps its S3/S4 role (refresh: evolve the current figure and the orange/ochre palette), steered by the S17 inspiration references, and must not reuse the rejected B's ideas (single-line crescent mark, Hanken Grotesk, soft ember/ochre/charcoal).

## Tasks

| ID | Specs | Route | Commit |
|---|---|---|---|
| T1 | S1-S13 | gentle-ai-worker: skill steps 1-5 (init, research, sets.json, logos, build) up to the checkpoint | done (uncommitted) |
| T2 | S13 | owner: pick a set at the checkpoint | done: set A (L11) |
| T4 | S14-S18 | gentle-ai-worker: revise sets A and C, swap references, rebuild board, stop at checkpoint | done (S14 watercolour: owner accepted, noted in L10) |
| T5 | S19-S20 | gentle-ai-worker: put the watercolour into set A's light-ground lockups, kit pages, PDF, logo files, card and board | done (see L17) |
| T3 | S6, S12, S14, L10 | gentle-ai-worker: skill step 7, guidelines kit for set A | done, 22a549c |

## Log

- L1 (2026-12-12, owner): "En este repositorio quiero montar una landing page para Corporevivo. Primero quiero definir qué es corporevivo y usando la skill brand-identity me ayudes a extraer una línea de diseño clara para la web. Hay ya un issue creado para ello, actualízalo si tienes información nueva con lo que te estoy diciendo. Hazme las preguntas necesarias para empezar a con todo ello. Puedes extraer toda la información de qué es corporevivo de esta web: https://euskadiactual.com/corporevivo/ Adjunto también el logo actual en svg"
- L2 (2026-12-12): owner answers recorded in S3-S11. Issue #1 body updated with them.
- L3 (2026-12-12, owner): "Ok, ya puedes empezar con todo lo que necesites, si necesitas usar odd, guardar en engram o todo lo que la brandskill o gentle-ai te pida"
- L4 (2026-12-12): environment: brand-identity Python packages installed in the skill venv; Chrome does not open a DevTools port here, so the skill runs with `BRAND_IDENTITY_BROWSER` pointing at Edge (pending confirmation by `brand.py check`).
- L5 (2026-12-12): first worker cancelled by a parent session shutdown; resumed. The skill crashes (pathops PathOpsError) on the 1476-path watercolour logo, so set A was built from the owner's one-ink `corporevivo_negro.svg`; the kept 16/32 px favicon is the whole logo with wordmark and is unreadable (reported, not changed). Per-set modes live in `sets/X/identity.json`; `components` removed from `brief.json`.
- L6 (2026-12-12): T1 done. Parent spot check: `brand.py validate brand-identity/corporevivo`: ok (3 sets); board.png reviewed. Checkpoint shown: A Watercolour Body, B One Quiet Line (recommended), C Floor Line.
- L7 (2026-12-12, owner): feedback recorded verbatim in S14-S17; T2 (pick) waits for the revised board (T4).
- L8 (2026-12-12, owner): set B rejected as a whole → S18, added to T4.
- L9 (2026-12-12): T4 delivered; parent spot check `brand.py validate`: ok (3 sets); 0 Alo/Gyrotonic mentions in sets.json; board and logo-sheet reviewed. S15-S18 met. S14 partial: the pipeline cannot use the watercolour as A's primary symbol (pathops crash on 1508 paths), so every A lockup shows the one-ink figure (negro paths 1-5, unchanged); the watercolour stays in source/. A at 16 px does not read (reported). Owner decision pending on the A watercolour route.
- L10 (2026-12-12, owner): "Dejarlo sin incluirla, porque yo ya se que irá ahí, anótalo" — the board keeps the one-ink figure for set A. Note for the kit and the landing: in set A the full-colour primary lockup uses the original watercolour `corporevivo_pictograma.svg`, untouched, beside the wordmark; one-ink versions use the black/white figure. S14 closed by this decision.
- L11 (2026-12-12, owner): "Me quedo con el set A" — T2 done; T3 builds the kit for set A.
- L12 (2026-12-12): T3 done. Kit at `brand-identity/corporevivo/kit/A/` (8-page PDF, 16 logo files, 7 token files). Parent spot check: `brand.py validate`: ok (3 sets); page 05 reviewed (2 mark-specific misuses for L10 present). Known: rendered full-colour files show the one-ink figure (L10 note on page 02); A at 16 px does not read; provisional sentence and nav cannot be labelled as draft inside an English kit.
- L13 (2026-12-12): commit 22a549c holds T1-T4 (228 files, mostly generated renders and fonts; one slice by nature: the skill writes the whole work folder). Native assess: medium, review not due. Untracked and not committed: `brand-identity/corporevivo/.cache/`, `_fig_path.json` (worker scratch).
- L14 (2026-12-12): PR #2 to develop, linked to #1 with "Closes #1" (owner accepted that the release merge to main closes it).
- L15 (2026-12-12, owner): watercolour into set A deliverables → S19, T5. Parent measured on #EF7C13: white 2.78:1 (fails 3:1), brand black #1E1E1E 6.0:1; render compared; owner chose "Negro siempre sobre naranja".
- L16 (2026-12-12, owner review of T5 in progress): "Habíamos quedado que sobre fondo naranja iba el logo negro" — the worker had put the watercolour on the orange cover, on the orange favicons and on the One colour tile; corrected via steer message. Favicon ground changed → S20.
- L17 (2026-12-12): T5 done. `tools/apply_watercolour.py` embeds the untouched watercolour by ground (manifest-driven; 32 files, path data byte-identical; one-ink and watercolour bboxes match within 0.52% of the figure height). Parent spot check: `brand.py validate`: ok (3 sets); pages 01 (black on orange), 04 (watercolour primary/symbol, white favicon tiles, one-ink One colour) and 05 (watercolour on paper, black on orange/ochre, white on ink) reviewed. Known: 16 px favicon unreadable, 32 px marginal; page 05 orange/ochre tile labels still read "FULL COLOUR" although they show the one-ink figure (skill label).
