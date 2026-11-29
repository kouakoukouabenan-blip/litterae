import { SERVEUR_URL } from "./site";
import { contenuLibre } from "./libre";
import { read, write } from "./storage";
import { normalize } from "./text";
import { decouperSujet } from "./devoir";
import type { Fonction } from "../data/types";
import VALIDES from "../data/devoir-valides.json";

/**
 * J'ai un devoir : quand l'élève corrige une lecture dont l'appli était sûre, le sujet part (sans rien d'autre sur l'élève)
 * vers le tableau de bord. Atikan y valide la bonne fonction, que l'appli donne ensuite à tous les élèves qui tapent ce sujet.
 */
export type ChoixSignal = Fonction | "libre";
export interface LectureValidee { p1: Fonction | "libre"; p2: Fonction | null }

/** La citation du sujet sans accents, ponctuation ni consigne : le même sujet tapé autrement tombe sur la même clé. */
const cle = (t: string) => normalize((decouperSujet(t).citation || t).replace(/œ/gi, "oe").replace(/æ/gi, "ae")).replace(/[^a-z0-9]+/g, " ").trim();

const DEJA = "devoir-signales";

export function signalerLecture(sujet: string, lu: { f1?: Fonction; f2?: Fonction; sure: boolean; rejet?: Fonction | null; objet?: string }, choix: ChoixSignal) {
  const k = cle(sujet);
  const deja = read<string[]>(DEJA, []);
  if (!SERVEUR_URL || k.length < 10 || deja.includes(k)) return false;
  write(DEJA, [...deja, k].slice(-50));
  // Texte brut : pas de demande d'autorisation préalable au serveur, comme pour les statistiques. Rien n'attend la réponse.
  fetch(SERVEUR_URL + "/signaler", { method: "POST", keepalive: true, headers: { "content-type": "text/plain" }, body: JSON.stringify({ sujet: sujet.slice(0, 600), lu, choix }) }).catch(() => {});
  return true;
}

/**
 * La lecture validée pour ce sujet, s'il y en a une : d'abord celles du tableau de bord,
 * puis les sujets du bac validés le 29 novembre 2026 (src/data/devoir-valides.json).
 */
export function lectureValidee(sujet: string): LectureValidee | null {
  if (sujet.trim().length < 20) return null;
  const k = cle(sujet);
  const v = (contenuLibre()?.devoirValides ?? []).find(x => cle(x.s) === k)
    ?? (VALIDES as { s: string; p1: Fonction | "libre"; p2: Fonction | null }[]).find(x => cle(x.s) === k);
  return v ? { p1: v.p1, p2: v.p2 } : null;
}
