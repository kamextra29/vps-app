import { vueAccueil } from './vues/accueil.js';
import { vueVisite } from './vues/visite.js';
import { vueCloture } from './vues/cloture.js';
import { vueConsultation } from './vues/consultation.js';

const conteneur = document.getElementById('app');

const routes = {
  '': vueAccueil,
  'visite': vueVisite,
  'cloture': vueCloture,
  'consultation': vueConsultation,
};

async function naviguer() {
  const morceaux = location.hash.replace(/^#\/?/, '').split('/');
  const nom = morceaux[0] || '';
  const vue = routes[nom] || routes[''];
  conteneur.innerHTML = '';
  await vue(conteneur, ...morceaux.slice(1));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', naviguer);
naviguer();

// Service worker + bannière de mise à jour (jamais de rechargement forcé)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(enregistrement => {
    // nouvelle version déjà téléchargée et en attente (ex. détectée à un lancement précédent)
    if (enregistrement.waiting && navigator.serviceWorker.controller) {
      afficherBanniereMiseAJour(enregistrement.waiting);
    }
    enregistrement.addEventListener('updatefound', () => {
      const nouveau = enregistrement.installing;
      nouveau.addEventListener('statechange', () => {
        if (nouveau.state === 'installed' && navigator.serviceWorker.controller) {
          afficherBanniereMiseAJour(nouveau);
        }
      });
    });
  }).catch(e => console.warn('Service worker non enregistré :', e));
}

function afficherBanniereMiseAJour(worker) {
  if (document.getElementById('maj-banniere')) return;
  const banniere = document.createElement('div');
  banniere.id = 'maj-banniere';
  banniere.style.cssText =
    'position:fixed;bottom:70px;left:12px;right:12px;z-index:60;background:#0C447C;color:#fff;' +
    'border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;max-width:696px;margin:0 auto;';
  banniere.innerHTML = `
    <span style="flex:1;font-size:0.9rem;">Nouvelle version disponible</span>
    <button id="maj-recharger" style="background:#fff;color:#0C447C;border:none;font-weight:600;">Recharger</button>
    <button id="maj-fermer" aria-label="Fermer" style="background:transparent;color:#fff;border:none;min-width:32px;">✕</button>`;
  document.body.appendChild(banniere);
  banniere.querySelector('#maj-fermer').addEventListener('click', () => banniere.remove());
  banniere.querySelector('#maj-recharger').addEventListener('click', () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage({ type: 'SKIP_WAITING' });
  });
}
