import type { BaseName } from "../components/Icon";
import { ETAPES, type EtapeFormation } from "../data/formation";
import { ETAPES_CC } from "../data/formation-cc";
import { ETAPES_RS } from "../data/formation-rs";
import { CC_COMPLET } from "../data/cc-donnees";
import { CORRIGES_CC, LECONS_CC, SUJETS_CC } from "../data/commentaire";
import { EXERCICES_RS, LECONS_RS, RS_COMPLET } from "../data/resume-donnees";
import { progressionAtelier } from "../screens/ResumeExercices";
import { avancement, lireBrouillon } from "./atelier";
import { bacBlancOuvert, etatBac, prochainBac } from "./bac-blanc";
import { anneeScolaire, classe, enClasse, methodeDuMois, methodesDeLaClasse, nomClasse, type Classe } from "./classe";
import { numero, sujetsEntrainement } from "./entrainement";
import { PROGRESSION_CC, PROGRESSION_DISSERTATION, PROGRESSION_RS, type Progression } from "./formation";
import { licence } from "./licence";
import { contenuLibre } from "./libre";
import { LECONS_GRATUITES_METHODE } from "./lecons-methode";
import { METHODES } from "./methodes";
import { activite, jourLocal } from "./progres";
import { cles, read, write } from "./storage";

/**
 * « Mon parcours » jusqu'au bac (demande d'Atikan, 2026-12-31) : un compte à rebours, trois activités par semaine
 * prises dans ce qui existe déjà (formations, ateliers, bacs blancs), et les progrès de l'élève.
 * Tout est calculé et gardé sur le téléphone. Une semaine est fixée quand elle commence ; une activité se coche
 * toute seule quand elle est réussie, même plus tard : une semaine manquée ne bloque rien.
 */

/** Premier jour des écrits du bac en Côte d'Ivoire, par année scolaire (annonce de la DECO), si le tableau de bord n'en donne pas. Année absente : l'élève met sa date. */
const BAC_CI: Record<number, string> = { 2026: "2027-06-14" };

/** Date réglée dans le tableau de bord, sinon celle ci-dessus. */
const dateBac = (annee: number): string | null => contenuLibre()?.examen?.[annee]?.date ?? BAC_CI[annee] ?? null;
/** Numéro de la dernière date envoyée à tout le monde : elle remplace une date que l'élève avait mise avant. */
const envoiDate = (annee: number) => contenuLibre()?.examen?.[annee]?.pourTous ?? 0;

const CLE = "parcours";
/** Les dernières semaines avant l'examen : un bac blanc chacune. */
const SEMAINES_BAC = 4;
/** Juste avant : la première méthode de l'année est reprise, pour ne pas l'avoir oubliée. */
const SEMAINES_REPRISE = 7;

export interface Activite { cle: string; genre: string; titre: string; detail: string; lien: string; m: string; /** Avancement à atteindre dans un atelier (en %). */ but?: number }
export interface Semaine { sig: string; phase: string; taches: Activite[]; faites: string[] }
interface Etat {
  annee: number;
  /** Lundi de la première semaine. */
  debut: string;
  /** Date d'examen choisie par l'élève. */
  date?: string;
  /** Dernière date envoyée à tout le monde quand l'élève a choisi la sienne. */
  envoi?: number;
  semaines: Record<string, Semaine>;
}

// ——— Dates (« 2027-01-27 »), calculées à midi pour ne pas dépendre de l'heure ———

const temps = (j: string) => Date.parse(`${j}T12:00:00Z`);
export const plusJours = (j: string, n: number) => new Date(temps(j) + n * 864e5).toISOString().slice(0, 10);
const ecart = (a: string, b: string) => Math.round((temps(b) - temps(a)) / 864e5);
const jourSemaine = (j: string) => (new Date(temps(j)).getUTCDay() + 6) % 7;
const lundiDe = (j: string) => plusJours(j, -jourSemaine(j));
/** « 14 juin », « 1er février ». */
export const jourLong = (j: string) => {
  const d = new Date(temps(j));
  return `${d.getUTCDate() === 1 ? "1er" : d.getUTCDate()} ${d.toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" })}`;
};

// ——— Les trois méthodes ———

