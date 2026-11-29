import { read, write } from "./storage";
import { jourLocal } from "./progres";
import { CC_COMPLET } from "../data/cc-donnees";
import { RS_COMPLET } from "../data/resume-donnees";
import type { BaseName } from "../components/Icon";

/**
 * Bac blanc : l'épreuve de français comme le jour J (4 h, trois sujets, l'élève en choisit un).
 * Chaque bac blanc réunit un résumé, un commentaire et une dissertation qui ont TOUS un corrigé complet :
 * après l'épreuve, l'élève lit le corrigé de son sujet et ceux des deux autres.
 * Tout est gardé sur le téléphone (clé « bac-blanc:<n> »). Le chrono ne tourne que pendant que l'écran
 * de l'épreuve est ouvert : quitter l'appli met l'épreuve en pause.
 * D'autres matières (philosophie…) pourront avoir leurs bacs blancs : chaque série porte sa matière.
 */

export type Exercice = "rs" | "cc" | "diss";
export type Mode = "entier" | "partie";

export interface SerieBac { n: number; matiere: string; rs: string; cc: string; diss: string }

/** Les bacs blancs de français : un résumé, un commentaire et une dissertation corrigés chacun. */
export const BACS_BLANCS: SerieBac[] = [
  ["democratie", "a-une-passante", "04"],
  ["revel", "celle-restee-en-france", "05"],
  ["divorce", "ecoliers", "06"],
  ["tourisme", "pin-des-landes", "07"],
  ["morale", "mariage-kany", "08"],
  ["internet", "les-vautours", "09"],
  ["corruption", "livre-de-ma-mere", "10"],
  ["cinquantenaire", "penser", "11"],
  ["non-violence", "cite-des-milliardaires", "12"],
  ["inegalites-sociales", "je-vous-remercie-mon-dieu", "13"],
  ["rever-paix", "faubourg-ouvrier", "14"]
].map(([rs, cc, diss], k) => ({ n: k + 1, matiere: "francais", rs, cc, diss }));

export const serie = (n: number) => BACS_BLANCS.find(s => s.n === n);

/** Le Bac blanc demande les textes du résumé et du commentaire : ils arrivent avec la clé d'accès. */
export const bacBlancOuvert = () => CC_COMPLET && RS_COMPLET;

export const NOMS_EXERCICES: Record<Exercice, string> = { rs: "Résumé de texte", cc: "Commentaire composé", diss: "Dissertation" };

export interface Etape { id: string; titre: string; aide: string; /** Repère : minutes depuis le début. */ repere: number; lignes: number }

const E = (id: string, titre: string, aide: string, repere: number, lignes = 8): Etape => ({ id, titre, aide, repere, lignes });

/** Les étapes de chaque exercice, avec le moment où elles devraient être finies (épreuve de 4 h). */
const ETAPES: Record<Mode, Record<Exercice, Etape[]>> = {
  entier: {
    diss: [
      E("comprendre", "Comprendre le sujet", "Le thème, la thèse dans tes mots, la problématique.", 20, 6),
      E("plan", "Le plan détaillé", "Deux axes, trois arguments chacun, un exemple d'œuvre par argument.", 60, 12),
      E("intro", "L'introduction", "Généralité, sujet cité, problématique, annonce du plan.", 80),
      E("dev", "Le développement", "Chaque argument : idée, explication, exemple. Une transition entre les deux axes.", 170, 20),
      E("conclusion", "La conclusion", "Bilan, jugement personnel, ouverture.", 200),
      E("relire", "Relire ma copie", "Orthographe, accords, titres d'œuvres soulignés.", 240, 0)
    ],
    cc: [
      E("comprendre", "Lire et comprendre le texte", "Le paratexte, le thème, l'idée générale, la tonalité.", 30, 6),
      E("indices", "Les centres d'intérêt et les indices", "Deux centres d'intérêt ; pour chacun, les indices du texte et ce qu'ils montrent.", 75, 14),
      E("plan", "Le plan", "Les sous-titres de chaque centre, dans l'ordre.", 90, 8),
      E("intro", "L'introduction", "Situer le texte, le présenter, annoncer les centres d'intérêt.", 110),
      E("dev", "Le développement", "Pour chaque indice : ce que dit l'auteur, comment, pourquoi. Une transition.", 190, 20),
      E("conclusion", "La conclusion", "Bilan, jugement personnel, ouverture.", 210),
      E("relire", "Relire ma copie", "Orthographe, citations entre guillemets, numéros des vers.", 240, 0)
    ],
    rs: [
      E("comprendre", "Lire et comprendre le texte", "Le thème, la thèse, la structure du texte.", 25, 6),
      E("questions", "Les questions", "Réponds en phrases complètes.", 55, 8),
      E("resume", "Le résumé", "Les idées essentielles, reformulées et enchaînées. Compte tes mots.", 115, 12),
      E("production", "La production écrite", "Introduction, deux ou trois arguments avec exemples, conclusion.", 220, 20),
      E("relire", "Relire ma copie", "Le nombre de mots, l'orthographe, les connecteurs.", 240, 0)
    ]
  },
  partie: {
    diss: [
      E("comprendre", "Comprendre le sujet", "Le thème, la thèse dans tes mots, la problématique.", 10, 6),
      E("plan", "Le plan détaillé", "Deux axes, trois arguments chacun, un exemple d'œuvre par argument.", 35, 12),
      E("intro", "L'introduction", "Généralité, sujet cité, problématique, annonce du plan.", 45)
    ],
    cc: [
      E("comprendre", "Lire et comprendre le texte", "Le paratexte, le thème, l'idée générale, la tonalité.", 10, 6),
      E("indices", "Les centres d'intérêt et les indices", "Deux centres d'intérêt et leurs indices.", 30, 12),
      E("plan", "Le plan", "Les sous-titres de chaque centre.", 37, 6),
      E("intro", "L'introduction", "Situer le texte, le présenter, annoncer les centres d'intérêt.", 45)
    ],
    rs: [
      E("comprendre", "Lire et comprendre le texte", "Le thème, la thèse, la structure du texte.", 10, 6),
      E("questions", "Les questions", "Réponds en phrases complètes.", 20, 8),
      E("resume", "Le résumé", "Les idées essentielles, reformulées et enchaînées. Compte tes mots.", 45, 12)
    ]
  }
};
export const etapesDe = (mode: Mode, ex: Exercice) => ETAPES[mode][ex];
export const DUREE: Record<Mode, number> = { entier: 240, partie: 45 };

