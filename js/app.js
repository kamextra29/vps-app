import { vueAccueil } from './vues/accueil.js';
import { vueVisite } from './vues/visite.js';

const conteneur = document.getElementById('app');

const routes = {
  '': vueAccueil,
  'visite': vueVisite,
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
