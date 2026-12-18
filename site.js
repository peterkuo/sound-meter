'use strict';

// Keep website-only services out of the portable file.
// Manual language selection removes the URL override in app.js.
function syncCanonical() {
  const lang = new URLSearchParams(location.search).get('lang');
  const key = Object.hasOwn(messages,lang) ? lang : 'x-default';
  const alternate = document.querySelector('link[hreflang="' + key + '"]');
  document.querySelector('link[rel="canonical"]').href = alternate.href;
}
syncCanonical();
document.getElementById('language').addEventListener('change',syncCanonical);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));
}
