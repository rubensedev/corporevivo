# Photography

Photos of the landing: the owner's real photo shoot (#49) and the hero background reference. Product scope: [landing-product.md](landing-product.md); the copy drafts are tracked in the task log for #10.

## Provisional status

The unused provisional stock photos were deleted from `src/assets/photos/studio/` (then `provisional/`) in T6 of #49 (2026-12-17). The folder now holds only the photos the site uses: the owner's real photos (`section1.webp`, `section2.webp`, the six service photos and the six about-page photos, listed under [Owner photos](#owner-photos)) and the hero background `mock-hero-reference.jpg`.

### Hero background

`mock-hero-reference.jpg` is the artboard's own reference photo, borrowed from onepersonaltraining.co.uk and **third-party, unlicensed** (owner decision 2026-12-14: "Do not forget to add the bg image from the artwork"). It ships as `src/assets/photos/studio/mock-hero-reference.jpg` for the **test build only** and must be replaced before any public launch; the photo integration is tracked in issue #11 and the decision in [site-copy.md](site-copy.md). It is the only provisional reference file left in the folder.

## Services section (#13, T2 of #49)

The services cards use the owner's six real photos (`ground.webp`, `bodyweight.webp`, `functional+.webp`, `clubbells.webp`, `yoga.webp`, `kstretch.webp`), all in `src/assets/photos/studio/` (spec S6 of #49). The former provisional stock photos and the generated clubbells placeholder were deleted in T6 of #49. The cards' alt text is the owner-photos table below, in each language's `sessions` collection file (`src/content/sessions.yaml`). The `+` of `functional+.webp` builds and resolves: Vite emits it as `/_astro/functional_.<hash>.webp`, and the URL in the page resolves to that built file.

## Testimonials video thumbnails (T3, spec S7 of #49)

The testimonials section «Casos de éxito» now uses the owner's own video testimonials instead of provisional stock stills: the eight real YouTube Shorts of Log L4 of [odd/tasks/home-real-content.md](../../odd/tasks/home-real-content.md) (Thalita, Ainari, Yosune, Luis, Gabri, Maite, Oihana and the compilation «Testimonios»). Their thumbnails are the owner's own video stills, fetched once from YouTube (the `maxresdefault.jpg` of each video) and stored in `src/assets/photos/testimonials/`, one file per video id:

| File | Video id | Video |
| --- | --- | --- |
| `fGnZ_eA4T8o.jpg` | `fGnZ_eA4T8o` | TESTIMONIO THALITA |
| `Gqn4ntUOhZw.jpg` | `Gqn4ntUOhZw` | TESTIMONIO AINARI |
| `d1LXK2brxUI.jpg` | `d1LXK2brxUI` | TESTIMONIO YOSUNE |
| `-cSAZy5_gCQ.jpg` | `-cSAZy5_gCQ` | TESTIMONIO LUIS |
| `Vl9OPD_VDew.jpg` | `Vl9OPD_VDew` | TESTIMONIO GABRI |
| `08s6NphtGtY.jpg` | `08s6NphtGtY` | TESTIMONIO MAITE |
| `u6e6K438mqk.jpg` | `u6e6K438mqk` | TESTIMONIO OIHANA |
| `Ja-Uuv9tadM.jpg` | `Ja-Uuv9tadM` | TESTIMONIOS (compilation) |

The section serves them locally through the Astro asset pipeline (never from `i.ytimg.com` at runtime); each sits in a 9:16 slot and the vertical video is cropped with `object-fit: cover`, centred. The thumbnails are decorative inside the play button (the button carries the accessible name «Reproducir testimonio de …»), and the videos load from `youtube-nocookie.com` only after the visitor clicks. The three former provisional stills were deleted in T6 of #49.

### Sobre mí Shorts (#55, spec S6)

The owner supplied the Sobre mí Shorts on 2026-12-19; they are real, not mock, and use the same click-to-load facade as the testimonial videos. The two new thumbnails were fetched once from `https://i.ytimg.com/vi/<id>/hq720.jpg` (1280×720, fallback `hqdefault.jpg`) and stored locally beside the eight above; `Ja-Uuv9tadM.jpg` is the same compilation thumbnail already used by the home testimonials.

