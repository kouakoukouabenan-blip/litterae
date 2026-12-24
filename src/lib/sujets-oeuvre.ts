import type { Fonction, Oeuvre } from "../data/types";
import { passagesCitant, SUJETS } from "./data";
import { sujetBanque } from "./entrainement";
import { normalize } from "./text";

/**
 * « Sujets à traiter avec cette œuvre », à la fin de chaque fiche : un ou deux sujets existants où l'œuvre
 * peut servir d'exemple, et la partie du devoir où la placer.
 * Partie 1 = l'œuvre illustre la thèse du sujet ; partie 2 = elle illustre la nuance.
 */
export interface SujetPourOeuvre {
  num: string;
  citation: string;
  auteur: string;
  /** L'œuvre est déjà donnée en exemple dans le corrigé. */
  corrige: boolean;
  fonction: Fonction | null;
  /** « En 1re partie, pour montrer que le roman peint la société. » */
  usage: string;
}

/** Ce que montre une œuvre pour chaque argument de sa fiche, sans et avec « aussi » (partie 2). */
const MONTRE: Record<string, [string, string]> = {
  "Dénonciation": ["dénonce les injustices", "dénonce aussi les injustices"],
  "Éveil des consciences": ["éveille les consciences", "éveille aussi les consciences"],
  "Défense des opprimés": ["défend les opprimés", "défend aussi les opprimés"],
  "Satire": ["se moque des travers des hommes", "se moque aussi des travers des hommes"],
  "Mémoire collective": ["garde la mémoire d'un peuple", "garde aussi la mémoire d'un peuple"],
  "Valorisation de la culture": ["fait vivre la culture d'un peuple", "fait aussi vivre la culture d'un peuple"],
  "Peinture de la réalité sociale": ["peint la société", "peint aussi la société"],
  "Culte de la forme": ["recherche la beauté de la forme", "recherche aussi la beauté de la forme"],
  "Célébration de la beauté": ["célèbre la beauté", "célèbre aussi la beauté"],
  "Expression des sentiments": ["exprime les sentiments", "exprime aussi les sentiments"],
  "Expression du vécu": ["raconte le vécu de l'auteur", "raconte aussi le vécu de l'auteur"],
  "Imagination": ["crée des mondes imaginaires", "crée aussi des mondes imaginaires"],
  "Voyage imaginaire": ["fait voyager le lecteur", "fait aussi voyager le lecteur"],
  "Rire": ["fait rire", "fait aussi rire"],
  "Divertissement": ["divertit le lecteur", "divertit aussi le lecteur"]
};
/** Fiche courte ou fonction sans argument précis. */
const MONTRE_FONCTION: Record<Fonction, [string, string]> = {
  Engagement: ["défend une cause", "défend aussi une cause"],
  Sociale: ["reflète la société", "reflète aussi la société"],
  Esthétique: ["recherche le beau", "recherche aussi le beau"],
  Évasion: ["fait rêver le lecteur", "fait aussi rêver le lecteur"],
  Lyrique: ["exprime les émotions", "exprime aussi les émotions"]
};
const NOM_GENRE: Record<string, string> = { Roman: "le roman", "Poésie": "la poésie", "Théâtre": "le théâtre" };

/** Une lecture relue d'un sujet : ce que sa thèse défend, et les œuvres qui conviennent. */
interface Lecture {
  /** Fonction de la thèse → arguments qui la prouvent (partie 1). */
  these: Partial<Record<Fonction, string[]>>;
  /** Fonctions que la partie 2 peut opposer à la thèse (vide : on ne propose le sujet qu'en partie 1). */
  nuance?: Fonction[];
  /** Le sujet ne parle que de ce genre. */
  genre?: "Roman" | "Poésie" | "Théâtre";
  /** L'œuvre doit porter au moins un de ces thèmes. */
  themes?: string[];
  /** Sujet sur la littérature africaine. */
  afrique?: boolean;
  /** La thèse rejette cette fonction : une œuvre qui la porte ne peut pas la défendre. */
  sans?: Fonction;
}

