import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const LANGS = ['es', 'eu', 'en'];
const LANGUAGE_PATHS = { es: '/es/', eu: '/eu/', en: '/en/' };

// The booking CTA is a placeholder until the real TidyCal URL exists (#16):
// every built CTA links to the current language's home in a new tab. The
// TidyCal URL must not ship until #16 lands (docs/knowledge/site-copy.md).
const TIDYCAL = 'tidycal.com';

// Minimal frontmatter reader for the copy drafts (no YAML dependency): the
// tests read the same source the pages render, so a copy change cannot
// silently break the pages the tests pin.
function copyFile(lang, name) {
  const raw = readFileSync(
    join('src', 'content', 'copy', lang, `${name}.md`),
    'utf8',
  );
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const scalar = (key) =>
    fm.match(new RegExp(`^\\s*${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  const list = (key) =>
    [...fm.matchAll(new RegExp(`^  - "(.*?)"\\s*$`, 'gm'))].map((m) => m[1]);
  return {
    raw,
    title: scalar('title'),
    subtitle: scalar('subtitle'),
    ctaLabel: scalar('label'),
    ctaHref: scalar('href'),
    anchor: scalar('anchor'),
  };
}

let pages;

beforeAll(() => {
  pages = Object.fromEntries(
    LANGS.map((lang) => [lang, readFileSync(join(DIST, lang, 'index.html'), 'utf8')]),
  );
});

// All anchor hrefs (in-page `#…` links) of an element with the given tag.
function anchorHrefs(html, tag = 'a') {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*href="#([^"]*)"`, 'g'))].map(
    (m) => m[1],
  );
}

describe('home sections from the copy drafts, per language (spec S6)', () => {
  for (const lang of LANGS) {
    it(`/es/, /eu/ and /en/: /${lang}/ renders hero, who-it-is-for and approach`, () => {
      const hero = copyFile(lang, '01-hero');
      const who = copyFile(lang, '02-who-it-is-for');
      const approach = copyFile(lang, '03-approach');

      expect(pages[lang]).toContain(`<h1 id="hero-title">${hero.title}</h1>`);
      expect(pages[lang]).toContain(`<h2 id="who-title">${who.title}</h2>`);
      expect(pages[lang]).toContain(`<h2 id="approach-title">${approach.title}</h2>`);
      // One section per source file, ids coming from the copy anchors.
      expect(pages[lang]).toContain(`id="${who.anchor}"`);
      expect(pages[lang]).toContain(`id="${approach.anchor}"`);
    });
  }
});

describe('in-page anchor integrity', () => {
  it('every remaining in-page anchor link lands on an existing id in the same page', () => {
    for (const lang of LANGS) {
      const ids = new Set(
        [...pages[lang].matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
      );
      const hashes = [...new Set(anchorHrefs(pages[lang]))];
      expect(hashes.length, 'the page carries in-page anchor links').toBeGreaterThan(0);
      for (const hash of hashes) {
        expect(
          ids.has(hash),
          `/lang page: link to #${hash} must point to an existing id`,
        ).toBe(true);
      }
    }
  });
});

// The navigation rework (2026-12-14 owner decision, spec S3 of
// odd/tasks/landing-header-hero.md): the header shows all four artboard
// links and every one redirects to the current language's home — a
// placeholder until the dedicated pages exist (#13–#15).
describe('navigation to the language home, all four artboard links (spec S3)', () => {
  const NAV = {
    es: ['Método', 'Servicios', 'Sobre mí', 'Contacto'],
    eu: ['Metodoa', 'Zerbitzuak', 'Niri buruz', 'Kontaktua'],
    en: ['Method', 'Services', 'About me', 'Contact'],
  };

  // Desktop bar minus the mobile-menu panel: the panel lives inside the
  // header element too, so it must not leak switcher entries into the bar.
  function desktopBar(html) {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    return header.replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
  }

  function menuPanel(html) {
    return html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
  }

  it('the desktop header bar shows the four links, each to the current language home', () => {
    for (const lang of LANGS) {
      const bar = desktopBar(pages[lang]);
      for (const label of NAV[lang]) {
        const link = bar.match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1];
        expect(link, `/lang: nav link ${label} renders`).toBeTruthy();
        expect(link, `/lang: ${label} links to the language home`).toContain(
          `href="${LANGUAGE_PATHS[lang]}"`,
        );
        expect(link, `/lang: ${label} is not an in-page anchor`).not.toContain(
          'href="#',
        );
      }
    }
  });

  it('the desktop bar marks the links as placeholders for #13–#15', () => {
    for (const lang of LANGS) {
      const header = pages[lang].match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
      expect(header).toContain('#13–#15');
    }
  });

  it('the mobile menu shows the same four links to the language home', () => {
    for (const lang of LANGS) {
      const panel = menuPanel(pages[lang]);
      for (const label of NAV[lang]) {
        const link = panel.match(new RegExp(`<a\\b([^>]*)>${label}<`))?.[1];
        expect(link, `/lang: menu link ${label} renders`).toBeTruthy();
        expect(link, `/lang: ${label} links to the language home`).toContain(
          `href="${LANGUAGE_PATHS[lang]}"`,
        );
      }
    }
  });

  it('no nav entry points at the not-yet-built pages of #13–#15', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toMatch(/metodo\/|servicios\/|sobre-mi\/|contacto\//);
    }
  });
});

// Language switcher placement (2026-12-14 owner decision, spec S6):
// removed from the desktop header bar, kept in the mobile menu panel and
// in the footer (owner decision on #12: "Inside the mobile menu and the
// footer").
describe('language switcher lives in the mobile menu and the footer (spec S6)', () => {
  it('the desktop header bar carries no language switcher', () => {
    for (const lang of LANGS) {
      const header = pages[lang].match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
      const bar = header.replace(/<nav id="mobile-menu"[\s\S]*?<\/nav>/, '');
      expect(bar).not.toContain('language-switcher');
    }
  });

  it('the mobile menu panel carries the switcher', () => {
    for (const lang of LANGS) {
      const panel = pages[lang].match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(panel, '/lang: switcher in the mobile menu').toContain('language-switcher');
    }
  });

  it('the footer carries the switcher', () => {
    for (const lang of LANGS) {
      const footer = pages[lang].match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
      expect(footer, '/lang: the page has a footer').not.toBe('');
      expect(footer, '/lang: switcher in the footer').toContain('language-switcher');
    }
  });
});

// Footer of every page (#38, spec S1–S7 and S9 of odd/tasks/footer-theme.md),
// in the page's language: the contact block (address to Google Maps, phone,
// email), the three headed groups, the bottom bar (credit, switchers, the ©
// line and the legal labels) and the cut logo row kept from #15 (S1). The
// placeholder rule: every section link points to the language home, same tab;
// Reserva ahora opens it in a new tab until TidyCal (#16).
const MAPS_URL = 'https://maps.app.goo.gl/bv62j5JbMxi23bSL8';
const GITHUB_URL = 'https://github.com/rubensedev';
const INSTAGRAM_URL = 'https://www.instagram.com/corporevivo/';
const YOUTUBE_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';
const ADDRESS_LINES = ['Zarautz Kalea, 33', '20018 Donostia / San Sebastián'];
const PHONE = '611 13 06 57';
const EMAIL = 'jesus@corporevivo.com';

const FOOTER = {
  es: {
    groups: ['Explora', 'Actúa', 'Síguenos'],
    nav: ['Inicio', 'Método', 'Servicios', 'Sobre mí', 'FAQ', 'Contacto'],
    reservar: 'Reserva ahora',
    copyright: '© CorporeVivo · Estudio de movimiento en Donostia.',
    legal: ['Aviso legal', 'Privacidad'],
    credit: 'Con mucho ❤️, de {author}',
    theme: ['Automático', 'Claro', 'Oscuro'],
  },
  eu: {
    groups: ['Arakatu', 'Hasi', 'Jarraitu gaitzazu'],
    nav: ['Hasiera', 'Metodoa', 'Zerbitzuak', 'Niri buruz', 'FAQ', 'Kontaktua'],
    reservar: 'Erreserbatu orain',
    copyright: '© CorporeVivo · Donostiako mugimendu estudioa.',
    legal: ['Lege-oharra', 'Pribatutasuna'],
    credit: 'Maitasun handiz ❤️, {author}',
    theme: ['Automatikoa', 'Argia', 'Iluna'],
  },
  en: {
    groups: ['Explore', 'Get started', 'Follow us'],
    nav: ['Home', 'Method', 'Services', 'About me', 'FAQ', 'Contact'],
    reservar: 'Book now',
    copyright: '© CorporeVivo · Movement studio in Donostia.',
    legal: ['Legal notice', 'Privacy'],
    credit: 'Made with lots of ❤️ by {author}',
    theme: ['Automatic', 'Light', 'Dark'],
  },
};

const footerOf = (html) => html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';

// Every <a> of an HTML fragment: its href, target, rel and visible text.
function footerLinks(html) {
  const attr = (attrs, name) => attrs.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: attr(m[1], 'href'),
    target: attr(m[1], 'target'),
    rel: attr(m[1], 'rel'),
    text: m[2].replace(/<[^>]+>/g, '').trim(),
  }));
}

describe('footer on every page (#38, spec S1–S7 of odd/tasks/footer-theme.md)', () => {
  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const bottom = () =>
      footer().slice(footer().indexOf('class="footer-bottom"'), footer().indexOf('class="footer-name-row"'));
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/ S3: address lines open Google Maps in a new tab; phone is tel:, email is mailto:`, () => {
      const links = footerLinks(footer());
      // One Maps link spans both address lines, so assistive technology
      // announces a single link, not two links to the same place.
      const addressLink = `<a class="footer-address" href="${MAPS_URL}" target="_blank" rel="noopener">${ADDRESS_LINES.join('<br>')}</a>`;
      expect(
        footer().split(addressLink).length - 1,
        `/${lang}/: one Maps link holding both address lines`,
      ).toBe(1);
      expect(
        footer().split(`href="${MAPS_URL}"`).length - 1,
        `/${lang}/: no second link to Maps`,
      ).toBe(1);
      expect(links.filter((link) => link.text === PHONE)).toEqual([
        { href: 'tel:+34611130657', text: PHONE },
      ]);
      expect(links.filter((link) => link.text === EMAIL)).toEqual([
        { href: `mailto:${EMAIL}`, text: EMAIL },
      ]);
    });

    it(`/${lang}/ S3: the contact block sits before the link groups`, () => {
      expect(footer().indexOf(`>${ADDRESS_LINES[0]}<br>`)).toBeLessThan(
        footer().indexOf('<section class="footer-group"'),
      );
    });

    it(`/${lang}/ S4: three headed groups, the site map in the first, Reserva in the second, social in the third`, () => {
      const sections = groups();
      expect(sections, `/${lang}/: three groups`).toHaveLength(3);
      sections.forEach((section, i) => {
        expect(section.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1], `/${lang}/: heading ${i}`).toBe(
          f.groups[i],
        );
      });
      expect(footerLinks(sections[0]), `/${lang}/: site map links`).toEqual(
        f.nav.map((text) => ({ href: `/${lang}/`, text })),
      );
      expect(footerLinks(sections[1]), `/${lang}/: booking placeholder`).toEqual([
        { href: `/${lang}/`, target: '_blank', rel: 'noopener', text: f.reservar },
      ]);
      // Social links are icon-only (S15, T3): named by aria-label, not text.
      expect(footerLinks(sections[2]), `/${lang}/: social links`).toEqual([
        { href: INSTAGRAM_URL, target: '_blank', rel: 'noopener', text: '' },
        { href: YOUTUBE_URL, target: '_blank', rel: 'noopener', text: '' },
      ]);
    });

    it(`/${lang}/ S5: the credit line links @rubensedev to GitHub in a new tab`, () => {
      const [before] = f.credit.split('{author}');
      expect(bottom(), `/${lang}/: credit line`).toContain(
        `${before}<a href="${GITHUB_URL}" target="_blank" rel="noopener">@rubensedev</a>`,
      );
      expect(footerLinks(footer()).filter((link) => link.href === GITHUB_URL)).toHaveLength(1);
    });

    it(`/${lang}/ S6: © line and the two legal labels as plain text, no link`, () => {
      // Two lines in the centre block (S19, owner): the © line, then the legal
      // labels on their own line, both plain text.
      expect(bottom(), `/${lang}/: © line as its own paragraph`).toContain(
        `<p class="footer-legal">${f.copyright}</p>`,
      );
      expect(bottom(), `/${lang}/: legal labels on their own line`).toContain(
        `<p class="footer-legal-links">${f.legal[0]} · ${f.legal[1]}</p>`,
      );
      const texts = footerLinks(footer()).map((link) => link.text);
      for (const label of f.legal) expect(texts).not.toContain(label);
    });

    it(`/${lang}/ S7: the language switcher and the theme switch (name tema, three options) sit in the bottom bar`, () => {
      expect(bottom()).toContain('<nav class="language-switcher"');
      expect(bottom()).toContain('class="theme-switch"');
      const inputs = footer().match(/<input\b[^>]*name="tema"[^>]*>/g) ?? [];
      expect(inputs.map((input) => input.match(/value="([^"]*)"/)[1])).toEqual([
        'device',
        'light',
        'dark',
      ]);
      expect(inputs.map((input) => /\schecked[\s=>/]/.test(input))).toEqual([true, false, false]);
      for (const label of f.theme) expect(footer()).toContain(`theme-opt-text">${label}</span>`);
    });

    it(`/${lang}/ bottom bar order (desktop reading order): credit left, centre block, then the switchers right`, () => {
      const order = [
        bottom().indexOf('@rubensedev'),
        bottom().indexOf('class="footer-legal"'),
        bottom().indexOf('language-switcher'),
        bottom().indexOf('theme-switch'),
      ];
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(order.every((index) => index >= 0)).toBe(true);
    });

    it(`/${lang}/ S1: the cut logo row closes the footer, the id and the pictogram filter kept`, () => {
      expect(footer(), `/${lang}/: id pie (the closing CTA exit phase reads it)`).toContain('id="pie"');
      expect(footer()).toContain('id="footer-name"');
      expect(footer()).toContain('class="footer-mark"');
      expect(footer()).toContain('id="tinta-opaca"');
      expect(footer()).toContain('CorporeVivo</p>');
      expect(footer().indexOf('class="footer-name-row"')).toBeGreaterThan(
        footer().indexOf('class="footer-bottom"'),
      );
    });

    it(`/${lang}/: nothing loads from Google Maps on the page (spec S3)`, () => {
      expect(pages[lang]).not.toMatch(/<iframe|maps\.googleapis\.com|google\.com\/maps/);
    });

    it(`/${lang}/: one footer, and no TidyCal URL before #16`, () => {
      expect(pages[lang].match(/<footer\b/g) ?? []).toHaveLength(1);
      expect(pages[lang]).not.toContain('tidycal');
    });
  }

  it('the es footer copy is the owner-approved text, verbatim', () => {
    expect(footerOf(pages.es)).toContain(`<p class="footer-legal">${FOOTER.es.copyright}</p>`);
    expect(footerOf(pages.es)).toContain('<p class="footer-legal-links">Aviso legal · Privacidad</p>');
  });
});

