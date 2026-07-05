// Rangée de vignettes + bouton photo d'un point, avec visionneuse plein écran.
// Disponible quel que soit le statut du point (bonnes pratiques comprises).
import { photosDuPoint, ajouterPhoto, supprimerPhoto } from './db.js';
import { capturer, compresser } from './photo.js';
import { afficherErreur, sauvegarder } from './ui.js';

function ouvrirVisionneuse(photo, apresSuppression) {
  const fond = document.createElement('div');
  fond.style.cssText =
    'position:fixed;inset:0;z-index:50;background:rgba(0,0,0,0.9);display:flex;' +
    'flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:14px;';
  const url = URL.createObjectURL(photo.blob);
  fond.innerHTML = `
    <img src="${url}" alt="Photo" style="max-width:100%;max-height:75dvh;border-radius:8px;">
    <div style="display:flex;gap:10px;">
      <button data-fermer style="min-width:120px;">Fermer</button>
      ${apresSuppression ? '<button data-supprimer class="btn-danger" style="min-width:120px;background:#fff;">Supprimer</button>' : ''}
    </div>`;
  const fermer = () => { URL.revokeObjectURL(url); fond.remove(); };
  fond.querySelector('[data-fermer]').addEventListener('click', fermer);
  fond.addEventListener('click', e => { if (e.target === fond) fermer(); });
  fond.querySelector('[data-supprimer]')?.addEventListener('click', async () => {
    if (!confirm('Supprimer cette photo ?')) return;
    await sauvegarder(() => supprimerPhoto(photo.id));
    fermer();
    apresSuppression();
  });
  document.body.appendChild(fond);
}

export function monterPhotosPoint(zone, visiteId, pointId, lectureSeule = false) {
  let urls = [];

  async function rendre() {
    urls.forEach(u => URL.revokeObjectURL(u));
    urls = [];
    const photos = await photosDuPoint(visiteId, pointId);
    zone.innerHTML = '';
    const rangee = document.createElement('div');
    rangee.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
    for (const photo of photos) {
      const url = URL.createObjectURL(photo.blob);
      urls.push(url);
      const vignette = document.createElement('button');
      vignette.setAttribute('aria-label', 'Voir la photo');
      vignette.style.cssText =
        'width:64px;height:64px;padding:0;border-radius:8px;overflow:hidden;flex-shrink:0;';
      vignette.innerHTML = `<img src="${url}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">`;
      vignette.addEventListener('click', () =>
        ouvrirVisionneuse(photo, lectureSeule ? null : rendre));
      rangee.appendChild(vignette);
    }
    if (!lectureSeule) {
      const btn = document.createElement('button');
      btn.setAttribute('aria-label', 'Prendre une photo');
      btn.style.cssText = 'width:64px;height:64px;padding:0;border-radius:8px;font-size:1.5rem;flex-shrink:0;';
      btn.textContent = '📷';
      btn.addEventListener('click', async () => {
        const fichier = await capturer();
        if (!fichier) return; // capture annulée : ignorée silencieusement
        try {
          const blob = await compresser(fichier);
          await sauvegarder(() => ajouterPhoto({ visiteId, pointId, blob }));
          await rendre();
        } catch (e) {
          console.error(e);
          afficherErreur("Impossible de lire cette photo.");
        }
      });
      rangee.appendChild(btn);
    }
    if (rangee.children.length) zone.appendChild(rangee);
    zone.hidden = !rangee.children.length;
  }

  rendre();
}
