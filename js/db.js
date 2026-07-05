// Accès IndexedDB — seule couche autorisée à toucher la base.
// Le store `photos` est la source de vérité du rattachement photo -> point.

const NOM_BASE = 'vps';
const VERSION = 1;

let basePromise = null;

function ouvrir() {
  if (basePromise) return basePromise;
  basePromise = new Promise((resoudre, rejeter) => {
    const demande = indexedDB.open(NOM_BASE, VERSION);
    demande.onupgradeneeded = () => {
      const base = demande.result;
      if (!base.objectStoreNames.contains('visites')) {
        base.createObjectStore('visites', { keyPath: 'id' });
      }
      if (!base.objectStoreNames.contains('photos')) {
        const photos = base.createObjectStore('photos', { keyPath: 'id' });
        photos.createIndex('visiteId', 'visiteId');
        photos.createIndex('visitePoint', ['visiteId', 'pointId']);
      }
    };
    demande.onsuccess = () => resoudre(demande.result);
    demande.onerror = () => rejeter(demande.error);
  });
  return basePromise;
}

function requete(r) {
  return new Promise((resoudre, rejeter) => {
    r.onsuccess = () => resoudre(r.result);
    r.onerror = () => rejeter(r.error);
  });
}

function transactionTerminee(tx) {
  return new Promise((resoudre, rejeter) => {
    tx.oncomplete = () => resoudre();
    tx.onerror = () => rejeter(tx.error);
    tx.onabort = () => rejeter(tx.error || new Error('Transaction annulée'));
  });
}

export async function sauverVisite(visite) {
  visite.modifieLe = new Date().toISOString();
  const base = await ouvrir();
  const tx = base.transaction('visites', 'readwrite');
  tx.objectStore('visites').put(visite);
  await transactionTerminee(tx);
}

export async function lireVisite(id) {
  const base = await ouvrir();
  const tx = base.transaction('visites');
  return (await requete(tx.objectStore('visites').get(id))) || null;
}

export async function listerVisites() {
  const base = await ouvrir();
  const tx = base.transaction('visites');
  const visites = await requete(tx.objectStore('visites').getAll());
  return visites.sort((a, b) => b.modifieLe.localeCompare(a.modifieLe));
}

export async function supprimerVisite(id) {
  const base = await ouvrir();
  const tx = base.transaction(['visites', 'photos'], 'readwrite');
  tx.objectStore('visites').delete(id);
  const index = tx.objectStore('photos').index('visiteId');
  const cles = await requete(index.getAllKeys(id));
  for (const cle of cles) tx.objectStore('photos').delete(cle);
  await transactionTerminee(tx);
}

export async function ajouterPhoto({ visiteId, pointId, blob }) {
  const photo = {
    id: crypto.randomUUID(),
    visiteId,
    pointId,
    blob,
    creeLe: new Date().toISOString(),
  };
  const base = await ouvrir();
  const tx = base.transaction('photos', 'readwrite');
  tx.objectStore('photos').put(photo);
  await transactionTerminee(tx);
  return photo;
}

export async function photosDuPoint(visiteId, pointId) {
  const base = await ouvrir();
  const tx = base.transaction('photos');
  const photos = await requete(
    tx.objectStore('photos').index('visitePoint').getAll([visiteId, pointId])
  );
  return photos.sort((a, b) => a.creeLe.localeCompare(b.creeLe));
}

export async function photosDeVisite(visiteId) {
  const base = await ouvrir();
  const tx = base.transaction('photos');
  const photos = await requete(tx.objectStore('photos').index('visiteId').getAll(visiteId));
  return photos.sort((a, b) => a.creeLe.localeCompare(b.creeLe));
}

export async function supprimerPhoto(id) {
  const base = await ouvrir();
  const tx = base.transaction('photos', 'readwrite');
  tx.objectStore('photos').delete(id);
  await transactionTerminee(tx);
}
