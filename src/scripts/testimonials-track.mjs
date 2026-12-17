// Testimonials scroll, inlined after scroll-progress.mjs. The section pins; the
// scroll sweeps the video rail horizontally and moves the quote mosaic vertically
// on desktop. Below 1025 px the pinned stage holds the heading, the shorts rail
// and the channel link, and the written reviews follow below the run. The video
// facades are click-to-load: nothing loads from YouTube until the visitor plays one.

// The no-cookie embed URL of one video testimonial: autoplay on the visitor's
// click, related videos limited to the channel, and inline playback on phones.
function videoEmbedUrl(id) {
  return (
    'https://www.youtube-nocookie.com/embed/' +
    encodeURIComponent(id) +
    '?autoplay=1&rel=0&playsinline=1'
  );
}

// Progress 0 to 1 of the pinned run: from the run's top reaching the viewport top
// over its total travel. A settled run has nothing to travel and stays at 0.
function testimonialProgress({ settled, top, total }) {
  if (settled) return 0;
  return clamp01(top / total);
}

// Quote i is revealed once the run passes 6 % for the first, then one step of 0.7/count
// for each next quote. Quotes stay revealed once the run has settled.
function quoteRevealed({ index, count, progress, settled }) {
  return settled || progress > 0.06 + index * (0.7 / count);
}

function enhanceTestimonials() {
  const section = document.querySelector('[data-testimonials]');
  if (!section) return;

  // Click-to-load privacy facade: a native button, so click, tap and Enter/Space
  // all fire this handler. The facade is replaced by a lazy 9:16
  // youtube-nocookie iframe; no third party loads before it.
  section.querySelectorAll('[data-video-facade]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-video-id');
      if (!id) return;
      const frame = document.createElement('iframe');
      frame.className = 'video-frame';
      frame.src = videoEmbedUrl(id);
      frame.title = button.getAttribute('data-video-title') || '';
      frame.loading = 'lazy';
      frame.allow = 'autoplay; encrypted-media';
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('frameborder', '0');
      button.replaceWith(frame);
    });
  });

  const rail = section.querySelector('[data-testimonials-rail]');
  const mosaic = section.querySelector('[data-testimonials-mosaic]');
  const reel = section.querySelector('.testi-reel');
  const pin = section.querySelector('.testi-pin');
  const cta = section.querySelector('.channel-cta');
  const reviews = section.querySelector('.reviews-link');
  if (!rail || !mosaic || !reel || !pin || !cta) return;
  const desktop = window.matchMedia('(min-width: 1025px)').matches;
  if (!motionAllowed({ reducedMotion: prefersReducedMotion(), hasRaf: 'requestAnimationFrame' in window })) return;
  document.documentElement.classList.add('fx');
  // Below the desktop breakpoint the run holds a sticky stage (heading, shorts rail,
  // channel link) and the written reviews follow after it in flow. The heading stays
  // inside the stage so it is pinned while the rail sweeps, like the services title.
  const mobile = !desktop;
  let run = null;
  let stage = null;
  if (mobile) {
    const head = section.querySelector('.testi-head');
    run = document.createElement('div');
    run.className = 'testi-run';
    stage = document.createElement('div');
    stage.className = 'testi-stage';
    const reviewsWrap = document.createElement('div');
    reviewsWrap.className = 'testi-reviews';
    run.appendChild(stage);
    if (head) {
      const headWrap = document.createElement('div');
      headWrap.className = 'wrap';
      headWrap.appendChild(head);
      stage.appendChild(headWrap);
    }
    stage.appendChild(rail);
    stage.appendChild(cta);
    reviewsWrap.appendChild(reel);
    if (reviews) reviewsWrap.appendChild(reviews);
    pin.replaceWith(run);
    section.appendChild(reviewsWrap);
  }
  const quotes = [...section.querySelectorAll('.quote')];
  const update = () => {
    const maxV = Math.max(rail.scrollWidth - rail.clientWidth, 0);
    let maxM = 0;
    let travel;
    let wantH;
    let total;
    let settled;
    if (mobile) {
      // The still height leaves room for the pinned stage heading and channel link:
      // the stage's own padding, its row gaps and the two boxes the slot height cannot
      // change, so setting the variable never feeds back into the measure.
      const stageStyle = getComputedStyle(stage);
      const gap = parseFloat(stageStyle.rowGap) || 0;
      const padTop = parseFloat(stageStyle.paddingTop) || 0;
      const padBottom = parseFloat(stageStyle.paddingBottom) || 0;
      const headWrap = stage.querySelector('.wrap');
      const headH = headWrap ? headWrap.offsetHeight : 0;
      const headMb = headWrap ? parseFloat(getComputedStyle(headWrap).marginBottom) || 0 : 0;
      const ctaMt = parseFloat(getComputedStyle(cta).marginTop) || 0;
      const fit = Math.round(padTop + padBottom + headH + headMb + cta.offsetHeight + ctaMt + gap * 2);
      if (Math.abs((parseFloat(section.style.getPropertyValue('--testi-fit')) || 0) - fit) > 1) {
        section.style.setProperty('--testi-fit', fit + 'px');
      }
      // The run's travel sweeps the shorts rail; the reviews below are in normal flow.
      travel = maxV;
      if (Math.abs((parseFloat(section.style.getPropertyValue('--testi-travel')) || 0) - travel) > 1) {
        section.style.setProperty('--testi-travel', travel + 'px');
      }
      total = travel;
      settled = travel <= 0;
    } else {
      maxM = Math.max(mosaic.offsetHeight - reel.clientHeight, 0);
      travel = Math.max(maxV, maxM);
      wantH = Math.round(window.innerHeight + travel);
      total = section.offsetHeight - window.innerHeight;
      settled = total <= 0;
    }
    if (!mobile && Math.abs(section.offsetHeight - wantH) > 1) section.style.height = wantH + 'px';
    const top = mobile ? -run.getBoundingClientRect().top : -section.getBoundingClientRect().top;
    const pt = testimonialProgress({ settled, top, total });
    rail.style.transform = 'translateX(' + -pt * maxV + 'px)';
    if (!mobile) {
      mosaic.style.transform = settled ? '' : 'translateY(' + (-pt * maxM).toFixed(2) + 'px)';
    }
    quotes.forEach((el, i) => {
      el.classList.toggle('in', quoteRevealed({ index: i, count: quotes.length, progress: pt, settled }));
    });
  };
  followScroll(update);
}

export { enhanceTestimonials, quoteRevealed, testimonialProgress, videoEmbedUrl };
