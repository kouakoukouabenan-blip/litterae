import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { Texte } from "./Texte";
import { FAMILLES } from "../data/figures";
import { FAMILLES_FIGURES, FAMILLES_GRAMMAIRE, FAMILLES_RYTHME, PISTES_LEXIQUE, outilDe, type FamilleOutils } from "../data/outils-analyse";
import { assembler, conseils, deNotion, motsDuChamp, motsAbsents, reperes } from "../lib/analyse-indice";

// Guide d'analyse d'un indice, dans l'ordre de la leçon : figure de style ? sinon champ lexical ?
// sinon grammaire ? sinon ponctuation et rythme. L'élève choisit l'outil, vérifie, dit ce qu'il révèle,
// puis relit la phrase assemblée. Rien n'est analysé à sa place.
// Langage : des mots de tous les jours, une seule demande à la fois ; le nom savant vient après, pour l'apprendre.

type Vue = "figure" | "lexique" | "grammaire" | "rythme" | "outil" | "sens" | "phrase";
export interface EtatGuide { vue: Vue; outil: string; mots: string; notion: string; effets: string[]; sens: string; phrase: string }
export const GUIDE_VIDE: EtatGuide = { vue: "figure", outil: "", mots: "", notion: "", effets: [], sens: "", phrase: "" };
export interface Analyse { a: string; i: string; p?: string }

/** Pour l'élève, trois moments seulement, quel que soit l'outil trouvé. */
const PAS = ["Ce que je vois", "Ce que ça dit", "Ma phrase"];

/** Définition et exemple d'un outil : ceux du cours pour les figures de style. */
function detail(id: string) {
  const o = outilDe(id);
  if (!o) return null;
  const f = FAMILLES.flatMap(x => x.figures).find(x => x.nom === o.nom);
  return { ...o, definition: o.definition ?? f?.definition ?? "", exemple: o.exemple ?? f?.exemples[0] ?? "" };
}

