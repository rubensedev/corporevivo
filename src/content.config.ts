import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

// Content collections per ADR 0002: sessions, prices, schedule, FAQ and
// testimonials. Copy drafts for the page sections live in src/content/copy/
// and belong to issue #10, not to this scaffold.

// Sessions of the services section (#13, spec S2 of
// odd/tasks/home-sections.md): one file per session per language,
// src/content/sessions/<lang>/<NN-session>.md, es the source (docs/knowledge/
// site-copy.md). The file number (01-, 02-, …) is the card order of the
// section; the photo names a provisional file of src/assets/photos/
// provisional/ (docs/knowledge/photography.md) and alt carries its draft
// alt text in the file's language. The root-level scaffold placeholder of
// #6 matches no per-language folder and is retired by this pattern.
const sessions = defineCollection({
  loader: glob({ pattern: '{es,eu,en}/**/*.md', base: './src/content/sessions' }),
  schema: z.object({
    lang: z.enum(['es', 'eu', 'en']),
    name: z.string(),
    blurb: z.string(),
    link_label: z.string(),
    photo: z.string(),
    alt: z.string(),
    duration: z.string().optional(),
    // True on the artboard's fifth card («Valoración inicial»), the booking
    // action: the component opens it in a new tab (booking placeholder per
    // spec S5) instead of the same-tab Servicios placeholder.
    booking: z.boolean().optional(),
  }),
});

const prices = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/prices' }),
  schema: z.object({
    name: z.string(),
    price: z.string(),
    unit: z.string().optional(),
    note: z.string().optional(),
  }),
});

const schedule = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/schedule' }),
  schema: z.object({
    day: z.string(),
    hours: z.string(),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
  }),
});

// Testimonials of the home section «Casos de éxito» (#14, spec S3 of
// odd/tasks/home-sections.md): one file per testimonial per language,
// src/content/testimonials/<lang>/<NN-testimonial>.md, es the source
// (docs/knowledge/site-copy.md). The file number (01-, 02-, …) is the
// mosaic order of the section; every quote and author of the artboard
// mosaic is a mock value declared in the file's `mocks:` key. `wide`
// marks the artboard's two larger feature quotes. The root-level scaffold
// placeholder of #6 matches no per-language folder and is retired by this
// pattern.
const testimonials = defineCollection({
  loader: glob({ pattern: '{es,eu,en}/**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    lang: z.enum(['es', 'eu', 'en']),
    quote: z.string(),
    author: z.string(),
    wide: z.boolean().optional(),
  }),
});

// Landing copy drafts per language, src/content/copy/<lang>/<NN-section>.md
// (docs/knowledge/site-copy.md, issue #10). The language pages of #8 read the
// hero section; #12 renders hero, who-it-is-for and approach; #13 renders the
// sessions section. The schema keeps only the keys the built pages use; zod
// silently strips the structured keys of the sections their issues have not
// built yet (#14–#15).
const copy = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/copy' }),
  schema: z.object({
    section: z.string(),
    lang: z.enum(['es', 'eu', 'en']),
    title: z.string(),
    subtitle: z.string().optional(),
    cta: z.object({ label: z.string(), href: z.string() }).optional(),
    // 04-sessions section lead of #13 (the card content lives in the
    // sessions collection, not in the copy draft).
    intro: z.string().optional(),
    // 08-testimonials channel link of #14 (the quote content lives in the
    // testimonials collection, not in the copy draft): the label and href
    // of the «Ver más testimonios en el canal →» link.
    video_cta: z.string().optional(),
    video_url: z.string().optional(),
    // In-page anchor id of the section on the home page (the navigation
    // links to the language home per owner decision S3, 2026-12-14; the
    // anchor ids remain the sections' own ids and the scroll targets).
    anchor: z.string().optional(),
    // 02-who-it-is-for and 03-approach structured data (rendered by #12;
    // the approach steps are title + description per spec S10, 2026-12-14).
    fits: z.array(z.string()).optional(),
    not_for: z.array(z.string()).optional(),
    steps: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  }),
});

export const collections = {
  sessions,
  prices,
  schedule,
  faq,
  testimonials,
  copy,
};
