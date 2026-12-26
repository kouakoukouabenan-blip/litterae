import type { BaseName } from "../components/Icon";
import { read } from "./storage";
import { CC_COMPLET } from "../data/cc-donnees";
import { CORRIGES_CC, LECONS_CC, SUJETS_CC } from "../data/commentaire";
import { commentairesPerso } from "./sujets-perso";
import { ETAPES_CC } from "../data/formation-cc";
import { PROGRESSION_CC } from "./formation";

// « Ta prochaine action » du commentaire composé : la chose la plus utile à faire maintenant,
// d'après ce que l'élève a déjà fait sur ce téléphone (leçons lues, corrigés vus, ateliers).

export interface ActionCC { icone: BaseName; titre: string; detail: string; lien: string }

/** L'atelier compte 6 étapes ; la dernière (0 à 5) est la rédaction. */
const DERNIERE_ETAPE_ATELIER = 5;
/** Les leçons de méthode (comprendre, sous-titres, organiser) se lisent avant le premier atelier. */
const LECONS_AVANT_EXERCICES = 3;

const commence = (id: string) => read<unknown>(`cc-atelier:${id}`, null) != null;
const fini = (id: string) => read<number>(`cc-atelier-etape:${id}`, 0) >= DERNIERE_ETAPE_ATELIER;

export function prochaineActionCC(): ActionCC | null {
  // Sans le contenu complet : les étapes gratuites de la formation, puis une leçon au choix.
  if (!CC_COMPLET) {
    const f = PROGRESSION_CC.etat();
    const etape = ETAPES_CC.find(e => e.gratuite && !f.etapes[e.id]?.reussie);
    if (etape) return { icone: "lightbulb", lien: `#/cc/formation/${etape.id}`, titre: etape.num === 1 ? "Commence la formation, étape 1" : `Formation, étape ${etape.num} : ${etape.titre}`, detail: etape.court };
    return { icone: "menu_book", lien: "#/cc/cours", titre: "Lis une leçon du cours", detail: "3 leçons au choix, sans clé" };
  }
  const lues = read<string[]>("cc-lecons-lues", []);
  const suivante = LECONS_CC.find(l => !lues.includes(l.id));
  const lecon = (): ActionCC | null => suivante ? {
    icone: "menu_book", lien: `#/cc/cours/${suivante.id}`,
    titre: lues.length ? `Leçon ${LECONS_CC.indexOf(suivante) + 1} : ${suivante.titre}` : "Commence par la leçon 1",
    detail: lues.length ? suivante.duree : `${suivante.titre} (${suivante.duree})`
  } : null;
  if (!lues.length) return lecon();

  // Un atelier commencé et pas fini passe avant tout.
  const tous = [...CORRIGES_CC, ...SUJETS_CC];
  const enCours = [...commentairesPerso(), ...tous].find(x => commence(x.id) && !fini(x.id));
  if (enCours) return { icone: "edit", lien: `#/cc/atelier/${enCours.id}`, titre: `Reprends l'atelier : ${enCours.titre}`, detail: `${enCours.auteur ? `${enCours.auteur}, ` : ""}étape ${read<number>(`cc-atelier-etape:${enCours.id}`, 0) + 1} sur 6` };
  if (lues.length < LECONS_AVANT_EXERCICES) return lecon();

  // Voir un corrigé, puis s'entraîner, en alternant : un corrigé de plus à chaque atelier fini.
  const vus = read<string[]>("cc-corriges-vus", []);
  const faits = tous.filter(x => fini(x.id));
  const corrige = CORRIGES_CC.find(c => !c.bac && !vus.includes(c.id));
  if (corrige && vus.length <= faits.length) return { icone: "history_edu", lien: `#/cc/corriges/${corrige.id}`, titre: `Lis le corrigé : ${corrige.titre}`, detail: `${corrige.auteur}, expliqué pas à pas` };
  const texte = SUJETS_CC.find(s => !commence(s.id));
  if (texte && faits.length < 3) return { icone: "edit", lien: `#/cc/atelier/${texte.id}`, titre: `Commente « ${texte.titre} »`, detail: `${texte.auteur}, dans l'atelier` };
  // Après trois ateliers : les leçons restantes, puis les sujets du bac.
  const autre = lecon();
  if (autre) return autre;
  const bac = CORRIGES_CC.filter(c => c.bac && !vus.includes(c.id)).sort((a, b) => (b.bac ?? 0) - (a.bac ?? 0))[0];
  if (bac) return { icone: "emoji_events", lien: `#/cc/corriges/${bac.id}`, titre: `Étudie le sujet du bac ${bac.bac}`, detail: `${bac.titre}, ${bac.auteur}` };
  if (texte) return { icone: "edit", lien: `#/cc/atelier/${texte.id}`, titre: `Commente « ${texte.titre} »`, detail: `${texte.auteur}, dans l'atelier` };
  return { icone: "style", lien: "#/cc/figures", titre: "Révise les figures de style", detail: "Reconnaître une figure et dire son effet" };
}