interface Outils { etapes: EtapeFormation[]; prog: Progression; cle: string; racine: string; nom: string; avec: string; formation: string; atelier: string }
const OUTILS: Record<string, Outils> = {
  dissertation: { etapes: ETAPES, prog: PROGRESSION_DISSERTATION, cle: "formation", racine: "#/formation", nom: "La dissertation", avec: "la dissertation", formation: "Formation à la dissertation", atelier: "Atelier de la dissertation" },
  commentaire: { etapes: ETAPES_CC, prog: PROGRESSION_CC, cle: "formation-cc", racine: "#/cc/formation", nom: "Le commentaire composé", avec: "le commentaire", formation: "Formation au commentaire", atelier: "Atelier du commentaire" },
  resume: { etapes: ETAPES_RS, prog: PROGRESSION_RS, cle: "formation-rs", racine: "#/rs/formation", nom: "Le résumé et la production écrite", avec: "le résumé", formation: "Formation au résumé", atelier: "Atelier du résumé" }
};

// ——— Le calendrier ———

export interface Calendrier {
  classe: Classe;
  /** Date de l'examen, ou null (Seconde, Première, ou date pas encore donnée). */
  examen: string | null;
  /** Terminale et « Autre » : l'élève peut mettre ou changer la date. */
  dateModifiable: boolean;
  /** Jours avant l'examen (négatif une fois passé), ou null. */
  reste: number | null;
  /** Lundi de la première semaine, et nombre de semaines. */
  debut: string;
  total: number;
  /** Rang de la semaine en cours (0 = la première). */
  rang: number;
  /** « jusqu'à fin mai » quand il n'y a pas d'examen. */
  fin: string;
}

const dernierDimanche = (annee: number, mois: number) => {
  const fin = new Date(Date.UTC(annee, mois, 0, 12)).toISOString().slice(0, 10);
  return plusJours(fin, -((jourSemaine(fin) + 1) % 7));
};

function lire(): Etat {
  const auj = jourLocal(), annee = anneeScolaire();
  const e = read<Etat | null>(CLE, null);
  // Nouvelle année scolaire : un nouveau parcours.
  if (e && e.annee === annee && e.debut && e.semaines) return e;
  const neuf: Etat = { annee, debut: lundiDe(auj), semaines: {} };
  write(CLE, neuf);
  return neuf;
}

function calendrier(e: Etat, c: Classe): Calendrier {
  const auj = jourLocal();
  const dateModifiable = c === "terminale" || c === "autre";
  // « Autre » prépare un examen à lui : la date du bac ne remplace jamais la sienne.
  const sienne = e.date && (c === "autre" || (e.envoi ?? 0) >= envoiDate(e.annee)) ? e.date : null;
  const examen = c === "terminale" ? sienne ?? dateBac(e.annee) : c === "autre" ? sienne : null;
  const rang = Math.floor(ecart(e.debut, auj) / 7);
  let bout = examen, fin = "";
  if (!bout) {
    // Sans examen : jusqu'à fin mai, puis jusqu'à la fin des vacances.
    const mai = dernierDimanche(e.annee + 1, 5);
    const ete = auj > mai;
    bout = plusJours(ete ? dernierDimanche(e.annee + 1, 8) : mai, 1);
    fin = ete ? "Jusqu'à la rentrée" : "Jusqu'à fin mai";
  }
  const total = Math.max(rang + 1, Math.ceil(ecart(e.debut, bout) / 7));
  return { classe: c, examen, dateModifiable, reste: examen ? ecart(auj, examen) : null, debut: e.debut, total, rang, fin };
}

/** Ce qu'on travaille une semaine donnée : une méthode, « reprise:<méthode> » ou « bac ». */
function phaseDe(cal: Calendrier, i: number): string {
  // Hors du lycée, pas de calendrier : les trois méthodes se partagent le temps, puis les épreuves blanches.
  if (cal.classe === "autre") {
    const n = Math.max(1, cal.total - (cal.examen ? SEMAINES_BAC : 0)), ms = methodesDeLaClasse("autre");
    return i >= n || (cal.examen && cal.total <= SEMAINES_BAC) ? "bac" : ms[Math.min(ms.length - 1, Math.floor(i * ms.length / n))].id;
  }
  if (cal.examen) {
    const avant = cal.total - i;
    if (avant <= SEMAINES_BAC) return "bac";
    const premiere = methodesDeLaClasse(cal.classe)[0]?.id;
    if (avant <= SEMAINES_BAC + SEMAINES_REPRISE && premiere) return `reprise:${premiere}`;
  }
  // Le mois du jeudi décide pour la semaine à cheval sur deux mois.
  const jeudi = plusJours(cal.debut, i * 7 + 3);
  return methodeDuMois(cal.classe, Number(jeudi.slice(5, 7))) ?? methodesDeLaClasse(cal.classe)[0]?.id ?? "dissertation";
}

