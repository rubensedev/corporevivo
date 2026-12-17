// Site header script, inlined by SiteHeader.astro. Only function declarations at the top
// level: every inline script on a page shares one global scope.

// The bar is transparent while the hero's bottom edge is below the bar's bottom edge.
function heroCoversBar({ heroBottom, barHeight }) {
  return heroBottom > barHeight;
}

// Scroll direction: a larger offset is scrolling down. An unchanged offset keeps the
// previous direction.
function nextGoingDown({ y, lastY, goingDown }) {
  if (y > lastY) return true;
  if (y < lastY) return false;
  return goingDown;
}

// The bar hides once the closing section's top has reached the viewport top (0 px)
// while scrolling down. A focused header link or an open mobile menu keeps it visible.
function barHidden({ closingTop, goingDown, focused, menuOpen }) {
  return closingTop <= 0 && goingDown && !focused && !menuOpen;
}

// Focus group of the mobile menu: the button, then the panel's links and inputs.
// Returns the index to focus when Tab or Shift+Tab leaves the group at either end, or
// null when the browser moves focus itself. An index of -1 (focus outside the group)
// is pulled in at the matching end.
function menuTabTarget({ length, index, shiftKey }) {
  if (shiftKey && index <= 0) return length - 1;
  if (!shiftKey && (index === length - 1 || index === -1)) return 0;
  return null;
}

function enhanceSiteHeader() {
  const header = document.querySelector('.nav');
  const hero = document.getElementById('top');

  // Opaque by default. The initial state is set once, synchronously, so nothing flashes on load.
  if (header && hero && 'IntersectionObserver' in window) {
    const heroIo = new IntersectionObserver(
      (entries) => {
        header.classList.toggle('nav--hero', entries[0].isIntersecting);
      },
      { rootMargin: -header.offsetHeight + 'px 0px 0px 0px', threshold: 0 },
    );
    header.classList.toggle(
      'nav--hero',
      heroCoversBar({ heroBottom: hero.getBoundingClientRect().bottom, barHeight: header.offsetHeight }),
    );
    heroIo.observe(hero);
  }

  // Desktop only (≥ 1025 px): below it the bar never hides. The class is re-checked on
  // every scroll frame, because an intersection observer misses the exact crossing.
  // The threshold is the home's closing section (#cierre); a page without one
  // (Contacto) hides once the shared footer (#pie) reaches the top instead.
  const closing = document.getElementById('cierre') || document.getElementById('pie');
  if (header && closing && 'requestAnimationFrame' in window) {
    const desktop = window.matchMedia('(min-width: 1025px)');
    let hideTicking = false;
    let lastY = window.pageYOffset;
    let goingDown = false;
    const apply = () => {
      hideTicking = false;
      if (!desktop.matches) {
        header.classList.remove('nav--hidden');
        return;
      }
      const closingTop = closing.getBoundingClientRect().top;
      const focused = header.contains(document.activeElement);
      const menuOpen = header.classList.contains('menu-open');
      header.classList.toggle('nav--hidden', barHidden({ closingTop, goingDown, focused, menuOpen }));
    };
    const onHideScroll = () => {
      const y = window.pageYOffset;
      goingDown = nextGoingDown({ y, lastY, goingDown });
      lastY = y;
      if (hideTicking) return;
      hideTicking = true;
      requestAnimationFrame(apply);
    };
    window.addEventListener('scroll', onHideScroll, { passive: true });
    window.addEventListener('resize', onHideScroll);
    apply();
  }

  // Mobile menu: reveals with aria-expanded; a link click, Escape or a desktop viewport
  // closes it; Tab stays between the button and the panel; the page does not scroll behind it.
  const btn = document.getElementById('menu-btn');
  const panel = document.getElementById('mobile-menu');
  if (!header || !btn || !panel) return;
  let open = false;
  const set = (next) => {
    if (next === open) return;
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-open-scroll', open);
  };
  btn.addEventListener('click', () => {
    set(!open);
  });
  panel.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (a) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      set(false);
      btn.focus();
      return;
    }
    if (e.key !== 'Tab') return;
    const group = [btn, ...panel.querySelectorAll('a, input')];
    const target = menuTabTarget({ length: group.length, index: group.indexOf(document.activeElement), shiftKey: e.shiftKey });
    if (target !== null) {
      group[target].focus();
      e.preventDefault();
    }
  });
  const mq = window.matchMedia('(min-width: 1025px)');
  const onViewportChange = () => {
    if (mq.matches && open) set(false);
  };
  if (mq.addEventListener) mq.addEventListener('change', onViewportChange);
}

export { barHidden, enhanceSiteHeader, heroCoversBar, menuTabTarget, nextGoingDown };
