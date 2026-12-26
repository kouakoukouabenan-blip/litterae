/**
 * Du texte lu sur les photos au sujet bien présenté : ranger les lignes, reconnaître vers, prose ou théâtre,
 * et séparer ce que la feuille contient (texte, auteur et œuvre, consigne, questions, résumé, production écrite).
 * Rien n'est inventé : ce qui n'est pas reconnu reste vide, et l'élève complète.
 */

/** Une ligne lue, avec sa place sur la photo et les mots dont la lecture est douteuse. */
export interface Ligne { t: string; x0: number; x1: number; y0: number; y1: number; doute?: string[] }
export type Forme = "prose" | "vers" | "theatre";

interface MotLu { text: string; confidence: number; bbox: { x0: number; x1: number; y0: number; y1: number } }
interface BlocLu { paragraphs: { lines: { words: MotLu[]; bbox: { x0: number; x1: number; y0: number; y1: number } }[] }[] }

const LETTRES = /[\p{L}\p{N}]/u;

/** Garde les vraies lignes de la photo : les taches et les signes perdus dans les marges sont écartés. */
export function lignesLues(blocs: BlocLu[] | null): Ligne[] {
  const out: Ligne[] = [];
  for (const b of blocs ?? []) for (const p of b.paragraphs) for (const l of p.lines) {
    let mots = l.words.filter(m => m.text.trim());
    const h = l.bbox.y1 - l.bbox.y0;
    // Un signe seul au bord de la ligne (« ; », « ] », « | »), loin des autres ou mal lu : une tache, pas de la ponctuation.
    const tache = (m: MotLu, voisin?: MotLu) => {
      if (LETTRES.test(m.text) && m.text.length > 1) return false;
      const ecart = voisin ? Math.max(voisin.bbox.x0 - m.bbox.x1, m.bbox.x0 - voisin.bbox.x1) : 0;
      if (ecart > h * 1.8) return true;
      if (LETTRES.test(m.text) || /^[«»"“”!?:;—–-]$/.test(m.text)) return m.confidence < 30;
      return m.confidence < 70;
    };
    while (mots.length && tache(mots[0], mots[1])) mots = mots.slice(1);
    while (mots.length && tache(mots[mots.length - 1], mots[mots.length - 2])) mots = mots.slice(0, -1);
    if (!mots.length) continue;
    const t = mots.map(m => m.text).join(" ");
    const lettres = (t.match(/\p{L}/gu) ?? []).length, conf = mots.reduce((s, m) => s + m.confidence, 0) / mots.length;
    if (conf < 45 || (lettres < 3 && !/\d/.test(t)) || lettres < t.replace(/\s/g, "").length * 0.45) continue;
    const doute = mots.filter(m => m.confidence < 65 && /\p{L}{2}/u.test(m.text)).map(m => propre(m.text).replace(/^[«"(]+|[»").,;:!?]+$/g, "").trim()).filter(Boolean);
    out.push({ t: propre(t), x0: mots[0].bbox.x0, x1: mots[mots.length - 1].bbox.x1, y0: l.bbox.y0, y1: l.bbox.y1, ...(doute.length ? { doute } : {}) });
  }
  return out;
}

/** Petites fautes habituelles de lecture : apostrophes, guillemets, « oe » collés, espaces avant la ponctuation. */
function propre(t: string) {
  return t.replace(/[’‘`´]/g, "'").replace(/<<|“|„/g, "«").replace(/>>|”/g, "»").replace(/«(?=\S)/g, "« ").replace(/([^\s])»/g, "$1 »")
    .replace(/\s+([.,])/g, "$1").replace(/([^\s])([;:!?])(?=\s|$)/g, "$1 $2").replace(/\s{2,}/g, " ").trim();
}

const mediane = (n: number[]) => n.length ? [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)] : 0;
const NOM_THEATRE = /^([A-ZÀÂÄÉÈÊËÎÏÔÖÛÜÇ][A-ZÀÂÄÉÈÊËÎÏÔÖÛÜÇ'\s-]{1,28}?)\s*(\([^)]*\)|,[^.:–—-]{2,50})?\s*[.:]?\s*[–—:.-]\s*(?=\S)/;

/** Vers, prose ou théâtre, d'après l'allure des lignes. */
export function formeProbable(lignes: Ligne[]): Forme {
  if (lignes.length < 3) return "prose";
  if (lignes.filter(l => NOM_THEATRE.test(l.t)).length >= 3) return "theatre";
  const droite = Math.max(...lignes.map(l => l.x1)), gauche = Math.min(...lignes.map(l => l.x0));
  const courtes = lignes.filter(l => l.x1 < droite - (droite - gauche) * 0.08).length;
  const majuscules = lignes.filter(l => /^[«"(\s–—-]*[A-ZÀÂÉÈÊÎÔÛÇŒ]/.test(l.t)).length;
  return courtes >= lignes.length * 0.45 && majuscules >= lignes.length * 0.6 ? "vers" : "prose";
}

/** Réunit deux bouts de phrase ; un mot coupé en fin de ligne est recollé. */
function coller(a: string, b: string) {
  if (/\p{L}-$/u.test(a) && /^\p{Ll}/u.test(b)) {
    // « peut- » + « être », « dit- » + « il » gardent leur trait d'union.
    const garde = /(^|\s)(peut|celui|celle|ceux|lui|elle|eux|moi|toi|soi|nous|vous|c'est|au|là|par|ci|demi|grand|dit|fit|est|sont|a|ont|t)-$/i.test(a) || /^(il|elle|ils|elles|on|je|tu|nous|vous|le|la|les|lui|leur|moi|toi|ce|ci|là|t-il|t-elle|t-on)([\s.,;:!?]|$)/.test(b);
    return (garde ? a : a.slice(0, -1)) + b;
  }
  return `${a} ${b}`;
}

/** Le texte présenté comme sur la feuille. Chaque page est une suite de lignes ; une ligne vide sépare strophes et paragraphes. */
export function presenter(pages: Ligne[][], forme: Forme): string {
  const blocs: string[] = [];
  pages.filter(p => p.length).forEach((lignes, k) => {
    const h = mediane(lignes.map(l => l.y1 - l.y0)) || 1;
    const pas = mediane(lignes.slice(1).map((l, i) => l.y0 - lignes[i].y0).filter(x => x > 0)) || h * 1.4;
    const droite = Math.max(...lignes.map(l => l.x1)), large = droite - Math.min(...lignes.map(l => l.x0));
    lignes.forEach((l, i) => {
      const av = lignes[i - 1], ap = lignes[i + 1];
      const saut = !!av && l.y0 - av.y0 > pas * 1.45;
      if (forme === "vers") {
        if ((!av && k === 0) || saut || !blocs.length) blocs.push(l.t);
        else blocs[blocs.length - 1] += `\n${l.t}`;
        return;
      }
      if (forme === "theatre") {
        const m = NOM_THEATRE.exec(l.t);
        if (m) blocs.push(`${m[1].trim()}${m[2] && m[2][0] === "(" ? ` ${m[2]}` : ""} : ${m[2] && m[2][0] === "," ? `(${m[2].slice(1).trim()}) ` : ""}${l.t.slice(m[0].length)}`);
        else if (!blocs.length) blocs.push(l.t);
        else blocs[blocs.length - 1] = coller(blocs[blocs.length - 1], l.t);
        return;
      }
      // Prose : un paragraphe commence par un alinéa, ou après une ligne finie avant le bord. La photo penche un peu : on compare aux voisines.
      const fini = !!av && /[.!?…»:]$/.test(av.t);
      const alinea = l.x0 - Math.min(av?.x0 ?? Infinity, ap?.x0 ?? Infinity) > h * 0.8;
      const courte = !!av && av.x1 < droite - large * 0.12;
      // En haut d'une nouvelle page, la phrase continue si la précédente n'était pas finie.
      const suite = !av && blocs.length > 0 && !/[.!?…»]$/.test(blocs[blocs.length - 1]);
      if (!blocs.length || (av ? saut || (fini && (alinea || courte)) : !suite && alinea)) blocs.push(l.t);
      else blocs[blocs.length - 1] = coller(blocs[blocs.length - 1], l.t);
    });
  });
  return blocs.join("\n\n");
}

/** Lignes lues à la suite, sans mise en page (énoncés, consignes). */
const enLigne = (lignes: Ligne[]) => lignes.map(l => l.t).reduce((a, b) => a ? coller(a, b) : b, "");

// ——— Ce que contient la feuille ———

const ENTETE = /^\W*(r[ée]publique|minist[èe]re|union.{1,25}discipline|direction|d\.?r\.?e\.?n\p{L}*|lyc[ée]e|coll[èe]ge|groupe scolaire|baccalaur[ée]at|bac|examen|session|ann[ée]e scolaire|dur[ée]e|coef\p{L}*|s[ée]rie|classe|niveau|[ée]preuve|composition|devoir|interrogation|fran[çc]ais|page|nom|date|dissertation|commentaire compos[ée]|r[ée]sum[ée] de texte|texte( argumentatif)?\s*:?\s*$|sujet)(?!\p{L})/iu;
const estEntete = (t: string) => ENTETE.test(t) && t.length < 90;
/** Retire les en-têtes de la feuille (ministère, durée, « Sujet 2 »…), en haut seulement. */
function sansEntete(lignes: Ligne[]) {
  let n = 0;
  for (let i = 0; i < Math.min(lignes.length, 14); i++) {
    if (estEntete(lignes[i].t)) n = i + 1;
    // Une ligne de texte (longue) : l'en-tête est fini, on ne retire plus rien.
    else if (lignes[i].t.length > 55) break;
  }
  return lignes.slice(n);
}

const CONSIGNE_CC = /^\W*(libell[ée]|consignes?|questions?|travail (à|a) faire|intitul[ée])(?!\p{L})|commentaire compos[ée]|^\W*(vous (ferez|étudierez|etudierez|montrerez|analyserez|présenterez|presenterez|pourrez)|faites\b|fais\b|r[ée]digez|sans dissocier|en évitant de dissocier|sous (la )?forme d)/iu;
const DATE = /\b(1[4-9]\d\d|20\d\d)\b/;
const estReference = (l: Ligne) => l.t.length < 160 && !/^\W*[«"]/.test(l.t) && (
  (DATE.test(l.t) && /[,(]/.test(l.t)) || /\b([ée]ditions?|[ée]d\.|extrait d|tir[ée] d|in\s+[«A-Z]|acte\s+[IVX\d]|chapitre|pp?\.\s*\d+)/i.test(l.t));

/** « Birago Diop, Leurres et lueurs, Présence Africaine, 1960. » → l'auteur, puis l'œuvre. */
export function auteurEtSource(ref: string) {
  const r = ref.replace(/^[\s(–—-]+/, "").replace(/\)\s*\.?$/, m => ref.trim().startsWith("(") ? "" : m).replace(/[\s.]+$/, "").trim();
  const m = /^(.{3,45}?)\s*(?:,|:|\bin\b|«|\(|\s[–—-]\s)\s*(.*)$/.exec(r);
  if (!m) return { auteur: r, source: "" };
  // « Extrait de Kocoumbo, l'étudiant noir de Aké Loba » : l'ordre n'est pas l'habituel, on laisse l'élève ranger.
  if (/^(extrait|tir[ée]|le |la |les |l'|acte)/i.test(m[1])) return { auteur: "", source: r };
  return { auteur: m[1].trim(), source: (r.includes("«") && !m[2].includes("«") && m[2].includes("»") ? "« " : "") + m[2].trim() };
}

/** Le titre : quelques mots centrés au-dessus du texte. */
function separerTitre(lignes: Ligne[]) {
  const [a, b] = lignes;
  if (!a || !b) return { titre: "", reste: lignes };
  const suite = lignes.slice(1, 8), h = a.y1 - a.y0;
  const gauche = Math.min(...suite.map(l => l.x0)), droite = Math.max(...suite.map(l => l.x1));
  const centre = Math.abs((a.x0 + a.x1) / 2 - (gauche + droite) / 2) < (droite - gauche) * 0.2 && a.x0 > gauche + h * 0.8;
  const ecart = b.y0 - a.y0 > 1.3 * (mediane(suite.slice(1).map((l, i) => l.y0 - suite[i].y0)) || Infinity);
  const court = a.t.split(/\s+/).length <= 10 && !/[.,;]$/.test(a.t);
  const majuscules = a.t === a.t.toUpperCase() && a.t.length > 3;
  return court && (centre || ecart || majuscules) ? { titre: a.t.replace(/^[«"\s]+|[»"\s]+$/g, "").replace(/^titre\s*:\s*/i, ""), reste: lignes.slice(1) } : { titre: "", reste: lignes };
}

/** Le texte, sa référence et les notes : communs au commentaire et au résumé. */
function separerTexte(pages: Ligne[][]) {
  const net = pages.map((p, i) => i ? p.filter((l, k) => k > 2 || !estEntete(l.t)) : sansEntete(p));
  const premiere = net.findIndex(p => p.length);
  let titre = "";
  if (premiere >= 0) { const s = separerTitre(net[premiere]); titre = s.titre; net[premiere] = s.reste; }
  // La référence est la dernière ligne qui en a la forme ; ce qui suit (notes, vocabulaire) n'est pas dans le texte.
  let auteur = "", source = "", note = "";
  for (let p = net.length - 1; p >= 0 && !auteur && !source; p--) for (let i = net[p].length - 1; i >= Math.max(0, net[p].length - 14); i--) {
    if (!estReference(net[p][i])) continue;
    const l = net[p];
    const gauche = Math.min(...l.map(x => x.x0)), droite = Math.max(...l.map(x => x.x1));
    // Une date au milieu d'une phrase n'est pas une référence : la ligne d'avant doit être finie, ou celle-ci être décalée à droite.
    if (i > 0 && !/[.!?…»]$/.test(l[i - 1].t) && l[i].x0 < gauche + (droite - gauche) * 0.12) continue;
    let debut = i;
    // Référence sur deux lignes : la ligne d'avant, décalée elle aussi, commence par le nom de l'auteur.
    if (i > 0 && l[i - 1].x0 > gauche + (droite - gauche) * 0.25 && /,$|^\p{Lu}[\p{L}.'-]+(\s\p{Lu}[\p{L}.'-]+){1,3}$/u.test(l[i - 1].t)) debut = i - 1;
    ({ auteur, source } = auteurEtSource(enLigne(l.slice(debut, i + 1))));
    note = enLigne(l.slice(i + 1));
    net[p] = l.slice(0, debut);
    net.splice(p + 1);
    break;
  }
  return { titre, auteur, source, note, pages: net.filter(p => p.length) };
}

/** Coupe les pages en deux à la première ligne qui répond au test. */
function couper(pages: Ligne[][], test: (l: Ligne, i: number, page: number) => boolean): [Ligne[][], Ligne[][]] {
  for (let p = 0; p < pages.length; p++) for (let i = 0; i < pages[p].length; i++) if (test(pages[p][i], i, p))
    return [[...pages.slice(0, p), pages[p].slice(0, i)], [pages[p].slice(i), ...pages.slice(p + 1)]];
  return [pages, []];
}

export interface LuCC { titre: string; auteur: string; source: string; note: string; pages: Ligne[][]; forme: Forme; texte: string; consigne: string }

export function lireCommentaire(pages: Ligne[][]): LuCC {
  // L'en-tête (« Sujet 2 : commentaire composé ») parle aussi de commentaire : on cherche la consigne après le début du texte.
  const debut = pages[0] ? pages[0].length - sansEntete(pages[0]).length : 0;
  let [avant, apres] = couper(pages, (l, i, p) => (p > 0 || i >= debut) && CONSIGNE_CC.test(l.t));
  // Consigne photographiée en premier : le texte est dans ce qui suit, page suivante.
  if (!avant.some(p => p.slice(debut).length) && pages.length > 1) { avant = pages.slice(1); apres = [pages[0]]; }
  const s = separerTexte(avant);
  const forme = formeProbable(s.pages.flat());
  const consigne = enLigne(apres.flat()).replace(/^\W*(libell[ée]|consignes?|questions?|travail (à|a) faire|intitul[ée])\s*[:.-]*\s*/i, "");
  return { ...s, forme, texte: presenter(s.pages, forme), consigne };
}

export type VerbeLu = "étayer" | "réfuter" | "discuter";
export interface LuRS { titre: string; auteur: string; source: string; note: string; pages: Ligne[][]; texte: string; questions: string[]; mots: number; fraction: 3 | 4 | 0; production: string; citation: string; verbe: VerbeLu | "" }

const NUMERO = "^\\W*(?:[IVX1l]{1,4}|[A-C]|\\d)?\\s*[-–—.):/°]*\\s*";
const PARTIE_Q = new RegExp(`${NUMERO}(questions?|compr[ée]hension|vocabulaire)(?!\\p{L}).{0,40}$`, "iu");
const PARTIE_R = new RegExp(`${NUMERO}r[ée]sum[ée](?!\\p{L}).{0,40}$`, "iu");
const PARTIE_P = new RegExp(`${NUMERO}(production|discussion|essai|expression)(?!\\p{L}).{0,50}$`, "iu");
const DEMANDE_R = /r[ée]sume[zr]|r[ée]sum[ée] (de|du|ce)|(quart|tiers) de (son|sa)|contract(ez|ion)/i;
const DEMANDE_P = /^\W*(\d\W+)?([ée]tayez|r[ée]futez|discutez|justifiez|commentez|partagez-vous|expliquez et|dans un d[ée]veloppement|dans une production)/i;

export const verbeDe = (t: string): VerbeLu | "" => /discut|partage[zr]|commentez|pensez-vous|qu'en pens/i.test(t) ? "discuter" : /r[ée]fut|critiquez|contestez/i.test(t) ? "réfuter" : /[ée]tay|justifi|montrez|soutenez|d[ée]fendez/i.test(t) ? "étayer" : "";
export const citationDe = (t: string) => [...t.matchAll(/«\s*([^«»]{8,}?)\s*»/g)].map(m => m[1]).sort((a, b) => b.length - a.length)[0] ?? "";

/** « 1) … 2) … » : une question par numéro ; les lignes sans numéro continuent la question d'avant. */
export function separerQuestions(lignes: string[]): string[] {
  const out: string[] = [];
  for (const l of lignes) {
    const m = /^\W*(?:[1-9IlaAbBcC]|[1-9]\.[1-9])\s*[).°/:–—-]+\s*(?=\S)/.exec(l);
    if (m) out.push(l.slice(m[0].length)); else if (out.length) out[out.length - 1] = coller(out[out.length - 1], l); else out.push(l);
  }
  return out.map(q => q.trim()).filter(q => q.length > 3);
}

export function lireResume(pages: Ligne[][]): LuRS {
  const debut = pages[0] ? pages[0].length - sansEntete(pages[0]).length : 0;
  const [avant, apres] = couper(pages, (l, i, p) => (p > 0 || i >= debut) && (PARTIE_Q.test(l.t) || PARTIE_R.test(l.t) || PARTIE_P.test(l.t) || /^\W*r[ée]sume[zr]\b/i.test(l.t)));
  const s = separerTexte(avant);
  const q: Ligne[] = [], r: Ligne[] = [], pe: Ligne[] = [];
  let ici = q;
  for (const l of apres.flat()) {
    if (PARTIE_Q.test(l.t)) { ici = q; continue; }
    if (PARTIE_R.test(l.t) && !DEMANDE_R.test(l.t)) { ici = r; continue; }
    if (PARTIE_P.test(l.t)) { ici = pe; continue; }
    if (ici === q && DEMANDE_R.test(l.t)) ici = r;
    else if (ici === r && DEMANDE_P.test(l.t)) ici = pe;
    ici.push(l);
  }
  const demande = enLigne(r), production = enLigne(pe).replace(/^\W*\d\s*[).–-]+\s*/, "");
  const tout = apres.flat().map(l => l.t).join(" ");
  const mots = /(\d{3}|\d\s?\d{3})\s*mots/i.exec(tout);
  return {
    ...s, texte: presenter(s.pages, "prose"), questions: separerQuestions(q.map(l => l.t)),
    mots: mots ? Number(mots[1].replace(/\s/g, "")) : 0,
    fraction: /\btiers\b|1\s*\/\s*3/i.test(demande || tout) ? 3 : /\bquart\b|1\s*\/\s*4/i.test(demande || tout) ? 4 : 0,
    production, citation: citationDe(production), verbe: verbeDe(production)
  };
}

/** Le sujet de dissertation en une phrase suivie, sans les en-têtes de la feuille. */
export const lireDissertation = (pages: Ligne[][]) => enLigne(pages.map((p, i) => i ? p : sansEntete(p)).flat());

/** Mots lus sans certitude, encore présents dans le texte : à vérifier d'abord. */
export function motsDouteux(pages: Ligne[][], texte: string): string[] {
  const vus = new Set<string>();
  for (const l of pages.flat()) for (const m of l.doute ?? []) if (m.length > 1 && texte.includes(m)) vus.add(m);
  return [...vus].slice(0, 12);
}
