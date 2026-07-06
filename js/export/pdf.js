// Export PDF — mise en page fidèle à la fiche « Grille VPS 2023 »
import { SECTIONS, NOTES } from '../grille.js';
import { nomFichierExport } from '../modele.js';
import { photosDeVisite } from '../db.js';
import { blobVersDataURL } from '../photo.js';
import { formaterDate } from '../ui.js';
import { exporterFichier } from './partage.js';
import { LOGO_SLTP, LOGO_RATIO } from '../logo.js';

const PAGE_L = 210;
const PAGE_H = 297;
const MARGE = 12;
const LARGEUR = PAGE_L - 2 * MARGE;

const COULEURS = {
  ok: [59, 109, 17],
  ecart: [186, 117, 23],
  nc: [95, 94, 90],
};

// Les polices standard du PDF sont en latin-1 : on remplace les caractères absents
function nettoyer(texte) {
  return String(texte ?? '')
    .replace(/→/g, '->')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...');
}

async function dimensionsImage(dataURL) {
  return new Promise(resoudre => {
    const img = new Image();
    img.onload = () => resoudre({ largeur: img.width, hauteur: img.height });
    img.src = dataURL;
  });
}

// Ré-encode une image en JPEG sur fond blanc : les PNG (anciennes signatures)
// sont stockés quasi non compressés par jsPDF et font exploser la taille du PDF
async function versJpegFondBlanc(dataURL, largeurMax = 600) {
  if (!dataURL) return null;
  return new Promise(resoudre => {
    const img = new Image();
    img.onload = () => {
      const echelle = Math.min(1, largeurMax / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * echelle);
      canvas.height = Math.round(img.height * echelle);
      const contexte = canvas.getContext('2d');
      contexte.fillStyle = '#fff';
      contexte.fillRect(0, 0, canvas.width, canvas.height);
      contexte.drawImage(img, 0, 0, canvas.width, canvas.height);
      resoudre(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resoudre(dataURL);
    img.src = dataURL;
  });
}

export async function genererPdf(visite, photosParPoint) {
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  let y = MARGE;

  function nouvellePageSi(hauteur) {
    if (y + hauteur > PAGE_H - MARGE) {
      doc.addPage();
      y = MARGE;
    }
  }

  function texte(contenu, options = {}) {
    const { taille = 10, gras = false, couleur = [28, 28, 26], largeur = LARGEUR, x = MARGE, interligne = 1.35 } = options;
    doc.setFont('helvetica', gras ? 'bold' : 'normal');
    doc.setFontSize(taille);
    doc.setTextColor(...couleur);
    const lignes = doc.splitTextToSize(nettoyer(contenu), largeur);
    const hauteurLigne = taille * 0.3528 * interligne;
    nouvellePageSi(lignes.length * hauteurLigne + 2);
    for (const ligne of lignes) {
      y += hauteurLigne;
      doc.text(ligne, x, y);
    }
  }

  function ligneSeparation() {
    doc.setDrawColor(200, 198, 190);
    doc.setLineWidth(0.2);
    doc.line(MARGE, y + 2, PAGE_L - MARGE, y + 2);
    y += 3.5;
  }

  // Logo SLTP en haut à gauche, titres centrés dans l'espace restant
  const logoLargeur = 34;
  const logoHauteur = logoLargeur * LOGO_RATIO;
  doc.addImage(LOGO_SLTP, 'JPEG', MARGE, y, logoLargeur, logoHauteur);
  const centreTitres = (MARGE + logoLargeur + 6 + PAGE_L - MARGE) / 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 95, 165);
  doc.text("Fiche d'évaluation des intervenants", centreTitres, y + logoHauteur / 2 - 1, { align: 'center' });
  doc.setFontSize(11);
  doc.text("Détection d'ouvrages HTA et BT exploités par ENEDIS", centreTitres, y + logoHauteur / 2 + 5, { align: 'center' });
  y += logoHauteur + 2;

  // En-tête
  const lignesEntete = [
    ['Opérateur de détection', visite.entete.operateur],
    ['Représentant SLTP / ENEDIS', visite.entete.representant],
    ['Lieu du chantier', visite.entete.lieu],
    ['Matériel de détection utilisé', visite.entete.materiel],
    ['Date de la visite', formaterDate(visite.entete.dateVisite)],
  ];
  y += 2;
  for (const [etiquette, valeur] of lignesEntete) {
    nouvellePageSi(7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(95, 94, 90);
    y += 6;
    doc.text(nettoyer(etiquette), MARGE, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(28, 28, 26);
    doc.text(nettoyer(valeur || '-'), MARGE + 62, y);
  }
  y += 2;
  ligneSeparation();

  // Nombre d'observations
  texte("Nombre d'observations", { taille: 10, gras: true });
  const compteurs = [
    ['Poses de tore sur HTA', visite.entete.toresHTA],
    ['Poses de tore sur BT', visite.entete.toresBT],
    ['Poses de pinces croco sur BT', visite.entete.pincesCroco],
  ];
  const largeurColonne = LARGEUR / 3;
  nouvellePageSi(14);
  compteurs.forEach(([etiquette, valeur], i) => {
    const x = MARGE + i * largeurColonne;
    doc.setDrawColor(200, 198, 190);
    doc.setLineWidth(0.2);
    doc.rect(x, y + 1, largeurColonne, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(95, 94, 90);
    doc.text(doc.splitTextToSize(nettoyer(etiquette), largeurColonne - 4), x + 2, y + 5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(28, 28, 26);
    doc.text(String(valeur), x + largeurColonne - 6, y + 9);
  });
  y += 15;

  // Sections
  for (const section of SECTIONS) {
    nouvellePageSi(16);
    y += 4;
    doc.setFillColor(230, 241, 251);
    doc.rect(MARGE, y, LARGEUR, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(12, 68, 124);
    doc.text(nettoyer(section.titre.toUpperCase()), MARGE + 2, y + 5.5);
    y += 9;

    for (const point of section.points) {
      const etat = visite.points[point.id];
      nouvellePageSi(12);
      y += 1.5;

      // Libellé (colonne gauche) et note (colonne droite)
      const yDebut = y;
      texte(point.libelle, { taille: 9.5, largeur: LARGEUR - 40 });
      if (point.details) {
        for (const d of point.details) {
          texte(`•  ${d}`, { taille: 8.5, couleur: [95, 94, 90], largeur: LARGEUR - 44, x: MARGE + 3 });
        }
      }
      const noteTexte = etat.note ? NOTES[etat.note] : 'Non renseigné';
      const noteCouleur = COULEURS[etat.note] || [150, 148, 142];
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...noteCouleur);
      doc.text(nettoyer(noteTexte), PAGE_L - MARGE, yDebut + 3.4, { align: 'right' });

      if (etat.observation) {
        texte(`Obs. : ${etat.observation}`, { taille: 9, couleur: COULEURS.ecart, x: MARGE + 3, largeur: LARGEUR - 6 });
      }

      // Photos du point
      const photos = photosParPoint.get(point.id) || [];
      if (photos.length) {
        const largeurPhoto = 54;
        let x = MARGE + 3;
        for (const photo of photos) {
          const { largeur, hauteur } = await dimensionsImage(photo.dataURL);
          const h = largeurPhoto * (hauteur / largeur);
          if (x + largeurPhoto > PAGE_L - MARGE) { x = MARGE + 3; }
          nouvellePageSi(h + 8);
          doc.addImage(photo.dataURL, 'JPEG', x, y + 2, largeurPhoto, h);
          if (etat.note === 'ok') {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.5);
            doc.setTextColor(59, 109, 17);
            doc.text('Bonne pratique', x, y + 2 + h + 3);
          }
          x += largeurPhoto + 4;
          if (x + largeurPhoto > PAGE_L - MARGE) {
            y += h + (etat.note === 'ok' ? 6 : 3);
            x = MARGE + 3;
          }
        }
        // avance sous la dernière rangée si elle n'a pas été comptée
        if (x !== MARGE + 3) {
          const { largeur, hauteur } = await dimensionsImage(photos[photos.length - 1].dataURL);
          y += largeurPhoto * (hauteur / largeur) + (etat.note === 'ok' ? 6 : 3);
        }
      }
      ligneSeparation();
    }
  }

  // Commentaires et points d'amélioration
  if (visite.commentaires) {
    y += 3;
    texte('Commentaires', { taille: 10.5, gras: true, couleur: [12, 68, 124] });
    texte(visite.commentaires, { taille: 9.5 });
  }
  if (visite.pointsAmelioration) {
    y += 3;
    texte("Points d'amélioration", { taille: 10.5, gras: true, couleur: [12, 68, 124] });
    texte(visite.pointsAmelioration, { taille: 9.5 });
  }

  // Signatures
  nouvellePageSi(50);
  y += 6;
  texte(`Date : ${formaterDate(visite.entete.dateVisite)}`, { taille: 10, gras: true });
  const largeurSignature = 70;
  const hauteurSignature = 26;
  nouvellePageSi(hauteurSignature + 14);
  y += 3;
  const signatures = [
    ["Signature de l'opérateur", await versJpegFondBlanc(visite.signatures.operateur)],
    ['Signature du représentant SLTP / ENEDIS', await versJpegFondBlanc(visite.signatures.representant)],
  ];
  signatures.forEach(([etiquette, dataURL], i) => {
    const x = MARGE + i * (LARGEUR / 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(95, 94, 90);
    doc.text(nettoyer(etiquette), x, y + 4);
    if (dataURL) doc.addImage(dataURL, 'JPEG', x, y + 6, largeurSignature, hauteurSignature);
    doc.setDrawColor(200, 198, 190);
    doc.rect(x, y + 6, largeurSignature, hauteurSignature);
  });
  y += hauteurSignature + 10;

  return doc.output('blob');
}

export async function chargerPhotosParPoint(visite) {
  const photos = await photosDeVisite(visite.id);
  const parPoint = new Map();
  for (const photo of photos) {
    const dataURL = await blobVersDataURL(photo.blob);
    if (!parPoint.has(photo.pointId)) parPoint.set(photo.pointId, []);
    parPoint.get(photo.pointId).push({ dataURL, blob: photo.blob });
  }
  return parPoint;
}

export async function exporterPdf(visite) {
  const photosParPoint = await chargerPhotosParPoint(visite);
  const blob = await genererPdf(visite, photosParPoint);
  const nom = nomFichierExport(visite.entete.lieu, visite.entete.dateVisite, 'pdf');
  await exporterFichier(new Blob([blob], { type: 'application/pdf' }), nom);
}
