# Scénario de recette — Visites VPS (sur téléphone Android)

À dérouler dans l'ordre sur le téléphone, après installation de l'appli
(Chrome → menu ⋮ → « Ajouter à l'écran d'accueil »).

## 1. Création et saisie
1. Ouvrir l'appli depuis l'icône de l'écran d'accueil (elle doit s'ouvrir en plein écran).
2. Appuyer sur « + Nouvelle visite ».
3. Renseigner l'en-tête : opérateur, représentant, lieu, matériel ; vérifier que la date du jour est pré-remplie.
4. Monter les compteurs (poses de tore HTA/BT, pinces croco) avec les boutons + / −.
5. Dans « Habilitations », noter un point en « Écart constaté » : vérifier que le champ observation prend le focus ; saisir une observation.
6. Appuyer sur « Tout OK » dans la même section : vérifier que l'écart saisi n'est **pas** écrasé et que les autres points passent en « Pas de dérive ».
7. Vérifier que le badge de progression (x/28) se met à jour.

## 2. Photos
8. Sur un point noté « Pas de dérive », appuyer sur 📷 : l'appareil photo doit s'ouvrir directement ; prendre une photo → la vignette apparaît (bonne pratique).
9. Sur le point en écart, prendre une autre photo.
10. Appuyer sur une vignette : la photo s'ouvre en plein écran ; tester « Supprimer » puis reprendre une photo.
11. Sur un point **non noté**, vérifier que le bouton 📷 est aussi disponible.

## 3. Persistance
12. Fermer complètement l'appli (la balayer des applis récentes), la rouvrir : la visite doit être dans « En cours » avec la même progression ; l'ouvrir et vérifier notes, observations et photos.

## 4. Clôture
13. Appuyer sur « Clôturer la visite » : le récapitulatif liste l'écart (avec observation et photo) et le nombre de points non renseignés.
14. Saisir « Commentaires » et « Points d'amélioration ».
15. Essayer « Valider la visite » sans signer : un message doit refuser.
16. Signer dans les deux cadres (tester « Effacer » sur l'un d'eux), puis valider et confirmer.
17. Vérifier l'arrivée sur l'écran de consultation en lecture seule (aucun champ modifiable).

## 5. Exports
18. Appuyer sur « Exporter PDF » : la feuille de partage Android s'ouvre ; s'envoyer le fichier (mail/OneDrive) et l'ouvrir : vérifier titre, en-tête, sections, notes, observation en orange, photos sous les bons points (légende « Bonne pratique » sur le point conforme), commentaires, date et les deux signatures.
19. Appuyer sur « Exporter Word » : ouvrir le .docx dans Word et faire les mêmes vérifications (tableaux par section).
20. Vérifier le nom des fichiers : `VPS_<lieu>_<date>.pdf|docx`.

## 6. Historique et recherche
21. Revenir à l'accueil : la visite est dans « Historique » avec le badge « Clôturée ».
22. La rouvrir depuis l'historique et refaire un export (ré-export possible à tout moment).
23. Créer une deuxième visite avec un autre lieu, puis tester la recherche par lieu, par opérateur et par date (avec et sans accents).
24. Supprimer la deuxième visite (icône 🗑 + confirmation).

## 7. Hors-ligne
25. Passer le téléphone en **mode avion**, fermer et rouvrir l'appli : elle doit se charger et tout l'historique doit être accessible.
26. Toujours en mode avion : créer une visite, noter des points, prendre une photo, clôturer avec signatures — tout doit fonctionner.
27. L'export en mode avion doit proposer au minimum le téléchargement du fichier.

## 8. Mise à jour (après un futur `git push`)
28. Rouvrir l'appli avec du réseau : une bannière « Nouvelle version disponible — Recharger » doit apparaître en bas ; appuyer sur « Recharger » et vérifier que l'appli redémarre sur la nouvelle version.
