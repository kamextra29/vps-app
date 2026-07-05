import { NOTES, pointParId } from '../grille.js';
import { pointsEnEcart, pointsNonRenseignes } from '../modele.js';
import { lireVisite, sauverVisite, photosDuPoint } from '../db.js';
import { echap, debounce, sauvegarder } from '../ui.js';
import { creerSignature } from '../signature.js';

export async function vueCloture(conteneur, id) {
  const visite = await lireVisite(id);
  if (!visite) { location.hash = ''; return; }
  if (visite.statut === 'cloturee') { location.hash = `#/consultation/${id}`; return; }

  const ecarts = pointsEnEcart(visite);
  const nonRenseignes = pointsNonRenseignes(visite);
  const sauverDebounce = debounce(() => sauvegarder(() => sauverVisite(visite)), 400);

  conteneur.innerHTML = `
    <div class="barre-haut">
      <button class="btn-retour" data-retour aria-label="Retour à la saisie">←</button>
      <div class="titre"><h1 style="font-size:1.05rem;">Clôture de la visite</h1>
        <p>${echap(visite.entete.lieu.trim() || 'Lieu non renseigné')}</p></div>
    </div>
    <div class="ecran">
      ${nonRenseignes.length ? `
        <div class="carte" style="background:var(--ecart-fond);border-color:var(--ecart-bord);">
          <strong style="color:var(--ecart);">${nonRenseignes.length} point${nonRenseignes.length > 1 ? 's' : ''} non renseigné${nonRenseignes.length > 1 ? 's' : ''}</strong>
          <ul style="margin:6px 0 0;padding-left:18px;font-size:0.85rem;color:var(--texte-2);">
            ${nonRenseignes.slice(0, 8).map(pid => `<li>${echap(pointParId(pid).libelle)}</li>`).join('')}
            ${nonRenseignes.length > 8 ? `<li>… et ${nonRenseignes.length - 8} autres</li>` : ''}
          </ul>
          <p style="margin:6px 0 0;font-size:0.85rem;color:var(--texte-2);">Vous pouvez tout de même clôturer, ou revenir à la saisie.</p>
        </div>` : ''}
      <h2>Écarts constatés (${ecarts.length})</h2>
      ${ecarts.length ? ecarts.map(p => `
        <div class="carte" style="border-color:var(--ecart-bord);">
          <p style="margin:0;font-size:0.95rem;">${echap(p.libelle)}</p>
          ${visite.points[p.id].observation ? `<p style="margin:6px 0 0;font-size:0.9rem;color:var(--ecart);">${echap(visite.points[p.id].observation)}</p>` : ''}
          <div data-photos-ecart="${p.id}" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;"></div>
        </div>`).join('')
      : '<p style="color:var(--texte-2);margin:0;">Aucun écart constaté.</p>'}
      <div>
        <label for="commentaires">Commentaires</label>
        <textarea id="commentaires" rows="3">${echap(visite.commentaires)}</textarea>
      </div>
      <div>
        <label for="ameliorations">Points d'amélioration</label>
        <textarea id="ameliorations" rows="3">${echap(visite.pointsAmelioration)}</textarea>
      </div>
      <h2>Signatures</h2>
      <div class="carte" id="signature-operateur"></div>
      <div class="carte" id="signature-representant"></div>
    </div>
    <div class="barre-bas">
      <button data-retour-saisie>Retour à la saisie</button>
      <button class="btn-primaire" data-valider>Valider la visite</button>
    </div>`;

  // Vignettes des photos des points en écart
  for (const p of ecarts) {
    const zone = conteneur.querySelector(`[data-photos-ecart="${p.id}"]`);
    const photos = await photosDuPoint(visite.id, p.id);
    for (const photo of photos) {
      const url = URL.createObjectURL(photo.blob);
      zone.insertAdjacentHTML('beforeend',
        `<img src="${url}" alt="Photo de l'écart" style="width:64px;height:64px;object-fit:cover;border-radius:8px;">`);
    }
    if (!photos.length) zone.remove();
  }

  conteneur.querySelector('#commentaires').addEventListener('input', e => {
    visite.commentaires = e.target.value;
    sauverDebounce();
  });
  conteneur.querySelector('#ameliorations').addEventListener('input', e => {
    visite.pointsAmelioration = e.target.value;
    sauverDebounce();
  });

  const signatureOperateur = creerSignature(
    conteneur.querySelector('#signature-operateur'),
    `Signature de l'opérateur${visite.entete.operateur ? ` — ${echap(visite.entete.operateur)}` : ''}`
  );
  const signatureRepresentant = creerSignature(
    conteneur.querySelector('#signature-representant'),
    `Signature du représentant SLTP / ENEDIS${visite.entete.representant ? ` — ${echap(visite.entete.representant)}` : ''}`
  );

  const allerSaisie = () => { location.hash = `#/visite/${visite.id}`; };
  conteneur.querySelector('[data-retour]').addEventListener('click', allerSaisie);
  conteneur.querySelector('[data-retour-saisie]').addEventListener('click', allerSaisie);

  conteneur.querySelector('[data-valider]').addEventListener('click', async () => {
    if (signatureOperateur.estVide() || signatureRepresentant.estVide()) {
      alert('Les deux signatures sont requises pour valider la visite.');
      return;
    }
    if (!confirm('Valider et clôturer définitivement cette visite ?\nElle ne sera plus modifiable.')) return;
    visite.signatures.operateur = signatureOperateur.versDataURL();
    visite.signatures.representant = signatureRepresentant.versDataURL();
    visite.statut = 'cloturee';
    visite.clotureeLe = new Date().toISOString();
    await sauvegarder(() => sauverVisite(visite));
    location.hash = `#/consultation/${visite.id}`;
  });
}
