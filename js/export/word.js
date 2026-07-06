// Export Word (.docx) — même structure documentaire que le PDF
import { SECTIONS, NOTES } from '../grille.js';
import { nomFichierExport } from '../modele.js';
import { formaterDate } from '../ui.js';
import { exporterFichier } from './partage.js';
import { chargerPhotosParPoint } from './pdf.js';
import { LOGO_SLTP, LOGO_RATIO } from '../logo.js';

// A4 portrait : 11906 DXA de large, marges 850 -> contenu 10206 DXA
const LARGEUR_CONTENU = 10206;
const COL_POINT = 7000;
const COL_NOTE = 3206;

const COULEURS_NOTE = { ok: '3B6D11', ecart: 'BA7517', nc: '5F5E5A' };

function bordures() {
  const b = { style: window.docx.BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
  return { top: b, bottom: b, left: b, right: b };
}

async function dimensionsImage(blob) {
  const bmp = await createImageBitmap(blob);
  const d = { largeur: bmp.width, hauteur: bmp.height };
  bmp.close();
  return d;
}

function dataURLVersUint8(dataURL) {
  const base64 = dataURL.split(',')[1];
  const binaire = atob(base64);
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i);
  return octets;
}

export async function genererWord(visite, photosParPoint) {
  const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
    AlignmentType, WidthType, ShadingType, HeadingLevel,
  } = window.docx;

  const marges = { top: 80, bottom: 80, left: 120, right: 120 };

  function celluleTexte(texte, options = {}) {
    const { largeur, gras = false, couleur, fond, taille = 20 } = options;
    return new TableCell({
      borders: bordures(),
      width: { size: largeur, type: WidthType.DXA },
      margins: marges,
      shading: fond ? { fill: fond, type: ShadingType.CLEAR } : undefined,
      children: [new Paragraph({
        children: [new TextRun({ text: texte, bold: gras, color: couleur, size: taille })],
      })],
    });
  }

  const enfants = [];

  // Logo SLTP puis titre
  const logoLargeurPx = 140;
  enfants.push(new Paragraph({
    spacing: { after: 120 },
    children: [new ImageRun({
      type: 'jpg',
      data: dataURLVersUint8(LOGO_SLTP),
      transformation: { width: logoLargeurPx, height: Math.round(logoLargeurPx * LOGO_RATIO) },
      altText: { title: 'Logo SLTP', description: 'Société Laonnoise de Travaux Publics', name: 'logo-sltp' },
    })],
  }));
  enfants.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "Fiche d'évaluation des intervenants", bold: true, size: 30, color: '185FA5' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({ text: "Détection d'ouvrages HTA et BT exploités par ENEDIS", bold: true, size: 23, color: '185FA5' })],
    })
  );

  // En-tête
  const lignesEntete = [
    ['Opérateur de détection', visite.entete.operateur],
    ['Représentant SLTP / ENEDIS', visite.entete.representant],
    ['Lieu du chantier', visite.entete.lieu],
    ['Matériel de détection utilisé', visite.entete.materiel],
    ['Date de la visite', formaterDate(visite.entete.dateVisite)],
  ];
  enfants.push(new Table({
    width: { size: LARGEUR_CONTENU, type: WidthType.DXA },
    columnWidths: [3600, 6606],
    rows: lignesEntete.map(([etiquette, valeur]) => new TableRow({
      children: [
        celluleTexte(etiquette, { largeur: 3600, fond: 'F1EFE8' }),
        celluleTexte(valeur || '—', { largeur: 6606, gras: true }),
      ],
    })),
  }));

  // Nombre d'observations
  enfants.push(new Paragraph({
    spacing: { before: 240, after: 60 },
    children: [new TextRun({ text: "Nombre d'observations", bold: true, size: 22 })],
  }));
  const tiers = LARGEUR_CONTENU / 3;
  enfants.push(new Table({
    width: { size: LARGEUR_CONTENU, type: WidthType.DXA },
    columnWidths: [tiers, tiers, tiers],
    rows: [
      new TableRow({
        children: [
          celluleTexte('Poses de tore sur HTA', { largeur: tiers, fond: 'F1EFE8' }),
          celluleTexte('Poses de tore sur BT', { largeur: tiers, fond: 'F1EFE8' }),
          celluleTexte('Poses de pinces croco sur BT', { largeur: tiers, fond: 'F1EFE8' }),
        ],
      }),
      new TableRow({
        children: [
          celluleTexte(String(visite.entete.toresHTA), { largeur: tiers, gras: true }),
          celluleTexte(String(visite.entete.toresBT), { largeur: tiers, gras: true }),
          celluleTexte(String(visite.entete.pincesCroco), { largeur: tiers, gras: true }),
        ],
      }),
    ],
  }));

  // Sections
  for (const section of SECTIONS) {
    enfants.push(new Paragraph({
      spacing: { before: 300, after: 60 },
      shading: { fill: 'E6F1FB', type: ShadingType.CLEAR },
      children: [new TextRun({ text: section.titre.toUpperCase(), bold: true, size: 22, color: '0C447C' })],
    }));

    const lignes = [
      new TableRow({
        children: [
          celluleTexte("Point d'évaluation", { largeur: COL_POINT, gras: true, fond: 'F1EFE8' }),
          celluleTexte('Évaluation', { largeur: COL_NOTE, gras: true, fond: 'F1EFE8' }),
        ],
      }),
    ];

    for (const point of section.points) {
      const etat = visite.points[point.id];
      const photos = photosParPoint.get(point.id) || [];

      const paragraphesPoint = [
        new Paragraph({ children: [new TextRun({ text: point.libelle, size: 20 })] }),
      ];
      if (point.details) {
        for (const d of point.details) {
          paragraphesPoint.push(new Paragraph({
            indent: { left: 240 },
            children: [new TextRun({ text: `- ${d}`, size: 18, color: '5F5E5A' })],
          }));
        }
      }
      if (etat.observation) {
        paragraphesPoint.push(new Paragraph({
          spacing: { before: 60 },
          children: [new TextRun({ text: `Obs. : ${etat.observation}`, italics: true, size: 20, color: 'BA7517' })],
        }));
      }
      for (const photo of photos) {
        const { largeur, hauteur } = await dimensionsImage(photo.blob);
        const largeurAffichee = 280;
        paragraphesPoint.push(new Paragraph({
          spacing: { before: 60 },
          children: [new ImageRun({
            type: 'jpg',
            data: dataURLVersUint8(photo.dataURL),
            transformation: { width: largeurAffichee, height: Math.round(largeurAffichee * hauteur / largeur) },
            altText: { title: 'Photo', description: 'Photo de la visite', name: 'photo' },
          })],
        }));
        if (etat.note === 'ok') {
          paragraphesPoint.push(new Paragraph({
            children: [new TextRun({ text: 'Bonne pratique', italics: true, size: 17, color: '3B6D11' })],
          }));
        }
      }

      lignes.push(new TableRow({
        children: [
          new TableCell({
            borders: bordures(),
            width: { size: COL_POINT, type: WidthType.DXA },
            margins: marges,
            children: paragraphesPoint,
          }),
          celluleTexte(etat.note ? NOTES[etat.note] : 'Non renseigné', {
            largeur: COL_NOTE,
            gras: true,
            couleur: COULEURS_NOTE[etat.note] || '96948E',
          }),
        ],
      }));
    }

    enfants.push(new Table({
      width: { size: LARGEUR_CONTENU, type: WidthType.DXA },
      columnWidths: [COL_POINT, COL_NOTE],
      rows: lignes,
    }));
  }

  // Commentaires / points d'amélioration
  for (const [titre, contenu] of [
    ['Commentaires', visite.commentaires],
    ["Points d'amélioration", visite.pointsAmelioration],
  ]) {
    if (!contenu) continue;
    enfants.push(
      new Paragraph({
        spacing: { before: 300, after: 60 },
        children: [new TextRun({ text: titre, bold: true, size: 22, color: '0C447C' })],
      }),
      ...contenu.split('\n').map(ligne => new Paragraph({
        children: [new TextRun({ text: ligne, size: 20 })],
      }))
    );
  }

  // Signatures
  enfants.push(new Paragraph({
    spacing: { before: 400, after: 120 },
    children: [new TextRun({ text: `Date : ${formaterDate(visite.entete.dateVisite)}`, bold: true, size: 22 })],
  }));
  const moitie = LARGEUR_CONTENU / 2;
  function celluleSignature(etiquette, dataURL) {
    const paragraphes = [
      new Paragraph({ children: [new TextRun({ text: etiquette, size: 18, color: '5F5E5A' })] }),
    ];
    if (dataURL) {
      paragraphes.push(new Paragraph({
        children: [new ImageRun({
          // anciennes visites : signatures PNG ; nouvelles : JPEG
          type: dataURL.startsWith('data:image/png') ? 'png' : 'jpg',
          data: dataURLVersUint8(dataURL),
          transformation: { width: 220, height: 80 },
          altText: { title: 'Signature', description: etiquette, name: 'signature' },
        })],
      }));
    }
    return new TableCell({
      borders: bordures(),
      width: { size: moitie, type: WidthType.DXA },
      margins: marges,
      children: paragraphes,
    });
  }
  enfants.push(new Table({
    width: { size: LARGEUR_CONTENU, type: WidthType.DXA },
    columnWidths: [moitie, moitie],
    rows: [new TableRow({
      children: [
        celluleSignature("Signature de l'opérateur", visite.signatures.operateur),
        celluleSignature('Signature du représentant SLTP / ENEDIS', visite.signatures.representant),
      ],
    })],
  }));

  const document = new Document({
    styles: { default: { document: { run: { font: 'Arial', size: 20 } } } },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 850, right: 850, bottom: 850, left: 850 },
        },
      },
      children: enfants,
    }],
  });

  return Packer.toBlob(document);
}

export async function exporterWord(visite) {
  const photosParPoint = await chargerPhotosParPoint(visite);
  const blob = await genererWord(visite, photosParPoint);
  const nom = nomFichierExport(visite.entete.lieu, visite.entete.dateVisite, 'docx');
  await exporterFichier(
    new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
    nom
  );
}
