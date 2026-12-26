import type { BaseName } from "../components/Icon";
import { read } from "./storage";
import { jourLocal } from "./progres";
import { EXERCICES_RS, LECONS_RS, RS_COMPLET } from "../data/resume-donnees";
import { resumesPerso } from "./sujets-perso";
import { progressionAtelier } from "../screens/ResumeExercices";
import type { ExerciceRS } from "../data/resume-types";

// « Ta prochaine action » du résumé de texte : la chose la plus utile à faire maintenant,
// d'après ce que l'élève a déjà fait sur ce téléphone (leçons lues, corrigés vus, ateliers).

export interface ActionRS { icone: BaseName; titre: string; detail: string; lien: string }

/** Les leçons de la première partie (comprendre le texte) se lisent avant tout exercice. */
const LECONS_AVANT_EXERCICES = 4;

const motsDe = (e: ExerciceRS) => `${e.mots} mots, au ${e.fraction === 3 ? "tiers" : "quart"}`;

export function prochaineActionRS(): ActionRS | null {
  const lues = read<string[]>("rs-lecons-lues", []);
  const pretes = LECONS_RS.filter(l => l.blocs.length || !RS_COMPLET);
  const suivante = pretes.find(l => !lues.includes(l.id));
  const lecon = (detail?: string): ActionRS | null => suivante ? {
    icone: "menu_book", lien: `#/rs/cours/${suivante.id}`,
    titre: lues.length ? `Leçon ${LECONS_RS.indexOf(suivante) + 1} : ${suivante.titre}` : "Commence par la leçon 1",
    detail: detail ?? (lues.length ? suivante.duree : `${suivante.titre} (${suivante.duree})`)
  } : null;
  if (!lues.length || !RS_COMPLET) return lecon();

  // Un atelier commencé et pas fini passe avant tout.
  const enCours = [...resumesPerso(), ...EXERCICES_RS].map(e => ({ e, p: progressionAtelier(e) })).filter(x => x.p > 0 && x.p < 100);
  if (enCours.length) {
    const { e, p } = enCours.sort((x, y) => y.p - x.p)[0];
    return { icone: "edit", lien: `#/rs/atelier/${e.id}`, titre: `Reprends l'atelier : ${e.titre}`, detail: `Tu en es à ${p} %` };
  }
  if (lues.length < LECONS_AVANT_EXERCICES) return lecon();

  const vus = read<string[]>("rs-corriges-vus", []);
  const faits = EXERCICES_RS.filter(e => progressionAtelier(e) === 100);
  const courts = (liste: ExerciceRS[]) => [...liste].sort((a, b) => Number(b.niveau === "debut") - Number(a.niveau === "debut") || a.mots - b.mots);
  // Voir d'abord un corrigé, puis s'entraîner, en alternant : un corrigé de plus à chaque atelier fini.
  const corrige = courts(EXERCICES_RS.filter(e => e.corrige && !e.bac && !vus.includes(e.id)))[0];
  if (corrige && vus.length <= faits.length) return { icone: "history_edu", lien: `#/rs/corrige/${corrige.id}`, titre: `Lis le corrigé : ${corrige.titre}`, detail: `Tout le sujet pas à pas, ${motsDe(corrige)}` };
  const texte = courts(EXERCICES_RS.filter(e => !e.corrige && progressionAtelier(e) === 0))[0];
  if (texte && faits.length < 3) return { icone: "edit", lien: `#/rs/atelier/${texte.id}`, titre: `Résume « ${texte.titre} »`, detail: `Dans l'atelier, ${motsDe(texte)}` };
  // Après trois ateliers : les leçons restantes, puis les sujets du bac.
  const autre = lecon();
  if (autre) return autre;
  const bac = EXERCICES_RS.filter(e => e.bac && progressionAtelier(e) === 0).sort((a, b) => (b.bac ?? 0) - (a.bac ?? 0))[0];
  if (bac) return { icone: "emoji_events", lien: vus.includes(bac.id) ? `#/rs/atelier/${bac.id}` : `#/rs/corrige/${bac.id}`, titre: `Traite le sujet du bac ${bac.bac}`, detail: `${bac.titre}, ${bac.auteur}` };
  if (texte) return { icone: "edit", lien: `#/rs/atelier/${texte.id}`, titre: `Résume « ${texte.titre} »`, detail: `Dans l'atelier, ${motsDe(texte)}` };
  return read<{ jour?: string }>("rs-texte-du-jour", {}).jour === jourLocal() ? null
    : { icone: "fact_check", lien: "#/accueil", titre: "Fais le texte du jour", detail: "Trois petits défis, plus bas sur cette page" };
}
