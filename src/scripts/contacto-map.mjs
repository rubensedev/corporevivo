// Contacto page click-to-load studio map, inlined by ContactSection.astro.
// Only function declarations at the top level: every inline script on a page
// shares one global scope. Nothing loads from Google until the visitor clicks
// «Cargar mapa»; the embed URL is built from the already-published studio
// address in 10-location.md (the maps.app.goo.gl short link cannot be embedded).

// Keyless Google Maps embed URL of one address. The address is encoded whole,
// so punctuation or accents cannot break the query; no coordinates are added.
function mapEmbedUrl(address) {
  const query = String(address || '').trim();
  if (!query) throw new Error('mapEmbedUrl: an address is required');
  return 'https://www.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed';
}

function enhanceContactoMap() {
  const frame = document.querySelector('[data-contacto-map]');
  if (!frame) return;
  const button = frame.querySelector('[data-map-load]');
  if (!button) return;
  // A native button, so click, tap and Enter/Space all fire this handler.
  button.addEventListener('click', () => {
    const address = button.getAttribute('data-map-address');
    if (!address) return;
    const iframe = document.createElement('iframe');
    iframe.className = 'map-iframe';
    iframe.src = mapEmbedUrl(address);
    iframe.title = button.getAttribute('data-map-title') || '';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.setAttribute('allowfullscreen', '');
    const facade = frame.querySelector('.map-facade');
    if (facade) facade.replaceWith(iframe);
    else frame.insertBefore(iframe, frame.firstChild);
    button.remove();
  });
}

export { enhanceContactoMap, mapEmbedUrl };
