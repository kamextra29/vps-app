import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS, tousLesPoints, pointParId, NOTES } from '../js/grille.js';

test('6 sections et 28 points au total', () => {
  assert.equal(SECTIONS.length, 6);
  assert.equal(tousLesPoints().length, 28);
});

test('répartition des points par section', () => {
  assert.deepEqual(SECTIONS.map(s => s.points.length), [6, 1, 2, 8, 5, 6]);
});

test('ids uniques et stables', () => {
  const ids = tousLesPoints().map(p => p.id);
  assert.equal(new Set(ids).size, 28);
  assert.ok(ids.includes('epi-2'));
  assert.ok(ids.includes('ris-6'));
});

test('pointParId retrouve un point', () => {
  const p = pointParId('epi-1');
  assert.match(p.libelle, /jugulaire/i);
});

test('les trois notes possibles', () => {
  assert.deepEqual(Object.keys(NOTES), ['ok', 'ecart', 'nc']);
  assert.equal(NOTES.ok, 'Pas de dérive');
  assert.equal(NOTES.ecart, 'Écart constaté');
  assert.equal(NOTES.nc, 'Non concerné');
});

test('chaque point a un libellé non vide', () => {
  for (const p of tousLesPoints()) {
    assert.ok(p.libelle.length > 5, `libellé vide pour ${p.id}`);
  }
});
