# Spécification — Application VPS (Visites de Prévention Sécurité)

**Date :** 2026-07-05
**Statut :** Validé par l'utilisateur (design approuvé avec ajustement photos)

## 1. Objectif

Application privée mono-utilisateur pour réaliser sur smartphone Android des visites de
prévention sécurité (VPS) d'opérateurs de détection d'ouvrages HTA/BT exploités par ENEDIS,
en remplacement de la fiche papier « Grille VPS 2023 » (SLTP). Priorités : saisie fluide et
simple sur le terrain, photos prises depuis l'appli, édition libre avant clôture, double
signature à la validation, export Word et PDF.

## 2. Décisions validées

| Sujet | Décision |
|---|---|
| Technologie | PWA installable (HTML/CSS/JS pur, sans framework ni build) |
| Hébergement | GitHub Pages (fichiers de l'appli uniquement ; données 100 % sur le téléphone) |
| Hors-ligne | Service worker : fonctionnement complet sans réseau après installation |
| Photos | Rattachées à chaque point d'évaluation, **quel que soit son statut** (y compris « Pas de dérive » → bonnes pratiques, ou point non encore noté), ajout/suppression possible à tout moment avant clôture |
| Signatures | Deux signatures tactiles à la validation : opérateur évalué + représentant SLTP/ENEDIS |
| Historique | Conservation des visites clôturées : consultation lecture seule, recherche (lieu/opérateur/date), ré-export à tout moment |
| Export | PDF **et** Word (.docx), générés sur le téléphone, partage via feuille de partage Android |
| Grille | Contenu figé, fidèle à la fiche « Grille VPS 2023 » (pas d'éditeur de grille) |
| Langue | Interface entièrement en français |

## 3. Contenu de la grille (source : Grille VPS 2023.docx)

### 3.1 En-tête de visite
- Opérateur de détection (texte)
- Représentant SLTP / ENEDIS (texte)
- Lieu du chantier (texte)
- Matériel de détection utilisé (texte)
- Nombre d'observations : trois compteurs numériques — Poses de tore sur HTA,
  Poses de tore sur BT, Poses de pinces croco sur BT
- Date de la visite (pré-remplie à la date du jour, modifiable)

### 3.2 Points d'évaluation (28 points, 6 sections)

Chaque point est noté : **Pas de dérive** / **Écart constaté** / **Non concerné**,
avec un champ Observations libre et des photos optionnelles.

**A. Habilitations – IPS – ITST** (6 points)
1. L'opérateur présente ses habilitations : H2 B2T, ADNT 3002 (détection), ADNT 3003 (contrôle de détection), IPS et ITST
2. L'opérateur connaît les limites du champ d'application de son habilitation
3. Habilitations conformes aux travaux à réaliser
4. L'IPS est connue et respectée
5. L'ITST est connue et respectée — opérateur et poste déclarés dans E-PLANS
6. Matériel de détection autorisé par Enedis : gamme Vivax Metrotech (vLoc Pro2 / vLoc 5000 / vLoc ML2 / vLoc ML2+), gamme Radiodétection (RD8100 / RD8000 / RD7100 / RD7000+ / RD7000)

**B. Accès aux ouvrages** (1 point)
1. Réalisés et validés dans e-plans ; le détecteur dispose du planning

**C. Matériel de détection** (2 points)
1. Matériel autorisé (marques Radiodétection, Vivax Metrotech, Leica ou Merytronic) et en bon état
2. Accessoires : 3 tores (petite et grande taille, tore souple), transformateur d'isolement et pinces croco, pointe de touche, grippe-fil, adaptateur prise domestique

**D. Port des EPI** (8 points)
1. Casque avec jugulaire, écran facial baissé lors des interventions sur le réseau
2. Gants isolants TST BT — datés, signés, vérifiés à chaque utilisation
3. Gants de manœuvre HTA — datés, signés, vérifiés à chaque utilisation
4. Tenue de protection contre l'arc électrique, col bien fermé
5. Vêtement haute visibilité de classe 2
6. Chaussures de sécurité (risques mécaniques)
7. Tapis isolant de classe 2
8. État des EPI

**E. Balisage – Sécurité des tiers** (5 points)
1. Stationnement et balisage du véhicule
2. L'opérateur prend en compte l'environnement lors de ses déplacements
3. L'opérateur définit sa zone de travail
4. L'opérateur referme le poste HTA/BT après son intervention
5. Le coffret est correctement refermé ou protégé durant la phase de détection

**F. Risque électrique** (6 points)
1. Temps d'observation préalable
2. Au cours du travail, les pièces nues sous tension sont bien identifiées
3. La zone d'évolution est clairement identifiée
4. Lors de la pose de tore d'injection, le tore ne rentre pas en contact avec des pièces nues sous tension
5. Lors de la pose de pince d'injection directe, l'opérateur réalise un habillage conforme
6. Ordre de connexion respecté : appareil de détection → neutre → phase (et inversement pour la déconnexion)

### 3.3 Clôture
- Commentaires (texte libre)
- Points d'amélioration (texte libre)
- Date + signature de l'opérateur, signature du représentant

## 4. Parcours utilisateur

### 4.1 Accueil
- Bouton principal « Nouvelle visite »
- Liste des visites en cours (statut, lieu, opérateur, avancement x/28) — un tap reprend la saisie
- Historique des visites clôturées, tri antichronologique, champ de recherche filtrant
  sur lieu, opérateur et date — un tap ouvre la consultation lecture seule avec boutons d'export
- Suppression d'une visite (en cours ou clôturée) via appui long ou icône, avec confirmation

### 4.2 Saisie de la visite
- Écran en-tête : champs du §3.1 ; les compteurs de poses sont des steppers (+/−)
- Grille : les 6 sections affichées en accordéon sur une page déroulante ; chaque section
  affiche son avancement (points notés / total)
- Chaque point : libellé complet, trois gros boutons tactiles exclusifs
  (« Pas de dérive » vert / « Écart » orange / « N/C » gris), re-tap pour désélectionner
- Champ Observations : toujours accessible, mis en avant automatiquement quand « Écart » est choisi
- Photos : bouton appareil photo sur chaque point, quel que soit le statut (même non noté).
  Prise directe via la caméra (input capture), vignettes affichées sous le point, suppression
  possible d'une vignette, plusieurs photos par point. Compression automatique côté client
  (JPEG, plus grand côté ≤ 1600 px, qualité ~0,8) avant stockage
- Bouton « Tout OK » par section : marque « Pas de dérive » tous les points **non encore notés**
  de la section (n'écrase jamais une note existante)
- Sauvegarde automatique dans IndexedDB à chaque modification ; aucune action « Enregistrer »
- Tout reste modifiable tant que la visite n'est pas clôturée

### 4.3 Clôture
- Bouton « Clôturer » accessible en permanence en bas de l'écran de saisie
- Écran récapitulatif : liste des écarts constatés avec observations et photos,
  liste des points non renseignés (avertissement non bloquant), champs Commentaires
  et Points d'amélioration. Les photos des points conformes n'apparaissent pas dans
  le récapitulatif (uniquement dans les exports)
- Deux zones de signature tactile (canvas) : opérateur puis représentant, avec bouton
  « Effacer » pour recommencer chacune
- Validation finale : exige les deux signatures ; confirme, fige la visite
  (statut « clôturée », horodatage), retour à l'accueil avec proposition d'export immédiat
- Une visite clôturée n'est plus modifiable (lecture seule + export uniquement)

### 4.4 Export
- Depuis l'écran de consultation d'une visite clôturée : boutons « Exporter PDF » et
  « Exporter Word »
- Génération 100 % locale (jsPDF pour le PDF, bibliothèque docx pour le .docx),
  puis partage via `navigator.share` (fichier) avec repli sur téléchargement direct
- Mise en page fidèle à la fiche 2023 : en-tête, tableau des points par section avec la
  notation cochée et les observations, photos insérées sous le point concerné
  (légendées « Bonne pratique » si le point est « Pas de dérive »), commentaires,
  points d'amélioration, date et les deux signatures en fin de document
  (la date imprimée dans le bloc signatures est la date de visite `dateVisite`)
- Nom de fichier : `VPS_<lieu>_<AAAA-MM-JJ>.<pdf|docx>` (lieu normalisé sans caractères spéciaux)

## 5. Architecture technique

### 5.1 Pile
- HTML/CSS/JavaScript (ES modules), aucun framework, aucun build
- Bibliothèques embarquées localement dans `libs/` (pas de CDN, pour le hors-ligne) :
  `jspdf` (PDF), `docx` (Word), `idb` (facultatif, sinon IndexedDB natif encapsulé)
- Service worker « cache-first » avec versionnage du cache pour les mises à jour
- Manifest PWA (icône, mode standalone, orientation portrait, thème)

### 5.2 Structure des fichiers
```
vps-app/
  index.html          coquille unique (SPA)
  manifest.webmanifest
  sw.js               service worker
  css/app.css
  js/
    app.js            démarrage, routage entre vues
    grille.js         définition figée de la grille (sections, points, libellés)
    db.js             accès IndexedDB (visites, photos)
    vues/
      accueil.js
      visite.js       en-tête + grille + saisie
      cloture.js      récapitulatif + signatures
      consultation.js lecture seule + exports
    export/
      pdf.js
      word.js
    photo.js          capture + compression
    signature.js      canvas de signature
  libs/               jspdf, docx (fichiers UMD locaux)
  icons/
```
Chaque module a une responsabilité unique ; les vues ne touchent jamais IndexedDB
directement (toujours via `db.js`).

### 5.3 Modèle de données (IndexedDB, base `vps`, version 1)

**Store `visites`** (clé : `id` UUID)
```
{
  id, statut: "en_cours" | "cloturee",
  creeLe, modifieLe, clotureeLe: ISO | null,
  entete: { operateur, representant, lieu, materiel, dateVisite,
            toresHTA: number, toresBT: number, pincesCroco: number },
  points: { [pointId]: { note: "ok" | "ecart" | "nc" | null,
                          observation: string } },
  commentaires: string, pointsAmelioration: string,
  signatures: { operateur: dataURL | null, representant: dataURL | null }
}
```
**Store `photos`** (clé : `id` UUID) : `{ id, visiteId, pointId, blob, creeLe }`
— Blobs JPEG compressés ; la suppression d'une visite supprime ses photos (index `visiteId`).

Le store `photos` est la **source de vérité unique** du rattachement photo→point
(champs `visiteId`/`pointId`) ; le modèle de visite ne stocke pas de liste `photoIds`,
les vues interrogent `db.js` (`photosDuPoint(visiteId, pointId)`).

Les `pointId` sont des identifiants stables définis dans `grille.js` (ex. `epi-2`) ;
la grille elle-même n'est pas stockée en base, seule la référence l'est.

### 5.4 Gestion des erreurs et cas limites
- Écriture IndexedDB échouée (quota) : message clair invitant à supprimer d'anciennes
  visites ; la saisie en mémoire n'est pas perdue tant que la page est ouverte
- Photo trop lourde / capture annulée : ignorée silencieusement (annulation) ou
  compressée (toujours) ; échec de lecture → message et point inchangé
- `navigator.share` indisponible ou refusé : repli sur téléchargement du fichier
- Mise à jour de l'appli : nouveau service worker → bannière « Nouvelle version disponible —
  recharger » ; jamais de rechargement forcé pendant une saisie
- Visite clôturée : toute tentative d'édition est impossible par construction (vue lecture seule)

### 5.5 Compatibilité
Cible unique : Chrome Android récent (téléphone de l'utilisateur). Le fonctionnement
sur navigateur de bureau est utilisé pour les tests mais n'est pas un objectif produit.

## 6. Hébergement et installation

- Dépôt GitHub (privé ou public au choix de l'utilisateur ; GitHub Pages fonctionne
  sur dépôt privé avec un compte payant, sinon dépôt public — l'appli ne contient
  aucune donnée de visite, uniquement les libellés de la grille)
- Publication sur GitHub Pages (branche `main`, dossier racine)
- Installation : ouvrir l'URL dans Chrome Android → menu « Ajouter à l'écran d'accueil » ;
  l'appli s'ouvre ensuite en plein écran et fonctionne hors-ligne
- Mise à jour : `git push` → le service worker détecte la nouvelle version au prochain
  lancement connecté

## 7. Tests

- Modules purs testés unitairement avec Node (test runner natif `node:test`) :
  `grille.js` (intégrité : 28 points, 6 sections, ids uniques), logique de statut/avancement,
  normalisation du nom de fichier d'export, sérialisation du modèle
- `db.js`, capture photo, signatures, exports et service worker : vérification manuelle
  guidée sur téléphone (scénario de recette écrit dans `docs/recette.md` : créer une visite,
  photos sur point conforme et point en écart, « Tout OK », clôture avec deux signatures,
  exports PDF et Word ouverts dans un lecteur, ré-export depuis l'historique, mode avion)

## 8. Hors périmètre (YAGNI)

- Multi-utilisateurs, synchronisation cloud, sauvegarde distante des données
- Éditeur de grille dans l'appli
- Statistiques / tableaux de bord sur les visites
- Envoi automatique par e-mail
- Support iOS ou navigateurs autres que Chrome Android