export interface Phase { cle: string; nom: string; texte: string; du: string; au: string; ici: boolean; passee: boolean }

const TEXTES: Record<string, string> = {
  dissertation: "Du thème du sujet jusqu'à la conclusion.",
  commentaire: "De la lecture du texte jusqu'à la copie.",
  resume: "Des questions sur le texte jusqu'à la production écrite."
};

export function phases(cal: Calendrier): Phase[] {
  const l: (Phase & { de: number; a: number })[] = [];
  for (let i = 0; i < cal.total; i++) {
    const cle = phaseDe(cal, i), d = l[l.length - 1];
    if (d?.cle === cle) { d.a = i; continue; }
    const m = cle.replace("reprise:", ""), o = OUTILS[m];
    l.push({
      cle, de: i, a: i, du: "", au: "", ici: false, passee: false,
      nom: cle === "bac" ? cal.classe === "terminale" ? "Les bacs blancs" : "Les épreuves blanches" : cle.startsWith("reprise:") ? `${o.nom}, à nouveau` : o.nom,
      texte: cle === "bac" ? "Un par semaine, en 4 heures, avec les corrigés." : cle.startsWith("reprise:") ? "Pour l'avoir bien en tête le jour de l'épreuve."
        : cal.classe === "seconde" && m === "commentaire" ? "L'introduction et le premier centre d'intérêt." : TEXTES[m]
    });
  }
  return l.map(p => ({ ...p, du: jourLong(plusJours(cal.debut, p.de * 7)), au: jourLong(plusJours(cal.debut, p.a * 7 + 6)), ici: cal.rang >= p.de && cal.rang <= p.a, passee: cal.rang > p.a }));
}

// ——— Les activités ———

const scoreCC = (id: string) => read<unknown>(`cc-atelier:${id}`, null) == null ? 0 : Math.max(1, read<number>(`cc-atelier-etape:${id}`, 0) * 20);
/** Avancement d'un atelier, en %. */
function scoreAtelier(m: string, id: string): number {
  if (m === "dissertation") return avancement(lireBrouillon(id));
  if (m === "commentaire") return scoreCC(id);
  const e = EXERCICES_RS.find(x => x.id === id);
  return e ? progressionAtelier(e) : 0;
}

const etapeSuivante = (m: string) => { const { etapes, prog } = OUTILS[m], f = prog.etat(); return etapes.find(e => !f.etapes[e.id]?.reussie); };

function tacheEtape(m: string, e: EtapeFormation, genre?: string): Activite {
  const o = OUTILS[m];
  return { cle: `etape:${m}:${e.id}`, m, genre: genre ?? `${o.formation}, étape ${e.num}`, titre: e.titre, detail: e.court, lien: `${o.racine}/${e.id}` };
}

/** Un texte ou un sujet à travailler : celui déjà commencé d'abord, sinon le premier jamais ouvert. */
function tacheAtelier(m: string): Activite | null {
  const o = OUTILS[m];
  const liste: { id: string; titre: string; lien: string }[] =
    m === "dissertation" ? sujetsEntrainement().map(s => ({ id: s.num, titre: s.auteur ? `Sujet : ${s.auteur.split(",")[0]}` : `Sujet ${numero(s.num)}`, lien: `#/entrainement/${s.num}` }))
    : m === "commentaire" ? [...SUJETS_CC, ...CORRIGES_CC].map(s => ({ id: s.id, titre: s.titre, lien: `#/cc/atelier/${s.id}` }))
    : [...EXERCICES_RS].sort((a, b) => Number(!!a.corrige) - Number(!!b.corrige) || a.mots - b.mots).map(e => ({ id: e.id, titre: e.titre, lien: `#/rs/atelier/${e.id}` }));
  const commences = m === "dissertation" ? new Set(cles("atelier:").map(k => k.slice(8))) : null;
  const notes = liste.map(x => ({ x, s: commences && !commences.has(x.id) ? 0 : scoreAtelier(m, x.id) }));
  const c = notes.filter(n => n.s > 0 && n.s < 100).sort((a, b) => b.s - a.s)[0] ?? notes.find(n => n.s === 0);
  if (!c) return null;
  const but = c.s < 50 ? 50 : 100;
  return { cle: `atelier:${m}:${c.x.id}:${but}`, m, genre: o.atelier, titre: c.x.titre, detail: but === 50 ? "Avance jusqu'à la moitié" : "Termine-le", lien: c.x.lien, but };
}

