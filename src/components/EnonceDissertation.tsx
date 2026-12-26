import { Texte } from "./Texte";
import { sujetsPerso } from "../lib/entrainement";
import INTROS from "../data/enonces.json";

const PRESENTATIONS = INTROS as Record<string, string>;

/** « Jean-Paul Sartre, dans *Qu'est-ce que la littérature ?*, affirme : », comme sur la feuille de devoir. */
export function introSujet(num: string, auteur: string): string {
  // Sujet photographié par l'élève : la présentation de sa feuille.
  const deja = PRESENTATIONS[num] ?? (/^m\d+$/.test(num) ? sujetsPerso().find(s => s.num === num)?.intro : undefined);
  if (deja) return deja;
  const nom = auteur.split(" — ")[0].trim();
  if (!nom || /^auteur non précisé$/i.test(nom)) return "Un critique affirme :";
  return `${nom} affirme :`;
}

/** Texte du sujet à partager ou à envoyer, dans l'ordre de la feuille : présentation, citation, consigne. */
export const enonceTexte = (num: string, citation: string, auteur: string, consigne: string) =>
  `${introSujet(num, auteur).replace(/\*/g, "")} « ${citation} »\n${consigne}`;

/** Un sujet de dissertation présenté comme sur la feuille d'examen : la présentation de l'auteur, la citation, puis la consigne. */
export function EnonceDissertation({ num, citation, auteur, consigne, grand = false }: {
  num: string; citation: string; auteur: string; consigne: string; grand?: boolean;
}) {
  return (
    <div class="enonce-diss">
      <p class="enonce-intro"><Texte text={introSujet(num, auteur)} auto={false} /></p>
      <blockquote class={`citation${grand ? " citation-lg" : ""}`}>« <Texte text={citation} /> »</blockquote>
      <p class="enonce-consigne">{consigne}</p>
    </div>
  );
}
