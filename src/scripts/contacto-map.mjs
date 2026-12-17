// Contacto page studio map (#56, T3 spec S9): build-time helper, not shipped to
// the browser (the map iframe is rendered by ContactSection.astro and loads on
// page view, owner L8 "map should be loaded by default").
//
// The keyless Google Maps embed URL is built from the Google place name plus
// the already-published street and district; no coordinates are added. The
// maps.app.goo.gl short link cannot be embedded and stays the fallback link.

function mapEmbedUrl(query) {
  const value = String(query || '').trim();
  if (!value) throw new Error('mapEmbedUrl: a query is required');
  return 'https://www.google.com/maps?q=' + encodeURIComponent(value) + '&output=embed';
}

export { mapEmbedUrl };
