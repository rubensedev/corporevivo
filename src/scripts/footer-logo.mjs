// Footer logo reveal, inlined by SiteFooter.astro. Only function declarations at the top
// level: every inline script on a page shares one global scope.
//
// The row sits in normal flow at the very end of the page, and the reveal runs on a
// clock, not on a scroll runway. When the row arrives, three phases play:
//   1 the pictogram and the centre letters rise from below in a fade and a blur;
//   2 the other letters follow outward from the centre (the delay grows with the
//     distance to the centre, through the CSS variable --d);
//   3 the blur clears and the name settles.
// Without script or under reduced motion the markup keeps the static resting state.

// The reveal decision from the visible ratio of the logo row: 'in' at least half visible,
// 'out' below 15 % visible, null in between (the state holds). The gap keeps a small scroll
// up at the page end from snapping the visible logo back to hidden.
function revealPhase(ratio) {
  if (ratio >= 0.5) return 'in';
  if (ratio < 0.15) return 'out';
  return null;
}

// Distance of a letter from the centre letter, as the CSS value of --d: 0 at the centre
// and 1 at the outermost letter.
function letterDistance({ index, count }) {
  const centre = (count - 1) / 2;
  return centre ? (Math.abs(index - centre) / centre).toFixed(3) : '0';
}

// The name's characters, one per UTF-16 code unit, without surrounding whitespace.
function nameLetters(text) {
  return text.trim().split('');
}

function enhanceFooterName() {
  const row = document.querySelector('.footer-name-row');
  const name = document.getElementById('footer-name');
  if (!row || !name) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const mark = name.querySelector('.footer-mark-w');
  const chars = nameLetters(name.textContent || '');
  name.textContent = '';
  if (mark) name.appendChild(mark);
  const letters = chars.map((char) => {
    const span = document.createElement('span');
    span.textContent = char;
    name.appendChild(span);
    return span;
  });
  letters.forEach((span, i) => {
    span.style.setProperty('--d', letterDistance({ index: i, count: letters.length }));
  });
  if (mark) mark.style.setProperty('--d', '1');
  name.classList.add('footer-name--armed');
  // The row is the element that reaches the viewport: the name is taller than the cut.
  const io = new IntersectionObserver(
    (entries) => {
      const phase = revealPhase(entries[0].intersectionRatio);
      if (phase === 'in') name.classList.add('is-in');
      else if (phase === 'out') name.classList.remove('is-in');
    },
    { threshold: [0, 0.15, 0.5, 1] },
  );
  io.observe(row);
}

export { enhanceFooterName, letterDistance, nameLetters, revealPhase };
