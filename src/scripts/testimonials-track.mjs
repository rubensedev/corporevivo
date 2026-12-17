// Testimonials scroll, inlined after scroll-progress.mjs. The section pins; the
// scroll sweeps the video rail horizontally and moves the quote mosaic (vertically
// on desktop, horizontally below 1025 px). The video facades are click-to-load:
// nothing loads from YouTube until the visitor plays one.

// The no-cookie embed URL of one video testimonial: autoplay on the visitor's
// click, related videos limited to the channel, and inline playback on phones.
function videoEmbedUrl(id) {
  return (
    'https://www.youtube-nocookie.com/embed/' +
    encodeURIComponent(id) +
    '?autoplay=1&rel=0&playsinline=1'
  );
}

// Progress 0 to 1 of the pinned run. Desktop runs from the section top; mobile runs
// from the pin's flow position (pinTop), because the heading block sits in flow above
// it. A settled run has nothing to travel and stays at 0.
function testimonialProgress({ mobile, settled, top, pinTop, total, travel }) {
  if (settled) return 0;
  return mobile ? clamp01((top - pinTop) / travel) : clamp01(top / total);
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
  // Below the desktop breakpoint the pinned screen holds the shorts, the quote strip, the
  // reviews link and the channel link. The heading and intro move into the flow before
  // the pin, inside their own wrap, so they scroll away first.
  const mobile = !desktop;
  let head = null;
  if (mobile) {
    head = section.querySelector('.testi-head');
    if (head) {
      const flow = document.createElement('div');
      flow.className = 'wrap';
      head.parentNode.insertBefore(flow, head);
      flow.appendChild(head);
      section.insertBefore(flow, section.firstElementChild);
    }
  }
  const quotes = [...section.querySelectorAll('.quote')];
  const update = () => {
    // The pinned run is as long as its content asks: the larger of the rail's horizontal
    // overflow and the mosaic's overflow, so no empty ground follows the last content.
    // The section height in site.css is the fallback before the first frame.
    const maxV = Math.max(rail.scrollWidth - rail.clientWidth, 0);
    const maxM = mobile
      ? Math.max(mosaic.scrollWidth - reel.clientWidth, 0)
      : Math.max(mosaic.offsetHeight - reel.clientHeight, 0);
    const travel = Math.max(maxV, maxM);
    let wantH;
    let total;
    let pinTop = 0;
    let settled;
    if (mobile) {
      // The pin's flow position comes from the head block above it, which never sticks.
      // A stuck pin's own offsetTop includes the stick offset and would grow the section
      // on every frame.
      const headMb = head ? parseFloat(getComputedStyle(head).marginBottom) || 0 : 0;
      const pinMt = parseFloat(getComputedStyle(pin).marginTop) || 0;
      pinTop = head
        ? head.offsetTop + head.offsetHeight + Math.max(headMb, pinMt)
        : 0;
      // The still height leaves room for the strip, the reviews link and the channel
      // link: the strip's tallest card, the pin's gaps and the boxes below. These are
      // box sizes the slot height cannot change, so setting the variable never feeds
      // back into the measure.
      const gap = parseFloat(getComputedStyle(pin).rowGap) || 0;
      const gaps = gap * (2 + (reviews ? 1 : 0));
      // The links' own top margins count too: without them the links overflow the pin
      // by exactly that margin.
      const ctaMt = parseFloat(getComputedStyle(cta).marginTop) || 0;
      const reviewsMt = reviews ? parseFloat(getComputedStyle(reviews).marginTop) || 0 : 0;
      const reviewsH = reviews ? reviews.offsetHeight : 0;
      const fit = Math.round(
        mosaic.offsetHeight + reviewsH + reviewsMt + cta.offsetHeight + ctaMt + gaps,
      );
      if (Math.abs((parseFloat(section.style.getPropertyValue('--testi-fit')) || 0) - fit) > 1) {
        section.style.setProperty('--testi-fit', fit + 'px');
      }
      wantH = Math.round(pinTop + pin.offsetHeight + travel);
      total = pinTop + travel;
      settled = travel <= 0;
    } else {
      wantH = Math.round(window.innerHeight + travel);
      total = section.offsetHeight - window.innerHeight;
      settled = total <= 0;
    }
    if (Math.abs(section.offsetHeight - wantH) > 1) section.style.height = wantH + 'px';
    const top = -section.getBoundingClientRect().top;
    const pt = testimonialProgress({ mobile, settled, top, pinTop, total, travel });
    rail.style.transform = 'translateX(' + -pt * maxV + 'px)';
    if (mobile) {
      mosaic.style.transform = settled ? '' : 'translateX(' + (-pt * maxM).toFixed(2) + 'px)';
    } else {
      mosaic.style.transform = settled ? '' : 'translateY(' + (-pt * maxM).toFixed(2) + 'px)';
    }
    quotes.forEach((el, i) => {
      el.classList.toggle('in', quoteRevealed({ index: i, count: quotes.length, progress: pt, settled }));
    });
  };
  followScroll(update);
}

export { enhanceTestimonials, quoteRevealed, testimonialProgress, videoEmbedUrl };
