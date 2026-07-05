import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nouvelleVisite, progression, pointsNonRenseignes, toutOkSection, nomFichierExport,
} from '../js/modele.js';

test('nouvelle visite : structure conforme', () => {
  const v = nouvelleVisite();
  assert.equal(v.statut, 'en_cours');
  assert.ok(v.id.length > 10);
  assert.equal(Object.keys(v.points).length, 28);
  assert.deepEqual(v.points['epi-1'], { note: null, observation: '' });
  assert.equal(v.entete.toresHTA, 0);
  assert.equal(v.entete.toresBT, 0);
  assert.equal(v.entete.pincesCroco, 0);
  assert.match(v.entete.dateVisite, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(v.signatures.operateur, null);
  assert.equal(v.signatures.representant, null);
});

test('progression compte les points notés', () => {
  const v = nouvelleVisite();
  assert.deepEqual(progression(v), { notes: 0, total: 28 });
  v.points['hab-1'].note = 'ok';
  v.points['hab-2'].note = 'ecart';
  v.points['epi-3'].note = 'nc';
  assert.deepEqual(progression(v), { notes: 3, total: 28 });
});

test('toutOkSection ne touche que les points non notés de la section', () => {
  const v = nouvelleVisite();
  v.points['epi-2'].note = 'ecart';
  toutOkSection(v, 'epi');
  assert.equal(v.points['epi-2'].note, 'ecart');
  assert.equal(v.points['epi-1'].note, 'ok');
  assert.equal(v.points['epi-8'].note, 'ok');
  assert.equal(v.points['hab-1'].note, null);
});

test('pointsNonRenseignes liste les ids restants', () => {
  const v = nouvelleVisite();
  assert.equal(pointsNonRenseignes(v).length, 28);
  v.points['acc-1'].note = 'nc';
  const restants = pointsNonRenseignes(v);
  assert.equal(restants.length, 27);
  assert.ok(!restants.includes('acc-1'));
});

test('nom de fichier normalisé', () => {
  assert.equal(
    nomFichierExport("Rue de l'Église / Zône 3", '2026-07-05', 'pdf'),
    'VPS_Rue_de_l_Eglise_Zone_3_2026-07-05.pdf'
  );
  assert.equal(nomFichierExport('', '2026-07-05', 'docx'), 'VPS_visite_2026-07-05.docx');
  assert.equal(nomFichierExport('   ', '2026-07-05', 'pdf'), 'VPS_visite_2026-07-05.pdf');
});
