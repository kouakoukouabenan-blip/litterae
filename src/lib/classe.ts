import { read, write } from "./storage";
import { METHODES, type Methode } from "./methodes";
import { contenuLibre } from "./libre";

/**
 * La classe de l'élève (Seconde, Première, Terminale) et ce qu'il travaille en ce moment en classe.
 * Demande d'Atikan, 2026-12-16 : une expérience adaptée au niveau, dans une seule appli.
 * Source : progression officielle DPFC 2026-2027 du second cycle (expression écrite).
 * Les lycées ne suivent pas la progression semaine par semaine : l'appli devine seulement à partir du mois,
 * et l'élève confirme ou corrige d'un toucher.
 */
export type Classe = "seconde" | "premiere" | "terminale" | "autre";
export const CLASSES: { id: Exclude<Classe, "autre">; nom: string }[] = [
  { id: "seconde", nom: "Seconde" },
  { id: "premiere", nom: "Première" },
  { id: "terminale", nom: "Terminale" }
];
export const nomClasse = (c: Classe | null) => CLASSES.find(x => x.id === c)?.nom ?? "";

type ClasseLycee = Exclude<Classe, "autre">;
/** Pour chaque classe, la méthode travaillée chaque mois (case 0 = janvier ; "" = aucune). */
export type Calendrier = Record<ClasseLycee, string[]>;

/** Calendrier par défaut (progression 2026-2027) ; Atikan peut le changer dans le tableau de bord (Contenu › Classes). */
const R = "resume", C = "commentaire", D = "dissertation";
export const CALENDRIER_DEFAUT: Calendrier = {
  //           janv févr mars avr mai juin juil août sept oct nov déc
  seconde:   [C, C, C, C, C, C, C, C, R, R, R, R],
  premiere:  [R, R, R, D, D, D, D, D, C, C, C, R],
  terminale: [C, R, R, R, R, R, R, R, D, D, C, C]
};

/** Le calendrier réglé dans le tableau de bord s'il est valable, sinon celui par défaut. */
function calendrier(): Calendrier {
  const c = contenuLibre()?.classes;
  const ok = (l: unknown) => Array.isArray(l) && l.length === 12 && l.every(x => typeof x === "string");
  return c && ok(c.seconde) && ok(c.premiere) && ok(c.terminale) ? c : CALENDRIER_DEFAUT;
}

/** Mois dans l'ordre de l'année scolaire (septembre d'abord), en cases du calendrier. */
const ORDRE_SCOLAIRE = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7];

/** Méthodes de français travaillées dans la classe, dans l'ordre de l'année. */
function methodesClasse(c: ClasseLycee): string[] {
  const cal = calendrier()[c];
  return [...new Set(ORDRE_SCOLAIRE.map(i => cal[i]).filter(Boolean))];
}

/** Ce qui se fait en général selon le mois (1 = janvier). */
function devinerSelonMois(c: Classe, mois: number): string | null {
  return c === "autre" ? null : calendrier()[c][mois - 1] || null;
}

/** La méthode travaillée un mois donné (1 = janvier) ; « Autre » suit le programme de Terminale. Sert au parcours. */
export function methodeDuMois(c: Classe, mois: number): string | null {
  const id = calendrier()[c === "autre" ? "terminale" : c][mois - 1];
  return id && pretes().some(m => m.id === id) ? id : null;
}

/** Année scolaire : 2026 pour 2026-2027 (la rentrée est en septembre). */
export const anneeScolaire = (d = new Date()) => d.getMonth() + 1 >= 9 ? d.getFullYear() : d.getFullYear() - 1;

// Clés du téléphone.
const CLASSE = "classe";                 // Classe | absent
const EN_CLASSE = "en-classe";           // { id, devine } : méthode travaillée en classe + ce que l'appli devinait alors
const ANNEE = "classe-annee";            // année scolaire où la classe a été choisie ou confirmée
const PLUS_TARD = "classe-plus-tard";    // date (ms) avant laquelle on ne redemande pas la classe

interface EnClasse { id: string; devine: string | null }

export const classe = () => read<Classe | null>(CLASSE, null);
const pretes = () => METHODES.filter(m => m.prete && m.matiere === "francais");

/** Méthode que l'appli devine pour aujourd'hui (seulement parmi les méthodes prêtes). */
export function methodeDevinee(c: Classe | null = classe()): string | null {
  const id = c ? devinerSelonMois(c, new Date().getMonth() + 1) : null;
  return id && pretes().some(m => m.id === id) ? id : null;
}

