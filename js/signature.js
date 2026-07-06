// Zone de signature tactile sur canvas
export function creerSignature(conteneur, etiquette) {
  conteneur.innerHTML = `
    <label style="margin-bottom:6px;">${etiquette}</label>
    <canvas style="width:100%;height:120px;border:1px dashed var(--bord);border-radius:10px;
      background:#fff;touch-action:none;display:block;"></canvas>
    <button type="button" data-effacer style="margin-top:6px;font-size:0.85rem;min-height:36px;">Effacer</button>`;

  const canvas = conteneur.querySelector('canvas');
  const ratio = window.devicePixelRatio || 1;
  let ctx = null;
  let vide = true;
  let dessinEnCours = false;

  function initialiser() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1c1c1a';
  }

  function position(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', e => {
    if (!ctx) initialiser();
    canvas.setPointerCapture(e.pointerId);
    dessinEnCours = true;
    const { x, y } = position(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    // point simple si l'utilisateur tapote sans glisser
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
    vide = false;
  });
  canvas.addEventListener('pointermove', e => {
    if (!dessinEnCours) return;
    const { x, y } = position(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  });
  const finir = () => { dessinEnCours = false; };
  canvas.addEventListener('pointerup', finir);
  canvas.addEventListener('pointercancel', finir);

  conteneur.querySelector('[data-effacer]').addEventListener('click', () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    vide = true;
  });

  return {
    estVide: () => vide,
    // JPEG sur fond blanc, largeur plafonnée : reste léger dans les exports
    versDataURL: () => {
      const LARGEUR_MAX = 600;
      const echelle = Math.min(1, LARGEUR_MAX / canvas.width);
      const sortie = document.createElement('canvas');
      sortie.width = Math.round(canvas.width * echelle);
      sortie.height = Math.round(canvas.height * echelle);
      const contexte = sortie.getContext('2d');
      contexte.fillStyle = '#fff';
      contexte.fillRect(0, 0, sortie.width, sortie.height);
      contexte.drawImage(canvas, 0, 0, sortie.width, sortie.height);
      return sortie.toDataURL('image/jpeg', 0.85);
    },
  };
}
