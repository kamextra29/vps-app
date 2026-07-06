// Service worker cache-first : l'appli fonctionne entièrement hors-ligne
const CACHE = 'vps-v4';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/grille.js',
  './js/modele.js',
  './js/db.js',
  './js/ui.js',
  './js/logo.js',
  './js/photo.js',
  './js/photos-ui.js',
  './js/signature.js',
  './js/vues/accueil.js',
  './js/vues/visite.js',
  './js/vues/cloture.js',
  './js/vues/consultation.js',
  './js/export/pdf.js',
  './js/export/word.js',
  './js/export/partage.js',
  './libs/jspdf.umd.min.js',
  './libs/docx.umd.js',
  './icons/icone-192.png',
  './icons/icone-512.png',
];

self.addEventListener('install', evenement => {
  evenement.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', evenement => {
  evenement.waitUntil(
    caches.keys().then(cles =>
      Promise.all(cles.filter(cle => cle !== CACHE).map(cle => caches.delete(cle)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evenement => {
  const requete = evenement.request;
  if (requete.method !== 'GET' || !requete.url.startsWith(self.location.origin)) return;
  evenement.respondWith(
    caches.match(requete, { ignoreSearch: true }).then(reponse => {
      if (reponse) return reponse;
      return fetch(requete).then(reponseReseau => {
        if (reponseReseau.ok) {
          const copie = reponseReseau.clone();
          caches.open(CACHE).then(cache => cache.put(requete, copie));
        }
        return reponseReseau;
      });
    })
  );
});

self.addEventListener('message', evenement => {
  if (evenement.data && evenement.data.type === 'SKIP_WAITING') self.skipWaiting();
});
