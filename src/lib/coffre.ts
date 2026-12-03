/**
 * Grand rangement de l'appareil (IndexedDB) pour ce qui est trop lourd pour le petit stockage du navigateur.
 *
 * Le contenu payant pèse près de 3 millions de caractères : sur iPhone, le petit stockage (localStorage)
 * s'arrête vers 2,5 millions, et l'enregistrement échouait sans bruit (la clé disparaissait à la fermeture).
 * IndexedDB accepte des centaines de mégaoctets. Chaque appel abandonne au bout de quelques secondes
 * (certains Safari ne répondent jamais à la première ouverture) : l'appli continue alors sans lui.
 */
const BASE = "litterae";
const RAYON = "donnees";
const ATTENTE = 4000;

let base: Promise<IDBDatabase | null> | null = null;

function ouvrir(): Promise<IDBDatabase | null> {
  return (base ??= new Promise<IDBDatabase | null>(ok => {
    const fini = setTimeout(() => ok(null), ATTENTE);
    try {
      const req = indexedDB.open(BASE, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(RAYON)) req.result.createObjectStore(RAYON); };
      req.onsuccess = () => { clearTimeout(fini); ok(req.result); };
      req.onerror = () => { clearTimeout(fini); ok(null); };
      req.onblocked = () => { clearTimeout(fini); ok(null); };
    } catch {
      clearTimeout(fini);
      ok(null);
    }
  }).then(db => { if (!db) base = null; return db; }));
}

function operation<T>(mode: IDBTransactionMode, faire: (r: IDBObjectStore) => IDBRequest, sortie: (req: IDBRequest) => T, echec: T): Promise<T> {
  return ouvrir().then(db => new Promise<T>(ok => {
    if (!db) return ok(echec);
    const fini = setTimeout(() => ok(echec), ATTENTE);
    try {
      const tx = db.transaction(RAYON, mode);
      const req = faire(tx.objectStore(RAYON));
      // Écriture : réussie seulement quand la transaction est vraiment terminée sur le disque.
      tx.oncomplete = () => { clearTimeout(fini); ok(sortie(req)); };
      tx.onerror = tx.onabort = () => { clearTimeout(fini); ok(echec); };
    } catch {
      clearTimeout(fini);
      ok(echec);
    }
  }));
}

/** Valeur rangée, ou null (absente, ou rangement indisponible). */
export const lireCoffre = <T>(nom: string) => operation<T | null>("readonly", r => r.get(nom), req => (req.result ?? null) as T | null, null);

/** Range une valeur ; true si elle est bien enregistrée. */
export const ecrireCoffre = (nom: string, valeur: unknown) => operation("readwrite", r => r.put(valeur, nom), () => true, false);

/** Retire une valeur. */
export const effacerCoffre = (nom: string) => operation("readwrite", r => r.delete(nom), () => true, false);
