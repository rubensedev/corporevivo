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

export const collections = { sessions, prices, schedule, faq, testimonials };
