import { listerVisites, sauverVisite, supprimerVisite } from '../db.js';
import { nouvelleVisite, progression } from '../modele.js';
import { echap, formaterDate, sansAccents, sauvegarder } from '../ui.js';

function carteVisite(v) {
  const lieu = v.entete.lieu.trim() || '(lieu non renseigné)';
  const operateur = v.entete.operateur.trim() || '(opérateur non renseigné)';
  const { notes, total } = progression(v);
  const badge = v.statut === 'cloturee'
    ? '<span class="badge" style="background:var(--ok-fond);color:var(--ok);">Clôturée</span>'
    : `<span class="badge">${notes}/${total}</span>`;
  const cible = v.statut === 'cloturee' ? 'consultation' : 'visite';
  return `
    <div class="carte" style="display:flex;align-items:center;gap:10px;">
      <a href="#/${cible}/${v.id}" style="flex:1;min-width:0;text-decoration:none;color:inherit;">
        <div style="display:flex;align-items:center;gap:8px;">
          <strong style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${echap(lieu)}</strong>
          ${badge}
        </div>
        <div style="font-size:0.85rem;color:var(--texte-2);margin-top:4px;">
          ${echap(operateur)} · ${formaterDate(v.entete.dateVisite)}
        </div>
      </a>
      <button class="btn-danger" data-supprimer="${v.id}" aria-label="Supprimer la visite" style="min-width:44px;width:44px;padding:0;">🗑</button>
    </div>`;
}

export async function vueAccueil(conteneur) {
  const visites = await listerVisites();

  conteneur.innerHTML = `
    <div class="barre-haut"><div class="titre"><h1>Visites VPS</h1></div></div>
    <div class="ecran">
      <button class="btn-primaire" id="nouvelle" style="min-height:56px;font-size:1.05rem;">+ Nouvelle visite</button>
      <input type="search" id="recherche" placeholder="Rechercher (lieu, opérateur, date)" autocomplete="off">
      <div id="listes"></div>
    </div>`;

  const zone = conteneur.querySelector('#listes');

  function rendreListes(filtre) {
    const f = sansAccents(filtre.trim());
    const visibles = !f ? visites : visites.filter(v =>
      sansAccents(v.entete.lieu).includes(f) ||
      sansAccents(v.entete.operateur).includes(f) ||
      formaterDate(v.entete.dateVisite).includes(f) ||
      v.entete.dateVisite.includes(f)
    );
    const enCours = visibles.filter(v => v.statut === 'en_cours');
    const cloturees = visibles.filter(v => v.statut === 'cloturee');
    zone.innerHTML = `
      ${enCours.length ? `<h2 style="margin:8px 0 10px;">En cours</h2>
        <div style="display:flex;flex-direction:column;gap:10px;">${enCours.map(carteVisite).join('')}</div>` : ''}
      ${cloturees.length ? `<h2 style="margin:18px 0 10px;">Historique</h2>
        <div style="display:flex;flex-direction:column;gap:10px;">${cloturees.map(carteVisite).join('')}</div>` : ''}
      ${!visibles.length ? `<p style="color:var(--texte-2);text-align:center;margin-top:24px;">
        ${visites.length ? 'Aucune visite ne correspond à la recherche.' : 'Aucune visite pour le moment.<br>Appuyez sur « Nouvelle visite » pour commencer.'}</p>` : ''}`;

    zone.querySelectorAll('[data-supprimer]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.supprimer;
        const v = visites.find(x => x.id === id);
        const lieu = v?.entete.lieu.trim() || 'sans lieu';
        if (!confirm(`Supprimer définitivement la visite « ${lieu} » et ses photos ?`)) return;
        await sauvegarder(() => supprimerVisite(id));
        visites.splice(visites.indexOf(v), 1);
        rendreListes(conteneur.querySelector('#recherche').value);
      });
    });
  }

  rendreListes('');
  conteneur.querySelector('#recherche').addEventListener('input', e => rendreListes(e.target.value));

  conteneur.querySelector('#nouvelle').addEventListener('click', async () => {
    const v = nouvelleVisite();
    await sauvegarder(() => sauverVisite(v));
    location.hash = `#/visite/${v.id}`;
  });
}