function tacheLecon(m: string): Activite | null {
  if (m === "dissertation") return null;
  const cc = m === "commentaire", lues = read<string[]>(cc ? "cc-lecons-lues" : "rs-lecons-lues", []);
  const l = (cc ? LECONS_CC : LECONS_RS).find(x => !lues.includes(x.id));
  return l ? { cle: `lecon:${m}:${l.id}`, m, genre: `Leçon sur ${OUTILS[m].avec}`, titre: l.titre, detail: l.duree, lien: `#/${cc ? "cc" : "rs"}/cours/${l.id}` } : null;
}

/** Garder une autre méthode en mémoire : refaire l'étape la moins bien réussie, sinon commencer cette méthode. */
function tacheRappel(m: string, rang: number): Activite | null {
  const { etapes, prog, cle, avec, racine } = OUTILS[m], f = prog.etat();
  const reussies = etapes.filter(e => f.etapes[e.id]?.reussie).sort((a, b) => f.etapes[a.id].maitrise - f.etapes[b.id].maitrise);
  if (!reussies.length) { const e = etapeSuivante(m); return e ? tacheEtape(m, e, `Pour découvrir ${avec}, étape ${e.num}`) : null; }
  // Parmi les trois plus fragiles, une différente chaque semaine.
  const e = reussies[rang % Math.min(3, reussies.length)];
  return { cle: `revoir:${cle}:${e.id}`, m, genre: `Pour ne pas oublier ${avec}`, titre: e.titre, detail: "Refais les exercices", lien: `${racine}/${e.id}?partie=entrainer` };
}

function tacheBac(): Activite | null {
  const p = prochainBac();
  return p ? { cle: `bac:${p.s.n}`, m: "", genre: "Comme le jour de l'épreuve", titre: `Bac blanc ${p.s.n}`, detail: "Trois sujets au choix, 4 heures, avec pause", lien: `#/bac-blanc/${p.s.n}` } : null;
}

const TACHE_DEFI: Activite = { cle: "defi", m: "dissertation", genre: "Pour garder la main", titre: "Relève un défi du jour", detail: "Un sujet, 5 minutes", lien: "#/defi" };

/** Vrai si l'activité demande la clé d'accès (l'élève la voit, avec un cadenas). */
export function verrouillee(a: Activite): boolean {
  if (licence()) return false;
  const [type, m, id] = a.cle.split(":");
  if (type === "bac") return !bacBlancOuvert();
  if (type === "etape") return !OUTILS[m]?.etapes.find(e => e.id === id)?.gratuite;
  if (type === "atelier") return m === "commentaire" ? !CC_COMPLET : m === "resume" ? !RS_COMPLET : false;
  if (type === "lecon") {
    const ouvertes = read<Record<string, unknown>>(`lecons-ouvertes-${m === "commentaire" ? "cc" : "rs"}`, {});
    return !ouvertes[id] && Object.keys(ouvertes).length >= LECONS_GRATUITES_METHODE;
  }
  return false;
}

/** L'activité est-elle réussie ? `lundi` : ce qui se refait compte à partir de sa semaine. */
function reussie(a: Activite, lundi: string): boolean {
  const [type, m, id] = a.cle.split(":");
  const depuis = (fn: (x: string) => boolean) => Object.entries(activite()).some(([j, l]) => j >= lundi && l.some(fn));
  switch (type) {
    case "etape": return !!OUTILS[m]?.prog.etat().etapes[id]?.reussie;
    case "revoir": return depuis(x => x === `${m}:${id}`);
    case "atelier": return scoreAtelier(m, id) >= (a.but ?? 100);
    case "lecon": return read<string[]>(m === "commentaire" ? "cc-lecons-lues" : "rs-lecons-lues", []).includes(id);
    case "bac": return !!etatBac(Number(m))?.fini;
    case "defi": return depuis(x => x === "defi");
    default: return false;
  }
}

