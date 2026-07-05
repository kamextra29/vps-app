import { SECTIONS, NOTES } from '../grille.js';
import { progression, progressionSection, toutOkSection } from '../modele.js';
import { lireVisite, sauverVisite } from '../db.js';
import { echap, debounce, sauvegarder } from '../ui.js';
import { monterPhotosPoint } from '../photos-ui.js';

const STYLES_NOTE = {
  ok: 'background:var(--ok-fond);border-color:var(--ok-bord);color:var(--ok);font-weight:600;',
  ecart: 'background:var(--ecart-fond);border-color:var(--ecart-bord);color:var(--ecart);font-weight:600;',
  nc: 'background:var(--nc-fond);border-color:var(--nc-bord);color:var(--nc);font-weight:600;',
};

function champTexte(id, etiquette, valeur, type = 'text') {
  return `<div><label for="${id}">${etiquette}</label>
    <input type="${type}" id="${id}" value="${echap(valeur)}" autocomplete="off"></div>`;
}

function stepper(id, etiquette, valeur) {
  return `<div style="display:flex;align-items:center;gap:8px;">
    <span style="flex:1;font-size:0.9rem;">${etiquette}</span>
    <button data-stepper="${id}" data-delta="-1" aria-label="Diminuer ${etiquette}" style="width:44px;padding:0;">−</button>
    <strong data-valeur="${id}" style="min-width:28px;text-align:center;">${valeur}</strong>
    <button data-stepper="${id}" data-delta="1" aria-label="Augmenter ${etiquette}" style="width:44px;padding:0;">+</button>
  </div>`;
}

