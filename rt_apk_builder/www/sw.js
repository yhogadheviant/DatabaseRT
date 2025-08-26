self.addEventListener('install', event => {
  self.skipWaiting();
});
self.addEventListener('fetch', event => {
  // simple offline - just let browser handle requests (assets are cached by browser after first load)
});
