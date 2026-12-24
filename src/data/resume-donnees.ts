import { PARTIES_RS, type DonneesRS, type ExerciceRS, type LeconRS } from "./resume-types";
import apercu from "./resume-apercu.json";
import { licence } from "../lib/licence";
import { contenuLibre } from "../lib/libre";

// Le contenu du résumé de texte arrive du serveur avec la clé d'accès (contenu payant), comme le commentaire composé.
// Sans clé, le site n'a que l'aperçu : les titres des leçons et des exercices, pour afficher les listes avec un cadenas.
// La page Outils (calculateur de mots et aide-mémoire) reste ouverte à tous.
// Les titres changés ou ajoutés depuis le tableau de bord arrivent avec le contenu libre, rangés comme le fait le serveur :
// une leçon à la fin de sa partie, un texte parmi ceux de même longueur.
function apercuAJour(): DonneesRS {
  const a = apercu as unknown as DonneesRS, maj = contenuLibre()?.resume;
  if (!maj) return a;
  const fusion = <T extends { id: string }>(liste: T[], changes: T[], apres: (x: T, nouveau: T) => boolean) => {
    const out = liste.map(x => changes.find(c => c.id === x.id) ?? x);
    for (const c of changes) {
      if (liste.some(x => x.id === c.id)) continue;
      const i = out.findIndex(x => apres(x, c));
      out.splice(i < 0 ? out.length : i, 0, c);
    }
    return out;
  };
  const rang = (l: LeconRS) => PARTIES_RS.findIndex(p => p.id === l.partie);
  return { ...a, lecons: fusion(a.lecons, maj.lecons, (x, n) => rang(x) > rang(n)), exercices: fusion(a.exercices, maj.exercices, (x, n) => x.mots > n.mots) };
}
export const RS: DonneesRS = licence()?.contenu.resume ?? apercuAJour();

/** Le résumé de texte complet est sur l'appareil (clé activée et contenu reçu). */
export const RS_COMPLET = !!licence()?.contenu.resume;

export const LECONS_RS = RS.lecons;
export const QUIZ_RS = RS.quiz;
export const EXERCICES_RS = RS.exercices;
export const exerciceRS = (id: string): ExerciceRS | undefined => EXERCICES_RS.find(e => e.id === id);
