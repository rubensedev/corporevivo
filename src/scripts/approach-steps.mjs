// Approach step markers. Inlined after scroll-progress.mjs.

// The five steps own equal progress bands (1/count each), so a coarse scroll
// sweep still passes through every step in order instead of jumping past one.
function stepFromProgress(progress, count) {
  if (count <= 1) return 0;
  const clamped = progress < 0 ? 0 : progress > 1 ? 1 : progress;
  return Math.min(Math.floor(clamped * count), count - 1);
}

// The last step whose top has crossed 45 % of the viewport is lit. Once the
// section's bottom is on screen the last step is lit even if its top never
// crossed; the 1 px tolerance absorbs sub-pixel rounding. A null sectionBottom
// means there is no section element.
function activeStepIndex({ stepTops, viewportHeight, sectionBottom }) {
  const readLine = viewportHeight * 0.45;
  let current = 0;
  stepTops.forEach((top, i) => {
    if (top <= readLine) current = i;
  });
  if (sectionBottom !== null && sectionBottom <= viewportHeight + 1) {
    current = stepTops.length - 1;
  }
  return current;
}

function enhanceApproachSteps() {
  const container = document.querySelector('[data-approach-steps]');
  const steps = container ? [...container.querySelectorAll('.step')] : [];
  if (!steps.length) return;
  if (!motionAllowed({ reducedMotion: prefersReducedMotion(), hasRaf: 'requestAnimationFrame' in window })) return;
  const STEP_HOLD_MS = 140;
  let current = -1;
  let target = 0;
  let timer = null;
  const show = (index) => {
    current = index;
    steps.forEach((step, i) => step.classList.toggle('active', i === index));
  };
  const tick = () => {
    timer = null;
    if (current === target) return;
    const next = current < target ? current + 1 : current - 1;
    show(next);
    if (next !== target) timer = setTimeout(tick, STEP_HOLD_MS);
  };
  followScroll(() => {
    const rect = container.getBoundingClientRect();
    const readLine = window.innerHeight * 0.45;
    const progress = rect.height > 0 ? (readLine - rect.top) / rect.height : 0;
    target = stepFromProgress(progress, steps.length);
    if (current === -1) {
      show(target);
      return;
    }
    if (current !== target && timer === null) tick();
  });
}

export { activeStepIndex, enhanceApproachSteps, stepFromProgress };
