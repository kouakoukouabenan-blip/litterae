import { CarteClasse, useClasse } from "./Classe";
import { ActionParcours, BandeParcours, JaugeSemaine } from "./Parcours";
import { parcours, type Parcours } from "../lib/parcours";
import { licence } from "../lib/licence";
import { actionBacBlanc } from "../lib/bac-blanc";
import { Texte } from "./Texte";
import { useEffect, useMemo } from "preact/hooks";
import { suggestionOuverte, suggestionsVues } from "../lib/interets";
import { noter } from "../lib/stats";
import type { Suggestion } from "../lib/suggestions";

/** Compte, sans rien savoir de l'élève, les suggestions montrées (une fois par jour) et celles qui sont ouvertes. */
function montrees(liste: Suggestion[]) {
  const nouvelles = new Set(suggestionsVues(liste.map(s => s.cle)));
  for (const s of liste) if (s.type && nouvelles.has(s.cle)) noter({ t: "suggestion", ref: `vue:${s.type}` });
}
function ouverte(s: Suggestion) {
  suggestionOuverte(s.cle);
  if (s.type) noter({ t: "suggestion", ref: `clic:${s.type}` });
}
import { prochaineAction } from "../lib/suggestions";
import { actionToutesMethodes } from "../lib/actions-methodes";
import { useMethode } from "../lib/methodes";
import { marquerLue, ouvrirMessages, useAnnonces, type Annonce } from "../lib/annonces";
import { Fil } from "./Fil";
import { PubOuCarte } from "./PubVideo";
import { Icon, type BaseName } from "./Icon";
import { Flamme } from "./Flamme";
import { OBJECTIF_DU_JOUR, recompenseAVoir, recompenseVue, useBilan } from "../lib/progres";

/** « Pour toi » sur l'accueil : le fil du jour (suggestions personnelles et cartes à jouer), sous la série et l'objectif du jour. */
export function Suggestions() {
  const b = useBilan();
  const faites = Math.min(b.faitesAujourdhui, OBJECTIF_DU_JOUR);
  return (
    <section class="pour-toi" aria-labelledby="pour-toi-titre">
      <div class="pour-toi-tete">
        <h2 id="pour-toi-titre" class="pour-toi-titre">Pour toi</h2>
        {/* Série et objectif du jour : le détail est sur « Mes progrès ». */}
        <a class="pour-toi-serie" href="#/progres?vue=progres" aria-label={`Mes progrès : série de ${b.serie} jour${b.serie > 1 ? "s" : ""}, objectif du jour ${faites} sur ${OBJECTIF_DU_JOUR}`}>
          {b.serie > 0 && <span class="serie-badge"><Flamme taille={14} />{b.serie} j</span>}
          <span class="objectif-points" aria-hidden="true">
            {Array.from({ length: OBJECTIF_DU_JOUR }, (_, i) => <span key={i} class={i < faites ? "fait" : ""} />)}
          </span>
          <span class="pour-toi-lien">Mes progrès</span>
          <Icon name="chevron_right" size={18} />
        </a>
      </div>
      <Fil />
    </section>
  );
}

const ICONES_MESSAGE = { promo: "cadeau", message: "notifications", astuce: "lightbulb" } as const;
const NOMS_MESSAGE = { promo: "Promo", message: "Message", astuce: "Astuce" };

