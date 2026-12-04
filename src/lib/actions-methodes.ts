import type { BaseName } from "../components/Icon";
import { METHODES, methodeActive, type Methode } from "./methodes";
import { prochaineAction } from "./suggestions";
import { prochaineActionCC } from "./suggestions-cc";
import { prochaineActionRS } from "./suggestions-rs";
import { read, write } from "./storage";
import { jourLocal } from "./progres";

/**
 * « Ta prochaine action » est UNE seule carte, la même dans toutes les méthodes : chaque jour, une méthode est choisie
 * (un atelier commencé passe avant tout, sinon on tourne d'une méthode à l'autre), et la carte montre son action.
 * L'élève découvre ainsi les autres méthodes sans les chercher. Une nouvelle méthode prête entre dans la rotation toute seule ;
 * tant qu'elle n'a pas sa propre action ici, la carte invite à la découvrir.
 */
export interface ActionMethode { icone: BaseName; titre: string; detail: string; lien: string; cle?: string }

const ACTIONS: Record<string, () => ActionMethode | null> = {
  dissertation: () => prochaineAction(),
  commentaire: prochaineActionCC,
  resume: prochaineActionRS
};

function actionDe(m: Methode): ActionMethode {
  let a: ActionMethode | null = null;
  try { a = ACTIONS[m.id]?.() ?? null; } catch { a = null; }
  return a ?? { icone: "lightbulb", lien: "#/accueil", titre: `Découvre le ${m.nom.toLowerCase()}`, detail: "Une autre méthode, avec la même clé" };
}

const enCours = (a: ActionMethode) => /^Reprends/.test(a.titre);

/** La méthode de la carte pour aujourd'hui, retenue pour la journée. */
function methodeDuJour(pretes: Methode[]): Methode {
  const auj = jourLocal();
  const memo = read<{ jour: string; id: string } | null>("action-methode", null);
  const gardee = pretes.find(m => m.id === memo?.id);
  if (memo?.jour === auj && gardee) return gardee;
  // Un atelier commencé quelque part : on le fait finir.
  const commencee = pretes.find(m => enCours(actionDe(m)));
  // Sinon la méthode suivante ; le tout premier jour, celle que l'élève a choisie.
  const suivante = gardee ? pretes[(pretes.indexOf(gardee) + 1) % pretes.length] : pretes.find(m => m.id === methodeActive());
  const choisie = commencee ?? suivante ?? pretes[0];
  write("action-methode", { jour: auj, id: choisie.id });
  return choisie;
}

export function actionToutesMethodes(): { m: Methode; a: ActionMethode } {
  const pretes = METHODES.filter(m => m.prete);
  const m = methodeDuJour(pretes);
  return { m, a: actionDe(m) };
}