/** La grille pour se corriger : ce que le correcteur regarde, avec ses points. Chaque ligne dépend d'une étape. */
export interface Critere { texte: string; points: number; etape: string }
const GRILLES: Record<Exercice, Critere[]> = {
  diss: [
    { texte: "J'ai trouvé le bon thème et reformulé la thèse sans la trahir", points: 2, etape: "comprendre" },
    { texte: "Ma problématique pose une vraie question sur le sujet", points: 2, etape: "comprendre" },
    { texte: "Mon introduction a ses 4 étapes : généralité, sujet, problématique, annonce", points: 3, etape: "intro" },
    { texte: "Mes deux axes répondent au sujet (expliquer, puis discuter)", points: 4, etape: "plan" },
    { texte: "Chaque argument est expliqué et illustré par une œuvre précise", points: 4, etape: "dev" },
    { texte: "Une transition relie les deux axes", points: 1, etape: "dev" },
    { texte: "Ma conclusion a un bilan, un jugement personnel et une ouverture", points: 2, etape: "conclusion" },
    { texte: "Langue correcte, copie lisible, titres d'œuvres soulignés", points: 2, etape: "relire" }
  ],
  cc: [
    { texte: "J'ai compris le texte : thème, idée générale, tonalité", points: 2, etape: "comprendre" },
    { texte: "Mes deux centres d'intérêt correspondent à ceux du corrigé", points: 3, etape: "indices" },
    { texte: "Mes sous-titres sont des idées, pas des procédés", points: 2, etape: "plan" },
    { texte: "Mon introduction situe le texte, le présente et annonce les centres", points: 3, etape: "intro" },
    { texte: "Chaque indice est cité, analysé (le procédé) et interprété", points: 5, etape: "dev" },
    { texte: "Une transition relie les deux centres", points: 1, etape: "dev" },
    { texte: "Ma conclusion a un bilan, un jugement personnel et une ouverture", points: 2, etape: "conclusion" },
    { texte: "Langue correcte, citations entre guillemets", points: 2, etape: "relire" }
  ],
  rs: [
    { texte: "Mes réponses aux questions sont justes et en phrases complètes", points: 4, etape: "questions" },
    { texte: "Mon résumé garde toutes les idées essentielles du corrigé", points: 3, etape: "resume" },
    { texte: "J'ai reformulé avec mes mots, sans recopier le texte", points: 2, etape: "resume" },
    { texte: "Mes idées s'enchaînent avec des connecteurs, comme dans le texte", points: 1, etape: "resume" },
    { texte: "Le nombre de mots est dans la fourchette (10 % en plus ou en moins)", points: 2, etape: "resume" },
    { texte: "Ma production écrite a une introduction qui pose le sujet", points: 2, etape: "production" },
    { texte: "Mes arguments répondent à la consigne et ont des exemples", points: 3, etape: "production" },
    { texte: "Ma production se termine par une vraie conclusion", points: 1, etape: "production" },
    { texte: "Langue correcte dans toute la copie", points: 2, etape: "relire" }
  ]
};
/** La grille du mode choisi : en mode « partie », seulement les lignes des étapes faites. */
export function grille(mode: Mode, ex: Exercice): Critere[] {
  const ids = etapesDe(mode, ex).map(e => e.id);
  return GRILLES[ex].filter(c => ids.includes(c.etape));
}
/** Note sur 20, arrondie au demi-point. */
export function noteSur20(mode: Mode, ex: Exercice, coches: number[]) {
  const g = grille(mode, ex), total = g.reduce((s, c) => s + c.points, 0);
  const pris = g.reduce((s, c, k) => s + (coches.includes(k) ? c.points : 0), 0);
  return Math.round((pris / total) * 40) / 2;
}

