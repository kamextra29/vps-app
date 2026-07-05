import { SECTIONS, NOTES } from '../grille.js';
import { lireVisite } from '../db.js';
import { echap, formaterDate } from '../ui.js';
import { monterPhotosPoint } from '../photos-ui.js';

const COULEURS_NOTE = {
  ok: 'background:var(--ok-fond);color:var(--ok);',
  ecart: 'background:var(--ecart-fond);color:var(--ecart);',
  nc: 'background:var(--nc-fond);color:var(--nc);',
};

function ligneEntete(etiquette, valeur) {
  return `<div style="display:flex;gap:8px;font-size:0.9rem;padding:4px 0;">
    <span style="color:var(--texte-2);min-width:150px;">${etiquette}</span>
    <strong style="flex:1;">${echap(valeur || '—')}</strong></div>`;
}

export async function vueConsultation(conteneur, id) {
  const visite = await lireVisite(id);
  if (!visite) { location.hash = ''; return; }

  conteneur.innerHTML = `
    <div class="barre-haut">
      <button class="btn-retour" data-retour aria-label="Retour à l'accueil">←</button>
      <div class="titre">
        <h1 style="font-size:1.05rem;">${echap(visite.entete.lieu.trim() || 'Visite')}</h1>
        <p>Clôturée le ${formaterDate(visite.clotureeLe)}</p>
      </div>
    </div>
    <div class="ecran">
      <div style="display:flex;gap:10px;">
        <button class="btn-primaire" data-export-pdf style="flex:1;">Exporter PDF</button>
        <button data-export-word style="flex:1;">Exporter Word</button>
      </div>
      <div class="carte">
        <h2 style="margin-bottom:8px;">Informations</h2>
        ${ligneEntete('Opérateur', visite.entete.operateur)}
        ${ligneEntete('Représentant', visite.entete.representant)}
        ${ligneEntete('Lieu du chantier', visite.entete.lieu)}
        ${ligneEntete('Matériel', visite.entete.materiel)}
        ${ligneEntete('Date de la visite', formaterDate(visite.entete.dateVisite))}
        ${ligneEntete('Poses de tore sur HTA', String(visite.entete.toresHTA))}
        ${ligneEntete('Poses de tore sur BT', String(visite.entete.toresBT))}
        ${ligneEntete('Poses de pinces croco sur BT', String(visite.entete.pincesCroco))}
      </div>
      ${SECTIONS.map(s => `
        <div class="carte">
          <h2 style="margin-bottom:8px;">${echap(s.titre)}</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${s.points.map(p => {
              const etat = visite.points[p.id];
              return `<div style="border-top:1px solid var(--bord);padding-top:8px;">
                <p style="margin:0;font-size:0.9rem;">${echap(p.libelle)}</p>
                <span class="badge" style="${COULEURS_NOTE[etat.note] || ''}margin-top:4px;">
                  ${etat.note ? NOTES[etat.note] : 'Non renseigné'}</span>
                ${etat.observation ? `<p style="margin:6px 0 0;font-size:0.85rem;color:var(--texte-2);">${echap(etat.observation)}</p>` : ''}
                <div data-photos="${p.id}" style="margin-top:6px;"></div>
              </div>`;
            }).join('')}
          </div>
        </div>`).join('')}
      ${visite.commentaires ? `<div class="carte"><h2 style="margin-bottom:6px;">Commentaires</h2>
        <p style="margin:0;font-size:0.9rem;white-space:pre-wrap;">${echap(visite.commentaires)}</p></div>` : ''}
      ${visite.pointsAmelioration ? `<div class="carte"><h2 style="margin-bottom:6px;">Points d'amélioration</h2>
        <p style="margin:0;font-size:0.9rem;white-space:pre-wrap;">${echap(visite.pointsAmelioration)}</p></div>` : ''}
      <div class="carte">
        <h2 style="margin-bottom:8px;">Signatures — le ${formaterDate(visite.entete.dateVisite)}</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label>Opérateur</label>
            ${visite.signatures.operateur ? `<img src="${visite.signatures.operateur}" alt="Signature opérateur" style="width:100%;border:1px solid var(--bord);border-radius:8px;background:#fff;">` : '—'}</div>
          <div><label>Représentant</label>
            ${visite.signatures.representant ? `<img src="${visite.signatures.representant}" alt="Signature représentant" style="width:100%;border:1px solid var(--bord);border-radius:8px;background:#fff;">` : '—'}</div>
        </div>
      </div>
    </div>`;

  // Photos en lecture seule
  for (const s of SECTIONS) {
    for (const p of s.points) {
      monterPhotosPoint(conteneur.querySelector(`[data-photos="${p.id}"]`), visite.id, p.id, true);
    }
  }

  conteneur.querySelector('[data-retour]').addEventListener('click', () => { location.hash = ''; });

  conteneur.querySelector('[data-export-pdf]').addEventListener('click', async () => {
    const { exporterPdf } = await import('../export/pdf.js');
    await exporterPdf(visite);
  });
  conteneur.querySelector('[data-export-word]').addEventListener('click', async () => {
    const { exporterWord } = await import('../export/word.js');
    await exporterWord(visite);
  });
}
