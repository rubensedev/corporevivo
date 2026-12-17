# Photography

Provisional stock photos for the landing (#11) and the plan to replace them with the owner's photo shoot. Product scope: [landing-product.md](landing-product.md); the copy drafts are tracked in the task log for #10.

## Provisional status

Every stock file under `src/assets/photos/provisional/` is a temporary stand-in, chosen by the agent with the owner's delegated approval (task log L1: "#11, lo dejo a tu criterio, ya lo sustituiremos después"). They exist to give the design work (#7, #12–#15) real imagery to work with. They are not the site's photography. The owner's real photos also live in that folder (`section1.webp`, `section2.webp` and the service photos): those are final owner photos, listed below, not stock stand-ins.

**The rule: no provisional photo remains at launch.** The owner already has a photo shoot booked ("tengo ya sesión de fotos", [landing-product.md](landing-product.md)); when its photos are integrated, every provisional file is deleted and its credits row removed.

All stock photos come from Pexels under the [Pexels License](https://www.pexels.com/license/) — free for commercial web use, no attribution required. Each photo's page stated "Free to use" when retrieved on 2026-12-13. Unsplash was also considered but its pages could not be reached for licence verification during retrieval, so no Unsplash photo was used.

One slot has no stock photo: the clubbells image is a **generated placeholder** drawn locally (no third-party content), clearly marked as such in the image itself. It follows the same launch rule: it must be replaced by the owner's shoot and deleted.

## Credits

Retrieved on 2026-12-13, each at ~1600 px wide JPEG (the `provisional-who-its-for` file at 1500 px to stay under ~500 KB).

| File | Section | Photographer | Source | Licence |
| --- | --- | --- | --- | --- |
| `provisional-hero-adults-studio-stretch.jpg` | Services card: Ground (#13; former hero stand-in, superseded by the artboard reference photo) | Mikhail Nilov | [pexels.com/photo/…7500321](https://www.pexels.com/photo/elderly-man-and-woman-doing-leg-stretching-exercise-on-yoga-mat-7500321/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-kettlebells-pair.jpg` | Services card: Functional+ (PNM) (#13); sessions: strength (kettlebells) | Anastasia Shuraeva | [pexels.com/photo/…4945525](https://www.pexels.com/photo/a-couple-exercising-outdoors-4945525/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-clubbells-placeholder.jpg` | Sessions: clubbells | — | generated placeholder, no third-party content | n/a |
| `provisional-session-stretching-mat.jpg` | Services card: K-Stretch (#13); sessions: stretching | Ron Lach | [pexels.com/photo/…10223015](https://www.pexels.com/photo/close-up-on-woman-stretching-on-mat-10223015/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-ground-movement.jpg` | Sessions: floor / ground movement | Marta Wave | [pexels.com/photo/…6454024](https://www.pexels.com/photo/active-woman-practicing-utthita-supta-hasta-padangusthasana-posture-6454024/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-one-to-one-assessment.jpg` | Services card: Valoración inicial (#13); sessions: one-to-one assessment | Kampus Production | [pexels.com/photo/…6922123](https://www.pexels.com/photo/man-talking-to-a-woman-while-doing-stretching-6922123/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-session-small-group.jpg` | Sessions: small group; testimonials video rail slot 2 (#14) | Pavel Danilyuk | [pexels.com/photo/…6339459](https://www.pexels.com/photo/a-group-of-people-sitting-on-floor-stretching-6339459/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-about-studio-placeholder.jpg` | Testimonials video rail slot 3 (#14) (former About / team placeholder) | Zulema Laborde | [pexels.com/photo/…38470685](https://www.pexels.com/photo/peaceful-yoga-studio-interior-in-argentina-38470685/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-testimonials-background.jpg` | Testimonials video rail slot 1 (#14) | Pavel Danilyuk | [pexels.com/photo/…6339344](https://www.pexels.com/photo/group-of-people-stretching-in-yoga-studio-6339344/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-location-la-concha.jpg` | Location | luis Peralta | [pexels.com/photo/…29283772](https://www.pexels.com/photo/beautiful-coastal-view-of-la-concha-beach-29283772/) | [Pexels License](https://www.pexels.com/license/) |
| `provisional-contact-breathing.jpg` | Services card: Trabajo restaurativo y postural (#13); contact | Anastasia Shuraeva | [pexels.com/photo/…8795388](https://www.pexels.com/photo/person-s-hands-on-his-chest-8795388/) | [Pexels License](https://www.pexels.com/license/) |

## Services section (#13)

The services cards use the five provisional photos the artboard's `#servicios` section uses (`provisional-hero-adults-studio-stretch.jpg` for Ground — the artboard reuses its hero reference photo there —, `provisional-session-kettlebells-pair.jpg`, `provisional-contact-breathing.jpg`, `provisional-session-stretching-mat.jpg` and, for the fifth card «Valoración inicial», `provisional-session-one-to-one-assessment.jpg`); all five were already in `src/assets/photos/provisional/`, so nothing was copied from `design/landing/assets/`. The cards' alt text is the draft table above, in each language's `sessions` collection file; for the K-Stretch card the artboard's alt («Persona realizando un estiramiento guiado sobre una colchoneta») differs slightly from the table's draft, and the table wins — likewise the fifth card's alt (the artboard's «Entrenadora conversando con un hombre mayor sentado en una colchoneta» versus the table's «… durante una valoración»).

## Testimonials video rail (#14)

The testimonials section «Casos de éxito» (#14) keeps the artboard's right column: three 9:16 slots previewing the channel's video testimonials, using the provisional stills above (`provisional-testimonials-background.jpg`, `provisional-session-small-group.jpg`, `provisional-about-studio-placeholder.jpg`) — all three were already in `src/assets/photos/provisional/`, so nothing was copied from `design/landing/assets/`. No video embed ships (spec S3 of odd/tasks/home-sections.md; #33 tracks the embeds), so the slots carry no play control, and their alt text is the draft table above, in each language; for the third slot the artboard's alt («Sala del estudio de madera con colchonetas preparadas y luz natural») differs from the table's draft, and the table wins. When the owner's shoot or the videos land, the stills give way to the real imagery (#33).

## Owner photos

Real photos from the owner's shoot (issue #49). They are not provisional stock and stay in the site. The service photos (`ground`, `bodyweight`, `functional+`, `clubbells`, `yoga`, `kstretch`) arrive with T2; the two section photos below are integrated in T1.

| File | Section | es | en | eu (draft, pending review) |
| --- | --- | --- | --- | --- |
| `section1.webp` | Who it is for | Hombre de pie sobre una colchoneta, con una kettlebell levantada por encima de la cabeza, en un estudio de movimiento | A man standing on a mat with a kettlebell raised overhead in a movement studio | Gizon bat zutik mat batean, kettlebell bat buruaren gainetik altxatuta, mugimendu-estudio batean *(pending review)* |
| `section2.webp` | Approach / method | Grupo de personas sentadas y arrodilladas sobre colchonetas en un estudio de movimiento | A group of people sitting and kneeling on mats in a movement studio | Pertsona-talde bat matetan eserita eta belauniko, mugimendu-estudio batean *(pending review)* |

## Known gap: clubbells

No on-brand licensed photo of clubbells (Indian clubs) could be found: the only matches on the free stock libraries are jugglers' props or a street wrestler with traditional *mugdars* — neither fits the calm, natural-light studio brand.

The sessions section therefore uses `provisional-session-clubbells-placeholder.jpg`, a placeholder generated locally (1600×1067 JPEG): a warm neutral background with a drawn outline of a pair of Indian clubs, the text "PLACEHOLDER — Clubbells" and "Foto pendiente de la sesión de CorporeVivo", so the slot is not an empty hole in the design. It is a stand-in, not a substitute for photography; make sure the owner's shoot covers clubbells so the launch does not inherit this gap.

## Draft alt text

Spanish is the source; English is an agent draft; Basque is an unreviewed agent draft and stays marked **pending review** until the owner or someone close reviews it (see S2 of the #10/#11 task).

| File | es (source) | en (draft) | eu (draft, pending review) |
| --- | --- | --- | --- |
| `provisional-hero-adults-studio-stretch.jpg` | Dos personas de mediana edad estirando en colchonetas en un estudio luminoso con grandes ventanas | Two adults in their fifties stretching on mats in a bright studio with tall windows | Bi heldu matetan luzatzen estudio argitsu batean, leiho altuekin *(pending review)* |
| `provisional-session-kettlebells-pair.jpg` | Dos adultos entrenando con kettlebells al aire libre | Two adults training with kettlebells outdoors | Bi heldu kettlebell-ekin entrenatzen kanpoan *(pending review)* |
| `provisional-session-stretching-mat.jpg` | Primer plano de una mujer adulta estirando la pierna sobre una colchoneta | Close-up of an adult woman stretching her leg on a mat | Emakume heldu bat hanka luzatzen mat batean, hurbiletik *(pending review)* |
| `provisional-session-clubbells-placeholder.jpg` | Marcador de posición: par de clubbells (palos indios) dibujados sobre un fondo neutro cálido, con el texto «PLACEHOLDER — Clubbells» y «Foto pendiente de la sesión de CorporeVivo» | Placeholder: a drawn pair of clubbells (Indian clubs) on a warm neutral background, with the text "PLACEHOLDER — Clubbells" and "Foto pendiente de la sesión de CorporeVivo" | Lekuz izendatzailea: clubbell-marrazki bat (klube indiarrak) hondo neutral bero baten gainean, «PLACEHOLDER — Clubbells» eta «Foto pendiente de la sesión de CorporeVivo» testuekin *(pending review)* |
| `provisional-session-ground-movement.jpg` | Mujer adulta practicando movilidad en el suelo junto a una ventana | An adult woman practising mobility on the floor by a window | Emakume heldu bat mugikortasuna lantzen lurrean, leiho baten ondoan *(pending review)* |
| `provisional-session-one-to-one-assessment.jpg` | Entrenadora conversando con un hombre mayor sentado en una colchoneta durante una valoración | A trainer talking with an older man seated on a mat during an assessment | Entrenatzailea adineko gizon batekin hitz egiten, mat batean eserita, balorazio batean *(pending review)* |
| `provisional-session-small-group.jpg` | Grupo pequeño estirando en el suelo en un estudio de madera con luz natural | A small group stretching on the floor in a wood-panelled, natural-light studio | Pertsona gutxiko talde bat lurrean luzatzen, egurrezko estudio batean *(pending review)* |
| `provisional-about-studio-placeholder.jpg` | Estudio tranquilo con colchonetas y una manta doblada a la luz de una ventana | A quiet studio with mats and a folded blanket in window light | Estudio lasai bat, mat eta manta tolestuekin leihoaren argian *(pending review)* |
| `provisional-testimonials-background.jpg` | Personas de distintas edades estirando juntas en un estudio | People of different ages stretching together in a studio | Adin desberdineko pertsonak elkarrekin luzatzen estudio batean *(pending review)* |
| `provisional-location-la-concha.jpg` | Vista de la playa de La Concha, en Donostia / San Sebastián | A view of La Concha beach in Donostia / San Sebastián | La Concha hondartzaren ikuspegia, Donostian *(pending review)* |
| `provisional-contact-breathing.jpg` | Persona adulta con las manos sobre el pecho y el abdomen, respirando con calma al aire libre | An adult with hands on chest and belly, breathing calmly outdoors | Heldu bat eskuak bularrean eta sabelaldean, lasai arnasten kanpoan *(pending review)* |

## Replacement plan (owner's shoot)

When the shoot's photos are ready:

1. **Replace and delete.** Each real photo takes over its section's slot; the matching file in `src/assets/photos/provisional/` is deleted and its row removed from the credits table. Nothing provisional ships at launch.
2. **Formats.** Serve AVIF with a WebP fallback (and JPEG as the last resort), generated at build time by the Astro image pipeline added in #6 — no hand-exported duplicates.
3. **Responsive sizes.** Each section uses `srcset`/`sizes` over a fixed width ladder (for example 400, 800, 1200, 1600 px) so mobile never downloads a hero-sized file; portrait crops for mobile where art direction needs it.
4. **Alt text.** Rewritten from the real photos, in Spanish as source with English and Basque drafts; the Basque text is reviewed by the owner or someone close before it ships.
5. **Credits.** The credits table is updated with the real photographers (the shoot's, plus any remaining stock), keeping the same file → section → licence mapping.
6. **Clubbell coverage.** Confirm the shoot includes clubbells so the known gap above is closed, not carried into the launch.