function cartePoint(point, etat) {
  const boutons = Object.entries(NOTES).map(([note, libelle]) => `
    <button data-note="${note}" data-point="${point.id}"
      style="font-size:0.8rem;padding:8px 2px;${etat.note === note ? STYLES_NOTE[note] : ''}">
      ${libelle}</button>`).join('');
  return `
    <div class="carte" data-carte="${point.id}" style="${etat.note === 'ecart' ? 'border-color:var(--ecart-bord);' : ''}">
      <p style="margin:0 0 4px;font-size:0.95rem;">${echap(point.libelle)}</p>
      ${point.details ? `<ul style="margin:0 0 8px;padding-left:18px;font-size:0.85rem;color:var(--texte-2);">
        ${point.details.map(d => `<li>${echap(d)}</li>`).join('')}</ul>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:8px 0;">${boutons}</div>
      <textarea data-observation="${point.id}" placeholder="Observations"
        rows="1">${echap(etat.observation)}</textarea>
      <div data-photos="${point.id}" style="margin-top:8px;"></div>
    </div>`;
}

export async function vueVisite(conteneur, id) {
  const visite = await lireVisite(id);
  if (!visite) { location.hash = ''; return; }
  if (visite.statut === 'cloturee') { location.hash = `#/consultation/${id}`; return; }

  const sauverDebounce = debounce(() => sauvegarder(() => sauverVisite(visite)), 400);
  const sauverVite = () => sauvegarder(() => sauverVisite(visite));

  conteneur.innerHTML = `
    <div class="barre-haut">
      <button class="btn-retour" data-retour aria-label="Retour à l'accueil">←</button>
      <div class="titre">
        <h1 style="font-size:1.05rem;" data-titre-lieu>${echap(visite.entete.lieu.trim() || 'Nouvelle visite')}</h1>
        <p data-titre-sous>${echap(visite.entete.operateur)}</p>
      </div>
      <span class="badge" data-progression></span>
    </div>
    <div class="ecran">
      <details class="carte" ${visite.entete.lieu ? '' : 'open'}>
        <summary style="font-weight:600;cursor:pointer;">Informations de la visite</summary>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
          ${champTexte('e-operateur', 'Opérateur de détection', visite.entete.operateur)}
          ${champTexte('e-representant', 'Représentant SLTP / ENEDIS', visite.entete.representant)}
          ${champTexte('e-lieu', 'Lieu du chantier', visite.entete.lieu)}
          ${champTexte('e-materiel', 'Matériel de détection utilisé', visite.entete.materiel)}
          ${champTexte('e-date', 'Date de la visite', visite.entete.dateVisite, 'date')}
          <div style="border-top:1px solid var(--bord);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
            <label style="margin:0;">Nombre d'observations</label>
            ${stepper('toresHTA', 'Poses de tore sur HTA', visite.entete.toresHTA)}
            ${stepper('toresBT', 'Poses de tore sur BT', visite.entete.toresBT)}
            ${stepper('pincesCroco', 'Poses de pinces croco sur BT', visite.entete.pincesCroco)}
          </div>
        </div>
      </details>
      ${SECTIONS.map((s, i) => `
        <details class="carte" ${i === 0 ? 'open' : ''} data-section="${s.id}" style="padding:0;">
          <summary style="font-weight:600;cursor:pointer;padding:12px;display:flex;align-items:center;gap:8px;">
            <span style="flex:1;">${echap(s.titre)}</span>
            <span class="badge" data-badge-section="${s.id}"></span>
          </summary>
          <div style="padding:0 12px 12px;display:flex;flex-direction:column;gap:10px;">
            <button data-tout-ok="${s.id}" style="font-size:0.85rem;">✓ Tout OK (points restants)</button>
            ${s.points.map(p => cartePoint(p, visite.points[p.id])).join('')}
          </div>
        </details>`).join('')}
    </div>
    <div class="barre-bas">
      <button class="btn-primaire" data-cloturer>Clôturer la visite</button>
    </div>`;

  function majProgression() {
    const { notes, total } = progression(visite);
    conteneur.querySelector('[data-progression]').textContent = `${notes}/${total}`;
    for (const s of SECTIONS) {
      const ps = progressionSection(visite, s.id);
      const badge = conteneur.querySelector(`[data-badge-section="${s.id}"]`);
      badge.textContent = `${ps.notes}/${ps.total}`;
      if (ps.notes === ps.total) {
        badge.style.background = 'var(--ok-fond)';
        badge.style.color = 'var(--ok)';
      } else {
        badge.style.background = '';
        badge.style.color = '';
      }
    }
  }

  function majBoutonsPoint(pointId) {
    const etat = visite.points[pointId];
    conteneur.querySelectorAll(`[data-note][data-point="${pointId}"]`).forEach(btn => {
      btn.style.cssText = `font-size:0.8rem;padding:8px 2px;${etat.note === btn.dataset.note ? STYLES_NOTE[btn.dataset.note] : ''}`;
    });
    const carte = conteneur.querySelector(`[data-carte="${pointId}"]`);
    carte.style.borderColor = etat.note === 'ecart' ? 'var(--ecart-bord)' : '';
  }

  // En-tête : champs texte + date
  const liaisons = [
    ['e-operateur', 'operateur'], ['e-representant', 'representant'],
    ['e-lieu', 'lieu'], ['e-materiel', 'materiel'], ['e-date', 'dateVisite'],
  ];
  for (const [idChamp, cle] of liaisons) {
    conteneur.querySelector(`#${idChamp}`).addEventListener('input', e => {
      visite.entete[cle] = e.target.value;
      if (cle === 'lieu') conteneur.querySelector('[data-titre-lieu]').textContent = e.target.value.trim() || 'Nouvelle visite';
      if (cle === 'operateur') conteneur.querySelector('[data-titre-sous]').textContent = e.target.value;
      sauverDebounce();
    });
  }

  // Steppers
  conteneur.querySelectorAll('[data-stepper]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cle = btn.dataset.stepper;
      visite.entete[cle] = Math.max(0, visite.entete[cle] + Number(btn.dataset.delta));
      conteneur.querySelector(`[data-valeur="${cle}"]`).textContent = visite.entete[cle];
      sauverVite();
    });
  });

  // Notation des points
  conteneur.querySelectorAll('[data-note]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pointId = btn.dataset.point;
      const etat = visite.points[pointId];
      etat.note = etat.note === btn.dataset.note ? null : btn.dataset.note;
      majBoutonsPoint(pointId);
      majProgression();
      sauverVite();
      if (etat.note === 'ecart') {
        conteneur.querySelector(`[data-observation="${pointId}"]`).focus();
      }
    });
  });

  // Observations
  conteneur.querySelectorAll('[data-observation]').forEach(champ => {
    const ajusterHauteur = () => {
      champ.style.height = 'auto';
      champ.style.height = `${champ.scrollHeight}px`;
    };
    ajusterHauteur();
    champ.addEventListener('input', () => {
      visite.points[champ.dataset.observation].observation = champ.value;
      ajusterHauteur();
      sauverDebounce();
    });
  });

  // Tout OK par section
  conteneur.querySelectorAll('[data-tout-ok]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sectionId = btn.dataset.toutOk;
      toutOkSection(visite, sectionId);
      const section = SECTIONS.find(s => s.id === sectionId);
      for (const p of section.points) majBoutonsPoint(p.id);
      majProgression();
      sauverVite();
    });
  });

  // Photos par point (quel que soit le statut du point)
  for (const s of SECTIONS) {
    for (const p of s.points) {
      monterPhotosPoint(conteneur.querySelector(`[data-photos="${p.id}"]`), visite.id, p.id);
    }
  }

  conteneur.querySelector('[data-retour]').addEventListener('click', () => { location.hash = ''; });
  conteneur.querySelector('[data-cloturer]').addEventListener('click', () => {
    location.hash = `#/cloture/${visite.id}`;
  });

  majProgression();
}