| File | Video id | Video |
| --- | --- | --- |
| `P259vXfi5Q4.jpg` | `P259vXfi5Q4` | PRESENTACIÓN CV (Sobre mí Short 1) |
| `nLhark3mQ-c.jpg` | `nLhark3mQ-c` | ESPACIO (Sobre mí Short 2) |
| `Ja-Uuv9tadM.jpg` | `Ja-Uuv9tadM` | TESTIMONIOS (Sobre mí Short 3; shared with the compilation) |

### Sobre mí page photos (#55, specs S3, S5)

The owner supplied the six about-page photos on 2026-12-19 ("here you have the 6 pictures" / "I have already place pictures in the repo. Please change the folder name provsional to a real name"). They are the owner's real photos `aboutme-1.webp` … `aboutme-6.webp` in `src/assets/photos/studio/`, one per tile in story order, each with its own per-language descriptive alt text in `src/content/copy/<lang>/07-about.md`; they are not mock values (not listed in `mocks:`). The hero band (`yoga.webp`) stays a stand-in from the same folder with its per-language alt text, listed in that draft's `mocks:` key (`hero.photo`, `hero.photo_alt`) until the owner supplies the hero photo; it does not reuse a tile photo. The tile copies are the owner's real copy, not photo captions.

## Owner photos

Real photos from the owner's shoot (issue #49). They are not provisional stock and stay in the site. The six service photos (`ground`, `bodyweight`, `functional+`, `clubbells`, `yoga`, `kstretch`) are integrated in T2 and the two section photos (`section1.webp`, `section2.webp`) in T1; the six about-page photos (`aboutme-1.webp` … `aboutme-6.webp`) arrived on 2026-12-19 for the Sobre mí page (#55, spec S5). All live in `src/assets/photos/studio/`.