/** La méthode au centre de la semaine : ce que l'élève dit travailler en classe, sauf pendant la reprise. */
function methodeDeLaSemaine(cal: Calendrier, phase: string): string {
  if (phase.startsWith("reprise:")) return phase.slice(8);
  const ms = methodesDeLaClasse(cal.classe).map(m => m.id);
  const ec = cal.classe === "autre" ? null : enClasse();
  if (phase === "bac") return ms[cal.rang % ms.length];
  return ec && ms.includes(ec) ? ec : phase;
}

function composer(cal: Calendrier, phase: string, m: string, gardees: Activite[]): Activite[] {
  const autres = methodesDeLaClasse(cal.classe).map(x => x.id).filter(x => x !== m && OUTILS[x]);
  const tournees = autres.map((_, i) => autres[(i + cal.rang) % autres.length]);
  // Les méthodes déjà commencées se rappellent avant d'en découvrir une nouvelle.
  const commencee = (x: string) => Object.values(OUTILS[x].prog.etat().etapes).some(e => e.reussie);
  const rappels = [...tournees.filter(commencee), ...tournees.filter(x => !commencee(x))];
  const etape = (x: string) => { const e = etapeSuivante(x); return e ? tacheEtape(x, e) : null; };
  const diss = methodesDeLaClasse(cal.classe).some(x => x.id === "dissertation");
  // Pour chaque place, du plus utile au moins utile. Sans clé, on prend d'abord ce qui est ouvert.
  const places: (Activite | null)[][] = [
    phase === "bac" ? [tacheBac(), etape(m), ...tournees.map(etape)] : [etape(m), tacheLecon(m), ...tournees.map(etape)],
    [tacheAtelier(m), tacheLecon(m), ...(diss ? [tacheAtelier("dissertation")] : []), ...tournees.map(tacheLecon)],
    [...rappels.map(x => tacheRappel(x, cal.rang)), ...tournees.map(tacheLecon), ...(diss ? [TACHE_DEFI] : []), etape(m)]
  ];
  const prises = [...gardees];
  for (const place of places) {
    if (prises.length >= 3) break;
    const libres = place.filter((a): a is Activite => !!a && !prises.some(p => p.cle === a.cle || p.lien === a.lien));
    const a = libres.find(x => !verrouillee(x)) ?? libres[0];
    if (a) prises.push(a);
  }
  return prises;
}

export interface SemaineVue { rang: number; lundi: string; taches: (Activite & { faite: boolean; verrou: boolean })[]; faites: number }
export interface Parcours {
  cal: Calendrier;
  semaine: SemaineVue;
  /** « Le commentaire composé », « Les bacs blancs »… */
  theme: string;
  /** Semaines passées où il reste des activités, la plus récente d'abord. */
  retard: SemaineVue[];
  /** Activités faites, semaine par semaine (0 à 3) ; -1 : semaine à venir. */
  grille: number[];
  totalFait: number;
}

