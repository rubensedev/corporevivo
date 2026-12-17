// Services track, inlined after scroll-progress.mjs. Below 1025 px a card has no
// hover, so a tap reveals its panel and the first tap never follows the card link;
// aria-expanded tells screen readers which card is open.

function enhanceServicesTrack() {
  const PIN_RUN_PX = 900;
  const section = document.querySelector('[data-services]');
  const track = document.querySelector('[data-services-track]');
  if (!section || !track) return;
  const desktop = window.matchMedia('(min-width: 1025px)').matches;
  if (!motionAllowed({ reducedMotion: prefersReducedMotion(), hasRaf: 'requestAnimationFrame' in window })) return;
  document.documentElement.classList.add('fx');
  // The pinned run is not limited to desktop: below the breakpoint the same pinned
  // CSS runs in svh units, so the mobile URL bar cannot change its height. A card
  // has no hover there, so the tap reveal is wired instead.
  if (!desktop) {
    const cards = [...track.querySelectorAll('.svc-card')];
    const closeCard = (card) => {
      card.classList.remove('svc-open');
      card.setAttribute('aria-expanded', 'false');
    };
    const closeCards = (keep) => {
      cards.forEach((card) => {
        if (card !== keep) closeCard(card);
      });
    };
    const openCard = (card) => {
      closeCards(card);
      card.classList.add('svc-open');
      card.setAttribute('aria-expanded', 'true');
    };
    cards.forEach((card) => {
      card.setAttribute('aria-expanded', 'false');
      card.addEventListener('click', (e) => {
        if (!card.classList.contains('svc-open')) {
          e.preventDefault();
          openCard(card);
          return;
        }
        if (e.target.closest('.svc-btn')) return;
        // A keyboard-opened card stays open while it has focus.
        if (card.matches(':focus-visible')) return;
        e.preventDefault();
        closeCard(card);
      });
      card.addEventListener('focusin', () => {
        if (card.matches(':focus-visible')) openCard(card);
      });
      card.addEventListener('focusout', () => closeCard(card));
    });
  }
  const pin = section.querySelector('.services-pin');
  followScroll(() => {
    // The pin is the first child, so its flow position is the section's top
    // padding. pin.offsetTop is avoided: while stuck it includes the stick
    // offset, and the section would grow every frame. The section holds that
    // flow position, the run and the pin's own height.
    const pinTop = parseFloat(getComputedStyle(section).paddingTop) || 0;
    const stick = parseFloat(getComputedStyle(pin).top) || 0;
    const height = Math.round(pinTop + PIN_RUN_PX + pin.offsetHeight);
    if (Math.abs(section.offsetHeight - height) > 1) section.style.height = height + 'px';
    const progress = runProgress({
      startLine: stick,
      sectionTop: section.getBoundingClientRect().top,
      paddingTop: pinTop,
      length: PIN_RUN_PX,
    });
    const max = Math.max(track.scrollWidth - track.clientWidth, 0);
    track.style.transform = 'translateX(' + (-progress * max) + 'px)';
  });
}

export { enhanceServicesTrack };
