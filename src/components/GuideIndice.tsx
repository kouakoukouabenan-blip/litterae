import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { Texte } from "./Texte";
import { FAMILLES } from "../data/figures";
import { FAMILLES_FIGURES, FAMILLES_GRAMMAIRE, FAMILLES_RYTHME, PISTES_LEXIQUE, outilDe, type FamilleOutils } from "../data/outils-analyse";
import { assembler, conseils, motsDuChamp, motsAbsents, reperes } from "../lib/analyse-indice";

// Guide d'analyse d'un indice, dans l'ordre de la leçon : figure de style ? sinon champ lexical ?
// sinon grammaire ? sinon ponctuation et rythme. L'élève choisit l'outil, vérifie, dit ce qu'il révèle,
// puis relit la phrase assemblée. Rien n'est analysé à sa place.

type Vue = "figure" | "lexique" | "grammaire" | "rythme" | "outil" | "sens" | "phrase";
export interface EtatGuide { vue: Vue; outil: string; mots: string; notion: string; effets: string[]; sens: string; phrase: string }
export const GUIDE_VIDE: EtatGuide = { vue: "figure", outil: "", mots: "", notion: "", effets: [], sens: "", phrase: "" };
export interface Analyse { a: string; i: string; p?: string }

const PAS: [Vue, string][] = [["figure", "Figure"], ["lexique", "Mots"], ["grammaire", "Grammaire"], ["rythme", "Ponctuation"], ["sens", "Sens"], ["phrase", "Phrase"]];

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
          {ouverte === f.id && <div class="guide-choix" role="group" aria-label={f.question}>
            {f.outils.map(o => <button key={o.id} type="button" class="chip" onClick={() => choisir(o.id)}>{o.nom}</button>)}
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
  const pas = etat.vue === "outil" ? origine() : etat.vue;
  const ordre = PAS.findIndex(([v]) => v === pas);
  const mots = motsDuChamp(etat.mots);
  const absents = motsAbsents(mots, texte);
  const questions = etat.vue === "figure" || etat.vue === "grammaire" ? reperes(brut, etat.vue) : [];

  const Retour = ({ vers: v }: { vers: Vue }) =>
    <button type="button" class="btn cc-btn-discret" onClick={() => aller({ vue: v })}><Icon name="arrow_back" size={18} />Retour</button>;

  return (
    <div class="guide-indice" ref={haut}>
      <div class="guide-tete">
        <ol class="guide-pas" aria-label="Étapes du guide">
          {PAS.map(([v, nom], k) => <li key={v} class={k === ordre ? "actif" : k < ordre ? "passe" : ""} aria-current={k === ordre ? "step" : undefined}><span class="sr-only">{nom}</span></li>)}
        </ol>
        <button type="button" class="icon-btn" aria-label="Fermer le guide" onClick={fermer}><Icon name="close" size={20} /></button>
      </div>

      {questions.length > 0 && <ul class="guide-reperes">{questions.map(q => <li key={q}><Icon name="search" size={16} /><span>{q}</span></li>)}</ul>}

      {etat.vue === "figure" && <>
        <h4 class="guide-question">Vois-tu une figure de style ?</h4>
        <p class="meta">Est-ce que l'auteur dit les choses d'une façon qui sort de l'ordinaire ? Touche ce que tu remarques.</p>
        <Familles familles={FAMILLES_FIGURES} choisir={prendre} />
        <button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "lexique" })}>Non, rien de tout cela</button>
      </>}

      {etat.vue === "lexique" && <>
        <h4 class="guide-question">Fait-il partie d'un champ lexical ?</h4>
        <p class="meta">Cherche dans le texte d'autres mots qui font penser à la même chose. Il en faut au moins trois.</p>
        <label class="cc-champ">
          <span class="cc-champ-label">Les mots du texte</span>
          <span class="meta">Sépare-les par des virgules.</span>
          <textarea class="textarea" rows={2} value={etat.mots} onInput={e => changer({ ...etat, mots: (e.target as HTMLTextAreaElement).value })} />
        </label>
        {absents.length > 0 && <p class="notice notice-court" role="status">Je ne trouve pas {absents.map(m => `« ${m} »`).join(", ")} dans le texte. Vérifie l'orthographe, ou prends un autre mot.</p>}
        <label class="cc-champ">
          <span class="cc-champ-label">Ils font tous penser à…</span>
          <input class="textarea cc-input" value={etat.notion} placeholder="la tristesse, la guerre, l'école…" onInput={e => changer({ ...etat, notion: (e.target as HTMLInputElement).value })} />
        </label>
        <button type="button" class="btn btn-primary" disabled={mots.length < 3 || !etat.notion.trim()} onClick={() => aller({ outil: "lexique", vue: "sens", effets: lexique ? etat.effets : [] })}>
          {mots.length < 3 ? `Encore ${3 - mots.length} mot${mots.length < 2 ? "s" : ""}` : !etat.notion.trim() ? "Dis à quoi ils font penser" : "Continuer"}
        </button>
        <div class="guide-nav"><Retour vers="figure" /><button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "grammaire" })}>Pas de champ lexical</button></div>
      </>}

      {etat.vue === "grammaire" && <>
        <h4 class="guide-question">Que dit la grammaire ?</h4>
        <p class="meta">Toute phrase a un type, une forme et un verbe. Choisis ce qui te frappe le plus.</p>
        <Familles familles={FAMILLES_GRAMMAIRE} choisir={prendre} />
        <div class="guide-nav"><Retour vers="lexique" /><button type="button" class="btn btn-secondary" onClick={() => aller({ vue: "rythme" })}>Rien ne me frappe</button></div>
      </>}

      {etat.vue === "rythme" && <>
        <h4 class="guide-question">{vers ? "Que disent la ponctuation et le rythme ?" : "Que dit la ponctuation ?"}</h4>
        <Familles familles={FAMILLES_RYTHME.filter(f => vers || !f.versSeulement)} choisir={prendre} />
        <p class="meta">Toujours rien ? Reviens à la grammaire et prends le temps du verbe : il y a toujours quelque chose à en dire.</p>
        <Retour vers="grammaire" />
      </>}

      {etat.vue === "outil" && o && <>
        <h4 class="guide-question">{o.nom}</h4>
        <p><Texte text={o.definition} /></p>
        {o.exemple && <p class="guide-exemple"><strong>Exemple :</strong> <Texte text={o.exemple} /></p>}
        <p class="guide-verif">{o.verif ? o.verif.q : "Retrouves-tu cela dans ta citation ?"}</p>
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
          <h4 class="guide-question">Qu'est-ce que cela révèle ?</h4>
          <p class="guide-centre"><strong>Ton centre d'intérêt :</strong> {centre}</p>
          <p class="meta">{lexique ? `Champ lexical : ${etat.notion.trim()}.` : `Outil : ${o?.nom.replace(/^L/, "l")}.`} Choisis une ou deux pistes, celles que le texte confirme.</p>
          <div class="guide-choix" role="group" aria-label="Pistes">
            {pistes.map(p => { const pris = etat.effets.includes(p); return (
              <button key={p} type="button" class="chip" aria-pressed={pris} onClick={() => changer({ ...etat, effets: pris ? etat.effets.filter(x => x !== p) : [...etat.effets, p].slice(-2) })}>{p}</button>
            ); })}
          </div>
          <label class="cc-champ">
            <span class="cc-champ-label">Avec tes mots : cela montre que…</span>
            <span class="meta">Parle de ce texte et relie ta réponse à ton centre d'intérêt.</span>
            <textarea class="textarea" rows={3} value={etat.sens} onInput={e => { setAverti([]); changer({ ...etat, sens: (e.target as HTMLTextAreaElement).value }); }} />
          </label>
          {averti.length > 0 && <div class="notice notice-court" role="status">{averti.map(c => <p key={c}>{c}</p>)}</div>}
          <button type="button" class="btn btn-primary" disabled={!etat.effets.length || !etat.sens.trim()} onClick={voir}>{averti.length ? "Continuer quand même" : "Voir ma phrase"}</button>
          <Retour vers={lexique ? "lexique" : "outil"} />
        </>;
      })()}

      {etat.vue === "phrase" && <>
        <h4 class="guide-question">Ta phrase</h4>
        <p class="meta">L'indice, l'outil, puis ce qu'il révèle. Relis-la et corrige-la à ta façon.</p>
        <label class="cc-champ"><span class="sr-only">Ta phrase</span>
          <textarea class="textarea" rows={6} value={etat.phrase} onInput={e => changer({ ...etat, phrase: (e.target as HTMLTextAreaElement).value })} />
        </label>
        <button type="button" class="btn btn-primary" disabled={!etat.phrase.trim()} onClick={() => valider({
          a: lexique ? `Champ lexical (${etat.notion.trim()}) : ${mots.join(", ")}` : (o?.nom ?? "").replace(/^(La |Le |L')/, "").replace(/^./, c => c.toUpperCase()),
          i: `${etat.effets.join(", ")} : ${etat.sens.trim()}`, p: etat.phrase.trim()
        })}><Icon name="check" size={20} />Garder cette analyse</button>
        <Retour vers="sens" />
      </>}
    </div>
  );
}