describe('footer on the root page too (spec S2)', () => {
  const root = readFileSync(join(DIST, 'index.html'), 'utf8');

  it('the root page renders the footer in es, with the switches and the logo row', () => {
    const footer = footerOf(root);
    expect(footer, 'root: the footer exists').not.toBe('');
    expect(footer).toContain('id="pie"');
    expect(footer).toContain('Reserva ahora');
    expect(footer.match(/<input\b[^>]*name="tema"[^>]*>/g) ?? []).toHaveLength(3);
    expect(footer).toContain('language-switcher');
    expect(footer).toContain('class="footer-name-row"');
  });

  it('the root page language switcher links to each language home, not to an empty href', () => {
    const footer = footerOf(root);
    expect(footerLinks(footer).filter((link) => ['Español', 'Euskara', 'English'].includes(link.text)).map((link) => link.href)).toEqual(['/es/', '/eu/', '/en/']);
  });

  it('the root page loads the footer styles and the footer logo reveal', () => {
    const hrefs = [...root.matchAll(/<link\b[^>]*>/g)]
      .map((m) => m[0])
      .filter((tag) => /rel="stylesheet"/.test(tag))
      .map((tag) => tag.match(/href="([^"]+)"/)[1]);
    expect(hrefs.length, 'root: stylesheets linked').toBeGreaterThan(0);
    const css = hrefs.map((href) => readFileSync(join(DIST, href), 'utf8')).join('\n');
    expect(css, 'root: the footer rules reach the root page').toContain('.footer-name-row');
    expect(css).toContain('.footer-bottom');
    expect(root).toContain('enhanceFooterName');
  });
});
// Footer round 2 (T3 of odd/tasks/footer-theme.md, owner L9): spec S11 tall
// screens, S12 Lucide theme icons, S13 the new email, S14 the booking button
// and S15 the white social marks, S10 the reveal runway.
describe('footer round 2 (T3, spec S10–S15 of odd/tasks/footer-theme.md)', () => {
  const SOCIAL_LABELS = ['Instagram', 'YouTube'];
  const EMAIL_NEW = 'jesus@corporevivo.com';

  for (const lang of LANGS) {
    const f = FOOTER[lang];
    const footer = () => footerOf(pages[lang]);
    const groups = () => footer().match(/<section class="footer-group"[\s\S]*?<\/section>/g) ?? [];

    it(`/${lang}/ S12: the footer theme switch is icon-only: Monitor, Sun, Moon, each icon aria-hidden, three radios named tema`, () => {
      const icons = footer().match(/<svg\b[^>]*data-icon="\w+"[^>]*>/g) ?? [];
      expect(icons.map((tag) => tag.match(/data-icon="(\w+)"/)[1]), `/${lang}/: icon order`).toEqual([
        'monitor',
        'sun',
        'moon',
      ]);
      for (const tag of icons) expect(tag, `/${lang}/: icon hidden from assistive tech`).toContain('aria-hidden="true"');
      const radios = footer().match(/<input\b[^>]*name="tema"[^>]*>/g) ?? [];
      expect(radios).toHaveLength(3);
      // Each option is named by its visually hidden text inside its label.
      const labels = footer().match(/<label\b[^>]*>[\s\S]*?<\/label>/g) ?? [];
      const themeLabels = labels.filter((l) => l.includes('name="tema"'));
      expect(themeLabels.map((l) => l.match(/theme-opt-text">([^<]*)<\/span>/)?.[1])).toEqual(f.theme);
      expect(footer(), `/${lang}/: the switch is marked icon-only`).toContain('data-variant="icons"');
    });

    it(`/${lang}/ S13: the email is ${EMAIL_NEW}, as mailto, and the old address is gone`, () => {
      expect(footer()).toContain(`<a href="mailto:${EMAIL_NEW}">${EMAIL_NEW}</a>`);
      expect(pages[lang]).not.toContain('hola@corporevivo.com');
      // Owner-supplied, so no longer a mock: the email leaves the mocks: key.
      expect(copyFile(lang, '11-contact').raw).toMatch(/^mocks: \[cta\.href\]$/m);
    });

    it(`/${lang}/ S14: Reserva ahora is the styled primary button, same placeholder target`, () => {
      expect(groups()[1], `/${lang}/: booking button in the Actúa group`).toContain(
        `<a class="footer-cta" href="/${lang}/" target="_blank" rel="noopener">${f.reservar}</a>`,
      );
    });

    it(`/${lang}/ S15: Instagram and YouTube are white icon links named by aria-label, marks aria-hidden`, () => {
      const social = groups()[2] ?? '';
      SOCIAL_LABELS.forEach((label, i) => {
        const href = [INSTAGRAM_URL, YOUTUBE_URL][i];
        expect(social, `/${lang}/: ${label} link`).toContain(
          `<a class="footer-social" href="${href}" target="_blank" rel="noopener" aria-label="${label}">`,
        );
      });
      const svgs = social.match(/<svg\b[^>]*>/g) ?? [];
      expect(svgs, `/${lang}/: one mark per link`).toHaveLength(2);
      for (const tag of svgs) expect(tag).toContain('aria-hidden="true"');
    });

  }

  describe('built CSS', () => {
    let css;
    beforeAll(() => {
      css = readdirSync(join(DIST, '_astro'))
        .filter((file) => file.endsWith('.css'))
        .map((file) => readFileSync(join(DIST, '_astro', file), 'utf8'))
        .join('\n');
    });

    const rule = (selector) => {
      const start = css.indexOf(`${selector}{`);
      return start === -1 ? '' : css.slice(start, css.indexOf('}', start));
    };

    it('S11: the footer fills at least the viewport height, with svh over the vh fallback', () => {
      const footerRule = rule('.footer');
      expect(footerRule, 'footer min-height in vh').toMatch(/min-height:100vh/);
      expect(css, 'footer min-height in svh, inside @supports over the vh fallback').toMatch(
        /@supports \(min-height:100svh\)\{\.footer\{min-height:100svh\}/,
      );
    });

    it('S10: the footer clips sideways without becoming a scroll container', () => {
      expect(rule('.footer'), 'overflow-x clip, not hidden').toMatch(/overflow-x:clip/);
      expect(rule('.footer')).not.toMatch(/overflow:hidden/);
    });

    it('L13 (owner): the logo row is in normal flow at the bottom, not sticky, and transparent', () => {
      expect(rule('.footer-name-row'), 'logo row is not sticky').not.toMatch(/position:sticky/);
      expect(rule('.footer-name-row')).not.toMatch(/bottom:0/);
      expect(rule('.footer-name-row'), 'no solid cover over the content').not.toMatch(/background-color/);
    });

    it('S14: the booking button uses the primary button colours', () => {
      const cta = rule('.footer-cta');
      expect(cta, 'footer-cta rule').not.toBe('');
      expect(cta).toMatch(/background-color:var\(--bi-primary\)/);
      expect(cta).toMatch(/color:var\(--bi-on-primary\)/);
    });

    it('S15: the social marks are white (--bi-on-ext-1) and lift on hover', () => {
      expect(rule('.footer-social')).toMatch(/color:var\(--bi-on-ext-1\)/);
      expect(css).toMatch(/\.footer-social:hover\{[^}]*translateY\(-2px\)/);
    });

    it('S19: the bottom bar is three columns (credit, centre block, switchers) and stacks centre, switchers, credit at 1024px and below', () => {
      expect(rule('.footer-bottom'), 'bottom bar is a grid').toMatch(/display:grid/);
      expect(rule('.footer-bottom'), 'three columns: credit, centre, switchers').toMatch(
        /grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/,
      );
      expect(css, 'the centre block leads the stack on tablet and phone').toMatch(/\.footer-centre\{order:1\}/);
      expect(css).toMatch(/\.footer-switches\{[^}]*order:2/);
      // Right column: the language switcher above the theme switch (S19 refinement).
      expect(rule('.footer-switches'), 'switchers stacked, right-aligned').toMatch(
        /flex-direction:column[^}]*align-items:flex-end|align-items:flex-end[^}]*flex-direction:column/,
      );
      expect(css).toMatch(/\.footer-credit\{[^}]*order:3/);
    });

    it('S12: the theme radios stay in the DOM, visually hidden, and the selected icon shows a primary ring', () => {
      expect(css).toMatch(/\.theme-opt:has\(input:checked\)\{[^}]*var\(--bi-primary\)/);
      expect(css, 'the radios stay in the DOM, visually hidden').toMatch(/\.theme-opt input\{[^}]*opacity:0/);
    });
  });
});

// Hero subtitle (owner request, spec S8): the short "space" line replaces
// the long first subtitle in every language; eu stays a draft pending
// native review (its file keeps review: pending-native).
describe('hero subtitle, short space line (spec S8)', () => {
  const SUBTITLES = {
    es: 'Un espacio donde el movimiento, la fuerza y la conciencia se unen para que te muevas mejor.',
    en: 'A space where movement, strength and awareness come together to help you move better.',
    eu: 'Mugimendua, indarra eta kontzientzia elkartzen diren espazioa, hobeto mugi zaitezen.',
  };

  it('01-hero.md carries the exact subtitle string', () => {
    for (const lang of LANGS) {
      expect(copyFile(lang, '01-hero').subtitle).toBe(SUBTITLES[lang]);
    }
  });

  it('the hero renders the subtitle as its lead', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).toContain(`<p class="lead">${SUBTITLES[lang]}</p>`);
    }
  });

  it('subtitle is not a mock value (not listed in the mocks: key)', () => {
    for (const lang of LANGS) {
      const mocks = copyFile(lang, '01-hero').raw.match(/^mocks:\s*(.*)$/m)?.[1] ?? '';
      expect(mocks).not.toContain('subtitle');
    }
  });
});

