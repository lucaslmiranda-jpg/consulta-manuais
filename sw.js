// Guarda a "casca" do aplicativo no aparelho para ele abrir sem internet.
// Os manuais NAO passam por aqui: ficam no guarda-volumes do proprio aparelho.
const VERSAO = 'casca-v3';
const ARQUIVOS = [
  './', 'index.html', 'manifest.webmanifest',
  'icone-180.png', 'icone-192.png', 'icone-512.png',
  'pdfjs/pdf.min.js', 'pdfjs/pdf.worker.min.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!u.pathname.startsWith(new URL('./', location.href).pathname)) return; // fora da casca (ex.: /pacote)
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request))
  );
});
