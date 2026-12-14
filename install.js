// Everything in the game still works online if persistent storage is unavailable.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'})
      .catch(() => {});
  }, {once: true});
}
