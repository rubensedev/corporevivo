# Photography

Provisional stock photos for the landing (#11) and the plan to replace them with the owner's photo shoot. Product scope: [landing-product.md](landing-product.md); the copy drafts are tracked in the task log for #10.

## Provisional status

Every stock file under `src/assets/photos/provisional/` is a temporary stand-in, chosen by the agent with the owner's delegated approval (task log L1: "#11, lo dejo a tu criterio, ya lo sustituiremos después"). They exist to give the design work (#7, #12–#15) real imagery to work with. They are not the site's photography. The owner's real photos also live in that folder (`section1.webp`, `section2.webp` and the service photos): those are final owner photos, listed below, not stock stand-ins.

**The rule: no provisional photo remains at launch.** The owner already has a photo shoot booked ("tengo ya sesión de fotos", [landing-product.md](landing-product.md)); when its photos are integrated, every provisional file is deleted and its credits row removed.

All stock photos come from Pexels under the [Pexels License](https://www.pexels.com/license/) — free for commercial web use, no attribution required. Each photo's page stated "Free to use" when retrieved on 2026-12-13. Unsplash was also considered but its pages could not be reached for licence verification during retrieval, so no Unsplash photo was used.

The former clubbells stock gap used a **generated placeholder** drawn locally (`provisional-session-clubbells-placeholder.jpg`, no third-party content), clearly marked as such in the image itself. The owner's real `clubbells.webp` now fills the clubbells service card (T2 of #49); the placeholder file stays in the folder unused and follows the same launch rule: it must be deleted before launch.

## Credits

Retrieved on 2026-12-13, each at ~1600 px wide JPEG (the `provisional-who-its-for` file at 1500 px to stay under ~500 KB).

| File | Section | Photographer | Source | Licence |
| --- | --- | --- | --- | --- |
| `provisional-session-ground-movement.jpg` | Sessions: floor / ground movement | Marta Wave | [pexels.com/photo/…6454024](https://www.pexels.com/photo/active-woman-practicing-utthita-supta-hasta-padangusthasana-posture-6454024/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-small-group.jpg` | Unused (former testimonials video rail slot 2, #14) | Pavel Danilyuk | [pexels.com/photo/…6339459](https://www.pexels.com/photo/a-group-of-people-sitting-on-floor-stretching-6339459/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-about-studio-placeholder.jpg` | Unused (former testimonials video rail slot 3 and About / team placeholder, #14) | Zulema Laborde | [pexels.com/photo/…38470685](https://www.pexels.com/photo/peaceful-yoga-studio-interior-in-argentina-38470685/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-testimonials-background.jpg` | Unused (former testimonials video rail slot 1, #14) | Pavel Danilyuk | [pexels.com/photo/…6339344](https://www.pexels.com/photo/group-of-people-stretching-in-yoga-studio-6339344/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-location-la-concha.jpg` | Location | luis Peralta | [pexels.com/photo/…29283772](https://www.pexels.com/photo/beautiful-coastal-view-of-la-concha-beach-29283772/) | [Pexels License](https://www.pexels.com/license/) |

## Services section (#13, T2 of #49)

The services cards use the owner's six real photos (`ground.webp`, `bodyweight.webp`, `functional+.webp`, `clubbells.webp`, `yoga.webp`, `kstretch.webp`), all in `src/assets/photos/provisional/` (spec S6 of #49); the provisional stock photos and the generated clubbells placeholder they replace are no longer used by the section. The cards' alt text is the owner-photos table below, in each language's `sessions` collection file (`src/content/sessions.yaml`). The `+` of `functional+.webp` builds and resolves: Vite emits it as `/_astro/functional_.<hash>.webp`, and the URL in the page resolves to that built file.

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

The section serves them locally through the Astro asset pipeline (never from `i.ytimg.com` at runtime); each sits in a 9:16 slot and the vertical video is cropped with `object-fit: cover`, centred. The thumbnails are decorative inside the play button (the button carries the accessible name «Reproducir testimonio de …»), and the videos load from `youtube-nocookie.com` only after the visitor clicks. The three former provisional stills (`provisional-testimonials-background.jpg`, `provisional-session-small-group.jpg`, `provisional-about-studio-placeholder.jpg`) are no longer referenced by the section; they stay in `src/assets/photos/provisional/` as unused provisional files and follow the same launch deletion rule.

## Owner photos

Real photos from the owner's shoot (issue #49). They are not provisional stock and stay in the site. The six service photos (`ground`, `bodyweight`, `functional+`, `clubbells`, `yoga`, `kstretch`) are integrated in T2 and the two section photos (`section1.webp`, `section2.webp`) in T1. All live in `src/assets/photos/provisional/`.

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

## Former gap: clubbells (closed by the owner's photo)

No on-brand licensed stock photo of clubbells (Indian clubs) could be found, so the slot used `provisional-session-clubbells-placeholder.jpg`, a locally generated placeholder. The owner's real `clubbells.webp` now fills the services clubbells card (T2 of #49); the placeholder file stays in the folder unused and is removed before launch with the other unused provisional files.

## Draft alt text

Spanish is the source; English is an agent draft; Basque is an unreviewed agent draft and stays marked **pending review** until the owner or someone close reviews it (see S2 of the #10/#11 task).

| File | es (source) | en (draft) | eu (draft, pending review) |
| --- | --- | --- | --- |
| `provisional-session-ground-movement.jpg` | Mujer adulta practicando movilidad en el suelo junto a una ventana | An adult woman practising mobility on the floor by a window | Emakume heldu bat mugikortasuna lantzen lurrean, leiho baten ondoan *(pending review)* |
| `provisional-session-small-group.jpg` (unused) | Grupo pequeño estirando en el suelo en un estudio de madera con luz natural | A small group stretching on the floor in a wood-panelled, natural-light studio | Pertsona gutxiko talde bat lurrean luzatzen, egurrezko estudio batean *(pending review)* |
| `provisional-about-studio-placeholder.jpg` (unused) | Estudio tranquilo con colchonetas y una manta doblada a la luz de una ventana | A quiet studio with mats and a folded blanket in window light | Estudio lasai bat, mat eta manta tolestuekin leihoaren argian *(pending review)* |
| `provisional-testimonials-background.jpg` (unused) | Personas de distintas edades estirando juntas en un estudio | People of different ages stretching together in a studio | Adin desberdineko pertsonak elkarrekin luzatzen estudio batean *(pending review)* |
| `provisional-location-la-concha.jpg` | Vista de la playa de La Concha, en Donostia / San Sebastián | A view of La Concha beach in Donostia / San Sebastián | La Concha hondartzaren ikuspegia, Donostian *(pending review)* |

## Replacement plan (owner's shoot)

When the shoot's photos are ready:

1. **Replace and delete.** Each real photo takes over its section's slot; the matching file in `src/assets/photos/provisional/` is deleted and its row removed from the credits table. Nothing provisional ships at launch.
2. **Formats.** Serve AVIF with a WebP fallback (and JPEG as the last resort), generated at build time by the Astro image pipeline added in #6 — no hand-exported duplicates.
3. **Responsive sizes.** Each section uses `srcset`/`sizes` over a fixed width ladder (for example 400, 800, 1200, 1600 px) so mobile never downloads a hero-sized file; portrait crops for mobile where art direction needs it.
4. **Alt text.** Rewritten from the real photos, in Spanish as source with English and Basque drafts; the Basque text is reviewed by the owner or someone close before it ships.
5. **Credits.** The credits table is updated with the real photographers (the shoot's, plus any remaining stock), keeping the same file → section → licence mapping.
6. **Clubbell coverage.** Closed by the owner's `clubbells.webp` (T2 of #49); no provisional clubbells stand-in remains in use.