/** Message de l'éditeur mis en tête de l'accueil : même carte que « Ta prochaine action », qui appelle l'œil (halo, icône qui sonne) jusqu'à ce que l'élève la touche ou la ferme. */
function MessageEnTete({ a, clic }: { a: Annonce; clic: (id: number) => void }) {
  const lien = a.lien && /^(https:\/\/|#\/)/.test(a.lien) ? a.lien : null;
  return (
    <div class="prochaine-message">
      <a class="prochaine" href={lien ?? "#/accueil"} {...(lien?.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
        onClick={e => { if (lien) { clic(a.id); marquerLue(a.id); } else { e.preventDefault(); ouvrirMessages(a.id); } }}>
        <span class="prochaine-icone" aria-hidden="true"><Icon name={ICONES_MESSAGE[a.type] ?? "notifications"} size={22} /></span>
        <span class="prochaine-texte">
          <span class="prochaine-etiquette"><span class="prochaine-signal" aria-hidden="true" />{NOMS_MESSAGE[a.type] ?? "Message"}</span>
          <span class="prochaine-titre"><Texte text={a.titre} /></span>
          {a.texte && <span class="prochaine-detail prochaine-court"><Texte text={a.texte} /></span>}
          <span class="prochaine-suite">{lien ? a.lienTexte || "Voir" : "Lire le message"}<Icon name="arrow_forward" size={16} /></span>
        </span>
      </a>
      <button type="button" class="prochaine-fermer" onClick={() => marquerLue(a.id)} aria-label="Fermer ce message"><Icon name="close" size={20} /></button>
    </div>
  );
}

/** Commentaire composé : seulement le message mis en avant depuis le tableau de bord, s'il y en a un. */
export function MessageALaUne() {
  const { aLaUne, clic } = useAnnonces();
  return aLaUne ? <MessageEnTete a={aLaUne} clic={clic} /> : null;
}

/** En tête de l'accueil : le message mis en avant depuis le tableau de bord s'il y en a un, sinon la pub vidéo si elle est allumée, sinon « Ta prochaine action ». */
export function ProchaineAction() {
  const { aLaUne, clic } = useAnnonces();
  useClasse();
  const [methode] = useMethode();
  // Le parcours est celui du français ; sans classe connue, la carte reste celle d'avant.
  const p = methode.matiere === "francais" ? parcours() : null;
  return <>
    <CarteClasse />
    {aLaUne ? <>{p && <BandeParcours p={p} seule />}<MessageEnTete a={aLaUne} clic={clic} /></>
      : <PubOuCarte bande={p && <BandeParcours p={p} seule />}>{p ? <CarteParcours p={p} /> : <ActionDuJour />}</PubOuCarte>}
  </>;
}

/** La carte verte : le compte à rebours, l'activité à faire, et où en est la semaine. */
function CarteParcours({ p }: { p: Parcours }) {
  const suivante = p.semaine.taches.find(t => !t.faite);
  // Une récompense à voir passe avant ; la semaine finie, on propose la suite habituelle, en plus.
  return (
    <section class="parcours-carte" aria-label="Mon parcours">
      <BandeParcours p={p} />
      {recompenseAVoir() && !licence() ? <ActionDuJourDissertation /> : suivante ? <ActionParcours a={suivante} /> : <ActionDuJour />}
      <JaugeSemaine p={p} />
    </section>
  );
}

/** Dans les autres méthodes : exactement la même carte que sur l'accueil de la dissertation. */
export function ProchaineActionMethode(_: { action?: unknown }) {
  return <ProchaineAction />;
}

/** « Ta prochaine action » : un seul gros bouton en tête de l'accueil, la chose la plus utile à faire maintenant. */
function ActionDuJour() {
  const bb = useMemo(actionBacBlanc, []);
  const choix = useMemo(actionToutesMethodes, []);
  if (bb) return <ProchaineSimple a={bb} />;
  if (choix.m.id === "dissertation") return <ActionDuJourDissertation nom={choix.m.court} />;
  return <ProchaineSimple a={choix.a} nom={choix.m.court} methode={choix.m.id} />;
}

/** Une prochaine action sans suivi (Bac blanc proposé de temps en temps). */
function ProchaineSimple({ a, nom, methode }: { a: { icone: BaseName; titre: string; detail: string; lien: string }; nom?: string; methode?: string }) {
  const [active, choisir] = useMethode();
  return (
    // L'action d'une autre méthode y fait passer l'élève : en revenant à l'accueil, il la retrouve.
    <a class="prochaine" href={a.lien} onClick={() => { if (methode && methode !== active.id) choisir(methode); }}>
      <span class="prochaine-icone" aria-hidden="true"><Icon name={a.icone} size={22} /></span>
      <span class="prochaine-texte">
        <span class="prochaine-etiquette">Ta prochaine action</span>
        <span class="prochaine-titre"><Texte text={a.titre} /></span>
        <span class="prochaine-detail">{nom && <b class="prochaine-methode">{nom}</b>}<Texte text={a.detail} /></span>
      </span>
      <Icon name="arrow_forward" size={22} />
    </a>
  );
}

function ActionDuJourDissertation({ nom }: { nom?: string }) {
  const [active, choisir] = useMethode();
  const a = useMemo(() => prochaineAction(), []);
  const recompense = a.cle === "recompense";
  useEffect(() => { if (!recompense) montrees([a]); }, []);
  return (
    <a class={`prochaine${recompense ? " prochaine-recompense" : ""}`} href={a.lien} onClick={() => { if (active.id !== "dissertation" && !recompense) choisir("dissertation"); if (recompense) recompenseVue(); else ouverte(a); }}>
      <span class="prochaine-icone" aria-hidden="true">{recompense ? <Flamme taille={22} /> : <Icon name={a.icone} size={22} />}</span>
      <span class="prochaine-texte">
        <span class="prochaine-etiquette">Ta prochaine action</span>
        <span class="prochaine-titre"><Texte text={a.titre} /></span>
        <span class="prochaine-detail">{nom && !recompense && <b class="prochaine-methode">{nom}</b>}<Texte text={a.detail} /></span>
      </span>
      <Icon name="arrow_forward" size={22} />
    </a>
  );
}
