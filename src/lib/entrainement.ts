import { SUJETS } from "./data";
import type { Fonction } from "../data/types";
import banque from "../data/entrainement.json";
import { contenuLibre } from "./libre";
import { read, write } from "./storage";
import { effacerCle } from "./sujets-perso";
import { citationNue } from "./text";

/** Énoncé d'un sujet à rédiger dans l'atelier : un sujet corrigé (sans son corrigé) ou un sujet ajouté par l'éditeur. */
export interface SujetEntrainement {
  num: string;
  citation: string;
  auteur: string;
  consigne: string;
  ajoute?: boolean;
  /** Sujet de devoir collé par l'élève (« J'ai un devoir »), gardé seulement sur son téléphone. */
  perso?: boolean;
  /** Session des examens partiels où ce sujet est tombé (« déc. 2026 »). */
  partiel?: string;
}

/** Session des partiels mise en avant dans M'entraîner. */
export const SESSION_PARTIELS = "déc. 2026";
/** Sujets corrigés tombés aussi aux partiels (numéro du corrigé → session). */
const CORRIGES_PARTIELS: Record<string, string> = { "22": "déc. 2026" };

/** Villes où chaque sujet des partiels est tombé, affichées seulement jusqu'à VILLES_JUSQU_AU (inclus), puis cachées toutes seules. */
const VILLES_PARTIELS: Record<string, string[]> = {
  "22": ["Agboville"], t129: ["Danané"], t130: ["San Pedro"], t131: ["Soubré"], t132: ["Grand-Béréby", "Divo"],
  t133: ["Bouaké"], t134: ["Grabo"], t135: ["Divo"], t137: ["Gagnoa"], t139: ["Yopougon"], t140: ["Yopougon"],
  t141: ["Agboville"], t142: ["Méagui"]
};
const VILLES_JUSQU_AU = "2026-12-21";

/** « Agboville », « Grand-Béréby et Divo »… ou rien une fois la semaine passée. */
export function villesPartiel(num: string, maintenant = new Date()): string {
  const fin = new Date(`${VILLES_JUSQU_AU}T23:59:59`);
  const v = VILLES_PARTIELS[num];
  if (!v || maintenant > fin) return "";
  return v.length > 1 ? `${v.slice(0, -1).join(", ")} et ${v[v.length - 1]}` : v[0];
}

/** « Partiels déc. 2026 · Agboville » pour la ligne d'un sujet. */
export function etiquettePartiel(s: { num: string; partiel?: string }): string {
  if (!s.partiel) return "";
  const v = villesPartiel(s.num);
  return `Partiels ${s.partiel}${v ? ` · ${v}` : ""}`;
}

const PERSO = "sujets-perso";
type SujetPerso = { num: string; citation: string; auteur: string; consigne: string; cree: number; /** Phrase qui présente la citation sur la feuille de l'élève. */ intro?: string };
export const sujetsPerso = () => read<SujetPerso[]>(PERSO, []);

/** Ajoute le sujet d'un devoir de l'élève (M1, M2…) ; le même énoncé redonne le même numéro. */
export function ajouterSujetPerso(citation: string, auteur: string, consigne: string, intro = ""): string {
  const liste = sujetsPerso();
  const deja = liste.find(s => s.citation === citation);
  if (deja) return deja.num;
  const n = Math.max(0, ...liste.map(s => Number(s.num.slice(1)) || 0)) + 1;
  const num = `m${n}`;
  write(PERSO, [{ num, citation, auteur, consigne, cree: Date.now(), ...(intro ? { intro } : {}) }, ...liste].slice(0, 30));
  return num;
}

/** Corrige un sujet de l'élève : son travail dans l'atelier est gardé. */
export function majSujetPerso(num: string, champs: Pick<SujetPerso, "citation" | "auteur" | "consigne" | "intro">) {
  write(PERSO, sujetsPerso().map(s => s.num === num ? { ...s, ...champs } : s));
}

/** Retire le sujet et son brouillon. */
export function retirerSujetPerso(num: string) {
  write(PERSO, sujetsPerso().filter(s => s.num !== num));
  effacerCle(`atelier:${num}`);
}

export const CONSIGNE = "Expliquez et discutez.";

/** Numéro affiché : 01, 02… pour les sujets corrigés, E1, E2… pour les sujets ajoutés, T1, T2… pour la banque. */
export const numero = (num: string) => num.toUpperCase();

/** Banque de sujets type bac relevés dans les annales et les banques de sujets ivoiriennes (T1, T2…), sans corrigé. */
export interface SujetBanque { num: string; citation: string; auteur: string; consigne: string; fonctions: Fonction[]; themes: string[]; partiel?: string }
export const BANQUE = banque as SujetBanque[];
export const sujetBanque = (num: string) => num.startsWith("t") ? BANQUE.find(s => s.num === num) : undefined;

/** Les sujets de devoir de l'élève, puis ceux ajoutés depuis le tableau de bord (les plus récents en tête), puis les sujets des derniers partiels, puis les sujets corrigés, puis la banque. */
export function sujetsEntrainement(): SujetEntrainement[] {
  const ajoutes = (contenuLibre()?.entrainement ?? []).map(e => ({ num: e.id, citation: citationNue(e.citation, e.auteur), auteur: e.auteur, consigne: e.consigne || CONSIGNE, ajoute: true }));
  const perso = sujetsPerso().map(e => ({ num: e.num, citation: e.citation, auteur: e.auteur, consigne: e.consigne || CONSIGNE, perso: true }));
  const partiels = BANQUE.filter(s => s.partiel === SESSION_PARTIELS);
  const corriges = SUJETS.map(s => ({ num: s.num, citation: s.citation, auteur: s.auteur, consigne: CONSIGNE, partiel: CORRIGES_PARTIELS[s.num] }));
  return [...perso, ...ajoutes, ...partiels, ...corriges, ...BANQUE.filter(s => !partiels.includes(s))];
}