function Familles({ familles, choisir }: { familles: FamilleOutils[]; choisir: (id: string) => void }) {
  const [ouverte, setOuverte] = useState("");
  return (
    <ul class="guide-familles">
      {familles.map(f => (
        <li key={f.id}>
          <button type="button" class="guide-famille" aria-expanded={ouverte === f.id} onClick={() => setOuverte(ouverte === f.id ? "" : f.id)}>
            <span><strong>{f.question}</strong><span class="meta">{f.aide}</span></span>
            <Icon name={ouverte === f.id ? "expand_less" : "expand_more"} size={20} />
          </button>
          {ouverte === f.id && <div class="guide-outils" role="group" aria-label={f.question}>
            {f.outils.map(o => <button key={o.id} type="button" class="guide-outil" onClick={() => choisir(o.id)}><strong>{o.nom}</strong><span class="meta">{o.bref ?? o.definition}</span></button>)}
          </div>}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  etat: EtatGuide;
  /** La citation telle qu'elle est affichée, avec ses vers. */
  citation: string;
  /** La citation avec sa ponctuation, pour les questions de départ. */
  brut: string;
  /** Tout le texte étudié, pour vérifier les mots d'un champ lexical. */
  texte: string;
  vers: boolean;
  centre: string;
  changer: (e: EtatGuide) => void;
  fermer: () => void;
  valider: (a: Analyse) => void;
}

export function GuideIndice({ etat, citation, brut, texte, vers, centre, changer, fermer, valider }: Props) {
  const haut = useRef<HTMLDivElement>(null);
  const avant = useRef(etat.vue);
  const [remarque, setRemarque] = useState("");
  const [averti, setAverti] = useState<string[]>([]);
  useEffect(() => {
    if (avant.current === etat.vue) return;
    avant.current = etat.vue;
    (haut.current?.closest(".cc-fiche") ?? haut.current)?.scrollIntoView({ block: "start" });
  }, [etat.vue]);

  const lexique = etat.outil === "lexique";
  const o = lexique ? null : detail(etat.outil);
  const aller = (p: Partial<EtatGuide>) => { setRemarque(""); setAverti([]); changer({ ...etat, ...p }); };
  const prendre = (id: string) => aller({ outil: id, vue: "outil", effets: id === etat.outil ? etat.effets : [] });
  const origine = (): Vue => FAMILLES_FIGURES.some(f => f.outils.some(x => x.id === etat.outil)) ? "figure"
    : FAMILLES_GRAMMAIRE.some(f => f.outils.some(x => x.id === etat.outil)) ? "grammaire" : "rythme";
  const ordre = etat.vue === "phrase" ? 2 : etat.vue === "sens" ? 1 : 0;
  const mots = motsDuChamp(etat.mots);
  const absents = motsAbsents(mots, texte);
  const questions = etat.vue === "figure" || etat.vue === "grammaire" ? reperes(brut, etat.vue) : [];

  const Retour = ({ vers: v }: { vers: Vue }) =>
    <button type="button" class="btn cc-btn-discret" onClick={() => aller({ vue: v })}><Icon name="arrow_back" size={18} />Retour</button>;

  return (
    <div class="guide-indice" ref={haut}>
      <div class="guide-tete">
        <ol class="guide-pas" aria-label="Où j'en suis">
          {PAS.map((nom, k) => <li key={nom} class={k === ordre ? "actif" : k < ordre ? "passe" : ""} aria-current={k === ordre ? "step" : undefined}>{k + 1}. {nom}</li>)}
        </ol>
        <button type="button" class="icon-btn" aria-label="Fermer les questions" onClick={fermer}><Icon name="close" size={20} /></button>
      </div>

      {questions.length > 0 && <ul class="guide-reperes">{questions.map(q => <li key={q}><Icon name="search" size={16} /><span>{q}</span></li>)}</ul>}

      {etat.vue === "figure" && <>
        <h4 class="guide-question">Que fait l'auteur dans cet indice ?</h4>
        <p class="meta">Touche la ligne qui convient.</p>
        <Familles familles={FAMILLES_FIGURES} choisir={prendre} />
        <button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "lexique" })}>Je ne vois rien de tout ça</button>
      </>}

      {etat.vue === "lexique" && <>
        <h4 class="guide-question">D'autres mots du texte parlent-ils de la même chose ?</h4>
        <p class="meta">Exemple : « larmes », « deuil », « pleurer » parlent tous de la tristesse. C'est un champ lexical.</p>
        <details class="at-plie guide-texte-lu"><summary>Relire le texte<Icon name="expand_more" size={16} /></summary><p>{texte}</p></details>
        <label class="cc-champ">
          <span class="cc-champ-label">Écris au moins 3 mots du texte</span>
          <span class="meta">Mets une virgule entre les mots.</span>
          <textarea class="textarea" rows={2} value={etat.mots} onInput={e => changer({ ...etat, mots: (e.target as HTMLTextAreaElement).value })} />
        </label>
        {absents.length > 0 && <p class="notice notice-court" role="status">Je ne trouve pas {absents.map(m => `« ${m} »`).join(", ")} dans le texte. Vérifie comment il s'écrit, ou choisis un autre mot.</p>}
        {(mots.length >= 3 || !!etat.notion) && <label class="cc-champ">
          <span class="cc-champ-label">De quoi parlent-ils tous ?</span>
          <input class="textarea cc-input" value={etat.notion} placeholder="la tristesse, la guerre, l'école…" onInput={e => changer({ ...etat, notion: (e.target as HTMLInputElement).value })} />
        </label>}
        <button type="button" class="btn btn-primary" disabled={mots.length < 3 || !etat.notion.trim()} onClick={() => aller({ outil: "lexique", vue: "sens", effets: lexique ? etat.effets : [] })}>
          {mots.length < 3 ? `Encore ${3 - mots.length} mot${mots.length < 2 ? "s" : ""}` : !etat.notion.trim() ? "Dis de quoi ils parlent" : "Continuer"}
        </button>
        <div class="guide-nav"><Retour vers="figure" /><button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "grammaire" })}>Je n'en trouve pas 3</button></div>
      </>}

      {etat.vue === "grammaire" && <>
        <h4 class="guide-question">Comment est la phrase ?</h4>
        <p class="meta">Regarde toute la phrase où se trouve ton indice. Touche ce que tu remarques le plus.</p>
        <Familles familles={FAMILLES_GRAMMAIRE} choisir={prendre} />
        <div class="guide-nav"><Retour vers="lexique" /><button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "rythme" })}>Je ne remarque rien</button></div>
      </>}

      {etat.vue === "rythme" && <>
        <h4 class="guide-question">{vers ? "Regarde les signes et la coupe du vers." : "Regarde les signes autour de ton indice."}</h4>
        <Familles familles={FAMILLES_RYTHME.filter(f => vers || !f.versSeulement)} choisir={prendre} />
        <p class="meta">Toujours rien ? Touche « Retour » et choisis le temps du verbe : cela marche presque toujours.</p>
        <Retour vers="grammaire" />
      </>}

      {etat.vue === "outil" && o && <>
        <h4 class="guide-question">{o.nom} : vérifions</h4>
        <p><Texte text={o.bref ?? o.definition} /></p>
        {o.exemple && <p class="guide-exemple"><strong>Exemple :</strong> <Texte text={o.exemple} /></p>}
        <p class="guide-verif">{o.verif ? o.verif.q : "Est-ce bien ce que tu vois dans ton indice ?"}</p>
        {remarque ? <>
          <p class="notice notice-court" role="status">{remarque}</p>
          {o.verif?.vers && <button type="button" class="btn btn-primary" onClick={() => prendre(o.verif!.vers!)}>Voir {outilDe(o.verif.vers)!.nom.replace(/^L/, "l")}</button>}
          <div class="guide-nav"><Retour vers={origine()} /><button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "sens" })}>Garder mon choix</button></div>
        </> : <>
          <div class="guide-ouinon">
            {(["oui", "non"] as const).map(r => <button key={r} type="button" class="btn btn-secondary" onClick={() => {
              if (r === (o.verif?.bonne ?? "oui")) aller({ vue: "sens" });
              else if (o.verif) setRemarque(o.verif.sinon);
              else aller({ vue: origine() });
            }}>{r === "oui" ? "Oui" : "Non"}</button>)}
          </div>
          <Retour vers={origine()} />
        </>}
      </>}

      {etat.vue === "sens" && (() => {
        const pistes = lexique ? PISTES_LEXIQUE : o?.pistes ?? [];
        const voir = () => {
          const c = conseils(etat.sens, brut);
          if (c.length && !averti.length) { setAverti(c); return; }
          aller({ vue: "phrase", phrase: assembler({ nom: o?.nom ?? "", citation, mots: lexique ? mots : [], notion: etat.notion, effets: etat.effets, sens: etat.sens }) });
        };
        return <>
          <h4 class="guide-question">Qu'est-ce que l'auteur veut faire sentir ?</h4>
          <p class="meta">Tu as trouvé : {lexique ? `le champ lexical ${deNotion(etat.notion)}` : o?.nom.replace(/^L/, "l")}. Choisis un ou deux mots qui vont avec le texte.</p>
          <div class="guide-choix" role="group" aria-label="Réponses possibles">
            {pistes.map(p => { const pris = etat.effets.includes(p); return (
              <button key={p} type="button" class="chip" aria-pressed={pris} onClick={() => changer({ ...etat, effets: pris ? etat.effets.filter(x => x !== p) : [...etat.effets, p].slice(-2) })}>{p}</button>
            ); })}
          </div>
          {(etat.effets.length > 0 || !!etat.sens) && <label class="cc-champ">
            <span class="cc-champ-label">Termine la phrase : « Cela montre que… »</span>
            <span class="meta">Dis de qui on parle et ce qui lui arrive. Pense à ton centre d'intérêt : {centre}.</span>
            <textarea class="textarea" rows={3} value={etat.sens} placeholder="Exemple : cet homme a perdu tout espoir" onInput={e => { setAverti([]); changer({ ...etat, sens: (e.target as HTMLTextAreaElement).value }); }} />
          </label>}
          {averti.length > 0 && <div class="notice notice-court" role="status">{averti.map(c => <p key={c}>{c}</p>)}</div>}
          <button type="button" class="btn btn-primary" disabled={!etat.effets.length || !etat.sens.trim()} onClick={voir}>{!etat.effets.length ? "Choisis d'abord un mot" : !etat.sens.trim() ? "Termine la phrase" : averti.length ? "Continuer quand même" : "Voir ma phrase"}</button>
          <Retour vers={lexique ? "lexique" : "outil"} />
        </>;
      })()}

      {etat.vue === "phrase" && <>
        <h4 class="guide-question">Voici ta phrase</h4>
        <p class="meta">Relis-la. Tu peux changer ce que tu veux. Elle te servira pour rédiger.</p>
        <label class="cc-champ"><span class="sr-only">Ta phrase</span>
          <textarea class="textarea" rows={6} value={etat.phrase} onInput={e => changer({ ...etat, phrase: (e.target as HTMLTextAreaElement).value })} />
        </label>
        <button type="button" class="btn btn-primary" disabled={!etat.phrase.trim()} onClick={() => valider({
          a: lexique ? `Champ lexical (${etat.notion.trim()}) : ${mots.join(", ")}` : (o?.nom ?? "").replace(/^(La |Le |L')/, "").replace(/^./, c => c.toUpperCase()),
          i: `${etat.effets.join(", ")} : ${etat.sens.trim()}`, p: etat.phrase.trim()
        })}><Icon name="check" size={20} />Garder cette phrase</button>
        <Retour vers="sens" />
      </>}
    </div>
  );
}