/** Les méthodes de français de la classe, dans l'ordre de l'année ; toutes si la classe n'est pas connue. */
export function methodesDeLaClasse(c: Classe | null = classe()): Methode[] {
  const ids = c && c !== "autre" ? methodesClasse(c) : null;
  const p = pretes();
  return ids ? ids.map(id => p.find(m => m.id === id)).filter((m): m is Methode => !!m) : p;
}

/** Une méthode que la classe ne travaille pas encore (la dissertation en Seconde) : « En Première ». */
export function plusTard(m: Methode, c: Classe | null = classe()): string | null {
  if (!c || c === "autre" || m.matiere !== "francais" || methodesClasse(c).includes(m.id)) return null;
  const i = CLASSES.findIndex(x => x.id === c);
  const ensuite = CLASSES.slice(i + 1).find(x => methodesClasse(x.id).includes(m.id));
  return ensuite ? `En ${ensuite.nom}` : null;
}

/** Toutes les méthodes prêtes d'une matière, celles de la classe d'abord (ce qui se fait en classe en tête). */
export function ordonner(liste: Methode[]): Methode[] {
  const c = classe();
  if (!c || c === "autre") return liste;
  const enCours = enClasse();
  const rang = (m: Methode) => {
    if (m.id === enCours) return -1;
    const i = methodesClasse(c).indexOf(m.id);
    return i < 0 ? 50 : i;
  };
  return [...liste].sort((a, b) => rang(a) - rang(b));
}

/** Ce que l'élève a dit travailler en classe en ce moment. */
export const enClasse = () => read<EnClasse | null>(EN_CLASSE, null)?.id ?? null;

export function choisirClasse(c: Classe) {
  write(CLASSE, c);
  write(ANNEE, anneeScolaire());
  window.dispatchEvent(new Event("classe-change"));
}

export function choisirEnClasse(id: string) {
  write<EnClasse>(EN_CLASSE, { id, devine: methodeDevinee() });
  window.dispatchEvent(new Event("classe-change"));
}

/** Quelle question poser sur l'accueil (une seule à la fois, la plus importante d'abord). */
export type Question =
  | { type: "classe" }
  | { type: "rentree"; suivante: Exclude<Classe, "autre"> | "bac" }
  | { type: "trimestre"; devine: string };

export function questionDuMoment(): Question | null {
  const c = classe();
  if (!c) return Date.now() < read<number>(PLUS_TARD, 0) ? null : { type: "classe" };
  if (c === "autre") return null;
  // Nouvelle année scolaire : en septembre et octobre, on propose de passer en classe supérieure.
  const mois = new Date().getMonth() + 1;
  if (anneeScolaire() > read<number>(ANNEE, anneeScolaire()) && (mois === 9 || mois === 10)) {
    return { type: "rentree", suivante: c === "seconde" ? "premiere" : c === "premiere" ? "terminale" : "bac" };
  }
  // Le trimestre a changé : ce que l'appli devine n'est plus ce qu'elle devinait quand l'élève a répondu.
  const ec = read<EnClasse | null>(EN_CLASSE, null);
  const devine = methodeDevinee(c);
  if (ec && devine && ec.devine !== devine && ec.id !== devine) return { type: "trimestre", devine };
  if (ec && devine && ec.devine !== devine) write<EnClasse>(EN_CLASSE, { ...ec, devine });
  return null;
}

export function classePlusTard() {
  write(PLUS_TARD, Date.now() + 7 * 24 * 3600 * 1000);
  window.dispatchEvent(new Event("classe-change"));
}

/** Rentrée : l'élève passe dans la classe suivante, ou garde la même ; on ne redemande plus cette année. */
export function confirmerRentree(nouvelle: Classe) {
  choisirClasse(nouvelle);
  const devine = methodeDevinee(nouvelle);
  if (devine) choisirEnClasse(devine);
}

/** Changement de trimestre : « Non, toujours … » garde la méthode et retient la nouvelle supposition. */
export function garderEnClasse() {
  const ec = read<EnClasse | null>(EN_CLASSE, null);
  if (ec) write<EnClasse>(EN_CLASSE, { ...ec, devine: methodeDevinee() });
  window.dispatchEvent(new Event("classe-change"));
}

/** Nom de méthode avec article, pour les phrases (« le résumé »). */
export const AVEC_ARTICLE_COURT: Record<string, string> = {
  dissertation: "la dissertation",
  commentaire: "le commentaire composé",
  resume: "le résumé de texte"
};