/** Le parcours d'aujourd'hui : crée la semaine si elle commence, coche ce qui est réussi. Null tant que la classe n'est pas connue. */
export function parcours(): Parcours | null {
  const c = classe();
  if (!c) return null;
  const e = lire(), cal = calendrier(e, c);
  const semaines = { ...e.semaines };
  const lundi = plusJours(cal.debut, cal.rang * 7);
  const phase = phaseDe(cal, cal.rang), m = methodeDeLaSemaine(cal, phase);

  // Cocher d'abord : une activité faite reste acquise.
  for (const [l, s] of Object.entries(semaines)) {
    const faites = s.taches.filter(t => s.faites.includes(t.cle) || reussie(t, l)).map(t => t.cle);
    if (faites.length !== s.faites.length) semaines[l] = { ...s, faites };
  }
  // La semaine commence, ou la classe, la méthode ou la clé ont changé : on refait ce qui n'est pas encore fait.
  const sig = [c, phase, m, licence() ? 1 : 0].join("|");
  const s0 = semaines[lundi];
  if (!s0 || s0.sig !== sig) {
    const gardees = s0 ? s0.taches.filter(t => s0.faites.includes(t.cle)) : [];
    semaines[lundi] = { sig, phase, taches: composer(cal, phase, m, gardees), faites: gardees.map(t => t.cle) };
  }
  if (JSON.stringify(semaines) !== JSON.stringify(e.semaines)) write(CLE, { ...e, semaines });

  const vue = (rang: number): SemaineVue => {
    const l = plusJours(cal.debut, rang * 7), s = semaines[l];
    const taches = (s?.taches ?? []).map(t => ({ ...t, faite: s!.faites.includes(t.cle), verrou: verrouillee(t) }));
    return { rang, lundi: l, taches, faites: taches.filter(t => t.faite).length };
  };
  const actuelle = new Set(semaines[lundi].taches.map(t => t.cle));
  const grille = Array.from({ length: cal.total }, (_, i) => i > cal.rang ? -1 : vue(i).faites);
  const retard = Array.from({ length: cal.rang }, (_, i) => vue(cal.rang - 1 - i))
    // Une activité reprise cette semaine n'est pas comptée deux fois comme en retard.
    .map(v => ({ ...v, taches: v.taches.filter(t => !t.faite && !actuelle.has(t.cle)) })).filter(v => v.taches.length);
  return {
    cal, semaine: vue(cal.rang), retard, grille, totalFait: grille.reduce((n, x) => n + Math.max(0, x), 0),
    theme: phase === "bac" ? (c === "terminale" ? "Les bacs blancs" : "Les épreuves blanches") : OUTILS[m].nom
  };
}

/** L'élève met la date de son examen (ou revient à la date annoncée avec une date vide). */
export function choisirDateExamen(date: string) {
  const e = lire();
  write(CLE, { ...e, date: date || undefined, envoi: envoiDate(e.annee) || undefined });
}

export const dateAnnoncee = (c: Classe) => c === "terminale" ? dateBac(anneeScolaire()) : null;

/** « J-138 » + « avant ton bac », ou « Semaine 4 » + « sur 21, en Première ». */
export function compteur(cal: Calendrier): { grand: string; suite: string } {
  const quoi = cal.classe === "terminale" ? "bac" : "examen";
  if (cal.reste != null && cal.reste > 0) return { grand: `J-${cal.reste}`, suite: `avant ton ${quoi}` };
  if (cal.reste != null && cal.reste > -5) return { grand: "Jour J", suite: `c'est ton ${quoi}, bon courage` };
  return { grand: `Semaine ${cal.rang + 1}`, suite: cal.reste != null || cal.classe === "autre" ? "de ton parcours" : `sur ${cal.total}, en ${nomClasse(cal.classe)}` };
}

/** Une ligne sous le grand compteur, dans « Mon parcours ». */
export function ligneExamen(cal: Calendrier): string {
  if (cal.examen) return cal.reste! < -4 ? `Ton ${cal.classe === "terminale" ? "bac" : "examen"} est passé` : `${cal.classe === "terminale" ? "Écrits du bac le" : "Examen le"} ${jourLong(cal.examen)}`;
  if (cal.dateModifiable) return cal.classe === "terminale" ? "Ajoute la date de ton bac" : "Ajoute la date de ton examen";
  return `Ton bac est en ${anneeScolaire() + (cal.classe === "seconde" ? 3 : 2)}`;
}

export interface ProgresMethode { id: string; nom: string; faites: string[]; etapes: { id: string; num: number }[]; suivante: { titre: string; lien: string } | null }
/** Les étapes réussies de chaque formation, méthodes de la classe d'abord. */
export function progresMethodes(): ProgresMethode[] {
  const ordre = [...new Set([...methodesDeLaClasse().map(m => m.id), ...METHODES.map(m => m.id)])].filter(id => OUTILS[id]);
  return ordre.map(id => {
    const o = OUTILS[id], f = o.prog.etat(), s = etapeSuivante(id);
    return { id, nom: o.nom, etapes: o.etapes.map(e => ({ id: e.id, num: e.num })), faites: o.etapes.filter(e => f.etapes[e.id]?.reussie).map(e => e.id), suivante: s ? { titre: s.titre, lien: `${o.racine}/${s.id}` } : null };
  });
}

/** L'icône d'une activité. */
export const iconeActivite = (a: Activite): BaseName => a.cle.startsWith("bac") ? "emoji_events" : a.cle.startsWith("atelier") || a.cle === "defi" ? "edit" : a.cle.startsWith("lecon") ? "menu_book" : "lightbulb";
