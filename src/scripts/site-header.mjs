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

// The bar hides once the threshold element's top has reached the threshold line
// (the home's closing section uses the viewport top, 0 px) while scrolling down.
// A focused header link or an open mobile menu keeps it visible.
function barHidden({ closingTop, threshold = 0, goingDown, focused, menuOpen }) {
  return closingTop <= threshold && goingDown && !focused && !menuOpen;
}

// Contacto has no closing section (#cierre): its threshold is the shared footer
// (#pie), which is at least one viewport tall (footer.css min-height: 100vh). At
// maximum scroll its top reaches only ~+0.2 px, so the 0 px home rule never hid
// the bar on common desktop viewports (800, 900, 1080 px tall). The footer rule
// hides once the footer has risen into the top half of the viewport, which every
// viewport height reaches while the footer fills the screen.
function footerBarHidden({ footerTop, viewportHeight, goingDown, focused, menuOpen }) {
  return barHidden({
    closingTop: footerTop,
    threshold: viewportHeight / 2,
    goingDown,
    focused,
    menuOpen,
  });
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

  // Every inner page keeps the solid bar (owner polish): the over-hero state is
  // keyed off the header's nav--solid class, set from isHome. Only the language
  // home observes #top and toggles nav--hero.
  const solid = Boolean(header && header.classList.contains('nav--solid'));

  // Opaque by default. The initial state is set once, synchronously, so nothing flashes on load.
  if (!solid && header && hero && 'IntersectionObserver' in window) {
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
  // (Contacto) uses the shared footer (#pie) with the reachable footer rule.
  const closing = document.getElementById('cierre') || document.getElementById('pie');
  if (header && closing && 'requestAnimationFrame' in window) {
    const usesFooter = closing.id !== 'cierre';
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
      const hidden = usesFooter
        ? footerBarHidden({
            footerTop: closingTop,
            viewportHeight: window.innerHeight,
            goingDown,
            focused,
            menuOpen,
          })
        : barHidden({ closingTop, goingDown, focused, menuOpen });
      header.classList.toggle('nav--hidden', hidden);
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

export { barHidden, enhanceSiteHeader, footerBarHidden, heroCoversBar, menuTabTarget, nextGoingDown };
