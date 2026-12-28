// Connexion de l'élève à COMPOSA, gardée par Litterae.
// Sur iPhone, un site affiché dans un cadre oublie tout dès que l'application est fermée : l'élève revenait
// comme un inconnu et tombait sur « Tu es peut-être déjà dans cette salle ». Litterae retient donc sa
// connexion et la redonne à COMPOSA à l'ouverture.

/** Sans le préfixe « litterae. » : le passage vers une autre adresse (passage.ts) ne doit jamais emporter cette connexion. */
export const CLE_SESSION = "composa.session";
/** Une connexion fait environ 2 000 caractères ; au-delà, ce n'en est pas une. */
const TAILLE_MAX = 10_000;

// Copie en mémoire : si le stockage est plein ou bloqué, la connexion tient au moins pendant la visite.
let memoire: string | null = null;

function lire(): string | null {
  try { return localStorage.getItem(CLE_SESSION) ?? memoire; } catch { return memoire; }
}
function garder(valeur: string | null) {
  memoire = valeur;
  try {
    if (valeur === null) localStorage.removeItem(CLE_SESSION);
    else localStorage.setItem(CLE_SESSION, valeur);
  } catch { /* stockage plein ou bloqué */ }
}

/** Le message vient-il bien d'un cadre COMPOSA ouvert par Litterae ? */
function vientDUnCadre(source: MessageEventSource | null): source is Window {
  return !!source && [...document.querySelectorAll("iframe")].some(c => c.contentWindow === source);
}

/** Répond à COMPOSA (redonner la connexion) ou retient celle qu'il envoie. Vrai si le message était pour ici. */
export function traiterSession(e: MessageEvent, origine: string): boolean {
  if (e.origin !== origine || !e.data || typeof e.data !== "object") return false;
  const { type, valeur } = e.data as { type?: unknown; valeur?: unknown };
  if (type !== "composa:session-demande" && type !== "composa:session-garder") return false;
  if (!vientDUnCadre(e.source)) return true;
  if (type === "composa:session-demande") e.source.postMessage({ type: "litterae:session", valeur: lire() }, origine);
  else if (valeur === null) garder(null);
  else if (typeof valeur === "string" && valeur.length <= TAILLE_MAX) garder(valeur);
  return true;
}
