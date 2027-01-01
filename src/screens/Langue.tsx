import { useEffect, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { Icon } from "../components/Icon";
import { Texte } from "../components/Texte";
import { useStored } from "../lib/storage";
import { NotFound } from "./NotFound";
import { OuvertureLecon } from "./Lecon";
import { limiteLecons, ouvrirLeconMethode, useLeconsMethode } from "../lib/lecons-methode";
import type { EchecLecon } from "../lib/lecons-libres";
import { LANGUE, LANGUE_COMPLET } from "../data/langue-donnees";
import type { BlocCC } from "../data/cc-types";
import { extrait } from "../components/Partager";
import { LockPanel } from "../components/LockPanel";
import { AchatLien } from "../components/Achat";
import { BlocLeconCC, Cadenas } from "./Commentaire";
import { QuizRS } from "./Resume";
import { rechargerContenu, licence } from "../lib/licence";

/**
 * Cours de langue (Boîte à outils › Langue) : connecteurs, énonciation, versification, focalisation…
 * Les mêmes pour toutes les méthodes et toutes les classes ; un plus, jamais mis en avant sur l'accueil.
 * Figures de style et genres/tonalités restent dans le Commentaire composé : la liste y renvoie.
 * Adresses : #/outils?vue=langue (liste), #/langue/<id> (leçon).
 */
const CONTENU_LANGUE = "Avec ta clé d'accès, tous les cours de langue s'ouvrent, avec leurs quiz. La même clé ouvre aussi la Dissertation, le Commentaire composé et le Résumé de texte.";
const LUES = "langue-lecons-lues";

/** Liste des cours, affichée dans la Boîte à outils. */
export function ListeLangue() {
  const [lues] = useStored<string[]>(LUES, []);
  const acces = useLeconsMethode("lg", LANGUE_COMPLET);
  return (
    <section class="langue" aria-label="Perfectionnement de la langue">
      <p class="lede"><strong>Perfectionnement de la langue.</strong> Des notions utiles dans toutes les méthodes, de la Seconde à la Terminale.</p>
      {acces.libre && (
        <p class="quota cc-quota">
          <span class="muted quota-texte">{acces.restantes ? `${acces.restantes} cours gratuit${acces.restantes > 1 ? "s" : ""} au choix` : "Cours gratuits lus"}</span>
          <AchatLien label="Tout débloquer" />
        </p>
      )}
      {LANGUE.parties.map(partie => {
        const lecons = LANGUE.lecons.filter(l => l.partie === partie.id);
        if (!lecons.length) return null;
        return (
          <section key={partie.id} class="langue-partie">
            <h2 class="sub-title">{partie.titre}</h2>
            <ul class="list">
              {lecons.map(l => {
                const lue = lues.includes(l.id);
                return (
                  <li key={l.id}>
                    <a class="row" href={`#/langue/${l.id}`}>
                      <span class="row-body"><span class="row-title"><Texte text={l.titre} /></span><span class="meta">{l.duree}{lue ? " · lu" : ""}</span></span>
                      {acces.peutLire(l.id) || !acces.libre ? <Icon name="chevron_right" /> : <Cadenas />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <section class="langue-partie">
        <h2 class="sub-title">Dans le Commentaire composé</h2>
        <ul class="list">
          <li><a class="row" href="#/cc/figures"><span class="row-body"><span class="row-title">Les figures de style</span><span class="meta">Avec leurs exercices</span></span><Icon name="chevron_right" /></a></li>
          <li><a class="row" href="#/cc/genres"><span class="row-body"><span class="row-title">Les genres et les tonalités</span><span class="meta">Roman, théâtre, poésie, tonalités</span></span><Icon name="chevron_right" /></a></li>
        </ul>
      </section>
    </section>
  );
}

/** Clé activée, mais le contenu reçu date d'avant les cours de langue : on le fait venir. */
function RecevoirLangue() {
  const [etat, setEtat] = useState<"" | "charge" | "echec">("");
  const recevoir = () => { setEtat("charge"); rechargerContenu().then(ok => { if (ok) location.reload(); else setEtat("echec"); }); };
  return (
    <div class="notice" role="status">
      <p>Les cours de langue sont nouveaux : ton téléphone doit les recevoir une fois.</p>
      <button type="button" class="btn btn-primary align-start" disabled={etat === "charge"} onClick={recevoir}>{etat === "charge" ? "Réception…" : "Recevoir les cours de langue"}</button>
      {etat === "echec" && <p class="small muted">Vérifie ta connexion, puis réessaie.</p>}
    </div>
  );
}

export function LeconLangueScreen({ id }: { id: string }) {
  const i = LANGUE.lecons.findIndex(l => l.id === id);
  const [lues, setLues] = useStored<string[]>(LUES, []);
  const acces = useLeconsMethode("lg", LANGUE_COMPLET);
  const ouverte = acces.ouverte(id);
  const aOuvrir = i > -1 && acces.libre && !ouverte && acces.peutLire(id);
  const [echec, setEchec] = useState<EchecLecon | null>(null);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    if (!aOuvrir) return;
    let actif = true;
    setEchec(null);
    ouvrirLeconMethode("lg", id).then(r => { if (actif && typeof r === "string") setEchec(r); });
    return () => { actif = false; };
  }, [id, aOuvrir, essai]);
  if (i < 0) return <NotFound what="Ce cours n'existe pas." back="#/outils?vue=langue" />;
  const base = LANGUE.lecons[i], prev = LANGUE.lecons[i - 1], next = LANGUE.lecons[i + 1];
  const blocs = (ouverte ? ouverte.blocs : base.blocs) as BlocCC[];
  const quiz = ouverte ? ouverte.quiz : LANGUE.quiz[id];
  const lisible = LANGUE_COMPLET || !!ouverte;
  if (lisible && blocs.length && !lues.includes(id)) setTimeout(() => setLues([...lues, id]));
  const partie = LANGUE.parties.find(p => p.id === base.partie)?.titre;
  return (
    <Page title="Perfectionnement de la langue" back="#/outils?vue=langue" partage={{
      type: "lecon", cle: `lg:${id}`, titre: base.titre, chemin: `#/langue/${id}`,
      texte: [`Perfectionnement de la langue : « ${base.titre} »${base.duree ? ` (${base.duree} de lecture)` : ""}.`,
        lisible && extrait((blocs.find(b => "p" in b) as { p: string } | undefined)?.p),
        "À lire sur Litterae :"].filter(Boolean).join("\n\n")
    }}>
      <article class="reading">
        <header class="page-header">
          <p class="eyebrow">Perfectionnement de la langue{partie ? ` · ${partie}` : ""}{base.duree ? ` · ${base.duree}` : ""}</p>
          <h1 class="page-title"><Texte text={base.titre} /></h1>
          {ouverte && <p class="small muted fiche-quota">Cours gratuit. <AchatLien label="Tout débloquer" /></p>}
        </header>
        {aOuvrir && echec !== "limite" ? <OuvertureLecon echec={echec} reessayer={() => setEssai(essai + 1)} />
          : !lisible ? (acces.libre ? <LockPanel reason={`Tu as lu tes ${limiteLecons("lg")} cours de langue gratuits.`} contenu={CONTENU_LANGUE} /> : licence() ? <RecevoirLangue /> : null)
          : blocs.length ? <div class="prose">{blocs.map((b, k) => <BlocLeconCC key={k} b={b} />)}</div>
          : <p class="lede">Ce cours arrive bientôt.</p>}
        {lisible && quiz && quiz.length > 0 && <QuizRS key={id} id={id} questions={quiz} groupe="langue" melanger />}
        <nav class="pager" aria-label="Cours de langue">
          {prev ? <a class="pager-link" href={`#/langue/${prev.id}`}><span class="meta">Précédent</span><Texte text={prev.titre} /></a> : <span />}
          {next ? <a class="pager-link pager-next" href={`#/langue/${next.id}`}><span class="meta">Suivant</span><Texte text={next.titre} /></a> : <span />}
        </nav>
      </article>
    </Page>
  );
}
