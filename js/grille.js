// Grille VPS 2023 — contenu figé, fidèle à la fiche
// « Fiche d'évaluation des intervenants — Détection d'ouvrages HTA et BT exploités par ENEDIS »

export const NOTES = {
  ok: 'Pas de dérive',
  ecart: 'Écart constaté',
  nc: 'Non concerné',
};

export const SECTIONS = [
  {
    id: 'hab',
    titre: 'Habilitations – IPS – ITST',
    points: [
      {
        id: 'hab-1',
        libelle: "L'opérateur présente ses habilitations",
        details: [
          'H2 B2T',
          'ADNT 3002 (détection)',
          'ADNT 3003 (contrôle de détection)',
          'IPS et ITST',
        ],
      },
      {
        id: 'hab-2',
        libelle: "L'opérateur connaît les limites du champ d'application de son habilitation.",
      },
      {
        id: 'hab-3',
        libelle: 'Habilitations conformes aux travaux à réaliser ?',
      },
      {
        id: 'hab-4',
        libelle: "L'IPS est connue et respectée.",
      },
      {
        id: 'hab-5',
        libelle: "L'ITST est connue et respectée.",
        details: ['Opérateur et poste déclarés dans E-PLANS.'],
      },
      {
        id: 'hab-6',
        libelle: 'Matériel de détection autorisé par Enedis.',
        details: [
          'gamme Vivax Metrotech (vLoc Pro2 / vLoc 5000 / vLoc ML2 / vLoc ML2+)',
          'gamme Radiodétection (RD8100 / RD8000 / RD7100 / RD7000+ / RD7000)',
        ],
      },
    ],
  },
  {
    id: 'acc',
    titre: 'Accès aux ouvrages',
    points: [
      {
        id: 'acc-1',
        libelle: 'Réalisés et validés dans e-plans. Le détecteur dispose du planning.',
      },
    ],
  },
  {
    id: 'mat',
    titre: 'Matériel de détection',
    points: [
      {
        id: 'mat-1',
        libelle: 'Matériel autorisé et en bon état',
        details: ['(marques Radiodétection, Vivax Metrotech, Leica ou Merytronic)'],
      },
      {
        id: 'mat-2',
        libelle: 'Accessoires :',
        details: [
          '3 tores (petite et grande taille, tore souple)',
          "Transformateur d'isolement et pinces croco",
          'Pointe de touche',
          'Grippe-fil',
          'Adaptateur prise domestique',
        ],
      },
    ],
  },
  {
    id: 'epi',
    titre: 'Port des EPI',
    points: [
      {
        id: 'epi-1',
        libelle: 'CASQUE avec jugulaire, écran facial baissé lors des interventions sur le réseau.',
      },
      {
        id: 'epi-2',
        libelle: 'GANTS isolants TST BT — datés, signés, vérifiés à chaque utilisation.',
      },
      {
        id: 'epi-3',
        libelle: 'GANTS de manœuvre HTA — datés, signés, vérifiés à chaque utilisation.',
      },
      {
        id: 'epi-4',
        libelle: "TENUE de protection contre l'arc électrique, col bien fermé.",
      },
      {
        id: 'epi-5',
        libelle: 'Vêtement HAUTE VISIBILITÉ de classe 2.',
      },
      {
        id: 'epi-6',
        libelle: 'CHAUSSURES de sécurité (pour les risques mécaniques).',
      },
      {
        id: 'epi-7',
        libelle: 'TAPIS isolant de classe 2.',
      },
      {
        id: 'epi-8',
        libelle: 'État des EPI.',
      },
    ],
  },
  {
    id: 'bal',
    titre: 'Balisage – Sécurité des tiers',
    points: [
      {
        id: 'bal-1',
        libelle: 'Stationnement et balisage du VÉHICULE.',
      },
      {
        id: 'bal-2',
        libelle: "L'opérateur prend en compte l'environnement lors de ses DÉPLACEMENTS.",
      },
      {
        id: 'bal-3',
        libelle: "L'opérateur définit sa ZONE DE TRAVAIL.",
      },
      {
        id: 'bal-4',
        libelle: "L'opérateur referme le POSTE HTA/BT après son intervention.",
      },
      {
        id: 'bal-5',
        libelle: 'Le COFFRET est-il correctement refermé ou protégé durant la phase de détection ?',
      },
    ],
  },
  {
    id: 'ris',
    titre: 'Risque électrique',
    points: [
      {
        id: 'ris-1',
        libelle: "Temps d'Observation Préalable.",
      },
      {
        id: 'ris-2',
        libelle: 'Au cours du travail, les PIÈCES NUES SOUS TENSION sont bien identifiées.',
      },
      {
        id: 'ris-3',
        libelle: "La ZONE D'ÉVOLUTION est clairement identifiée.",
      },
      {
        id: 'ris-4',
        libelle: "Lors de la POSE DE TORE d'injection, le tore ne rentre pas en contact avec des pièces nues sous tension.",
      },
      {
        id: 'ris-5',
        libelle: "Lors de la pose de pince d'injection directe, l'opérateur réalise un HABILLAGE conforme.",
      },
      {
        id: 'ris-6',
        libelle: 'ORDRE de connexion respecté : appareil de détection → neutre → phase',
        details: ['et inversement pour la déconnexion.'],
      },
    ],
  },
];

export function tousLesPoints() {
  return SECTIONS.flatMap(s => s.points);
}

export function pointParId(id) {
  return tousLesPoints().find(p => p.id === id) || null;
}

export function sectionParId(id) {
  return SECTIONS.find(s => s.id === id) || null;
}
