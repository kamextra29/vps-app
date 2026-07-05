// Petits utilitaires d'interface partagés par les vues

export function echap(texte) {
  return String(texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formaterDate(iso) {
  if (!iso) return '';
  const [a, m, j] = iso.slice(0, 10).split('-');
  return `${j}/${m}/${a}`;
}

export function sansAccents(texte) {
  return String(texte ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function debounce(fn, delai = 400) {
  let minuterie = null;
  return (...args) => {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => fn(...args), delai);
  };
}

let bandeau = null;

export function afficherErreur(message) {
  if (!bandeau) {
    bandeau = document.createElement('div');
    bandeau.style.cssText =
      'position:fixed;top:0;left:0;right:0;z-index:100;background:var(--danger-fond);' +
      'color:var(--danger);padding:12px 16px;text-align:center;font-size:0.9rem;' +
      'border-bottom:1px solid var(--danger);';
    document.body.appendChild(bandeau);
  }
  bandeau.textContent = message;
  bandeau.hidden = false;
  clearTimeout(bandeau._minuterie);
  bandeau._minuterie = setTimeout(() => { bandeau.hidden = true; }, 6000);
}

export async function sauvegarder(fn) {
  try {
    await fn();
  } catch (e) {
    console.error(e);
    afficherErreur("Stockage plein ou indisponible — supprimez d'anciennes visites depuis l'accueil.");
  }
}
