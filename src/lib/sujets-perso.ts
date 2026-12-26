import { cles, read, write, useStored } from "./storage";
import type { SujetCC, TexteEtudie } from "../data/cc-types";
import { phrasesDe, type ExerciceRS, type Verbe } from "../data/resume-types";
import { compterMots } from "./mots";

/**
 * Les sujets de l'élève (photographiés, collés ou recopiés) pour le commentaire et le résumé.
 * Gardés seulement sur son téléphone, sans la photo. Ceux de la dissertation sont dans entrainement.ts.
 */
const CC = "sujets-perso-cc", RS = "sujets-perso-rs";
const MAX = 100;

export interface ResumePerso {
  id: string; titre: string; auteur: string; source: string; texte: string; note: string;
  mots: number; fraction: 3 | 4; questions: string[]; production: string; citation: string; verbe: Verbe;
}
type CommentairePerso = Pick<TexteEtudie, "id" | "titre" | "auteur" | "source" | "texte" | "prose" | "theatre" | "note" | "consigne">;

export const estPerso = (id: string) => id.startsWith("perso-");
const nouvelId = () => `perso-${Date.now().toString(36)}`;

export const commentairesPerso = (): SujetCC[] => read<CommentairePerso[]>(CC, []).map(t => ({ ...t, pistes: [] }));
export const resumesBruts = () => read<ResumePerso[]>(RS, []);

/** Un résumé de l'élève, sous la forme qu'attend l'atelier : sans corrigé, donc sans idées ni réponses. */
const enExercice = (r: ResumePerso): ExerciceRS => ({
  ...r, note: r.note || undefined, corrige: false, perso: true, paratexte: "", theme: "", these: "", visee: "", enonciation: "", structure: [],
  questions: r.questions.map(q => ({ q, reponse: "" })), idees: [], enchainement: "", resume: "",
  pe: { verbe: r.verbe, consigne: r.production, citation: r.citation, theme: "", these: "", intro: "" }
});
export const resumesPerso = (): ExerciceRS[] => resumesBruts().map(enExercice);

export const useCommentairesPerso = () => { useStored(CC, []); return commentairesPerso(); };
export const useResumesPerso = () => { useStored(RS, []); return resumesPerso(); };

/**
 * Le texte corrigé après coup : le travail déjà fait (indices soulignés, phrases choisies, crayon) est repéré par le rang des mots.
 * On garde ce qui touche le début et la fin restés identiques, décalé s'il le faut ; seul ce qui touche le passage modifié est perdu.
 */
export function decalage(avant: string[], apres: string[]): (i: number) => number | null {
  let d = 0, f = 0;
  while (d < avant.length && d < apres.length && avant[d] === apres[d]) d++;
  while (f < avant.length - d && f < apres.length - d && avant[avant.length - 1 - f] === apres[apres.length - 1 - f]) f++;
  // Même nombre de mots (une faute corrigée) : tout reste en place.
  if (avant.length === apres.length) return i => i;
  return i => i < d ? i : i >= avant.length - f ? i + apres.length - avant.length : null;
}
const motsDe = (t: string) => t.split(/\s+/).filter(Boolean);

interface Passage { d: number; f: number }
function deplacer<T extends Passage>(liste: T[], ou: (i: number) => number | null): T[] {
  return liste.flatMap(s => { const d = ou(s.d), f = ou(s.f); return d == null || f == null ? [] : [{ ...s, d, f }]; });
}

function recalerCrayon(id: string, avant: string, apres: string) {
  const traits = read<Passage[]>(`crayon:${id}`, []);
  if (traits.length) write(`crayon:${id}`, deplacer(traits, decalage(motsDe(avant), motsDe(apres))));
}

function recalerCommentaire(id: string, avant: string, apres: string) {
  type S = Passage & { c: 0 | 1 };
  type A = { soulignes: S[]; groupes: { indices: string[] }[]; ensembles?: { cles: string[] }[]; analyses: Record<string, unknown>; guides?: Record<string, unknown> };
  const a = read<A | null>(`cc-atelier:${id}`, null);
  if (!a) return;
  const ou = decalage(motsDe(avant), motsDe(apres));
  const cle = (s: S) => `${s.d}-${s.f}${s.c ? "-2" : ""}`;
  const noms = new Map<string, string>();
  (a.soulignes ?? []).forEach(s => { const [n] = deplacer([s], ou); if (n) noms.set(cle(s), cle(n)); });
  const suivre = (l: string[]) => l.flatMap(k => noms.get(k) ?? []);
  const renommer = (o?: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o ?? {}).flatMap(([k, v]) => k.startsWith("e:") ? [[k, v]] : noms.has(k) ? [[noms.get(k)!, v]] : []));
  write(`cc-atelier:${id}`, {
    ...a, soulignes: deplacer(a.soulignes ?? [], ou),
    groupes: (a.groupes ?? []).map(g => ({ ...g, indices: suivre(g.indices) })),
    ensembles: (a.ensembles ?? []).map(e => ({ ...e, cles: suivre(e.cles) })),
    analyses: renommer(a.analyses), guides: renommer(a.guides)
  });
}

function recalerResume(id: string, avant: string, apres: string) {
  type A = { choisies: number[]; reformulations: Record<string, string>; connecteurs: Record<string, string> };
  const a = read<A | null>(`rs-atelier:${id}`, null);
  if (!a) return;
  const ou = decalage(phrasesDe(avant).map(p => p.phrase), phrasesDe(apres).map(p => p.phrase));
  const cles = (o: Record<string, string> = {}) => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => { const n = ou(Number(k.slice(1))); return n == null ? [] : [[`p${n}`, v]]; }));
  write(`rs-atelier:${id}`, { ...a, choisies: (a.choisies ?? []).flatMap(i => ou(i) ?? []), reformulations: cles(a.reformulations), connecteurs: cles(a.connecteurs) });
}

export function garderCommentaire(t: Omit<CommentairePerso, "id">, id = nouvelId()): string {
  const liste = read<CommentairePerso[]>(CC, []), avant = liste.find(x => x.id === id);
  if (avant && avant.texte !== t.texte) recalerCommentaire(id, avant.texte, t.texte);
  write(CC, avant ? liste.map(x => x.id === id ? { ...t, id } : x) : [{ ...t, id }, ...liste].slice(0, MAX));
  return id;
}

export function garderResume(r: Omit<ResumePerso, "id" | "mots"> & { mots?: number }, id = nouvelId()): string {
  const liste = resumesBruts(), avant = liste.find(x => x.id === id);
  if (avant && avant.texte !== r.texte) { recalerResume(id, avant.texte, r.texte); recalerCrayon(`rs-atelier-${id}`, avant.texte, r.texte); }
  const net = { ...r, mots: r.mots || compterMots(r.texte), id };
  write(RS, avant ? liste.map(x => x.id === id ? net : x) : [net, ...liste].slice(0, MAX));
  return id;
}

/** Retire le sujet et tout le travail fait dessus. */
export function retirerPerso(type: "cc" | "rs", id: string) {
  const c = type === "cc" ? CC : RS;
  write(c, read<{ id: string }[]>(c, []).filter(x => x.id !== id));
  for (const k of [`${type}-atelier:${id}`, `${type}-atelier-etape:${id}`, ...cles(`crayon:${type}-atelier-${id}`)]) effacer(k);
}

function effacer(k: string) {
  write(k, null);
  try { localStorage.removeItem(`litterae.${k}`); } catch { /* stockage bloqué */ }
}
export { effacer as effacerCle };
