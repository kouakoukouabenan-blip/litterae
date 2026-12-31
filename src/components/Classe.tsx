import type { RefObject } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { choixAFaire, guideSiJamaisVu } from "../lib/decouverte-methodes";
import { METHODES, useMethode } from "../lib/methodes";
import {
  AVEC_ARTICLE_COURT, CLASSES, choisirClasse, choisirEnClasse, classe, classePlusTard, confirmerRentree, enClasse,
  garderEnClasse, methodeDevinee, methodesDeLaClasse, nomClasse, questionDuMoment, type Classe, type Question
} from "../lib/classe";

/** Se redessine quand la classe ou ce qui se fait en classe change. */
export function useClasse() {
  const [, setN] = useState(0);
  useEffect(() => {
    const fn = () => setN(n => n + 1);
    addEventListener("classe-change", fn);
    return () => removeEventListener("classe-change", fn);
  }, []);
}

/** Boutons pour dire ce qu'on travaille en classe (méthodes de la classe seulement). */
function ChoixEnClasse({ c, onChoisi }: { c: Classe; onChoisi: (id: string) => void }) {
  const devinee = methodeDevinee(c);
  const actuelle = enClasse();
  return (
    <div class="classe-boutons" role="group" aria-label="En classe, vous travaillez sur">
      {methodesDeLaClasse(c).map(m => (
        <button key={m.id} type="button" class="chip" aria-pressed={actuelle === m.id} onClick={() => onChoisi(m.id)}>
          {m.court}{m.id === devinee && actuelle !== m.id ? <span class="classe-devinee"> · en général maintenant</span> : null}
        </button>
      ))}
    </div>
  );
}

/**
 * Petite carte en tête de l'accueil, une question à la fois :
 * la classe (élèves déjà inscrits), le passage en classe supérieure (rentrée), ou le changement de trimestre.
 */
export function CarteClasse() {
  useClasse();
  const [, choisirMethode] = useMethode();
  const [q, setQ] = useState<Question | null>(() => questionDuMoment());
  const [suite, setSuite] = useState<Classe | null>(null);
  useEffect(() => {
    const fn = () => setQ(questionDuMoment());
    addEventListener("classe-change", fn);
    return () => removeEventListener("classe-change", fn);
  }, []);
  // L'élève passe dans la méthode qu'il travaille en classe.
  const travailler = (id: string) => { const premiere = !!suite; choisirEnClasse(id); choisirMethode(id); setSuite(null); if (premiere) guideSiJamaisVu(); };

  // Juste après avoir donné sa classe : ce qu'il travaille en classe en ce moment.
  if (suite && suite !== "autre") return (
    <section class="carte-classe" aria-labelledby="carte-classe-titre">
      <p id="carte-classe-titre" class="carte-classe-titre">En classe, vous travaillez sur quoi en ce moment ?</p>
      <ChoixEnClasse c={suite} onChoisi={travailler} />
    </section>
  );
  // Tout premier lancement : l'écran plein « Tu es en quelle classe ? » pose déjà la question.
  if (!q || choixAFaire()) return null;

  if (q.type === "classe") return (
    <section class="carte-classe" aria-labelledby="carte-classe-titre">
      <p id="carte-classe-titre" class="carte-classe-titre">Tu es en quelle classe ?</p>
      <p class="carte-classe-sous">Litterae mettra en avant ce qui te sert le plus. Tout reste ouvert à tous.</p>
      <div class="classe-boutons">
        {CLASSES.map(x => <button key={x.id} type="button" class="chip" onClick={() => { choisirClasse(x.id); setSuite(x.id); }}>{x.nom}</button>)}
        <button type="button" class="chip" onClick={() => { choisirClasse("autre"); guideSiJamaisVu(); }}>Autre</button>
      </div>
      <p class="carte-classe-liens">
        <button type="button" class="link-btn" onClick={classePlusTard}>Plus tard</button>
      </p>
    </section>
  );

  if (q.type === "rentree") return (
    <section class="carte-classe" aria-labelledby="carte-classe-titre">
      <p id="carte-classe-titre" class="carte-classe-titre">
        {q.suivante === "bac" ? "Nouvelle année : où en es-tu ?" : `Nouvelle année : tu passes en ${nomClasse(q.suivante)} ?`}
      </p>
      <div class="classe-boutons">
        {q.suivante === "bac" ? (
          <>
            <button type="button" class="chip" onClick={() => confirmerRentree("terminale")}>Je refais la Terminale</button>
            <button type="button" class="chip" onClick={() => choisirClasse("autre")}>J'ai eu mon bac</button>
          </>
        ) : (
          <>
            <button type="button" class="chip" onClick={() => confirmerRentree(q.suivante as Classe)}>Oui, en {nomClasse(q.suivante as Classe)}</button>
            <button type="button" class="chip" onClick={() => confirmerRentree(classe()!)}>Je reste en {nomClasse(classe())}</button>
          </>
        )}
      </div>
    </section>
  );

  // Changement de trimestre.
  const ancienne = enClasse();
  return (
    <section class="carte-classe" aria-labelledby="carte-classe-titre">
      <p id="carte-classe-titre" class="carte-classe-titre">En classe, vous êtes passés à {AVEC_ARTICLE_COURT[q.devine]} ?</p>
      <div class="classe-boutons">
        <button type="button" class="chip" onClick={() => travailler(q.devine)}>Oui</button>
        {ancienne && <button type="button" class="chip" onClick={garderEnClasse}>Non, toujours {AVEC_ARTICLE_COURT[ancienne]}</button>}
      </div>
    </section>
  );
}