const D = "Dénonciation", C = "Éveil des consciences", O = "Défense des opprimés", S = "Satire", M = "Mémoire collective",
  V = "Valorisation de la culture", P = "Peinture de la réalité sociale", F = "Culte de la forme", B = "Célébration de la beauté",
  E = "Expression des sentiments", W = "Expression du vécu", I = "Imagination", Y = "Voyage imaginaire", R = "Rire", J = "Divertissement";
const COMBAT: Fonction[] = ["Engagement", "Sociale"], ART: Fonction[] = ["Esthétique", "Évasion", "Lyrique"];
const REVE = [I, Y, J, R];
const PEINE = ["Mort", "Solitude", "Mélancolie", "Spleen", "Exil", "Souffrance", "Tragédie", "Amour", "Passion", "Trauma", "Deuil"];
const JOUG = ["Liberté", "Dictature", "Tyrannie", "Totalitarisme", "Résistance", "Oppression", "Colonisation", "Esclavage", "Révolte", "Révolution", "Indépendance", "Indépendances", "Émancipation", "Racisme"];
const SOUFFRANCE = ["Misère", "Pauvreté", "Exploitation", "Oppression", "Injustice", "Colonisation", "Esclavage", "Racisme", "Dignité", "Condition féminine", "Femme", "Polygamie", "Patriarcat", "Guerre", "Génocide"];

/**
 * Sujets relus un par un. Ceux dont la thèse est ambiguë ou ne parle pas d'une fonction (« Écrire, c'est mentir »,
 * « La modernité n'a rien à voir avec la date… ») n'y sont pas : mieux vaut moins de sujets que de mauvais conseils.
 */
