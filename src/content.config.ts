import { file, glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

// Content collections per ADR 0002: sessions, prices, schedule, FAQ and
// testimonials. Copy drafts for the page sections live in src/content/copy/
// and belong to issue #10, not to this scaffold.

// A text field of the structured list collections: the same string in es,
// eu and en side by side (owner decision L6 of
// odd/tasks/home-sections.md, recorded in docs/knowledge/site-copy.md —
// prose sections stay per-language Markdown, short structured list
// collections read one data file per collection).
const languageText = z.record(z.enum(['es', 'eu', 'en']), z.string());
// The eu pending-native marker of the unreviewed Basque drafts
// (docs/knowledge/site-copy.md), kept per item inside the data files.
const euPendingNative = z.object({ eu: z.literal('pending-native') }).optional();

// Sessions of the services section (#13, spec S2 of
// odd/tasks/home-sections.md; six owner-photo services per spec S5 of
// odd/tasks/home-real-content.md): one item per card in the single data file
// src/content/sessions.yaml, read with Astro's `file()` loader. es is the
// source (docs/knowledge/site-copy.md). `order` is the card order of the
// section (the old file numbers 01-, 02-, …); the photo names an owner photo
// of src/assets/photos/studio/ (docs/knowledge/photography.md) and alt
// carries its alt text in each language. `review` keeps the eu pending-native
// marker; the scaffold placeholder of #6 is retired with the per-item files.
const sessions = defineCollection({
  // Note: the `file()` loader resolves its fileName from the project root
  // (astro/loaders file.js), whatever its doc comment says, hence the full
  // path.
  loader: file('src/content/sessions.yaml'),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    photo: z.string(),
    review: euPendingNative,
    name: languageText,
    blurb: languageText,
    link_label: languageText,
    alt: languageText,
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

// Written testimonials of the home section «Casos de éxito» (#49, spec S8 of
// odd/tasks/home-real-content.md): the nine real Google reviews of Log L3 in
// the single data file src/content/testimonials.yaml, read with Astro's
// `file()` loader. es is the source (docs/knowledge/site-copy.md) and the
// original of every review (`original: es`); eu and en are drafts, with the
// eu pending-native marker kept in `review`. `rating` is the real Google
// rating (never rounded up) and `order` the display order. No item is a mock:
// the Google reviews are real.
const testimonials = defineCollection({
  loader: file('src/content/testimonials.yaml'),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    rating: z.number().int().min(1).max(5),
    original: z.literal('es'),
    review: euPendingNative,
    quote: languageText,
    author: z.string(),
  }),
});

// Video testimonials of the home section «Casos de éxito» (#49, spec S7 of
// odd/tasks/home-real-content.md): the eight real YouTube Shorts of Log L4
// in the single data file src/content/videos.yaml. `id` is the YouTube video
// id and names its local thumbnail in src/assets/photos/testimonials/;
// `title` and `play_label` hold es, eu and en side by side, with the eu
// pending-native marker kept in `review`.
const videos = defineCollection({
  loader: file('src/content/videos.yaml'),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    review: euPendingNative,
    title: languageText,
    play_label: languageText,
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
    // 08-testimonials Google reviews copy (#49, spec S8): the link to the
    // Google reviews, its URL and the aggregate rating shown as plain text
    // near the link.
    reviews_cta: z.string().optional(),
    reviews_url: z.string().optional(),
    rating_summary: z.string().optional(),
    // In-page anchor id of the section on the home page (the navigation
    // links to the language home per owner decision S3, 2026-12-14; the
    // anchor ids remain the sections' own ids and the scroll targets).
    anchor: z.string().optional(),
    // Contact details of the footer (#38, spec S3 of
    // odd/tasks/footer-theme.md): the phone as shown and its tel: href, and
    // the email (mailto: is built from it). Only the 11-contact draft sets
    // them; the other sections leave them out.
    phone: z.string().optional(),
    phone_href: z.string().optional(),
    email: z.string().optional(),
    // Pre-filled WhatsApp message of the footer's WhatsApp links (#49, spec S9
    // of odd/tasks/home-real-content.md): the visitor's own first-person
    // message, URL-encoded by the footer for the wa.me link. Only the
    // 11-contact draft sets it.
    whatsapp_message: z.string().optional(),
    // Footer of every page (#38, spec S1–S7 of odd/tasks/footer-theme.md,
    // rendered by BaseLayout from the 11-contact draft): the three group
    // headings, the six site-map labels, the booking label, the social
    // labels, the two address lines, the © line, the two legal labels and
    // the credit line (`{author}` marks the linked @rubensedev).
    footer: z
      .object({
        groups: z.array(z.string()),
        nav: z.array(
          z.object({
            page: z.enum(['home', 'approach', 'services', 'about', 'faq', 'contact']),
            label: z.string(),
          }),
        ),
        reservar: z.string(),
        instagram: z.string(),
        youtube: z.string(),
        // The WhatsApp mark's accessible name and the contact block's WhatsApp
        // link text (#49, spec S9), and the landmark note under the address.
        whatsapp: z.string(),
        address: z.string(),
        address_note: z.string(),
        city: z.string(),
        copyright: z.string(),
        legal: z.array(z.string()),
        credit: z.string(),
      })
      .optional(),
    // 02-who-it-is-for and 03-approach structured data (rendered by #12;
    // the approach steps are title + description per spec S10, 2026-12-14).
    fits: z.array(z.string()).optional(),
    not_for: z.array(z.string()).optional(),
    steps: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
    // Sobre mí page (#55, specs S2-S10): hero, three real YouTube Shorts,
    // six photo tiles, philosophy, story title in `title` and the eight
    // credentials. Prose lives in the body (first-person story); every
    // other text lives in these per-language copy fields. The mock values
    // (hero mock sentences and stand-in photos) stay listed in `mocks:`.
    hero: z
      .object({
        title: z.string(),
        lead: z.string(),
        lead_mock: z.string(),
        photo: z.string(),
        photo_alt: z.string(),
      })
      .optional(),
    shorts_title: z.string().optional(),
    shorts: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          copy: z.string(),
          play_label: z.string(),
        }),
      )
      .optional(),
    tiles: z
      .array(
        z.object({
          photo: z.string(),
          alt: z.string(),
          copy: z.string(),
        }),
      )
      .optional(),
    philosophy: z
      .object({
        title: z.string(),
        paragraphs: z.array(z.string()),
        statement: z.string(),
      })
      .optional(),
    credentials: z
      .object({
        title: z.string(),
        commitment: z.string(),
        items: z.array(z.string()),
      })
      .optional(),
    // Contacto page (#56, T1, specs S5-S8): page head, channels, booking card,
    // location map/hours and FAQ copy of the 11-contact, 10-location and
    // 09-faq drafts. es is the source; eu and en are drafts (the eu files keep
    // their pending-native marker).
    page_title: z.string().optional(),
    page_lead: z.string().optional(),
    channels_title: z.string().optional(),
    whatsapp_detail: z.string().optional(),
    whatsapp_cta: z.string().optional(),
    whatsapp_label: z.string().optional(),
    email_title: z.string().optional(),
    email_detail: z.string().optional(),
    phone_title: z.string().optional(),
    phone_detail: z.string().optional(),
    socials_title: z.string().optional(),
    // Booking card of the Contacto page (spec S13, owner L11): the title carries
    // the free and no-obligation claim, so the separate note line is gone.
    booking: z
      .object({
        title: z.string(),
        lead: z.string(),
        body: z.string(),
      })
      .optional(),
    address: z.string().optional(),
    street: z.string().optional(),
    district: z.string().optional(),
    maps_url: z.string().optional(),
    // YouTube channel URL of the Contacto Redes block (spec S19 of
    // odd/tasks/contacto-page.md), from the 10-location draft.
    youtube: z.string().optional(),
    map_link: z.string().optional(),
    map_embed: z.string().optional(),
    map_iframe_title: z.string().optional(),
    hours_title: z.string().optional(),
    hours: z.array(z.object({ day: z.string(), hours: z.string() })).optional(),
    faq_link: z.string().optional(),
    faq_whatsapp_message: z.string().optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
  }),
});

export const collections = {
  sessions,
  prices,
  schedule,
  faq,
  testimonials,
  videos,
  copy,
};
