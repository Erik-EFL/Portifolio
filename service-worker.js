const IS_DEV_SERVER = self.location.port === '5173';

// Nome de cache ESTÁTICO e versionado à mão. `Date.now()` fazia o NOME mudar a
// cada execução do script, mas os bytes do service-worker.js servido nunca
// mudavam: o navegador nunca detectava update, o activate nunca rodava e o
// cache velho (com o index.html de um deploy antigo) nunca era apagado. Era a
// raiz do erro "Failed to load module script ... MIME type text/html" em prod:
// o HTML cacheado referenciava um asset com hash que não existe mais e o
// rewrite de SPA da Vercel (vercel.json) respondia o próprio index.html no
// lugar dele. Bumpar a versão a cada mudança de política de cache.
const CACHE_NAME = 'portifolio-static-v1';

self.addEventListener('install', () => {
  // Nada de precache: os únicos artefatos imutáveis são /assets/* com hash e
  // entram pelo runtime (abaixo). skipWaiting faz o SW novo assumir já nesta
  // navegação, antecipando o purge do activate (em dev, garante que o
  // self-destruct rode na próxima navegação).
  self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  // No dev server: não intercepta nada — cachear aqui congelava a árvore antiga do Vite
  if (IS_DEV_SERVER) return;

  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // API da edge etc.: rede pura

  // Navegação (HTML): SEMPRE rede primeiro. O cache é só fallback offline e é
  // reescrito a cada resposta boa — nunca é lido enquanto a rede responde.
  // É isso que impede o navegador de receber o index.html de um deploy antigo.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(url.href, copy));
          }
          return response;
        })
        .catch(() => caches.match(url.href).then(cached => cached || caches.match('/')))
    );
    return;
  }

  // Assets com hash sob /assets/: imutáveis por construção, cache-first é seguro.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(url.href).then(
        cached =>
          cached ||
          fetch(request).then(response => {
            if (response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(url.href, copy));
            }
            return response;
          })
      )
    );
  }
  // Todo o resto (manifest, sitemap, robots.txt, service-worker.js, imagens da
  // raiz): rede pura — nada disso é cacheado.
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Limpa TODA cache que não seja a atual — inclusive as da era antiga
    // (my-web-app-cache-*), onde estava preso o index.html do incidente.
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );

    if (IS_DEV_SERVER) {
      // Autodestruição no dev server: mata o registro e recarrega as abas controladas
      await self.registration.unregister();
      const clientList = await self.clients.matchAll({ includeUncontrolled: true });
      clientList.forEach((client) => {
        try {
          client.navigate('/');
        } catch (err) {
          console.log('Error navigating client: ', err);
        }
      });
      return;
    }

    await self.clients.claim();
  })());
});