// Who it is for closing line (owner request, spec S9 of
// odd/tasks/landing-header-hero.md, 2026-12-14): the closing body paragraph
// is retired from the copy drafts and the closing-line slot under the rule
// shows the not_for text — exactly once per section, in every language.
describe('who-it-is-for closing line is the not_for text (spec S9)', () => {
  const NOT_FOR = {
    es: 'Si buscas un plan idéntico para todo el mundo y resultados que solo se midan en pesos y repeticiones, este no es tu sitio.',
    eu: 'Denontzat berdina den plan bat eta pisuetan eta errepikapenetan neurtzen diren emaitzak bilatzen badituzu, hau ez da zure lekua.',
    en: 'If you are looking for an identical plan for everyone, with results measured only in weights and repetitions, this is not your place.',
  };
  const REMOVED = {
    es: 'cada proceso se construye desde tu punto de partida y a tu ritmo',
    eu: 'prozesu bakoitza zure abiapuntutik eta zure erritmoan eraikitzen da',
    en: 'every process is built from your starting point and at your own pace',
  };

  it('the copy draft no longer carries the removed closing paragraph', () => {
    for (const lang of LANGS) {
      const who = copyFile(lang, '02-who-it-is-for');
      expect(who.raw, `/${lang}: the removed paragraph is out of the copy draft`).not.toContain(
        REMOVED[lang],
      );
    }
  });

  // Owner, 2026-12-15: "Remove this copy" — the second prose paragraph.
  const REMOVED_PROSE = {
    es: 'Aquí cada persona tiene una historia',
    eu: 'Hemen pertsona bakoitzak bere historia',
    en: 'Here, every person has their own story',
  };

  it('the "every person has a story" paragraph is gone from copy and page', () => {
    for (const lang of LANGS) {
      const who = copyFile(lang, '02-who-it-is-for');
      expect(who.raw, `/${lang}: paragraph out of the copy draft`).not.toContain(REMOVED_PROSE[lang]);
      expect(pages[lang], `/${lang}: paragraph out of the page`).not.toContain(REMOVED_PROSE[lang]);
    }
  });

  it('the closing-line slot shows the not_for text and nothing else', () => {
    for (const lang of LANGS) {
      const block = pages[lang].match(/<div class="not-for">[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(block, `/${lang}: the closing-line slot renders`).toContain(
        `<p class="small">${NOT_FOR[lang]}</p>`,
      );
      expect(block, `/${lang}: the slot holds exactly one small line`).toMatch(
        /^<div class="not-for">\s*<p class="small">[^<]*<\/p>\s*<\/div>$/,
      );
      expect(block, `/${lang}: the removed paragraph is not in the closing slot`).not.toContain(
        REMOVED[lang],
      );
    }
  });

  it('the not_for text appears exactly once on the page', () => {
    for (const lang of LANGS) {
      const count = pages[lang].split(NOT_FOR[lang]).length - 1;
      expect(count, `/${lang}: not_for renders exactly once`).toBe(1);
    }
  });

  it('the removed paragraph is not rendered anywhere on the page', () => {
    for (const lang of LANGS) {
      expect(pages[lang], `/${lang}: the removed paragraph is absent`).not.toContain(
        REMOVED[lang],
      );
    }
  });
});

// Approach section (spec S10 of odd/tasks/landing-header-hero.md, owner
// request 2026-12-14: "Do the same for the next section"): the right column
// is a vertical timeline with the artboard's five steps, each one a «01 /
// numeral, an h3 title and a description; Spanish is verbatim from the
// artboard (design/landing/02-bloques-limpios.html, enfoque path). The eu
// and en strings are drafts; eu keeps review: pending-native.
describe('approach timeline, five steps from the artboard (spec S10)', () => {
  const ES_HEADING = 'Tu proceso empieza por conocerte';
  const ES_SUBTITLE =
    'No hay dos cuerpos iguales. Tampoco debería haber dos procesos iguales.';
  const ES_BODY =
    'En CorporeVivo no empezamos con una rutina estándar. Primero escucho, observo y comprendo tu punto de partida para proponerte un trabajo adaptado a tus necesidades y objetivos.';
  const STEPS = {
    es: [
      [
        'Escucho tu historia',
        'Una entrevista personal para conocer tu situación actual, tus necesidades, tus antecedentes y aquello que quieres conseguir.',
      ],
      [
        'Comprendo tu cuerpo',
        'Realizamos una exploración individual de tu movilidad, postura y capacidades de movimiento. Utilizamos herramientas específicas, como K-Stretch cuando está indicado.',
      ],
      [
        'Diseño tu propuesta',
        'Identifico tus prioridades y selecciono las herramientas de trabajo más adecuadas para ti. Te explico cómo podemos avanzar y por qué.',
      ],
      [
        'Trabajamos progresivamente',
        'Comienzas un proceso adaptado a tu punto de partida, mediante sesiones individuales o grupos reducidos, con acompañamiento cercano.',
      ],
      [
        'Evaluamos tu evolución',
        'Revisamos tus avances, ajustamos el trabajo y desarrollamos progresivamente tu capacidad, confianza y autonomía.',
      ],
    ],
    eu: [
      [
        'Zure historia entzuten dut',
        'Elkarrizketa pertsonal bat zure uneko egoera, beharrak, aurrekariak eta lortu nahi duzun guztia ezagutzeko.',
      ],
      [
        'Zure gorputza ulertzen dut',
        'Zure mugikortasuna, jarrera eta mugimendu-gaitasunak banaka arakatzen ditugu. Tresna espezifikoak erabiltzen ditugu, adibidez K-Stretch adierazita dagoenean.',
      ],
      [
        'Zure proposamena diseinatzen dut',
        'Zure lehentasunak identifikatzen ditut eta zuretzako egokienak diren lan-tresnak aukeratzen ditut. Nola aurrera egin dezakegun eta zergatik azaltzen dizut.',
      ],
      [
        'Progresiboki lantzen dugu',
        'Zure abiapuntuari egokitutako prozesua hasten duzu, saio indibidualen edo talde txikien bidez, hurbileko laguntzarekin.',
      ],
      [
        'Zure eboluzioa ebaluatzen dugu',
        'Zure aurrerapenak aztertzen ditugu, lana doitzen dugu eta zure gaitasuna, konfiantza eta autonomia pixkanaka garatzen ditugu.',
      ],
    ],
    en: [
      [
        'I listen to your story',
        'A personal interview to learn about your current situation, your needs, your background and what you want to achieve.',
      ],
      [
        'I get to know your body',
        'We carry out an individual exploration of your mobility, posture and movement capabilities. We use specific tools, such as K-Stretch when indicated.',
      ],
      [
        'I design your proposal',
        'I identify your priorities and select the working tools that suit you best. I explain how we can progress and why.',
      ],
      [
        'We work progressively',
        'You start a process adapted to your starting point, through individual sessions or small groups, with close guidance.',
      ],
      [
        'We evaluate your progress',
        'We review your progress, adjust the work and progressively build your capability, confidence and autonomy.',
      ],
    ],
  };

  function stepsList(html) {
    return html.match(/<ol class="steps"[\s\S]*?<\/ol>/)?.[0] ?? '';
  }

  function stepItems(block) {
    return block.match(/<li class="step">[\s\S]*?<\/li>/g) ?? [];
  }

  it('every language renders five steps, each with numeral, h3 title and description', () => {
    for (const lang of LANGS) {
      const items = stepItems(stepsList(pages[lang]));
      expect(items, `/${lang}: five steps render`).toHaveLength(5);
      STEPS[lang].forEach(([title, description], i) => {
        const num = String(i + 1).padStart(2, '0');
        expect(items[i], `/${lang}: step ${num} numeral renders`).toContain(
          `<span class="idx">${num} /</span>`,
        );
        expect(items[i], `/${lang}: step ${num} h3 title renders`).toContain(
          `<h3>${title}</h3>`,
        );
        expect(items[i], `/${lang}: step ${num} description renders`).toContain(
          `<p>${description}</p>`,
        );
      });
    }
  });

  it('/es/ carries the artboard copy verbatim: heading, subtitle and body paragraph', () => {
    const section = pages.es.match(/<section id="enfoque"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(section).toContain(`<h2 id="approach-title">${ES_HEADING}</h2>`);
    expect(section).toContain(`<p class="lead approach-lead">${ES_SUBTITLE}</p>`);
    expect(section).toContain(`<p>${ES_BODY}</p>`);
  });

  // Owner, 2026-12-15: "Also the cta is not that, take what is from artboard"
  // — the artboard closes the steps with the text link «Conoce el método →»,
  // not the booking button. Like the nav links (S3) it points to the
  // language home until the method page exists.
  const METHOD_LINK = {
    es: 'Conoce el método →',
    eu: 'Ezagutu metodoa →',
    en: 'Discover the method →',
  };

  it('the steps close with the artboard text link, not the booking button', () => {
    for (const lang of LANGS) {
      const block =
        pages[lang].match(/<div class="approach-steps">[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(block, `/${lang}: no booking button in the steps`).not.toContain('btn-primary');
      const link = block.match(/<p class="steps-cta"><a([^>]*)>([^<]*)<\/a><\/p>/);
      expect(link, `/${lang}: the steps link renders`).toBeTruthy();
      expect(link[2]).toBe(METHOD_LINK[lang]);
      expect(link[1]).toContain(`href="${LANGUAGE_PATHS[lang]}"`);
      expect(link[1]).not.toContain('target=');
    }
  });
});

// Header over the hero (spec S7): transparent bar, one-ink light logo and
// light links while the hero crosses the bar. The header's inline script
// ships inside the header element, before the hero markup — a call at
// parse time sees no #hero and the bar would stay opaque for ever
// (the owner's white-bar screenshot); the read must wait for the DOM.
describe('header over the hero (spec S7)', () => {
  it('the header script reads the hero only after the DOM is complete', () => {
    for (const lang of LANGS) {
      const script = pages[lang].match(
        /<script>[\s\S]*?IntersectionObserver[\s\S]*?<\/script>/,
      )?.[0];
      expect(script, '/lang: the header behaviour script ships').toBeTruthy();
      expect(script, '/lang: hero detection waits for the DOM').toContain(
        'DOMContentLoaded',
      );
    }
  });

  // Hero photo (owner decision, 2026-12-14, superseding "keep the licensed
  // stock photo"): the artboard's own reference photo, a third-party
  // unlicensed image for the test build only — it must be replaced before
  // any public launch.
  it('the hero bg photo is the artboard reference photo, full-bleed behind the bar', () => {
    for (const lang of LANGS) {
      const hero = pages[lang].match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
      expect(hero, '/lang: the hero carries the artboard reference photo').toContain(
        'mock-hero-reference',
      );
      expect(hero).not.toContain('provisional-hero-adults-studio-stretch');
    }
  });
});

describe('booking CTA is a home-link placeholder, new tab (spec S4)', () => {
  for (const lang of LANGS) {
    it(`on /${lang}/ the hero CTA links to the language home, target=_blank, rel=noopener`, () => {
      const hero = copyFile(lang, '01-hero');
      expect(hero.ctaHref, 'the copy keeps the placeholder href').toBe(LANGUAGE_PATHS[lang]);

      const cta = pages[lang].match(
        new RegExp(`<a\\b([^>]*)>[^<]*${hero.ctaLabel}`),
      )?.[1];
      expect(cta, 'the hero renders the booking CTA').toBeTruthy();
      expect(cta).toContain(`href="${LANGUAGE_PATHS[lang]}"`);
      expect(cta).toContain('target="_blank"');
      expect(cta).toContain('rel="noopener"');
      expect(cta).not.toContain(TIDYCAL);
    });
  }

  it('no built link points at the TidyCal URL before #16 exists', () => {
    for (const lang of LANGS) {
      expect(pages[lang]).not.toContain(TIDYCAL);
    }
  });
});

// Issue #9 (spec S8 of odd/tasks/footer-theme.md): light, dark and automatic
// theme. The artboard's dark roles (design/landing/02-bloques-limpios.html)
// ship in tokens.css and site.css; the three-way switch sits in the mobile
// menu (name "tema-menu"); a head script applies the remembered choice
// before first paint. The footer copy of the switch is T2's (#38).
const THEME_LABELS = {
  es: { group: 'Tema', device: 'Automático', light: 'Claro', dark: 'Oscuro' },
  eu: { group: 'Gaia', device: 'Automatikoa', light: 'Argia', dark: 'Iluna' },
  en: { group: 'Theme', device: 'Automatic', light: 'Light', dark: 'Dark' },
};

function menuOf(html) {
  return html.match(/<nav id="mobile-menu"[\s\S]*?<\/nav>/)?.[0] ?? '';
}

function builtCss() {
  return readdirSync(DIST, { recursive: true })
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(DIST, f), 'utf8'))
    .join('\n');
}

describe('theme switch in the mobile menu (issue #9, spec S8)', () => {
  for (const lang of LANGS) {
    it(`/${lang}/: the mobile menu offers Automático, Claro and Oscuro in that order, Automático checked`, () => {
      const panel = menuOf(pages[lang]);
      const labels = THEME_LABELS[lang];
      expect(panel, `/${lang}/: theme group label`).toContain(`<span class="theme-switch-label"`);
      expect(panel).toContain(`>${labels.group}</span>`);
      const inputs = panel.match(/<input\b[^>]*name="tema-menu"[^>]*>/g) ?? [];
      expect(inputs.map((input) => input.match(/value="([^"]*)"/)[1])).toEqual([
        'device',
        'light',
        'dark',
      ]);
      expect(inputs.map((input) => /\schecked[\s=>/]/.test(input))).toEqual([true, false, false]);
      expect(panel).toContain(`theme-opt-text">${labels.device}</span>`);
      expect(panel).toContain(`theme-opt-text">${labels.light}</span>`);
      expect(panel).toContain(`theme-opt-text">${labels.dark}</span>`);
      // Mobile menu: icon + visible label (T3, S12): the three icons ship here too.
      expect(panel.match(/data-icon="(\w+)"/g)).toEqual(['data-icon="monitor"', 'data-icon="sun"', 'data-icon="moon"']);
    });
  }
});

describe('dark theme roles (issue #9, spec S8)', () => {
  it('automatic mode: the device dark preference applies the dark roles unless the visitor chose light', () => {
    const css = builtCss();
    expect(css, 'built CSS has a prefers-color-scheme: dark rule').toMatch(
      /prefers-color-scheme:\s*dark[\s\S]{0,60}?:root:not\(\[data-theme=["']?light["']?\]\)/,
    );
    expect(css, 'the device rule leaves out a light choice made in the page').toMatch(
      /:not\(:has\(input\[name=["']?tema["']?\]\[value=["']?light["']?\]:checked\)\)/,
    );
  });

  it('explicit choice: [data-theme="dark"] and the no-script :has rule carry the dark roles', () => {
    const css = builtCss();
    expect(css).toMatch(/\[data-theme=["']?dark["']?\]\s*\{/);
    expect(css).toMatch(/html:has\(input\[name=["']?tema["']?\]\[value=["']?dark["']?\]:checked\)/);
  });

  it('the artboard role aliases are set in the light root and in all three dark contexts', () => {
    const css = builtCss();
    // The declaration block of every rule whose selector matches `test`.
    const blocks = (test) =>
      [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
        .filter(([, selector]) => test(selector))
        .map(([, , body]) => body);
    const explicitDark = blocks((s) => /\[data-theme="?dark"?\]/.test(s));
    const noScriptDark = blocks((s) => /html:has\(input\[name="?tema"?\]\[value="?dark"?\]:checked\)/.test(s));
    const deviceDark = blocks((s) => /:root:not\(\[data-theme="?light"?\]\)/.test(s));
    const lightRoot = blocks((s) => s.trim() === ':root');
    const contexts = { ':root': lightRoot, '[data-theme=dark]': explicitDark, 'the :has rule': noScriptDark, 'the device rule': deviceDark };
    for (const alias of [
      '--accent-ink',
      '--note-ink',
      '--photo-btn-ink',
      '--cierre-tinta',
      '--logo-light-ink',
      '--logo-colour',
    ]) {
      for (const [name, bodies] of Object.entries(contexts)) {
        expect(
          bodies.some((body) => body.includes(`${alias}:`)),
          `${alias} is set in ${name}`,
        ).toBe(true);
      }
    }
  });

  it('the header bar swaps its logo through the role tokens, and the artboard rules consume the aliases', () => {
    const css = builtCss();
    expect(css).toMatch(/display:\s*var\(--logo-light-ink\)/);
    expect(css).toMatch(/display:\s*var\(--logo-colour\)/);
    expect(css).toMatch(/color:\s*var\(--note-ink\)/);
    expect(css).toMatch(/color:\s*var\(--accent-ink\)/);
  });

  it('the footer background stays the theme-independent brand ink', () => {
    expect(builtCss()).toMatch(/\.footer\{background:var\(--bi-neutral-950\)/);
  });
});

describe('theme head script (issue #9, spec S8)', () => {
  it('every page applies the remembered theme from its <head>, before the first paint', () => {
    for (const file of [...LANGS.map((lang) => join(lang, 'index.html')), 'index.html']) {
      const html = readFileSync(join(DIST, file), 'utf8');
      const head = html.slice(0, html.indexOf('</head>'));
      expect(head, `${file} applies the stored theme in <head>`).toContain('applyStoredTheme');
      expect(head, `${file} reads the corporevivo:theme key`).toContain('corporevivo:theme');
    }
  });
});

// Owner, 2026-12-15: clicking the logo goes to the hero, which is the page
// top: the logo links to #top, the hero section carries id="top", and the
// page scrolls smoothly (reduced motion turns that off in site.css).
describe('logo returns to the top (owner request)', () => {
  it('the logo links to #top and the hero section is the #top target', () => {
    for (const lang of LANGS) {
      const logo = pages[lang].match(/<a class="site-logo"[^>]*>/)?.[0] ?? '';
      expect(logo, `/${lang}: the logo links to #top`).toContain('href="#top"');
      expect(pages[lang], `/${lang}: exactly one #top target`).toMatch(
        /<section class="hero" id="top"/,
      );
      expect(pages[lang].match(/id="top"/g) ?? [], `/${lang}: one id="top"`).toHaveLength(1);
    }
  });

  it('the page scrolls smoothly by default', () => {
    const css = readdirSync(DIST, { recursive: true })
      .filter((f) => String(f).endsWith('.css'))
      .map((f) => readFileSync(join(DIST, f), 'utf8'))
      .join('\n');
    expect(css).toMatch(/html\{[^}]*scroll-behavior:smooth/);
  });
});

// Services section «Un enfoque diferente del movimiento» (#13, spec S2 of
// odd/tasks/home-sections.md): intro and five photo cards (Ground,
// Functional+ (PNM), trabajo restaurativo y postural, K-Stretch and the
// booking card «Valoración inicial», owner decision L3), Spanish
// verbatim from the artboard (design/landing/02-bloques-limpios.html,
// #servicios). Card content (name, blurb, link label, photo and alt) comes
// from the `sessions` data file (src/content/sessions.yaml), each item
// holding es, eu and en side by side, so changing a service text is a
// content-only change. eu and en are drafts (the eu strings carry the
// pending-native marker in the data file).
const SERVICES = {
  es: {
    heading: 'Un enfoque diferente del movimiento',
    intro:
      'Propuestas distintas que se complementan y comparten una misma filosofía: el movimiento como herramienta de conocimiento, desarrollo y cuidado personal.',
    cards: [
      ['Ground', 'Suelo y peso corporal para explorar patrones básicos de movimiento: movilidad, coordinación, estabilidad y fuerza.', 'Ver Ground', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Fuerza y capacidades físicas desde la Programación Neuromotriz, con kettlebells, clubbells y el propio peso corporal.', 'Ver Functional+', 'provisional-session-kettlebells-pair'],
      ['Trabajo restaurativo y postural', 'Un espacio para bajar el ritmo, atender la respiración y reorganizar el cuerpo con calma.', 'Ver trabajo restaurativo', 'provisional-contact-breathing'],
      ['K-Stretch', 'Trabajo de las cadenas musculares en posiciones específicas, para una mayor conciencia corporal y un trabajo postural adaptado.', 'Ver K-Stretch', 'provisional-session-stretching-mat'],
      ['Valoración inicial', 'El primer paso: conversar, conocer tu historia y explorar tu punto de partida.', 'Reserva tu valoración inicial', 'provisional-session-one-to-one-assessment'],
    ],
  },
  eu: {
    heading: 'Mugimenduaren ikuspegi desberdina',
    intro:
      'Elkar osatzen duten praktikak, filosofia berarekin: mugimendua ezagutzeko, garatzeko eta zaintzeko tresna gisa.',
    cards: [
      ['Ground', 'Lurra eta gorputz-pisuak oinarritzat hartuta mugimendu-eredu basikoak lantzea: mugikortasuna, koordinazioa, egonkortasuna eta indarra.', 'Ground ikusi', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Programazio Neuromotorrean oinarritutako indarra eta gaitasun fisikoak, kettlebell, clubbell eta gorputz-pisuarekin.', 'Functional+ (PNM) ikusi', 'provisional-session-kettlebells-pair'],
      ['Lan restauratibo eta posturala', 'Doadiago egoteko espazioa: arreta, arnasketa eta gorputza lasaitasunez berrantolatzea.', 'Lan restauratiboa ikusi', 'provisional-contact-breathing'],
      ['K-Stretch', 'Kate muskularrak posizio espezifikoen bidez lantzea, gorputz-kontzientzia handiagoa lortzeko eta lan posturala egokituz.', 'K-Stretch ikusi', 'provisional-session-stretching-mat'],
      ['Hasierako ebaluazioa', 'Lehen urratsa: hitz egin, zure historia ezagutu eta zure abiapuntua aztertzea.', 'Erreserbatu hasierako ebaluazioa', 'provisional-session-one-to-one-assessment'],
    ],
  },
  en: {
    heading: 'A different approach to movement',
    intro:
      'Different practices that complement each other and share one philosophy: movement as a tool for knowing, developing and caring for yourself.',
    cards: [
      ['Ground', 'Floor and bodyweight work to explore basic movement patterns: mobility, coordination, stability and strength.', 'See Ground', 'provisional-hero-adults-studio-stretch'],
      ['Functional+ (PNM)', 'Strength and physical abilities built on Neuromotor Programming, using kettlebells, clubbells and your own bodyweight.', 'See Functional+ (PNM)', 'provisional-session-kettlebells-pair'],
      ['Restorative and postural work', 'A space to slow down, pay attention to breathing and reorganise the body with calm.', 'See restorative work', 'provisional-contact-breathing'],
      ['K-Stretch', 'Work on the muscular chains through specific positions, for greater body awareness and adapted postural work.', 'See K-Stretch', 'provisional-session-stretching-mat'],
      ['Initial assessment', 'The first step: talk, get to know your story and explore your starting point.', 'Book your initial assessment', 'provisional-session-one-to-one-assessment'],
    ],
  },
};

function servicesSection(html) {
  return html.match(/<section id="[^"]*" data-services[\s\S]*?<\/section>/)?.[0] ?? '';
}

function servicesCards(block) {
  return block.match(/<a class="svc-card"[\s\S]*?<\/a>/g) ?? [];
}

describe('services section «Un enfoque diferente del movimiento» (spec S2)', () => {
  it('every language renders the section after the approach section, at its own anchor', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const copy = copyFile(lang, '04-sessions');
      const approachAnchor = copyFile(lang, '03-approach').anchor;
      const section = servicesSection(html);
      expect(section, `/${lang}: the services section renders`).not.toBe('');
      expect(section, `/${lang}: the section id comes from the copy anchor`).toContain(
        `<section id="${copy.anchor}" data-services`,
      );
      // Placed after the approach section (the next home section of the
      // artboard; the sections of #14–#15 follow it later).
      expect(
        html.indexOf('data-services'),
        `/${lang}: the services section follows the approach section`,
      ).toBeGreaterThan(html.indexOf(`id="${approachAnchor}"`));
    }
  });

  it('every language renders the artboard heading and its intro as the section lead', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="services-title">${SERVICES[lang].heading}</h2>`,
      );
      expect(section, `/${lang}: the intro renders as the lead`).toContain(
        `<p class="lead services-lead">${SERVICES[lang].intro}</p>`,
      );
    }
  });

  it('every language renders exactly five cards, each with name, blurb, link label and photo, in the artboard order', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards, `/${lang}: five cards render`).toHaveLength(5);
      SERVICES[lang].cards.forEach(([name, blurb, label, photo], i) => {
        expect(cards[i], `/${lang}: card ${i + 1} shows the service name`).toContain(
          `<span class="svc-name">${name}</span>`,
        );
        expect(cards[i], `/${lang}: card ${i + 1} shows the blurb`).toContain(blurb);
        expect(cards[i], `/${lang}: card ${i + 1} shows the link label`).toContain(
          `<span class="svc-btn">${label}</span>`,
        );
        expect(cards[i], `/${lang}: card ${i + 1} shows the artboard photo`).toContain(photo);
      });
    }
  });

  it('/es/ carries the artboard copy verbatim: heading, intro, card names and blurbs', () => {
    const section = servicesSection(pages.es);
    expect(section).toContain(`<h2 id="services-title">${SERVICES.es.heading}</h2>`);
    expect(section).toContain(SERVICES.es.intro);
    for (const [name, blurb] of SERVICES.es.cards) {
      expect(section).toContain(`<span class="svc-name">${name}</span>`);
      expect(section).toContain(blurb);
    }
  });

  it('the four service cards link to the current language home, same tab (spec S5 placeholder)', () => {
    for (const lang of LANGS) {
      const cards = servicesCards(servicesSection(pages[lang]));
      expect(cards.length, `/${lang}: cards render`).toBe(5);
      // The four service placeholders open in the same tab; the fifth card
      // (the booking action) has its own new-tab test below.
      for (const card of cards.slice(0, 4)) {
        expect(card, `/${lang}: card links to the language home`).toContain(
          `href="/${lang}/"`,
        );
        expect(card, `/${lang}: the placeholder opens in the same tab`).not.toContain(
          'target=',
        );
      }
    }
  });

  it('the fifth card is the booking action: language home in a new tab with rel noopener and no TidyCal (spec S5)', () => {
    for (const lang of LANGS) {
      const fifth = servicesCards(servicesSection(pages[lang]))[4];
      expect(fifth, `/${lang}: the booking card renders`).toBeTruthy();
      expect(fifth, `/${lang}: the booking card links to the language home`).toContain(
        `href="/${lang}/"`,
      );
      expect(fifth, `/${lang}: the booking card opens a new tab`).toContain('target="_blank"');
      expect(fifth, `/${lang}: the booking card is rel noopener`).toContain('rel="noopener"');
      expect(fifth, `/${lang}: no TidyCal URL before #16`).not.toContain(TIDYCAL);
    }
  });

  it('the card links are marked as placeholders for the Servicios page in a code comment', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: placeholder comment ships`).toContain('spec S5');
      expect(section, `/${lang}: the comment names the missing page`).toContain('Servicios page');
    }
  });

  it('the section ships no «Foto provisional» chip or design annotation', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      expect(section, `/${lang}: no provisional chip`).not.toContain('Foto provisional');
      expect(section, `/${lang}: no provisional chip span`).not.toContain('class="provisional"');
    }
  });

  it('card content comes from the sessions data file, languages side by side', () => {
    const raw = readFileSync(join('src', 'content', 'sessions.yaml'), 'utf8');
    expect(raw.match(/^- id:/gm), 'five session items').toHaveLength(5);
    for (const lang of LANGS) {
      for (const [name, blurb] of SERVICES[lang].cards) {
        expect(raw, `sessions.yaml: ${lang} card name ${name}`).toContain(`"${name}"`);
        expect(raw, `sessions.yaml: ${lang} blurb of ${name}`).toContain(blurb);
      }
    }
  });
});

// Testimonials section «Casos de éxito» (#14, spec S3 of
// odd/tasks/home-sections.md): a mosaic of written testimonials (quote,
// first name, age and context) and the link «Ver más testimonios en el
// canal →», from the chosen artboard design/landing/02-bloques-limpios.html
// (#testimonios). The es strings below are verbatim from the artboard's
// mosaic; eu and en are drafts. The quotes come from the `testimonials`
// data file (src/content/testimonials.yaml), each item holding es, eu and
// en side by side, so adding a testimonial is a content-only change. No
// video embed ships (#33): the
// artboard's three 9:16 video slots keep their provisional stills only.
const TESTIMONIALS = {
  es: {
    heading: 'Casos de éxito',
    intro: 'Historias reales, con el permiso de quien las cuenta.',
    cta: 'Ver más testimonios en el canal →',
    cards: [
      ['Después de muchos años sin hacer nada pensaba que ya era tarde para empezar. En la valoración me sentí escuchada y sin ningún juicio.', 'Miren G., 52 años, vuelve al ejercicio después de años'],
      ['Llegué con miedo a la rodilla y a estropear algo. Aquí cada ejercicio tiene su explicación y se adapta a cómo estoy cada día.', 'Jon A., 46 años, molestias de rodilla'],
      ['Jubilada, con ganas de cuidarme y de seguir activa. Me encanta el grupo pequeño y la calma con la que se trabaja. Sigo subiendo escaleras sin pensar y bailando en las bodas, pero mejor acompañada.', 'Ainhoa L., 68 años, jubilada activa'],
      ['Ya no me levanto rígido cada mañana.', 'Iker B., 39 años, rigidez matinal'],
      ['En el gimnasio me sentía un número. Aquí voy a mi ritmo y noto los avances semana a semana.', 'Maialen F., 44 años, dejaba el gimnasio cada mes'],
      ['Entiendo por fin por qué me dolía la espalda: trabajo sentado y nunca había aprendido a moverme.', 'Pello A., 58 años, trabajo de oficina'],
      ['Entreno fuerza desde hace años, pero aquí entendí mi cadera y mi respiración; mis sesiones han mejorado.', 'Nerea T., 31 años, ya entrenaba en el gimnasio'],
      ['Con miedo a lesionarme llevaba dos años sin hacer apenas ejercicio. La valoración inicial me dio un punto de partida realista y, por primera vez, un plan que puedo sostener.', 'Unai S., 35 años, vuelta tras una lesión'],
      ['Con 71 años he recuperado el movimiento del hombro y la confianza para volver a nadar. Nadie me apura y cada sesión se adapta a cómo amanezco.', 'José Mari R., 71 años, jubilado'],
      ['Me costaba bajar al suelo y levantarme, y había dejado de intentarlo. Ahora trabajo en el suelo cada semana, con calma y sin prisa, y he vuelto a jugar con mi nieta en el parque sin miedo a quedarme atrapada en el suelo. Nunca me he sentido un caso raro ni un número: cada ejercicio se explica, se entiende para qué sirve y se adapta a cómo amanezco ese día.', 'Carmen M., 66 años, rigidez generalizada'],
    ],
  },
  eu: {
    heading: 'Arrakasta kasuak',
    intro: 'Benetako istorioak, haiek kontatzen dutenen baimenarekin.',
    cta: 'Kanalean testigantza gehiago ikusi →',
    cards: [
      ['Urte askotan ezer egin gabe ibili ondoren, beranduegia zela uste nuen hasitzako. Ebaluazioan entzuna sentitu nuen, epairik gabe.', 'Miren G., 52 urte, urte askoren ondoren ariketara itzulia'],
      ['Belaunaren beldurrez eta zerbait apurtzearen beldurrez heldu nintzen. Hemen ariketa bakoitzak bere azalpena du eta egunero nola nagoenaren arabera egokitzen da.', 'Jon A., 46 urte, belauneko deserosotasunak'],
      ['Pensionatua, neure burua zaintzea eta aktibo jarraitzea gustoko ditut. Talde txikia eta lan egiteko lasaitasuna maite ditut. Eskailerak pentsatu gabe igotzen jarraitzen dut eta ezteietan dantzatzen, baina hobeki lagundurik.', 'Ainhoa L., 68 urte, pensionatu aktiboa'],
      ['Ez dut goeroetan zurrun jaikitzen.', 'Iker B., 39 urte, goizeko zurruntasuna'],
      ['Gimnasian zenbaki bat sentitzen nintzen. Hemen nire erritmoan noa eta aurrerapena nabaritzen dut astero.', 'Maialen F., 44 urte, gimnasioa uzten zuen hilero'],
      ['Azkenik ulertzen dut zergatik min egiten zidan bizkarrak: eserita lan egiten dut eta inoiz ez nuen mugitzen ikasi.', 'Pello A., 58 urte, bulegoko lana'],
      ['Indarra urteetan entrenatu dut, baina hemen nire aldaka eta arnasketa ulertu ditut; nire saioak hobetu egin dira.', 'Nerea T., 31 urte, gimnasioan entrenatzen zen dagoeneko'],
      ['Lesioaren beldurrez, ia ezer egin gabe ibili nintzen bi urtez. Hasierako ebaluazioak abiapuntu errealista eman dit eta, lehenengo aldiz, mantendu ditudan plan bat.', 'Unai S., 35 urte, lesio baten ondoren itzulia'],
      ['71 urterekin sorbaldaren mugimendua berreskuratu dut eta igeri egiteko konfiantza. Inork ez dit azkartzen eta saio bakoitza nola esnatzen nuenean egokitzen da.', 'José Mari R., 71 urte, pensionatua'],
      ['Lurrera jaistea eta igotzea kostatzen zitzaidan, eta saiatzeari utzi nion. Orain astero lurrean lantzen dut, lasai eta presarik gabe, eta berriro jolasten dut nire bilobarekin parkean, lurrean harrapatuta geratzeko beldurrik gabe. Inoiz ez dut kasu bitxi edo zenbaki bat sentitu: ariketa bakoitza azaltzen da, zergatik den ulertzen da eta egunero nola esnatzen nuenean egokitzen da.', 'Carmen M., 66 urte, zurruntasun orokorra'],
    ],
  },
  en: {
    heading: 'Success stories',
    intro: 'Real stories, shared with the permission of the people behind them.',
    cta: 'More testimonials on the channel →',
    cards: [
      ['After many years without exercising, I thought it was too late to start. At the assessment I felt listened to, with no judgement at all.', 'Miren G., 52, back to exercise after years'],
      ['I came afraid for my knee and afraid of breaking something. Here every exercise has its explanation and is adapted to how I am each day.', 'Jon A., 46, knee discomfort'],
      ['Retired, keen to take care of myself and stay active. I love the small group and the calm pace of the work. I still climb the stairs without thinking and dance at weddings — but better accompanied now.', 'Ainhoa L., 68, active retiree'],
      ['I no longer wake up stiff every morning.', 'Iker B., 39, morning stiffness'],
      ['At the gym I felt like a number. Here I go at my own pace and notice the progress week by week.', 'Maialen F., 44, left the gym every month'],
      ['I finally understand why my back hurt: I work sitting down and had never learned to move.', 'Pello A., 58, office work'],
      ['I had trained strength for years, but here I understood my hip and my breathing; my sessions have improved.', 'Nerea T., 31, already trained at the gym'],
      ['Afraid of getting injured, I had barely exercised for two years. The initial assessment gave me a realistic starting point and, for the first time, a plan I can sustain.', 'Unai S., 35, back after an injury'],
      ['At 71 I have recovered the movement of my shoulder and the confidence to swim again. Nobody rushes me and each session adapts to how I wake up.', 'José Mari R., 71, retired'],
      ['Getting down to the floor and back up was hard, and I had stopped trying. Now I work on the floor every week, calmly and without hurry, and I play with my granddaughter in the park again without fear of getting stuck on the floor. I have never felt like a strange case or a number: every exercise is explained, you understand what it is for and it adapts to how I wake up that day.', 'Carmen M., 66, generalised stiffness'],
    ],
  },
};
const CHANNEL_URL = 'https://www.youtube.com/@CORPOREVIVO-j6d/shorts';

function testimonialsSection(html) {
  return html.match(/<section[^>]*data-testimonials[\s\S]*?<\/section>/)?.[0] ?? '';
}

function testimonialCards(block) {
  return block.match(/<article class="quote[^"]*"[\s\S]*?<\/article>/g) ?? [];
}

describe('testimonials section «Casos de éxito» (spec S3)', () => {
  it('every language renders the section after the services section, at its own anchor', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const copy = copyFile(lang, '08-testimonials');
      const section = testimonialsSection(html);
      expect(section, `/${lang}: the testimonials section renders`).not.toBe('');
      expect(section, `/${lang}: the section id comes from the copy anchor`).toContain(
        `id="${copy.anchor}" data-testimonials`,
      );
      // Placed after the services section (the previous home section of
      // the artboard; the closing section of #15 follows it later).
      expect(
        html.indexOf('data-testimonials'),
        `/${lang}: the testimonials section follows the services section`,
      ).toBeGreaterThan(html.indexOf('data-services'));
    }
  });

  it('every language renders the artboard heading and its intro as the section lead', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="testimonials-title">${TESTIMONIALS[lang].heading}</h2>`,
      );
      expect(section, `/${lang}: the intro renders as the lead`).toContain(TESTIMONIALS[lang].intro);
    }
  });

  it('every language renders ten written testimonials, each with quote, name, age and context, in the artboard order', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards, `/${lang}: ten testimonials render`).toHaveLength(10);
      TESTIMONIALS[lang].cards.forEach(([quote, author], i) => {
        expect(cards[i], `/${lang}: testimonial ${i + 1} shows the quote`).toContain(
          `<blockquote>«${quote}»</blockquote>`,
        );
        expect(cards[i], `/${lang}: testimonial ${i + 1} shows the author`).toContain(
          `<cite>${author}</cite>`,
        );
      });
    }
  });

  it('/es/ carries the artboard copy verbatim: heading, intro and every mosaic quote', () => {
    const section = testimonialsSection(pages.es);
    expect(section).toContain(`<h2 id="testimonials-title">${TESTIMONIALS.es.heading}</h2>`);
    expect(section).toContain(TESTIMONIALS.es.intro);
    for (const [quote] of TESTIMONIALS.es.cards) {
      expect(section).toContain(`<blockquote>«${quote}»</blockquote>`);
    }
  });

  it('the two larger feature quotes of the artboard mosaic render wide', () => {
    for (const lang of LANGS) {
      const cards = testimonialCards(testimonialsSection(pages[lang]));
      expect(cards[2], `/${lang}: the third quote is the wide feature`).toContain(
        '<article class="quote m-rev wide">',
      );
      expect(cards[9], `/${lang}: the tenth quote is the wide feature`).toContain(
        '<article class="quote m-rev wide">',
      );
    }
  });

  it('every language renders the channel link to the YouTube shorts, new tab with rel noopener', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: the channel link renders`).toContain(
        `<a href="${CHANNEL_URL}" target="_blank" rel="noopener">${TESTIMONIALS[lang].cta}</a>`,
      );
    }
  });

  it('the section ships no video embed and no play control (#33 tracks the embeds)', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: no iframe embed`).not.toContain('<iframe');
      expect(section, `/${lang}: no youtube-nocookie embed`).not.toContain('youtube-nocookie');
      expect(section, `/${lang}: no play control`).not.toContain('video-play');
    }
  });

  it('the video rail keeps the artboard three provisional stills as previews', () => {
    const PHOTOS = [
      'provisional-testimonials-background',
      'provisional-session-small-group',
      'provisional-about-studio-placeholder',
    ];
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section.match(/<div class="video-slot">/g) ?? [], `/${lang}: three slots`).toHaveLength(3);
      for (const photo of PHOTOS) {
        expect(section, `/${lang}: the slot photo ${photo} renders`).toContain(photo);
      }
    }
  });

  it('the section ships no «Foto provisional» chip or design annotation', () => {
    for (const lang of LANGS) {
      const section = testimonialsSection(pages[lang]);
      expect(section, `/${lang}: no provisional chip`).not.toContain('Foto provisional');
      expect(section, `/${lang}: no video chip`).not.toContain('Vídeo provisional');
      expect(section, `/${lang}: no provisional chip span`).not.toContain('class="provisional"');
    }
  });

  it('the quotes come from the testimonials data file, languages side by side, declared as mocks', () => {
    const raw = readFileSync(join('src', 'content', 'testimonials.yaml'), 'utf8');
    expect(raw.match(/^- id:/gm), 'ten testimonial items').toHaveLength(10);
    expect(raw, 'every testimonial item declares its mocks').toMatch(/^  mocks:/m);
    for (const lang of LANGS) {
      for (const [quote, author] of TESTIMONIALS[lang].cards) {
        expect(raw, `testimonials.yaml: ${lang} quote`).toContain(quote);
        expect(raw, `testimonials.yaml: ${lang} author`).toContain(author);
      }
    }
  });
});

// Owner, 2026-12-15: "on mobile version, this section is very close one to
// another. Fix thad in the artboard and then into the ui". The desktop
// `.approach-path .approach-steps` pulls the steps up over their own padding
// (negative margin) and outranks the old bare `.approach-steps` mobile rule
// on specificity — that override never applied, so the stacked photo sat
// flush under the first step and the ringed dot touched the photo. The
// ≤1024px rule must keep the same selector and a positive section-rhythm
// gap (--space-7) instead.
describe('approach steps spaced from the photo on mobile (owner request)', () => {
  it('the ≤1024px rule gives .approach-steps a positive top margin', () => {
    const css = readdirSync(DIST, { recursive: true })
      .filter((f) => String(f).endsWith('.css'))
      .map((f) => readFileSync(join(DIST, f), 'utf8'))
      .join('\n');
    // The built stylesheet may carry several ≤1024px blocks (S9, T6 added
    // one); search every one of them for the mobile rule.
    const tabletBlocks = [];
    let from = 0;
    for (;;) {
      const start = css.indexOf('@media (width<=1024px)', from);
      if (start === -1) break;
      const next = css.indexOf('@media', start + 1);
      tabletBlocks.push(css.slice(start, next === -1 ? css.length : next));
      from = start + 1;
    }
    expect(
      tabletBlocks.some((block) =>
        block.includes('.approach-path .approach-steps{margin-top:var(--space-7)}'),
      ),
      '.approach-steps mobile rule',
    ).toBe(true);
  });
});

// Closing section «Da el primer paso» (spec S4 of
// odd/tasks/home-sections.md, T3a): the artboard's #cierre — one booking
// action on the orange floor: heading and CTA. Spanish copy verbatim from
// design/landing/02-bloques-limpios.html; eu and en are drafts (the eu
// copy draft keeps its pending-native marker). The copy (title, CTA
// label) comes from the per-language 11-contact copy draft.
const CLOSING = {
  es: { title: 'Da el primer paso', cta: 'Reserva tu valoración inicial' },
};

function closingSection(html) {
  const start = html.indexOf('<section id="cierre"');
  if (start === -1) return '';
  return html.slice(start, html.indexOf('</section>', start) + '</section>'.length);
}

describe('closing section «Da el primer paso» (spec S4)', () => {
  it('every language renders the section after the testimonials section', () => {
    for (const lang of LANGS) {
      const html = pages[lang];
      const section = closingSection(html);
      expect(section, `/${lang}: the closing section renders`).not.toBe('');
      // Placed after the testimonials section (the previous home section
      // of the artboard).
      expect(
        html.indexOf('data-closing'),
        `/${lang}: the closing section follows the testimonials section`,
      ).toBeGreaterThan(html.indexOf('data-testimonials'));
    }
  });

  it('renders the artboard heading and CTA label, es verbatim, eu/en from the drafts', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      const copy = copyFile(lang, '11-contact');
      expect(section, `/${lang}: the heading renders`).toContain(
        `<h2 id="closing-title">${copy.title}</h2>`,
      );
      if (lang in CLOSING) {
        expect(copy.title, 'the es heading is the artboard copy verbatim').toBe(
          CLOSING[lang].title,
        );
        expect(copy.ctaLabel, 'the es CTA label is the artboard copy verbatim').toBe(
          CLOSING[lang].cta,
        );
      }
      const cta = section.match(new RegExp(`<a\\b([^>]*)>[^<]*${copy.ctaLabel}`));
      expect(cta, `/${lang}: the CTA renders with its label`).not.toBeNull();
    }
  });

  it('the CTA is the booking placeholder: language home, new tab, rel=noopener, no TidyCal (spec S5)', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      const copy = copyFile(lang, '11-contact');
      const cta = section.match(new RegExp(`<a\\b([^>]*)>[^<]*${copy.ctaLabel}`));
      expect(cta[1], `/${lang}: the CTA links to the language home`).toContain(
        `href="${LANGUAGE_PATHS[lang]}"`,
      );
      expect(cta[1], `/${lang}: the CTA opens a new tab`).toContain('target="_blank"');
      expect(cta[1], `/${lang}: the new tab is noopener`).toContain('rel="noopener"');
      expect(cta[1], `/${lang}: the CTA carries no TidyCal URL`).not.toContain(TIDYCAL);
      expect(pages[lang], `/${lang}: no TidyCal URL ships`).not.toContain(TIDYCAL);
    }
  });

  it('carries the artboard layers with the no-JS resting state intact', () => {
    for (const lang of LANGS) {
      const section = closingSection(pages[lang]);
      // The artboard's pin, night and bubble layers, with the bubble and
      // night hidden from assistive tech (artboard aria-hidden).
      expect(section, `/${lang}: the pin wrapper renders`).toContain('class="cierre-pin"');
      expect(section, `/${lang}: the night layer renders`).toContain(
        '<div class="cierre-night" aria-hidden="true"></div>',
      );
      expect(section, `/${lang}: the bubble layer renders`).toContain(
        '<div class="cierre-bubble" aria-hidden="true"></div>',
      );
      // Without script the layers stay hidden by CSS (the resting state is
      // the artboard's peak: orange floor, heading and CTA visible); the
      // effect script must be present in the page.
      expect(pages[lang], `/${lang}: the closing effect script ships`).toContain(
        'enhanceClosing',
      );
    }
  });
});

// Desktop refinements S7 (T4, owner words in L12 of
// odd/tasks/home-sections.md), checked statically through the built
// output: (a) the header hides past the who-it-is-for section while
// scrolling down and returns on any scroll up, desktop only, with the
// open mobile menu and a focused link keeping it visible; (b) the
// services pin starts when the card photos' top reaches the viewport
// top, the heading and intro scrolling away first, with the same fixed
// horizontal run; (c) the closing CTA rises to the vertical centre and
// stays fully visible, then leaves with the page; (d) at least 80% of
// the footer brand name (and its pictogram) stays visible above the
// page's bottom edge at desktop widths. Every rule applies above the
// 1024px breakpoint only; phones and tablets keep the previous
// behaviour.
describe('desktop refinements S7 (T4, owner L12)', () => {
  let css;

  beforeAll(() => {
    css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
  });

  // One minified declaration block of the built stylesheet.
  function cssRule(selector) {
    const i = css.indexOf(`${selector}{`);
    if (i === -1) return '';
    return css.slice(i, css.indexOf('}', i));
  }

  it('(a) the header hides on scroll down once the closing section is reached, desktop only', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(page, `/${lang}: the hide threshold is the closing section`).toContain(
        "getElementById('cierre')",
      );
      expect(
        page,
        `/${lang}: hidden once its top reaches the viewport top`,
      ).toMatch(/getBoundingClientRect\(\)\.top\s*<=\s*0/);
      expect(page, `/${lang}: the direction tracks the scroll offset`).toMatch(/lastY/);
      expect(page, `/${lang}: scroll down hides and any scroll up shows`).toMatch(
        /\bgoingDown\b/,   // the artboard's `bajando`, same algorithm
      );
      expect(page, `/${lang}: an open mobile menu is never hidden`).toMatch(
        /menu-open/,
      );
      expect(
        page,
        `/${lang}: the hide only runs above the 1024px breakpoint`,
      ).toMatch(/min-width:\s*1025px/);
    }
    expect(cssRule('.nav--hidden'), 'the hidden state slides the bar away').toContain(
      'translateY(-100%)',
    );
    expect(
      cssRule('.nav:focus-within'),
      'keyboard focus inside the header shows it',
    ).toContain('transform:none');
  });

  it('(b) the services pin holds the cards just below the header', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(
        page,
        `/${lang}: the heading and intro sit in flow before the pin`,
      ).toMatch(/<div class="services-pin"><div class="wrap"><div class="h-block services-head"><h2 id="services-title">[^<]*<\/h2>/);
      expect(
        page,
        `/${lang}: the pin starts at the section's top padding (its flow position)`,
      ).toMatch(/paddingTop/);
      expect(page, `/${lang}: the fixed horizontal run of 900px stays`).toMatch(
        /\+\s*900\s*\+/,
      );
    }
    const pin = cssRule('html.fx .services-pin');
    expect(pin, 'the pin keeps its screen-height sticky anchor at the top').toContain(
      'position:sticky',
    );
    expect(pin, 'the pin sticks below the header').toContain('top:var(--services-stick)');
    expect(pin, 'the pin fills the screen under the header').toContain(
      'height:calc(100vh - var(--services-stick))',
    );
    expect(pin, 'the pinned block is a column: the title on top, the track below').toContain(
      'flex-direction:column',
    );
    expect(pin, 'the photos reach the viewport top when the pin starts').not.toContain(
      'padding-top',
    );
  });

  it('(c) the closing CTA rises to the vertical centre and stays fully visible', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(
        page,
        `/${lang}: the CTA rise is measured to the centre line`,
      ).toMatch(/centroTop/);
      expect(
        page,
        `/${lang}: the rise runs with the bubble's retreat`,
      ).toMatch(/\bsube\b/);
      expect(
        page,
        `/${lang}: the CTA keeps entering with the bubble`,
      ).toMatch(/clamp01\(pc\s*\/\s*0\.35\)/);
    }
  });

  it('(d) the old CTA exit tied to the footer is gone (it leaves with the page)', () => {
    for (const lang of LANGS) {
      expect(pages[lang], `/${lang}: no footer-entry fade`).not.toContain('pieSale');
    }
  });

  it('(e) about 75% of the footer brand name stays visible on desktop', () => {
    // S9(e) (owner L19, T6) unified the cut: the base row rule carries the
    // 0.78 box (about 75 % visible) at every width, so the desktop rule no
    // longer needs its own ≥1025px override. (The minifier writes the
    // multiplier 0.78 as its reciprocal division 1/1.28205.)
    expect(css, 'the footer name row keeps 0.78 of the name box, about 75 % visible').toMatch(
      /footer-name-row\{[^}]*height:calc\(clamp\(120px,14\.2vw,204px\)\/1\.28205\)/,
    );
    expect(css, 'the tablet and phone cut rises to the same 0.78').toMatch(
      /footer-name-row\{[^}]*height:calc\(clamp\(120px,14\.2vw,204px\)\/1\.28205\)/,
    );
    expect(css, 'the phone cut rises to the same 0.78').toMatch(
      /footer-name-row\{[^}]*height:calc\(clamp\(40px,13\.4vw,120px\)\/1\.28205\)/,
    );
  });
});

