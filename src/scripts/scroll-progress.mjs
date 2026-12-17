// Shared scroll helpers, inlined ahead of each component module (the build strips
// the export statement). Every inline script on a page shares one global scope,
// so declare functions only: a top-level const or let would clash across scripts.

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

// Progress 0 to 1 of a pinned run `length` px long, which starts when the
// section's top plus its padding reaches startLine.
function runProgress({ startLine, sectionTop, paddingTop, length }) {
  return clamp01((startLine - sectionTop - paddingTop) / length);
}

function motionAllowed({ reducedMotion, hasRaf }) {
  return !reducedMotion && hasRaf;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function followScroll(update) {
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

export { clamp01, followScroll, motionAllowed, prefersReducedMotion, runProgress };
