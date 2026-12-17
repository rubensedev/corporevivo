// Approach step markers. Inlined after scroll-progress.mjs.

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
  const section = document.querySelector('[data-approach]');
  followScroll(() => {
    const current = activeStepIndex({
      stepTops: steps.map((step) => step.getBoundingClientRect().top),
      viewportHeight: window.innerHeight,
      sectionBottom: section ? section.getBoundingClientRect().bottom : null,
    });
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
  });
}

export { activeStepIndex, enhanceApproachSteps };
