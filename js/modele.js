// Modèle de visite et utilitaires purs (sans DOM, testables sous Node)
import { SECTIONS, tousLesPoints, sectionParId } from './grille.js';

function dateLocaleISO(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nouvelleVisite() {
  const points = {};
  for (const p of tousLesPoints()) {
    points[p.id] = { note: null, observation: '' };
  }
  const maintenant = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    statut: 'en_cours',
    creeLe: maintenant,
    modifieLe: maintenant,
    clotureeLe: null,
    entete: {
      operateur: '',
      representant: '',
      lieu: '',
      materiel: '',
      dateVisite: dateLocaleISO(),
      toresHTA: 0,
      toresBT: 0,
      pincesCroco: 0,
    },
    points,
    commentaires: '',
    pointsAmelioration: '',
    signatures: { operateur: null, representant: null },
  };
}

export function progression(visite) {
  const total = tousLesPoints().length;
  const notes = Object.values(visite.points).filter(p => p.note !== null).length;
  return { notes, total };
}

export function pointsNonRenseignes(visite) {
  return tousLesPoints()
    .filter(p => visite.points[p.id].note === null)
    .map(p => p.id);
}

export function toutOkSection(visite, sectionId) {
  const section = sectionParId(sectionId);
  if (!section) return;
  for (const p of section.points) {
    if (visite.points[p.id].note === null) visite.points[p.id].note = 'ok';
  }
}

export function progressionSection(visite, sectionId) {
  const section = sectionParId(sectionId);
  const notes = section.points.filter(p => visite.points[p.id].note !== null).length;
  return { notes, total: section.points.length };
}

export function pointsEnEcart(visite) {
  return tousLesPoints().filter(p => visite.points[p.id].note === 'ecart');
}

export function nomFichierExport(lieu, dateISO, extension) {
  let base = (lieu || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!base) base = 'visite';
  return `VPS_${base}_${dateISO}.${extension}`;
}

export { SECTIONS };
