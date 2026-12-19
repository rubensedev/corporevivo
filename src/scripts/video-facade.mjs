// Click-to-load video facades shared by the home testimonials rail (#49,
// spec S7 of odd/tasks/home-real-content.md) and the Sobre mí Shorts (#55,
// spec S6): a native button with a local thumbnail and a play affordance. On
// click, tap or Enter/Space the script swaps the facade for a lazy 9:16
// youtube-nocookie iframe. Nothing loads from YouTube before the visitor
// plays a video.

// The no-cookie embed URL of one video: autoplay on the visitor's click,
// related videos limited to the channel, and inline playback on phones.
function videoEmbedUrl(id) {
  return (
    'https://www.youtube-nocookie.com/embed/' +
    encodeURIComponent(id) +
    '?autoplay=1&rel=0&playsinline=1'
  );
}

// Binds every [data-video-facade] inside `root` (or the document): click, tap
// and Enter/Space all fire the native button's click handler, which replaces
// it with the lazy youtube-nocookie iframe carrying the video id and title.
function enhanceVideoFacades(root) {
  const scope = root || document;
  if (!scope || typeof scope.querySelectorAll !== 'function') return;
  scope.querySelectorAll('[data-video-facade]').forEach((button) => {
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
}

export { enhanceVideoFacades, videoEmbedUrl };