// ——— L'épreuve gardée sur le téléphone ———

export interface EtatBac {
  mode: Mode;
  /** Sujet choisi (absent : l'élève lit encore les trois sujets). */
  choix?: Exercice;
  /** Temps passé, en millisecondes, chrono arrêté. */
  ecoule: number;
  /** Le chrono tourne depuis ce moment (absent : en pause). */
  depuis?: number;
  /** L'élève a appuyé sur Pause : le chrono ne repart pas tout seul. */
  enPauseVoulue?: boolean;
  etape: number;
  brouillon: Record<string, string>;
  /** Épreuve rendue : date de fin. */
  fini?: number;
  coches?: number[];
  note?: number;
  commence: number;
}

const cle = (n: number) => `bac-blanc:${n}`;
export const etatBac = (n: number) => read<EtatBac | null>(cle(n), null);
export const ecrireBac = (n: number, e: EtatBac | null) => write(cle(n), e);

/** Temps passé maintenant, chrono compris. */
export const tempsPasse = (e: EtatBac) => e.ecoule + (e.depuis ? Date.now() - e.depuis : 0);

export function commencer(n: number, mode: Mode): EtatBac {
  const e: EtatBac = { mode, ecoule: 0, depuis: Date.now(), etape: 0, brouillon: {}, commence: Date.now() };
  ecrireBac(n, e);
  return e;
}
export const pause = (e: EtatBac): EtatBac => e.depuis ? { ...e, ecoule: tempsPasse(e), depuis: undefined } : e;
export const reprendre = (e: EtatBac): EtatBac => e.depuis || e.fini ? e : { ...e, depuis: Date.now() };

/** « 1 h 05 », « 12 min ». */
export function duree(ms: number) {
  const min = Math.floor(ms / 60000), h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}\u00a0h\u00a0${String(m).padStart(2, "0")}` : `${m}\u00a0min`;
}
/** Chrono « 1:04:22 ». */
export function chrono(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
/** Minutes vers « 1 h 15 » ou « 45 min ». */
export const heure = (min: number) => duree(min * 60000);

/** Le prochain bac blanc à faire : un commencé en premier, sinon le premier jamais fait. */
export function prochainBac(): { s: SerieBac; e: EtatBac | null } | null {
  const etats = BACS_BLANCS.map(s => ({ s, e: etatBac(s.n) }));
  return etats.find(x => x.e && !x.e.fini) ?? etats.find(x => !x.e) ?? null;
}

// ——— « Ta prochaine action » : le Bac blanc proposé de temps en temps, jamais en permanence ———

const PROPOSE = "bac-blanc-propose";
const ECART_NOUVEAU = 5, ECART_EN_PAUSE = 2;
const joursEntre = (a: string, b: string) => Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 864e5);

/**
 * Une fois tous les 5 jours (tous les 2 jours si un bac blanc est en pause), le Bac blanc prend la place
 * de « Ta prochaine action » pour la journée. Seulement avec la clé, et après quelques jours d'utilisation.
 */
export function actionBacBlanc(): { icone: BaseName; titre: string; detail: string; lien: string } | null {
  if (!bacBlancOuvert()) return null;
  const p = prochainBac();
  if (!p) return null;
  const auj = jourLocal();
  const dernier = read<{ jour: string; premier: string } | null>(PROPOSE, null);
  // Le premier jour où l'élève a la clé ne compte pas : il découvre d'abord la méthode.
  if (!dernier) { write(PROPOSE, { jour: "", premier: auj }); return null; }
  const enPause = !!p.e && !p.e.fini;
  const action = enPause
    ? { icone: "pause" as BaseName, titre: `Reprends ton bac blanc ${p.s.n}`, detail: `${duree(tempsPasse(p.e!))} déjà faites, le reste quand tu veux`, lien: `#/bac-blanc/${p.s.n}` }
    : { icone: "emoji_events" as BaseName, titre: `Fais le bac blanc ${p.s.n}`, detail: "Trois sujets comme au bac, tous corrigés", lien: `#/bac-blanc/${p.s.n}` };
  if (dernier.jour === auj) return action;
  const depuis = dernier.jour || dernier.premier;
  if (joursEntre(depuis, auj) < (enPause ? ECART_EN_PAUSE : ECART_NOUVEAU)) return null;
  write(PROPOSE, { ...dernier, jour: auj });
  return action;
}
