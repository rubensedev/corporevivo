import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIST, LANGS, builtCss, effectScript, hasDecl, readPages } from './helpers/landing.mjs';

let pages;
let css;

beforeAll(() => {
  pages = readPages();
  css = builtCss();
});

// Desktop-only scroll refinements, checked statically through the built output.
// Every rule applies above the 1024px breakpoint only; phones and tablets keep
// the previous behaviour.
describe('desktop scroll refinements', () => {
  it('the header hides on scroll down once the closing section is reached, desktop only', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(page, `/${lang}: the hide threshold is the closing section`).toContain("getElementById('cierre')");
      expect(page, `/${lang}: hidden once its top reaches the viewport top (0 px home threshold)`).toMatch(
        /function barHidden\(\{ closingTop, threshold = 0,[\s\S]*?closingTop <= threshold/,
      );
      expect(page, `/${lang}: the direction tracks the scroll offset`).toMatch(/lastY/);
      expect(page, `/${lang}: scroll down hides and any scroll up shows`).toMatch(/\bgoingDown\b/);
      expect(page, `/${lang}: an open mobile menu is never hidden`).toMatch(/menu-open/);
      expect(page, `/${lang}: the hide only runs above the 1024px breakpoint`).toMatch(/min-width:\s*1025px/);
    }
    expect(hasDecl(css, '.nav--hidden', 'transform', /translateY\(-100%\)/), 'the hidden state slides the bar away').toBe(true);
    expect(hasDecl(css, '.nav:focus-within', 'transform', /^none$/), 'keyboard focus inside the header shows it').toBe(true);
  });

  it('the Contacto page header hides at the footer with the reachable footer rule, like the home at the closing section (spec S11)', () => {
    for (const lang of LANGS) {
      const contacto = readFileSync(join(DIST, lang, 'contacto', 'index.html'), 'utf8');
      const script = effectScript(contacto, 'enhanceSiteHeader');
      expect(script, `/${lang}: shared header hide script ships`).not.toBe('');
      expect(script, `/${lang}: no closing section there, so the footer is the hide threshold`).toMatch(
        /getElementById\('cierre'\)\s*\|\|\s*document\.getElementById\('pie'\)/,
      );
      expect(contacto, `/${lang}: Contacto has no closing section`).not.toContain('id="cierre"');
      expect(contacto, `/${lang}: the footer carries the #pie id`).toContain('<footer class="footer" id="pie">');
      expect(script, `/${lang}: same desktop-only hide as the home`).toMatch(/min-width:\s*1025px/);
    }
  });

  it('the services pin holds the cards just below the header', () => {
    for (const lang of LANGS) {
      const page = pages[lang];
      expect(page, `/${lang}: the heading and intro sit in flow before the pin`).toMatch(
        /<div class="services-pin"><div class="wrap"><div class="h-block services-head"><h2 id="services-title">[^<]*<\/h2>/,
      );
      expect(page, `/${lang}: the pin starts at the section's top padding (its flow position)`).toMatch(/paddingTop/);
      expect(page, `/${lang}: the fixed horizontal run of 900px stays`).toMatch(/PIN_RUN_PX\s*=\s*900;/);
      expect(page, `/${lang}: the section height adds the run`).toMatch(/\+\s*PIN_RUN_PX\s*\+/);
    }
    expect(hasDecl(css, 'html.fx .services-pin', 'position', /^sticky$/), 'the pin keeps its sticky anchor').toBe(true);
    expect(hasDecl(css, 'html.fx .services-pin', 'top', /services-stick/), 'the pin sticks below the header').toBe(true);
  });

  it('the closing CTA rises to the vertical centre and stays fully visible', () => {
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

  it('the old CTA exit tied to the footer is gone (it leaves with the page)', () => {
    for (const lang of LANGS) {
      expect(pages[lang], `/${lang}: no footer-entry fade`).not.toContain('pieSale');
    }
  });
});

// Below 1025px the sections get the desktop effects. The four effect scripts
// keep their behaviour at every width and only the reduced-motion guard stops
// them (no desktop-width gate).
describe('mobile scroll effects: the four effect scripts run at every width', () => {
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

  it('(testimonials) the mobile stage pins the title with the shorts and the reviews follow below', () => {
    for (const lang of LANGS) {
      const script = effectScript(pages[lang], 'enhanceTestimonials');
      expect(script, `/${lang}: the mobile stage is built by the script`).toContain(
        "className = 'testi-stage'",
      );
      expect(script, `/${lang}: the heading stays in the pinned stage`).toContain(
        'stage.appendChild(headWrap)',
      );
      expect(script, `/${lang}: the reviews are placed after the pinned run`).toContain(
        'section.appendChild(reviewsWrap)',
      );
    }
    expect(
      hasDecl(css, 'html.fx .testi-stage', 'position', /^sticky$/),
      'the title stage sticks while the run scrolls',
    ).toBe(true);
  });
});