| File | Section | es | en | eu (draft, pending review) |
| --- | --- | --- | --- | --- |
| `section1.webp` | Who it is for | Hombre de pie sobre una colchoneta, con una kettlebell levantada por encima de la cabeza, en un estudio de movimiento | A man standing on a mat with a kettlebell raised overhead in a movement studio | Gizon bat zutik mat batean, kettlebell bat buruaren gainetik altxatuta, mugimendu-estudio batean *(pending review)* |
| `section2.webp` | Approach / method | Grupo de personas sentadas y arrodilladas sobre colchonetas en un estudio de movimiento | A group of people sitting and kneeling on mats in a movement studio | Pertsona-talde bat matetan eserita eta belauniko, mugimendu-estudio batean *(pending review)* |
| `ground.webp` | Services card: Ground | Tres personas en un estudio de movimiento: un hombre en cuclillas sobre una colchoneta con los brazos extendidos y dos mujeres de pie con los brazos abiertos | Three people in a movement studio: a man squatting on a mat with his arms outstretched and two women standing with their arms open | Hiru pertsona mugimendu-estudio batean: gizon bat kukubilkatuta mat batean besoak luzatuta, eta bi emakume zutik besoak zabalik *(pending review)* |
| `bodyweight.webp` | Services card: Entrenamiento bodyweight | Hombre en equilibrio sobre las manos en postura de cuervo sobre una colchoneta, en un estudio con pared de piedra y kettlebells | A man balancing on his hands in a crow pose on a mat in a studio with a stone wall and kettlebells | Gizon bat eskuekin orekan, bele-jarreran, mat batean, harrizko horma eta kettlebell-ak dituen estudio batean *(pending review)* |
| `functional+.webp` | Services card: Functional+ | Dos mujeres entrenando con kettlebells en un estudio de movimiento | Two women training with kettlebells in a movement studio | Bi emakume kettlebell-ekin entrenatzen mugimendu-estudio batean *(pending review)* |
| `clubbells.webp` | Services card: Clubbells | Hombre de pie sobre una colchoneta sosteniendo un clubbell con ambas manos en un estudio de movimiento | A man standing on a mat holding a clubbell with both hands in a movement studio | Gizon bat zutik mat batean, clubbell bat bi eskuekin eusten, mugimendu-estudio batean *(pending review)* |
| `yoga.webp` | Services card: Yoga restaurativo | Tres personas en postura de triángulo sobre esterillas de yoga con bloques, en un estudio luminoso | Three people in a triangle pose on yoga mats with blocks in a bright studio | Hiru pertsona triangelu-jarreran yoga-esterilla eta blokeekin, estudio argitsu batean *(pending review)* |
| `kstretch.webp` | Services card: K-Stretch | Mujer tumbada en una tabla inclinada de madera con los brazos extendidos, acompañada por un entrenador en un estudio de movimiento | A woman lying on an inclined wooden stretch board with her arms extended, accompanied by a trainer in a movement studio | Emakume bat egurrezko ohol makurtu batean etzanda, besoak luzatuta, entrenatzaile batekin batera mugimendu-estudio batean *(pending review)* |
| `aboutme-1.webp` | Sobre mí tile 1: «Habitar el cuerpo…» | Jesús en postura de triángulo sobre una esterilla azul, con una mano apoyada en una silla roja y el otro brazo extendido hacia arriba, en un estudio con pared de piedra | Jesús in a triangle pose on a blue mat, one hand resting on a red chair and the other arm reaching up, in a studio with a stone wall | Jesús triangelu-jarreran esterilla urdin baten gainean, esku bat aulki gorri batean bermatuta eta beste besoa gora luzatuta, harrizko horma duen estudio batean *(pending review)* |
| `aboutme-2.webp` | Sobre mí tile 2: «Explorar nuevos límites…» | Jesús en equilibrio invertido sobre la cabeza y las manos, con las piernas flexionadas, sobre una colchoneta en un estudio con pared de piedra y kettlebells | Jesús in an inverted balance on his head and hands, legs bent, on a mat in a studio with a stone wall and kettlebells | Jesús buruz behera orekan buruaren eta eskuen gainean, hankak tolestuta, mat batean, harrizko horma eta kettlebell-ak dituen estudio batean *(pending review)* |
| `aboutme-3.webp` | Sobre mí tile 3: «Movimiento, coordinación y control…» | Jesús en cuclillas sobre una colchoneta, sosteniendo un clubbell en vertical con ambas manos frente a él, en un estudio con pared de piedra | Jesús squatting on a mat, holding a clubbell vertically with both hands in front of him, in a studio with a stone wall | Jesús kukubilkatuta mat batean, clubbell bat bertikalean bi eskuekin aurrean eutsita, harrizko horma duen estudio batean *(pending review)* |
| `aboutme-4.webp` | Sobre mí tile 4: «Desarrollar fuerza…» | Jesús de pie con una kettlebell levantada por encima de la cabeza con un brazo, en un estudio con pared de piedra | Jesús standing with a kettlebell raised overhead in one arm, in a studio with a stone wall | Jesús zutik, kettlebell bat beso batekin buruaren gainetik altxatuta, harrizko horma duen estudio batean *(pending review)* |
| `aboutme-5.webp` | Sobre mí tile 5: «El movimiento también es libertad…» | Jesús con neopreno y tabla de bodyboard deslizándose dentro de una ola, junto a la espuma y la orilla | Jesús in a wetsuit with a bodyboard riding inside a wave, beside the spray and the shore | Jesús neopreno eta bodyboard-arekin olatu baten barruan irristatzen, aparraren eta itsasertzaren ondoan *(pending review)* |
| `aboutme-6.webp` | Sobre mí tile 6: «Acompañar a personas…» | Grupo de personas abrazadas en el suelo de una sala luminosa con suelo de madera | A group of people hugging on the wooden floor of a bright room | Pertsona-talde bat besarkatuta zurako zorua duen gela argitsu batean *(pending review)* |

## Former gap: clubbells (closed by the owner's photo)

No on-brand licensed stock photo of clubbells (Indian clubs) could be found, so the slot briefly used a locally generated placeholder (`provisional-session-clubbells-placeholder.jpg`). The owner's real `clubbells.webp` fills the services clubbells card (T2 of #49); the placeholder was deleted in T6 of #49.

## Replacement plan

1. **Replace and delete.** Replace `mock-hero-reference.jpg` with a licensed or owner hero photo, delete the reference file and remove its note from this document. Nothing unlicensed ships at launch.
2. **Formats.** Serve AVIF with a WebP fallback (and JPEG as the last resort), generated at build time by the Astro image pipeline added in #6 — no hand-exported duplicates.
3. **Responsive sizes.** Each section uses `srcset`/`sizes` over a fixed width ladder (for example 400, 800, 1200, 1600 px) so mobile never downloads a hero-sized file; portrait crops for mobile where art direction needs it.
4. **Alt text.** Written from the real photos, in Spanish as source with English and Basque drafts; the Basque text is reviewed by the owner or someone close before it ships.
5. **Clubbell coverage.** Closed by the owner's `clubbells.webp` (T2 of #49); the placeholder was deleted in T6 of #49.