/** Feuille « Ma classe » : changer de classe et dire ce qui se fait en classe (Mon espace, Mon parcours). */
export function FeuilleClasse({ dialogue }: { dialogue: RefObject<HTMLDialogElement> }) {
  useClasse();
  const [, choisirMethode] = useMethode();
  const c = classe();
  const auLycee = !!c && c !== "autre";
  return (
    <dialog ref={dialogue} class="sheet feuille-classe" aria-labelledby="feuille-classe-titre" onClick={e => { if (e.target === dialogue.current) dialogue.current?.close(); }}>
      <div class="sheet-body">
        <h2 id="feuille-classe-titre" class="section-title">Ma classe</h2>
        <div class="classe-boutons">
          {CLASSES.map(x => <button key={x.id} type="button" class="chip" aria-pressed={c === x.id} onClick={() => choisirClasse(x.id)}>{x.nom}</button>)}
          <button type="button" class="chip" aria-pressed={c === "autre"} onClick={() => choisirClasse("autre")}>Autre</button>
        </div>
        {auLycee && (
          <>
            <p class="feuille-classe-question">En classe, vous travaillez sur :</p>
            <ChoixEnClasse c={c} onChoisi={id => { choisirEnClasse(id); choisirMethode(id); }} />
          </>
        )}
      </div>
      <div class="sheet-foot">
        <button type="button" class="btn btn-primary" onClick={() => dialogue.current?.close()}>C'est bon</button>
      </div>
    </dialog>
  );
}

/** Mon espace : « Ma classe : Première · En classe : le résumé », avec une feuille pour changer. */
export function LigneClasse() {
  useClasse();
  const ref = useRef<HTMLDialogElement>(null);
  const c = classe();
  const ec = enClasse();
  const auLycee = !!c && c !== "autre";
  const detail = !c ? "Pas encore choisie" : !auLycee ? "Autre (collège, université…)" : ec ? `En classe : ${AVEC_ARTICLE_COURT[ec] ?? METHODES.find(m => m.id === ec)?.nom}` : "Dis ce que vous travaillez en classe";
  return (
    <>
      <button type="button" class="row access-row ligne-classe" onClick={() => ref.current?.showModal()}>
        <Icon name="school" size={20} />
        <span class="row-body">
          <span class="row-title">Ma classe{auLycee ? ` : ${nomClasse(c)}` : ""}</span>
          <span class="meta">{detail}</span>
        </span>
        <Icon name="chevron_right" />
      </button>
      <FeuilleClasse dialogue={ref} />
    </>
  );
}
