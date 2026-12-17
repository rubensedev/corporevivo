import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGS, readPages } from './helpers/landing.mjs';

// The favicon is the CorporeVivo watercolour logo (owner S1 of
// odd/tasks/home-real-content.md), wired as a complete set: svg, ico, png
// sizes and apple-touch-icon. The assets live in public/ and ship in dist/.

const ICONS = [
  { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'icon', href: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
  { rel: 'icon', href: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
  { rel: 'icon', href: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
];

const FILES = [
  'favicon.ico',
  'favicon.svg',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'favicon-48x48.png',
  'apple-touch-icon.png',
];

function pngSize(buffer) {
  return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)];
}

function linkTags(html) {
  return html.match(/<link\b[^>]*>/g) ?? [];
}

describe('favicon set', () => {
  it('every built page links the complete icon set with correct rel, type and sizes', () => {
    const pages = { index: readFileSync(join('dist', 'index.html'), 'utf8'), ...readPages() };
    for (const [name, html] of Object.entries(pages)) {
      const links = linkTags(html);
      for (const icon of ICONS) {
        const match = links.find((tag) => tag.includes(`href="${icon.href}"`));
        expect(match, `${name}: links ${icon.href}`).toBeDefined();
        expect(match, `${name}: ${icon.href} rel`).toContain(`rel="${icon.rel}"`);
        if (icon.type) expect(match, `${name}: ${icon.href} type`).toContain(`type="${icon.type}"`);
        if (icon.sizes) expect(match, `${name}: ${icon.href} sizes`).toContain(`sizes="${icon.sizes}"`);
      }
    }
  });

  it('ships every favicon file in public/ and dist/', () => {
    for (const file of FILES) {
      expect(existsSync(join('public', file)), `public/${file} exists`).toBe(true);
      expect(existsSync(join('dist', file)), `dist/${file} ships`).toBe(true);
    }
  });

  it('the svg is the brand watercolour favicon, not the old placeholder mark', () => {
    const svg = readFileSync(join('public', 'favicon.svg'), 'utf8');
    expect(svg).toContain('data-watercolour');
    expect(svg).toContain('id="ground"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).not.toContain('stroke="#ffffff"');
  });

  it('the png icons have the declared pixel sizes and the ico packs the 16 and 32 px images', () => {
    expect(pngSize(readFileSync(join('public', 'favicon-16x16.png')))).toEqual([16, 16]);
    expect(pngSize(readFileSync(join('public', 'favicon-32x32.png')))).toEqual([32, 32]);
    expect(pngSize(readFileSync(join('public', 'favicon-48x48.png')))).toEqual([48, 48]);
    expect(pngSize(readFileSync(join('public', 'apple-touch-icon.png')))).toEqual([180, 180]);
    const ico = readFileSync(join('public', 'favicon.ico'));
    expect(ico.readUInt16LE(0), 'reserved').toBe(0);
    expect(ico.readUInt16LE(2), 'ico type').toBe(1);
    expect(ico.readUInt16LE(4), 'two images in the ico').toBe(2);
    const sizes = [0, 1].map((i) => ico.readUInt8(6 + i * 16)).sort((a, b) => a - b);
    expect(sizes).toEqual([16, 32]);
  });

  it('the Cloudflare headers keep noindex on workers.dev and cache the stickily named icons', () => {
    const headers = readFileSync(join('public', '_headers'), 'utf8');
    expect(headers).toContain('https://:worker.:account.workers.dev/*');
    expect(headers).toContain('X-Robots-Tag: noindex');
    expect(headers).toMatch(/\/favicon\*[\s\S]*?Cache-Control:\s*public/);
    expect(headers).toMatch(/\/apple-touch-icon\.png[\s\S]*?Cache-Control:\s*public/);
  });
});
