import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

// Content collections per ADR 0002: sessions, prices, schedule, FAQ and
// testimonials. Copy drafts for the page sections live in src/content/copy/
// and belong to issue #10, not to this scaffold.

const sessions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sessions' }),
  schema: z.object({
    name: z.string(),
    blurb: z.string(),
    duration: z.string().optional(),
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

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    quote: z.string(),
    author: z.string(),
    source: z.string().optional(),
  }),
});

// Landing copy drafts per language, src/content/copy/<lang>/<NN-section>.md
// (docs/knowledge/site-copy.md, issue #10). The language pages of #8 read the
// hero section; #12 renders hero, who-it-is-for and approach. The schema keeps
// only the keys the built pages use; zod silently strips the structured keys
// of the sections their issues have not built yet (#13–#15).
const copy = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/copy' }),
  schema: z.object({
    section: z.string(),
    lang: z.enum(['es', 'eu', 'en']),
    title: z.string(),
    subtitle: z.string().optional(),
    cta: z.object({ label: z.string(), href: z.string() }).optional(),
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