const LECTURES: Record<string, Lecture> = {
  "01": { these: { Engagement: [O, D] }, nuance: ART, themes: SOUFFRANCE },
  "02": { these: { Esthétique: [F, B] }, nuance: COMBAT, sans: "Engagement" },
  "03": { these: { Sociale: [P] }, nuance: ["Évasion"] },
  "04": { these: { Engagement: [D, C, O] }, nuance: ["Lyrique", "Esthétique"], genre: "Poésie" },
  "05": { these: { Évasion: REVE }, nuance: COMBAT, genre: "Roman" },
  "06": { these: { Sociale: [P, V, M] } },
  "07": { these: { Engagement: [M], Sociale: [M] } },
  "08": { these: { Engagement: [D, C, O] } },
  "09": { these: { Esthétique: [F, B] }, nuance: COMBAT, genre: "Poésie", sans: "Engagement" },
  "10": { these: { Esthétique: [F, B] }, nuance: ["Lyrique"], sans: "Lyrique" },
  "11": { these: { Évasion: [R, J, I], Lyrique: [E] }, nuance: COMBAT, genre: "Théâtre" },
  "12": { these: { Engagement: [S, D] }, nuance: ART, themes: ["Hypocrisie", "Corruption", "Trahison", "Manipulation", "Avarice", "Satire", "Mensonge", "Démagogie"] },
  "13": { these: { Engagement: [C, D, O] }, genre: "Poésie", themes: ["Espoir", "Solidarité", "Résistance", "Lutte", "Liberté", "Paix", "Dignité", "Révolte"] },
  "14": { these: { Évasion: [J, R, I, Y] }, nuance: COMBAT },
  "15": { these: { Esthétique: [F] }, nuance: ["Engagement"], sans: "Engagement" },
  "16": { these: { Lyrique: [E] }, nuance: COMBAT },
  "17": { these: { Lyrique: [E] }, genre: "Poésie", themes: JOUG },
  "19": { these: { Engagement: [D, C], Sociale: [P] }, nuance: ART, themes: ["Corruption", "Politique", "Dictature", "Désillusion", "Violence", "Pouvoir", "Hypocrisie", "Racisme"] },
  "20": { these: { Engagement: [D, C, O] }, nuance: ART, themes: JOUG },
  "21": { these: { Évasion: [Y, I, J] }, nuance: COMBAT },
  "22": { these: { Évasion: REVE }, nuance: COMBAT },
  "23": { these: { Engagement: [D, C] }, nuance: ["Lyrique", "Esthétique"], genre: "Poésie" },
  "24": { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" },
  "25": { these: { Esthétique: [F, B, V] }, nuance: COMBAT },
  "26": { these: { Évasion: [I] }, nuance: ["Sociale"] },
  "28": { these: { Lyrique: [E] }, genre: "Poésie", themes: PEINE.filter(t => t !== "Amour" && t !== "Passion") },
  "29": { these: { Engagement: [C] }, nuance: ART },
  "30": { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" },
  t1: { these: { Sociale: [M], Engagement: [M] }, nuance: ["Évasion"] },
  t2: { these: { Évasion: [I, Y] } },
  t6: { these: { Engagement: [O, C] }, themes: JOUG },
  t7: { these: { Engagement: [D] }, afrique: true },
  t8: { these: { Engagement: [D, C, O] }, nuance: ["Évasion"], afrique: true },
  t9: { these: { Sociale: [P], Lyrique: [W] }, nuance: ["Évasion"] },
  t10: { these: { Lyrique: [W, E] }, nuance: COMBAT },
  t11: { these: { Engagement: [O, D], Sociale: [P] }, nuance: ART },
  t12: { these: { Engagement: [C], Sociale: [P] } },
  t14: { these: { Engagement: [C] }, genre: "Roman", afrique: true },
  t15: { these: { Lyrique: [E] }, genre: "Poésie", themes: PEINE },
  t16: { these: { Évasion: [Y] } },
  t17: { these: { Évasion: [R], Esthétique: [R] }, nuance: COMBAT, genre: "Théâtre" },
  t18: { these: { Sociale: [P] }, nuance: ["Évasion", "Lyrique"], genre: "Roman" },
  t19: { these: { Sociale: [P] }, nuance: ["Évasion"] },
  t21: { these: { Engagement: [D, C] }, nuance: ART, themes: JOUG },
  t22: { these: { Sociale: [P, M, V] } },
  t23: { these: { Lyrique: [W, E] }, nuance: COMBAT },
  t24: { these: { Évasion: REVE }, nuance: COMBAT },
  t27: { these: { Engagement: [D, O, C], Sociale: [P] }, nuance: ART },
  t30: { these: { Engagement: [C] }, nuance: ART, themes: ["Révolution", "Révolte", "Politique", "Dictature", "Colonisation", "Lutte", "Lutte des classes", "Grève"] },
  t31: { these: { Évasion: REVE, Esthétique: [F, B] }, nuance: COMBAT },
  t39: { these: { Lyrique: [E] }, genre: "Poésie" },
  t43: { these: { Esthétique: [F] }, nuance: ["Engagement"], genre: "Poésie", sans: "Engagement" },
  t44: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Poésie" },
  t45: { these: { Engagement: [D, C, O] }, nuance: ["Esthétique"], genre: "Poésie" },
  t46: { these: { Engagement: [D, C] }, nuance: ["Lyrique", "Esthétique"], genre: "Poésie" },
  t47: { these: { Évasion: [I, Y] }, nuance: COMBAT, genre: "Poésie" },
  t48: { these: { Engagement: [D, C, O] }, nuance: ["Esthétique"], genre: "Poésie", themes: JOUG },
  t51: { these: { Engagement: [D, C, O] }, nuance: ["Évasion", "Lyrique"], genre: "Roman" },
  t52: { these: { Sociale: [P] }, nuance: ["Évasion", "Lyrique"], genre: "Roman" },
  t53: { these: { Engagement: [D, O] }, themes: ["Misère", "Pauvreté", "Exploitation", "Éducation", "Injustice"] },
  t55: { these: { Évasion: [I] }, nuance: ["Sociale"], genre: "Roman" },
  t56: { these: { Engagement: [C] }, nuance: ["Évasion"], genre: "Roman" },
  t58: { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" },
  t59: { these: { Sociale: [P] }, genre: "Roman", themes: ["Misère", "Pauvreté", "Ville", "Peuple", "Exploitation", "Ruralité", "Travail", "Alcoolisme", "Chômage", "Vie quotidienne", "Survie"] },
  t61: { these: { Esthétique: [F] }, nuance: COMBAT, genre: "Théâtre" },
  t62: { these: { Évasion: [I, Y] }, nuance: COMBAT, genre: "Théâtre" },
  t63: { these: { Esthétique: [B, F] }, nuance: COMBAT },
  t66: { these: { Esthétique: [F, B] }, nuance: ["Engagement"], sans: "Engagement" },
  t70: { these: { Esthétique: [F, B] }, genre: "Poésie" },
  t74: { these: { Esthétique: [F] }, nuance: COMBAT },
  t76: { these: { Sociale: [P] } },
  t79: { these: { Engagement: [D, C] }, nuance: ART },
  t80: { these: { Engagement: [C], Évasion: [R] }, genre: "Théâtre" },
  t81: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Poésie" },
  t84: { these: { Engagement: [O, V] }, nuance: ART, afrique: true },
  t85: { these: { Évasion: REVE }, nuance: COMBAT },
  t86: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Poésie" },
  t87: { these: { Engagement: [D, C] }, nuance: ART },
  t88: { these: { Engagement: [S], Sociale: [S] }, nuance: ["Évasion", "Lyrique"], genre: "Théâtre" },
  t89: { these: { Sociale: [P], Lyrique: [W] }, nuance: ["Évasion"] },
  t91: { these: { Esthétique: [F] }, nuance: COMBAT, genre: "Poésie" },
  t92: { these: { Esthétique: [F] }, nuance: COMBAT, genre: "Poésie" },
  t96: { these: { Lyrique: [E] }, genre: "Poésie", themes: ["Amour", "Jeunesse", "Passion", "Désir"] },
  t97: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Poésie" },
  t98: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Théâtre" },
  t100: { these: { Engagement: [D, C, O] }, nuance: ART, afrique: true, themes: JOUG },
  t101: { these: { Engagement: [D, C, V] }, genre: "Poésie", themes: ["Négritude"] },
  t105: { these: { Engagement: [O] }, themes: [...JOUG, "Guerre", "Génocide", "Histoire", "Guerre civile"] },
  t109: { these: { Esthétique: [F] }, nuance: ["Engagement"], genre: "Poésie", sans: "Engagement" },
  t110: { these: { Lyrique: [E] }, nuance: COMBAT, genre: "Poésie" },
  t111: { these: { Évasion: REVE }, nuance: COMBAT, genre: "Roman" },
  t112: { these: { Engagement: [C], Sociale: [C] }, nuance: ["Évasion"], genre: "Théâtre", afrique: true },
  t113: { these: { Engagement: [C], Sociale: [C, V] }, nuance: ART },
  t114: { these: { Engagement: [D, C] }, nuance: ART },
  t117: { these: { Évasion: [R, J] }, genre: "Théâtre" },
  t119: { these: { Engagement: [D, S] }, afrique: true, themes: ["Indépendance", "Indépendances", "Désillusion", "Dictature"] },
  t120: { these: { Engagement: [V, C] } },
  t122: { these: { Évasion: REVE }, nuance: COMBAT },
  t123: { these: { Engagement: [C] }, genre: "Théâtre", afrique: true },
  t125: { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" },
  t126: { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" },
  t130: { these: { Lyrique: [E] }, nuance: ["Esthétique"], genre: "Poésie" },
  t132: { these: { Engagement: [D] }, nuance: ART },
  t135: { these: { Engagement: [C], Sociale: [C] } },
  t136: { these: { Engagement: [O, D] }, themes: ["Condition féminine", "Femme", "Polygamie", "Patriarcat", "Mariage forcé", "Excision"] },
  t138: { these: { Évasion: [Y, I, J] }, nuance: COMBAT },
  t139: { these: { Engagement: [D, S] }, nuance: ART },
  t140: { these: { Esthétique: [B, F] }, nuance: COMBAT },
  t141: { these: { Lyrique: [W] }, nuance: COMBAT },
  t142: { these: { Sociale: [P] }, nuance: ["Évasion"], genre: "Roman" }
};

/** Argument sous-entendu quand la fiche n'en donne pas : sans lui dans la lecture, on ne propose pas le sujet. */
const DE_BASE: Record<Fonction, string> = { Engagement: C, Sociale: P, Esthétique: F, Évasion: I, Lyrique: E };

const nomAuteur = (a: string) => normalize(a.split(/,| — | \(/)[0]).split(" ").pop()!;
/** Un nombre propre à chaque couple œuvre-sujet : les fiches ne proposent pas toutes les mêmes sujets. */
const tirage = (t: string) => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h % 1000) / 1000; };

const enonce = (num: string) => sujetBanque(num) ?? SUJETS.find(s => s.num === num);

interface Piste { num: string; partie: 1 | 2; fonction: Fonction; usage: string; score: number }

function pistes(w: Oeuvre): Piste[] {
  const themes = new Set(w.themes.map(normalize));
  const partage = (t: string[] | undefined) => (t ?? []).filter(x => themes.has(normalize(x))).length;
  const out: Piste[] = [];
  for (const [num, l] of Object.entries(LECTURES)) {
    const s = enonce(num);
    if (!s || (l.genre && w.genre !== l.genre) || (l.themes && !partage(l.themes)) || (l.afrique && !w.aires.some(a => a.startsWith("Afrique")))) continue;
    const qui = l.genre ? NOM_GENRE[l.genre] : "la littérature";
    // Au théâtre, le public regarde : « fait voyager le spectateur ».
    const dire = (t: string) => w.genre === "Théâtre" ? t.replace("le lecteur", "le spectateur") : t;
    let score = Math.min(3, partage(s.themes) + (l.themes ? 1 : 0)) + tirage(w.id + num) * 2.5;
    if (l.genre) score += 1;
    if (l.afrique) score += 1;
    if (nomAuteur(s.auteur) === nomAuteur(w.auteur)) score += 3;
    if (/^(auteur non précisé|un critique|sujet)/i.test(s.auteur)) score -= 0.7;
    if (!l.sans || !w.fonctions.includes(l.sans)) {
      for (const f of w.fonctions) {
        const args = l.these[f];
        if (!args) continue;
        const idee = w.idees.find(i => i.fonction === f && args.includes(i.argument));
        // Une fiche qui a des arguments précis n'est proposée que pour ceux-là.
        if (!idee && (w.idees.some(i => i.fonction === f) || !args.includes(DE_BASE[f]))) continue;
        const texte = (idee ? MONTRE[idee.argument] : undefined) ?? MONTRE_FONCTION[f];
        out.push({ num, partie: 1, fonction: f, usage: `En 1re partie, pour montrer que ${qui} ${dire(texte[0])}.`, score: score - (w.fonctions.indexOf(f) ? 0.5 : 0) + (idee ? 0.5 : 0) });
      }
    }
    for (const f of l.nuance ?? []) {
      if (!w.fonctions.includes(f) || l.these[f]) continue;
      const idee = w.idees.find(i => i.fonction === f);
      const texte = (idee ? MONTRE[idee.argument] : undefined) ?? MONTRE_FONCTION[f];
      out.push({ num, partie: 2, fonction: f, usage: `En 2e partie, pour montrer que ${qui} ${dire(texte[1])}.`, score });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Les sujets de la fiche : d'abord le corrigé qui cite l'œuvre, sinon une piste en partie 1, puis une autre fonction ou la partie 2. */
export function sujetsPourOeuvre(w: Oeuvre): { principaux: SujetPourOeuvre[]; autres: SujetPourOeuvre[] } {
  const cites = passagesCitant(w.id).sort((a, b) => a.partie - b.partie).map(({ sujet, partie }): SujetPourOeuvre => ({
    num: sujet.num, citation: sujet.citation, auteur: sujet.auteur, corrige: true, fonction: null,
    usage: `Citée en ${["1re", "2e", "3e"][partie - 1]} partie du corrigé.`
  }));
  const liste = pistes(w).filter(p => !cites.some(c => c.num === p.num));
  const choisies: Piste[] = [];
  const premiere = liste.find(p => p.partie === 1) ?? liste[0];
  if (premiere) choisies.push(premiere);
  if (premiere && !cites.length) {
    const reste = liste.filter(p => p.num !== premiere.num);
    const seconde = reste.find(p => p.partie === 1 && p.fonction !== premiere.fonction) ?? reste.find(p => p.partie === 2) ?? reste[0];
    if (seconde) choisies.push(seconde);
  }
  const complets = choisies.map(({ num, fonction, usage }): SujetPourOeuvre => {
    const s = enonce(num)!;
    return { num, citation: s.citation, auteur: s.auteur, corrige: false, fonction, usage };
  });
  return { principaux: [...cites.slice(0, 1), ...complets], autres: cites.slice(1) };
}

