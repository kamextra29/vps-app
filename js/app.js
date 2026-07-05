const conteneur = document.getElementById('app');

const routes = {
  '': async () => {
    conteneur.innerHTML = '<div class="ecran"><h1>Visites VPS</h1></div>';
  },
};

async function naviguer() {
  const morceaux = location.hash.replace(/^#\/?/, '').split('/');
  const nom = morceaux[0] || '';
  const vue = routes[nom] || routes[''];
  conteneur.innerHTML = '';
  await vue(...morceaux.slice(1));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', naviguer);
naviguer();
