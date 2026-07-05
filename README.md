# Visites VPS

Application privée (PWA) pour réaliser des visites de prévention sécurité sur smartphone
Android, basée sur la fiche « Grille VPS 2023 » (SLTP / ENEDIS — détection d'ouvrages HTA et BT).

- Saisie tactile rapide : 28 points, 6 sections, boutons « Pas de dérive / Écart / N/C », « Tout OK » par section
- Photos par point (bonnes pratiques comme écarts), compressées et stockées sur le téléphone
- Tout est modifiable jusqu'à la clôture ; double signature tactile à la validation
- Export PDF et Word générés sur le téléphone, partage via la feuille de partage Android
- Historique consultable et ré-exportable ; recherche par lieu / opérateur / date
- 100 % hors-ligne après installation ; aucune donnée ne quitte le téléphone

## Lancer en local (PC)

```
python -m http.server 8742 --directory .
```
puis ouvrir http://localhost:8742

## Tests

```
node --test
```

## Déployer

Le site est statique : publier le contenu du dépôt sur GitHub Pages (branche `main`, racine).
Chaque `git push` déclenche une nouvelle version ; l'appli sur le téléphone propose alors
« Recharger » au prochain lancement connecté.

## Installer sur Android

1. Ouvrir l'URL GitHub Pages dans Chrome
2. Menu ⋮ → « Ajouter à l'écran d'accueil » / « Installer l'application »
3. L'appli s'ouvre en plein écran et fonctionne ensuite sans réseau

## Structure

```
index.html            coquille de l'application (SPA à routage par hash)
js/grille.js          contenu figé de la grille VPS 2023
js/modele.js          modèle de visite + utilitaires purs (testés sous Node)
js/db.js              stockage IndexedDB (visites + photos)
js/vues/              accueil, saisie, clôture, consultation
js/export/            générateurs PDF (jsPDF) et Word (docx), partage
sw.js                 service worker hors-ligne (cache versionné « vps-vN »)
docs/recette.md       scénario de recette sur téléphone
```

Pour une future modification de la grille : éditer `js/grille.js` (et incrémenter
`CACHE` dans `sw.js` pour diffuser la mise à jour).
