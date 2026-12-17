// Closing scroll, inlined after scroll-progress.mjs. Phases over the pinned run:
// 0 to 0.4 the bubble grows, 0.4 to 0.55 the peak, 0.55 to 0.95 the retreat; the
// footer's night follows without a seam.

// Progress 0 to 1 of the pinned section: the run is the section's height less the
// viewport, and it is 0 when there is no run.
function closingProgress({ sectionTop, sectionHeight, viewportHeight }) {
  const total = sectionHeight - viewportHeight;
  if (total <= 0) return 0;
  return runProgress({ startLine: 0, sectionTop, paddingTop: 0, length: total });
}

// Vertical position of the bubble's centre in px. The fade radius is 110 % of the
// larger viewport side, so at rest the bubble's edge is below the screen.
function bubbleY({ progress, innerWidth, innerHeight }) {
  const radius = (110 * Math.max(innerWidth, innerHeight)) / 100;
  const far = innerHeight + radius;
  const centre = innerHeight / 2;
  const grows = clamp01(progress / 0.4);
  const drops = clamp01((progress - 0.55) / 0.4);
  return centre + (far - centre) * (1 - grows + drops);
}

// Reads a six-digit hex colour as [r, g, b]. Any other value reads as black.
function hexToRgb(value) {
  const m = /^#([0-9a-f]{6})$/i.exec(value);
  return m
    ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)]
    : [0, 0, 0];
}

function lerpColor(a, b, t) {
  return (
    'rgb(' +
    Math.round(a[0] + (b[0] - a[0]) * t) +
    ',' +
    Math.round(a[1] + (b[1] - a[1]) * t) +
    ',' +
    Math.round(a[2] + (b[2] - a[2]) * t) +
    ')'
  );
}

function enhanceClosing() {
  const section = document.querySelector('[data-closing]');
  if (!section) return;
  const bubble = section.querySelector('.cierre-bubble');
  const night = section.querySelector('.cierre-night');
  const titulo = section.querySelector('.cierre-inner h2');
  const inner = section.querySelector('.cierre-inner');
  const cta = section.querySelector('.cierre-cta');
  if (!bubble || !night || !titulo || !inner || !cta) return;
  if (!motionAllowed({ reducedMotion: prefersReducedMotion(), hasRaf: 'requestAnimationFrame' in window })) return;
  document.documentElement.classList.add('fx');
  // The colour mixes read the system tokens, not loose numbers. The scene floor
  // (orange bubble, footer night) does not change with the theme, so its inks come
  // from the scale; the heading's initial ink is --cierre-tinta.
  const token = (name) => hexToRgb(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  const tinta = token('--bi-neutral-950');
  let tintaTitulo = token('--cierre-tinta');
  const tostado = token('--bi-primary-900');
  const crema = token('--bi-neutral-50');
  // The visitor can change the theme after load, so the heading's ink (--cierre-tinta)
  // is re-read whenever data-theme changes on the root or the device preference does.
  const readTheme = () => {
    tintaTitulo = token('--cierre-tinta');
  };
  const update = () => {
    const pc = closingProgress({
      sectionTop: section.getBoundingClientRect().top,
      sectionHeight: section.offsetHeight,
      viewportHeight: window.innerHeight,
    });
    bubble.style.transform =
      'translateY(' +
      bubbleY({ progress: pc, innerWidth: window.innerWidth, innerHeight: window.innerHeight }).toFixed(1) +
      'px)';
    // The footer night settles under the bubble, still covered by the orange.
    night.style.opacity = clamp01((pc - 0.45) / 0.1).toFixed(3);
    // The heading dissolves in a blur during the retreat.
    const disuelve = clamp01((pc - 0.6) / 0.3);
    titulo.style.opacity = (1 - disuelve).toFixed(3);
    titulo.style.filter = 'blur(' + (disuelve * 12).toFixed(2) + 'px)';
    // Heading colour: brush black while it is alone; once the CTA appears and both texts
    // meet on screen it passes with the scroll to toasted brown --bi-primary-900.
    const mezclaTitulo = clamp01((pc - 0.2) / 0.25);
    titulo.style.color = lerpColor(tintaTitulo, tostado, mezclaTitulo);
    // The CTA enters with the bubble, then rises to the vertical centre and stays
    // fully visible while the section is pinned, so its brush-black ink keeps its 6.9:1
    // contrast over the orange. The rise is measured from its natural
    // position (offsetTop is unaffected by its own transform). When the pin releases,
    // the CTA leaves with the page like a normal element.
    const ca = clamp01(pc / 0.35);
    const centroTop = (window.innerHeight - cta.offsetHeight) / 2;
    const rise = inner.offsetTop + cta.offsetTop - centroTop;
    const sube = clamp01((pc - 0.55) / 0.35);
    cta.style.opacity = ca.toFixed(3);
    cta.style.transform = 'translateY(' + ((1 - ca) * 24 - sube * rise).toFixed(1) + 'px)';
    cta.style.visibility = ca <= 0 ? 'hidden' : 'visible';
    // Brush black to cream once the night covers it.
    const mezcla = clamp01((pc - 0.78) / 0.12);
    cta.style.color = lerpColor(tinta, crema, mezcla);
  };
  if ('MutationObserver' in window) {
    new MutationObserver(() => {
      readTheme();
      update();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => {
    readTheme();
    update();
  };
  if (scheme.addEventListener) scheme.addEventListener('change', onScheme);
  followScroll(update);
  // Content heights settle once the fonts finish loading; the next frame corrects them.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(update));
}

export { bubbleY, closingProgress, enhanceClosing, hexToRgb, lerpColor };