// Mobile scroll effects S9 (T6, owner words in L19 of
// odd/tasks/home-sections.md), checked statically through the built output:
// below 1025px the sections get the desktop effects. (a) Services: the same
// pinned run, the cards entering from the right; on touch a card shows only
// photo and name and a tap reveals its blurb and «Ver …» button (tap again
// or another card closes it; the button follows its link; the first tap must
// not follow the card link), with aria-expanded for screen readers and
// keyboard focus revealing the content as on desktop. (b) The written quotes
// run horizontally, entering from the right, like the video rail. (c) The
// video rail sweeps horizontally while scrolling down, as on desktop.
// (d) Closing: the bubble, its phases and the CTA centre hold. (e) Footer:
// the brand-name cut (about 75 %) and the letter reveal. The header keeps
// its current mobile behaviour. Without script or with reduced motion every
// section keeps its static resting state; pinned heights use svh so the
// mobile URL bar cannot break them.
describe('mobile scroll effects S9 (T6, owner L19)', () => {
  let css;

  beforeAll(() => {
    css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
  });

  // Every @media block of the built stylesheet that carries the ≤1024px
  // query, joined (lightningcss may split one source block into several).
  function mobileCss() {
    let out = '';
    let from = 0;
    for (;;) {
      const start = css.indexOf('@media (width<=1024px)', from);
      if (start === -1) return out;
      let depth = 0;
      let i = css.indexOf('{', start);
      let end = i;
      for (; i < css.length; i++) {
        if (css[i] === '{') depth++;
        if (css[i] === '}') {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      out += css.slice(start, end + 1);
      from = end;
    }
  }

  function effectScript(page, fn) {
    return (
      page.match(new RegExp(`<script>[\\s\\S]*?function ${fn}[\\s\\S]*?<\\/script>`))?.[0] ?? ''
    );
  }

  // The minifier reorders declarations, so the CSS checks go through a map
  // of selector → sorted declaration set (one entry per matching rule).
  function declSets(source, selector) {
    const sets = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    for (const m of source.matchAll(re)) {
      if (m[1].trim() !== selector) continue;
      sets.push(m[2].split(';').filter(Boolean).sort());
    }
    return sets;
  }

  function hasDecl(source, selector, decl) {
    return declSets(source, selector).some((set) => set.includes(decl));
  }

  it('(gate) the four fx scripts no longer gate on the 1025px breakpoint', () => {
    for (const lang of LANGS) {
      for (const fn of [
        'enhanceServicesTrack',
        'enhanceTestimonials',
        'enhanceClosing',
        'enhanceFooterName',
      ]) {
        const script = effectScript(pages[lang], fn);
        expect(script, `/${lang}: ${fn} ships`).not.toBe('');
        // The reduced-motion / no-rAF guard stays; the desktop check must
        // not return early any more (it only branches the mobile extras).
        expect(script, `/${lang}: ${fn} must not gate on the desktop width`).not.toMatch(
          /reduce\s*\|\|\s*!desktop/,
        );
      }
    }
  });

  it('(a) the services cards carry the tap-reveal state and aria-expanded', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      // Every card names its hidden panel; the panel carries the id.
      expect(section.match(/aria-controls="svc-panel-/g) ?? [], `/${lang}: five aria-controls`).toHaveLength(5);
      expect(section.match(/id="svc-panel-/g) ?? [], `/${lang}: five panel ids`).toHaveLength(5);
      const script = effectScript(pages[lang], 'enhanceServicesTrack');
      expect(script, `/${lang}: the tap state is announced to screen readers`).toContain(
        "setAttribute('aria-expanded'",
      );
      expect(script, `/${lang}: the open state is a class the CSS can show`).toContain('svc-open');
      expect(script, `/${lang}: the first tap never follows the card link`).toContain(
        'preventDefault',
      );
      expect(script, `/${lang}: tapping another card closes the open one`).toContain(
        'closeCards',
      );
    }
  });

  it('(a) the fx mobile CSS gives the cards the photo-card look with the open state', () => {
    const tablet = mobileCss();
    expect(tablet, 'the mobile pin holds one svh screen under the header').toMatch(
      /html\.fx \.services-pin\{[^}]*height:calc\(100svh - var\(--services-stick\)\)/,
    );
    const card = declSets(tablet, 'html.fx .svc-card').find((set) =>
      set.includes('width:min(78vw,400px)'),
    );
    expect(card, 'the mobile fx card is the photo-card of the pinned run').toBeDefined();
    expect(card, 'the card rides the track in a row').toContain('flex:none');
    expect(card, 'the card keeps the photo-card overflow shape').toContain('position:relative');
    expect([].concat(card).join(';'), 'the card height fits under the title, 400px at least').toMatch(
      /height:clamp\(400px,\s*min\(64svh,\s*calc\(100svh - var\(--services-stick\) - 250px\)\),\s*520px\)/,
    );
    expect(hasDecl(tablet, 'html.fx .svc-card.svc-open .svc-panel', 'opacity:1')).toBe(true);
    expect(
      hasDecl(tablet, 'html.fx .svc-card.svc-open .svc-btn', 'background:var(--bi-background)'),
      'a tap-opened card flips its button to the light ink',
    ).toBe(true);
  });

  it('(b) the fx mobile CSS turns the quote mosaic into a horizontal rail', () => {
    const tablet = mobileCss();
    const mosaic = declSets(tablet, 'html.fx .mosaic').find((set) =>
      set.includes('width:max-content'),
    );
    expect(mosaic, 'the mosaic becomes a one-row rail that enters from the right').toBeDefined();
    expect(mosaic).toContain('display:flex');
    const pin = declSets(tablet, 'html.fx .testi-pin').find((set) => set.includes('height:100svh'));
    expect(pin, 'the pinned screen is one svh').toBeDefined();
    expect(pin).toContain('position:sticky');
    expect(pin).toContain('top:0');
  });

  it('(b,c) the testimonials script sweeps the quotes horizontally below 1025px', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: the mosaic sweeps horizontally in its mobile mode`).toMatch(
        /mosaic\.style\.transform[^;\n]*translateX/,
      );
      expect(script, `/${lang}: the rail keeps its horizontal sweep`).toContain(
        "rail.style.transform = 'translateX('",
      );
    }
  });

  it('(d) the fx mobile CSS pins the closing screen in svh units', () => {
    const tablet = mobileCss();
    expect(tablet, 'the closing run is one svh plus the 900px run').toMatch(
      /html\.fx #cierre\{height:calc\(100svh \+ 900px\)/,
    );
    const pin = declSets(tablet, 'html.fx .cierre-pin').find((set) => set.includes('height:100svh'));
    expect(pin, 'the closing pin is one svh').toBeDefined();
    expect(pin).toContain('position:sticky');
    expect(pin).toContain('top:0');
  });

  it('(e) the mobile footer cut is about 75% and the reveal runs at every width', () => {
    // The minifier writes the multiplier 0.78 as its reciprocal 1/1.28205.
    expect(css, 'the base cut is the 0.78 box (about 75 % visible)').toMatch(
      /footer-name-row\{[^}]*height:calc\(clamp\(120px,14\.2vw,204px\)\/1\.28205\)/,
    );
    expect(css, 'the phone cut is the 0.78 box').toMatch(
      /footer-name-row\{[^}]*height:calc\(clamp\(40px,13\.4vw,120px\)\/1\.28205\)/,
    );
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceFooterName');
      expect(script, `/${lang}: the letter reveal ships at every width`).toContain(
        'enhanceFooterName',
      );
    }
  });
});

// Mobile «Casos de éxito» redesign S10 (T7, owner words in L22 of
// odd/tasks/home-sections.md), checked statically through the built output:
// (a) the heading block gets the normal section top spacing (no longer
// flush under the section edge); (b) shorts first: the stills are 9:16
// cards of about 260×460px, bounded by the small viewport height so the
// pinned screen fits under the 56px header on a 390×844 phone with the
// URL bar visible, sweeping in from the right; (c) the quotes run as a
// compact strip below — cards sized to their text (no fixed or stretched
// height, no empty space), about 78vw wide, in the same run; (d) the
// channel link stays visible with the page gutter. Without script or with
// reduced motion the static mobile state keeps the same order and sizing.
describe('mobile «Casos de éxito» redesign S10 (T7, owner L22)', () => {
  let tablet;

  beforeAll(() => {
    const css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
    // Every @media block of the built stylesheet that carries the ≤1024px
    // query, joined (lightningcss may split one source block into several).
    tablet = '';
    let from = 0;
    for (;;) {
      const start = css.indexOf('@media (width<=1024px)', from);
      if (start === -1) break;
      let depth = 0;
      let i = css.indexOf('{', start);
      let end = i;
      for (; i < css.length; i++) {
        if (css[i] === '{') depth++;
        if (css[i] === '}') {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      tablet += css.slice(start, end + 1);
      from = end;
    }
  });

  function declSets(source, selector) {
    const sets = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    for (const m of source.matchAll(re)) {
      if (m[1].trim() !== selector) continue;
      sets.push(m[2].split(';').filter(Boolean).sort());
    }
    return sets;
  }

  it('(a) the heading block keeps the normal section top spacing in flow', () => {
    const sec = declSets(tablet, 'html.fx [data-testimonials]').find((set) =>
      set.includes('position:relative'),
    );
    expect(sec, 'the fx section positions the flow head it measures').toBeDefined();
    expect(sec, 'the section top spacing matches the other sections').toContain(
      'padding-top:var(--padt)',
    );
  });

  it('(b,c,d) the mobile order is shorts, then quotes, then the channel link', () => {
    // fx state: the pin lays the two rails and the link out directly.
    expect(
      declSets(tablet, 'html.fx .videos-rail').some((set) => set.includes('order:1')),
      'the shorts lead the pinned screen',
    ).toBe(true);
    expect(
      declSets(tablet, 'html.fx .testi-reel').some((set) => set.includes('order:2')),
      'the quotes strip follows the shorts',
    ).toBe(true);
    expect(
      declSets(tablet, 'html.fx .channel-cta').some((set) => set.includes('order:3')),
      'the channel link closes the screen',
    ).toBe(true);
    // Static state (no script, reduced motion): the same order.
    expect(
      declSets(tablet, '[data-testimonials] .testi-head').some((set) => set.includes('order:0')),
      'the heading block stays first',
    ).toBe(true);
    expect(
      declSets(tablet, '[data-testimonials] .videos-rail').some((set) => set.includes('order:1')),
      'the static shorts lead',
    ).toBe(true);
    expect(
      declSets(tablet, '[data-testimonials] .testi-reel').some((set) => set.includes('order:2')),
      'the static quotes follow the shorts',
    ).toBe(true);
    expect(
      declSets(tablet, '[data-testimonials] .channel-cta').some((set) => set.includes('order:3')),
      'the static link closes',
    ).toBe(true);
  });

  it('(b) the stills are svh-sized 9:16 cards bounded to fit the pinned screen', () => {
    const slot = declSets(tablet, 'html.fx .video-slot').find((set) =>
      set.some((d) => d.startsWith('height:min(460px')),
    );
    expect(slot, 'the still height is the 460px bound over the small viewport').toBeDefined();
    expect(slot.join(';'), 'the bound is the small viewport height under the header').toContain(
      '100svh',
    );
    expect(slot.join(';'), 'the width follows the 9:16 ratio, not a fixed size').toContain(
      'width:auto',
    );
  });

  it('(c) the strip cards size to their text — no fixed or stretched height', () => {
    const quote = declSets(tablet, 'html.fx .quote').find((set) =>
      set.some((d) => d.startsWith('width:min(78vw')),
    );
    expect(quote, 'the strip card is about 78vw wide').toBeDefined();
    expect(
      quote.some((d) => d.startsWith('height:')),
      'the card height is its text, never fixed',
    ).toBe(false);
    const mosaic = declSets(tablet, 'html.fx .mosaic').find((set) =>
      set.includes('align-items:flex-start'),
    );
    expect(mosaic, 'the cards do not stretch to the strip tallest').toBeDefined();
    // Static state: the same compact sizing.
    const staticQuote = declSets(tablet, '[data-testimonials] .quote').find((set) =>
      set.some((d) => d.startsWith('width:min(78vw')),
    );
    expect(staticQuote, 'the static strip card is about 78vw wide').toBeDefined();
    expect(
      staticQuote.some((d) => d.startsWith('height:')),
      'the static card height is its text, never fixed',
    ).toBe(false);
  });
});

// Tall screens and the footer logo (T4 of odd/tasks/footer-theme.md, owner
// L13): S16 the hero is exactly the viewport height on every screen height
// (100svh over a 100vh fallback, no 900px cap); S17 the services pinned block
// is centred and its cards scale with the screen height; the footer logo is
// in normal flow and reveals on arrival at the page end (IntersectionObserver,
// phases in CSS), static without script or under reduced motion.
describe('tall screens and the footer logo (T4, owner L13)', () => {
  let css;
  let scripts;

  beforeAll(() => {
    css = readdirSync(join(DIST, '_astro'))
      .filter((file) => file.endsWith('.css'))
      .map((file) => readFileSync(join(DIST, '_astro', file), 'utf8'))
      .join('\n');
    scripts = Object.fromEntries(LANGS.map((lang) => [lang, pages[lang]]));
  });

  const ruleOf = (selector) => {
    const start = css.indexOf(`${selector}{`);
    return start === -1 ? '' : css.slice(start, css.indexOf('}', start));
  };

  it('S16: the hero is the viewport height: 100svh over a 100vh fallback, no 900px cap', () => {
    expect(css, 'no capped hero height').not.toMatch(/height:min\(100svh,900px\)/);
    expect(ruleOf('.hero'), 'hero fallback height is the viewport').toMatch(/height:100vh/);
    expect(ruleOf('.hero')).not.toMatch(/900px/);
    expect(css, 'hero svh height inside @supports over the vh fallback').toMatch(
      /@supports \(height:100svh\)\{\.hero\{height:100svh\}\}/,
    );
  });

  it('S17: the pinned services block is a column, cards scale with the screen height (T6: fitted to the track)', () => {
    const pin = ruleOf('html.fx .services-pin');
    expect(pin, 'pin is a column').toMatch(/display:flex/);
    expect(pin).toMatch(/flex-direction:column/);
    const card = css.match(/html\.fx \.svc-card\{[^}]*\}/)?.[0] ?? '';
    expect(card, 'the card height is a clamp of the screen height, bounded, fitted to the track').toMatch(
      /height:clamp\(480px,\s*min\(calc\(\(100svh - var\(--services-stick\)\) \* \.66\),\s*calc\(100svh - var\(--services-stick\) - 200px\)\),\s*600px\)/,
    );
    expect(card, 'the width follows the 10:13 card proportion through aspect-ratio').toContain(
      'aspect-ratio:10/13',
    );
  });

  it('L13: the logo row has no sticky stacking and the footer content sits above it', () => {
    expect(ruleOf('.footer-name-row')).not.toMatch(/z-index/);
  });

  it('L13: the top block is centred between the footer top and the bottom bar', () => {
    const top = ruleOf('.footer-top');
    // The minifier collapses `flex: 1 1 auto` to `flex: auto`.
    expect(top, 'the top block takes the free height').toMatch(/flex:(1 ?1 ?auto|1 ?auto|auto)/);
    expect(top, 'the block is centred in that height').toMatch(/align-content:center/);
  });

  it('L13: the reveal is time-based: armed by the script, triggered on arrival at the page end', () => {
    for (const lang of LANGS) {
      const page = scripts[lang];
      expect(page, `/${lang}/: the logo reveal observes the logo row`).toContain('IntersectionObserver');
      expect(page, `/${lang}/: the armed state is set by the script`).toContain('footer-name--armed');
      expect(page, `/${lang}/: the trigger class toggles on arrival`).toContain("'is-in'");
      expect(page, `/${lang}/: the reveal resets only when the row is mostly out of view (hysteresis)`).toMatch(
        /intersectionRatio < 0\.15/,
      );
    }
  });

  it('L13: without script the whole logo shows: the hidden start state is only the armed class', () => {
    // The minifier groups the shared declarations into one selector list.
    expect(css, 'the hidden start state is scoped to the armed logo').toMatch(
      /\.footer-name--armed>span[^{}]*\{[^}]*opacity:0/,
    );
    expect(css, 'the arrived state settles the three phases').toMatch(
      /\.footer-name--armed\.is-in>span[^{}]*\{[^}]*opacity:1[^}]*transition:[^}]*1\.2s/,
    );
  });
});

// T5 (odd/tasks/footer-theme.md S20–S23; owner L18, L17 and the S23 tick
// rows): the tablet who-it-is-for photo is bounded, the pinned services block
// sits close to its intro on tablet and phone, the desktop testimonials
// mosaic has a soft edge, and the tick rows have air. Read from the built CSS.
describe('tablet photo, pinned gap, mosaic edge, tick rows (T5, S20–S23)', () => {
  let css;

  beforeAll(() => {
    css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
  });

  // The bodies of every @media block whose query passes `test`.
  function mediaBodies(test) {
    const out = [];
    let from = 0;
    for (;;) {
      const start = css.indexOf('@media', from);
      if (start === -1) return out;
      const open = css.indexOf('{', start);
      let depth = 0;
      let end = open;
      for (let i = open; i < css.length; i++) {
        if (css[i] === '{') depth++;
        if (css[i] === '}') {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (test(css.slice(start, open))) out.push(css.slice(open + 1, end));
      from = end + 1;
    }
  }

  // The declarations of one selector inside a block (first match).
  function ruleIn(body, selector) {
    const start = body.indexOf(`${selector}{`);
    return start === -1 ? '' : body.slice(start + selector.length + 1, body.indexOf('}', start));
  }

  const TABLET = (header) => header.includes('641px') && header.includes('1024px');
  const SMALL = (header) => header.includes('1024px');
  const PHONE = (header) => header.includes('640px');
  const DESKTOP = (header) => header.includes('1025px');

  it('S20: the stacked who-it-is-for photo is a bounded landscape frame at tablet widths', () => {
    const tablet = mediaBodies(TABLET).join('');
    const photo = ruleIn(tablet, '.split>.photo');
    expect(photo, 'tablet frame is 16:10').toContain('aspect-ratio:16/10');
    expect(photo, 'tablet frame is capped at about 420px').toContain('max-height:420px');
    expect(ruleIn(tablet, '.split>.photo img'), 'the face stays in frame').toContain(
      'object-position:50% 25%',
    );
  });

  it('S20: the phone photo keeps its frame (no tablet bound leaks below 641px)', () => {
    const phone = mediaBodies(PHONE).join('');
    expect(phone, 'no max-height bound on the phone photo').not.toMatch(/max-height:420px/);
  });

  it('S21 (superseded by S24, owner L20): the tablet and phone pin no longer top-aligns its block', () => {
    const small = mediaBodies(SMALL).join('');
    const pin = ruleIn(small, 'html.fx .services-pin');
    expect(pin, 'the S21 top-alignment override is removed: the title sticks with the cards').not.toContain(
      'justify-content:flex-start',
    );
    expect(pin, 'the S21 top offset is removed').not.toContain('padding-top:var(--space-6)');
  });

  it('S22: the desktop pinned mosaic has a soft top and bottom edge, only in the fx run', () => {
    const desktop = mediaBodies(DESKTOP).join('');
    const clip = ruleIn(desktop, 'html.fx .testi-reel');
    // The minifier writes transparent as #0000 and folds the default direction.
    const gradient = 'linear-gradient(#0000 0,#000 28px calc(100% - 28px),#0000 100%)';
    expect(clip, 'the clip fades its top and bottom edge').toContain(`mask-image:${gradient}`);
    expect(clip, 'the prefixed mask for the same fade').toContain(`-webkit-mask-image:${gradient}`);
    const maskSelectors = [...css.matchAll(/([^{}@]+)\{([^{}]*mask-image[^{}]*)\}/g)].map(([, sel]) => sel.trim());
    expect(maskSelectors.length, 'the mask is set somewhere').toBeGreaterThan(0);
    expect(
      maskSelectors.every((sel) => sel.includes('html.fx')),
      'every mask-image rule is scoped to the fx run',
    ).toBe(true);
  });

  it('S22: the mosaic keeps its first and last card clear of the fade', () => {
    const desktop = mediaBodies(DESKTOP).join('');
    expect(ruleIn(desktop, 'html.fx .mosaic'), 'padding inside the moving mosaic').toContain(
      'padding-block:var(--space-6)',
    );
  });

  it('S23: the tick rows have air on tablet and phone, with the check clear of the text', () => {
    const small = mediaBodies(SMALL).join('');
    expect(ruleIn(small, '.fits li'), 'tablet rows: 16px above and below').toContain(
      'padding-block:var(--space-4)',
    );
    expect(ruleIn(small, '.fits li')).toContain('padding-left:calc(var(--tick-clear) + var(--space-2))');
    expect(ruleIn(small, '.fits .tick'), 'the check follows the first line').toContain(
      'top:var(--space-4)',
    );
    const phone = mediaBodies(PHONE).join('');
    expect(ruleIn(phone, '.fits li'), 'phone rows: 12px above and below').toContain(
      'padding-block:var(--space-3)',
    );
    expect(ruleIn(phone, '.fits .tick'), 'phone check follows the first line').toContain(
      'top:var(--space-3)',
    );
  });
});

// Closing heading in the dark theme (owner L24, screenshot: «Da el primer
// paso» was near-black on the dark page after switching theme without a
// reload): the closing script read --cierre-tinta once at load, so a later
// theme change kept the other theme's ink. It re-reads the tokens when the
// theme changes (data-theme on <html>, or the device preference).
describe('closing heading follows a theme change (owner L24)', () => {
  it('the closing script re-reads its theme token when the theme changes', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      const script = page.slice(page.indexOf('function enhanceClosing'));
      expect(script, `/${lang}/: observes data-theme on the root`).toMatch(
        /MutationObserver[\s\S]{0,400}data-theme/,
      );
      expect(script, `/${lang}/: follows the device preference too`).toContain(
        'prefers-color-scheme',
      );
      expect(script, `/${lang}/: the heading ink is read by a function, not once`).toMatch(
        /readTheme/,
      );
    }
  });
});

// T6 (odd/tasks/footer-theme.md S24–S25; owner L20, L21, L23): the services
// pin holds the heading and the intro with the card track (the title sticks,
// the cards sweep beneath it), the T5 top-alignment rule for the pin is gone,
// and the stacked photos at tablet widths (who-it-is-for and approach) fill
// their column with a bounded landscape frame instead of hugging one side.
// Read from the built HTML and CSS.
describe('services pinned on the title, photos centred (T6, S24–S25)', () => {
  let css;
  let scriptSource;

  beforeAll(() => {
    css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
    scriptSource = Object.fromEntries(LANGS.map((lang) => [lang, pages[lang]]));
  });

  // The declarations of the first top-level rule with this exact selector.
  const ruleOf = (selector) => {
    const start = css.indexOf(`${selector}{`);
    return start === -1 ? '' : css.slice(start + selector.length + 1, css.indexOf('}', start));
  };

  // The bodies of every @media block whose query passes `test`.
  const mediaBodies = (test) => {
    const out = [];
    let from = 0;
    for (;;) {
      const start = css.indexOf('@media', from);
      if (start === -1) return out;
      const open = css.indexOf('{', start);
      let depth = 0;
      let end = open;
      for (let i = open; i < css.length; i++) {
        if (css[i] === '{') depth++;
        if (css[i] === '}') {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (test(css.slice(start, open))) out.push(css.slice(open + 1, end));
      from = end + 1;
    }
  };
  const declIn = (body, selector) => {
    const start = body.indexOf(`${selector}{`);
    return start === -1 ? '' : body.slice(start + selector.length + 1, body.indexOf('}', start));
  };
  const TABLET = (header) => header.includes('641px') && header.includes('1024px');
  const SMALL = (header) => header.includes('1024px');
  const PHONE = (header) => header.includes('640px');

  it('S24: the heading and the intro sit inside the pin, before the card track', () => {
    for (const lang of LANGS) {
      const section = servicesSection(pages[lang]);
      const pinAt = section.indexOf('<div class="services-pin">');
      const headAt = section.indexOf(`<h2 id="services-title">${SERVICES[lang].heading}</h2>`);
      const introAt = section.indexOf(`<p class="lead services-lead">${SERVICES[lang].intro}</p>`);
      const trackAt = section.indexOf('data-services-track');
      expect(pinAt, `/${lang}: the pin element renders`).toBeGreaterThan(-1);
      expect(headAt, `/${lang}: the heading is inside the pin`).toBeGreaterThan(pinAt);
      expect(introAt, `/${lang}: the intro is inside the pin`).toBeGreaterThan(headAt);
      expect(trackAt, `/${lang}: the card track follows the intro in the pin`).toBeGreaterThan(introAt);
      const openTagEnd = section.indexOf('>') + 1;
      expect(section.slice(openTagEnd, pinAt), `/${lang}: nothing before the pin in the section`).not.toContain(
        'services-title',
      );
      expect(section, `/${lang}: the section is still labelled by the heading`).toContain(
        'aria-labelledby="services-title"',
      );
    }
  });

  it('S24: the pinned block is a column: the title on top, the track filling the rest', () => {
    const pin = ruleOf('html.fx .services-pin');
    expect(pin, 'the pin is a flex column').toMatch(/display:flex/);
    expect(pin).toMatch(/flex-direction:column/);
    expect(pin, 'the pin keeps one screen under the header').toContain(
      'height:calc(100vh - var(--services-stick))',
    );
    expect(pin, 'the pin keeps a bottom spare below the cards').toContain(
      'padding-bottom:var(--space-5)',
    );
    expect(pin, 'the title and the cards are one group, centred in the pinned screen').toMatch(
      /justify-content:center/,
    );
    const track = ruleOf('html.fx .services-track');
    expect(track, 'the track takes its natural height under the title').toMatch(/flex:none/);
    expect(track, 'the cards sit in a row at the track centre').toContain('align-items:center');
  });

  it('S24: the cards fit under the title: 480–600px on desktop, from the screen height minus the title block', () => {
    const card = css.match(/html\.fx \.svc-card\{[^}]*\}/)?.[0] ?? '';
    expect(card, 'the desktop card height is bounded by the space the title leaves').toMatch(
      /height:clamp\(480px,\s*min\(calc\(\(100svh - var\(--services-stick\)\) \* \.66\),\s*calc\(100svh - var\(--services-stick\) - 200px\)\),\s*600px\)/,
    );
    expect(card, 'the card keeps the 10:13 proportion through its aspect ratio').toContain(
      'aspect-ratio:10/13',
    );
  });

  it('S24: the phone track starts at the page gutter, the same left edge as the heading', () => {
    const phone = mediaBodies(PHONE).join('');
    expect(
      declIn(phone, 'html.fx .services-track'),
      'the fx track drops the centring margin, so its padding alone sets the left edge',
    ).toMatch(/margin-inline:0/);
    expect(declIn(mediaBodies(SMALL).join(''), 'html.fx .services-track')).toContain(
      'padding-left:var(--gut)',
    );
  });

  it('S24: the phone card height shrinks to a 400px minimum under the title', () => {
    const small = mediaBodies(SMALL).join('');
    expect(declIn(small, 'html.fx .svc-card'), 'the tablet/phone card is bounded by the space under the title').toMatch(
      /height:clamp\(400px,\s*min\(64svh,\s*calc\(100svh - var\(--services-stick\) - 250px\)\),\s*520px\)/,
    );
  });

  it('S24: the scroll script reads the pin flow position from the section padding, not a sibling', () => {
    for (const lang of LANGS) {
      const page = scriptSource[lang];
      const fn = page.slice(page.indexOf('function enhanceServicesTrack'));
      expect(fn, `/${lang}/: the pin is the first child, so its flow position is the section padding`).toContain(
        'paddingTop',
      );
      expect(fn, `/${lang}/: no sibling heading is measured any more`).not.toContain(
        'previousElementSibling',
      );
    }
  });

  it('S25: the tablet who-it-is-for photo fills its column (width 100%), still bounded', () => {
    const tablet = mediaBodies(TABLET).join('');
    const photo = declIn(tablet, '.split>.photo');
    expect(photo, 'the frame takes the full column width').toContain('width:100%');
    expect(photo, 'the frame stays 16:10 and capped at 420px').toContain('aspect-ratio:16/10');
    expect(photo).toContain('max-height:420px');
  });

  it('S25: the tablet approach photo fills its column (width 100%), bounded and centred on its subject', () => {
    const tablet = mediaBodies(TABLET).join('');
    const photo = declIn(tablet, '.approach-photo');
    expect(photo, 'the approach frame takes the full column width').toContain('width:100%');
    expect(photo, 'the 480px cap no longer leaves it hugging the left edge').toContain(
      'max-width:none',
    );
    expect(photo, 'the approach frame is 16:10 and capped at 420px').toContain('aspect-ratio:16/10');
    expect(photo).toContain('max-height:420px');
    expect(declIn(tablet, '.approach-photo img'), 'the approach subject stays in frame').toContain(
      'object-position:50% 40%',
    );
  });

  it('S25: the phone photos keep their frames (no tablet bound leaks below 641px)', () => {
    const phone = mediaBodies(PHONE).join('');
    expect(phone).not.toMatch(/max-height:420px/);
  });
});
