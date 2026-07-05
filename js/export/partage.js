// Partage d'un fichier via la feuille de partage Android, repli sur téléchargement
export async function exporterFichier(blob, nom) {
  const fichier = new File([blob], nom, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier], title: nom });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return; // partage annulé par l'utilisateur
      // sinon : repli sur le téléchargement
    }
  }
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
