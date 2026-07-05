// Capture caméra et compression des photos

const COTE_MAX = 1600;
const QUALITE = 0.8;

export function capturer() {
  return new Promise(resoudre => {
    const champ = document.createElement('input');
    champ.type = 'file';
    champ.accept = 'image/*';
    champ.capture = 'environment';
    champ.style.display = 'none';
    document.body.appendChild(champ);
    const terminer = fichier => {
      champ.remove();
      resoudre(fichier || null);
    };
    champ.addEventListener('change', () => terminer(champ.files[0]));
    // `cancel` est émis par Chrome quand l'utilisateur ferme le sélecteur sans choisir
    champ.addEventListener('cancel', () => terminer(null));
    champ.click();
  });
}

export function compresser(fichier) {
  return new Promise((resoudre, rejeter) => {
    const url = URL.createObjectURL(fichier);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const ratio = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * ratio);
      canvas.height = Math.round(image.height * ratio);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        blob => blob ? resoudre(blob) : rejeter(new Error('Compression impossible')),
        'image/jpeg',
        QUALITE
      );
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      rejeter(new Error('Image illisible'));
    };
    image.src = url;
  });
}

export function blobVersDataURL(blob) {
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resoudre(lecteur.result);
    lecteur.onerror = () => rejeter(lecteur.error);
    lecteur.readAsDataURL(blob);
  });
}
