import { useMemo, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { Texte } from "./Texte";
import { Flamme } from "./Flamme";
import { useStored } from "../lib/storage";
import { OBJECTIF_DU_JOUR, jourLocal, marquer, useBilan } from "../lib/progres";
import { compterMots } from "../lib/mots";
import { EXERCICES_RS } from "../data/resume-donnees";
import { phrasesDe, type ExerciceRS } from "../data/resume-types";

// « Le texte du jour » du résumé de texte : chaque jour, un passage d'un texte de l'application
// et trois petits défis (le thème, le bon connecteur, une phrase à dire en moins de mots).
// Tout est tiré des exercices déjà sur le téléphone ; même jour, même texte.

function tirage(graine: string) {
  let h = 2166136261;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

function melanger<T>(liste: T[], r: () => number) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** « Dans ce texte, on parle de la paix. » → « De la paix » */
const sujetDe = (theme: string) => {
  const s = theme.replace(/^Dans ce texte, on parle\s+/, "").replace(/\.$/, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const FAMILLES: { nom: string; role: string; mots: string[] }[] = [
  { nom: "opposition", role: "oppose cette idée à la précédente", mots: ["En revanche", "Cependant", "Pourtant", "Mais", "Or"] },
  { nom: "ajout", role: "ajoute une idée nouvelle à la précédente", mots: ["Par ailleurs", "De plus", "Ensuite", "Surtout", "Enfin"] },
  { nom: "cause", role: "donne la cause, l'explication de l'idée précédente", mots: ["En effet", "Car"] },
  { nom: "conséquence", role: "tire la conséquence de l'idée précédente", mots: ["C'est pourquoi", "Dès lors", "Ainsi", "Donc"] }
];

interface Connecteur { avant: string; mot: string; reste: string; choix: string[]; famille: (typeof FAMILLES)[number] }
interface Jour { e: ExerciceRS; extrait: string; themes: string[]; bonTheme: number; connecteur: Connecteur | null; phrase: string; modele: string }

function connecteurDe(e: ExerciceRS, r: () => number): Connecteur | null {
  const options: Connecteur[] = [];
  e.idees.forEach((idee, k) => {
    if (!k) return;
    for (const f of FAMILLES) for (const mot of f.mots) {
      if (!new RegExp(`^${mot}[ ,]`).test(idee.reformulation)) continue;
      const autres = FAMILLES.filter(x => x !== f).map(x => x.mots[Math.floor(r() * x.mots.length)]);
      const choix = melanger([mot, ...melanger(autres, r).slice(0, 2)], r);
      options.push({ avant: e.idees[k - 1].reformulation, mot, reste: idee.reformulation.slice(mot.length), choix, famille: f });
      return;
    }
  });
  return options.length ? options[Math.floor(r() * options.length)] : null;
}

function texteDuJour(jour: string): Jour | null {
  const textes = EXERCICES_RS.filter(e => e.texte && e.idees.length >= 3 && e.theme);
  if (textes.length < 3) return null;
  const r = tirage(`rs:${jour}`);
  const e = textes[Math.floor(r() * textes.length)];
  // Le début du texte, coupé à la fin d'une phrase vers 70 mots.
  const phrases = phrasesDe(e.texte);
  let extrait = "";
  for (const p of phrases) { if (extrait && compterMots(extrait + " " + p.phrase) > 75) break; extrait = extrait ? `${extrait} ${p.phrase}` : p.phrase; }
  const autres = melanger(textes.filter(x => x.id !== e.id && sujetDe(x.theme) !== sujetDe(e.theme)), r).slice(0, 2).map(x => sujetDe(x.theme));
  const themes = melanger([sujetDe(e.theme), ...autres], r);
  // Le passage d'une idée essentielle (ses phrases dans le texte), ni trop court ni trop long, avec sa reformulation.
  const candidates = e.idees.flatMap(idee => {
    const ph = idee.cles.map(c => phrases.find(p => p.phrase.startsWith(c))?.phrase ?? "").filter(Boolean).join(" ");
    const n = compterMots(ph);
    return n >= 15 && n <= 60 && /^[A-ZÀÂÉÈÊÎÔÛÇ]/.test(idee.reformulation) && /[.!?]$/.test(idee.reformulation) && compterMots(idee.reformulation) < n ? [{ phrase: ph, modele: idee.reformulation }] : [];
  });
  const choisie = candidates.length ? candidates[Math.floor(r() * candidates.length)] : { phrase: "", modele: "" };
  return { e, extrait, themes, bonTheme: themes.indexOf(sujetDe(e.theme)), connecteur: connecteurDe(e, r), ...choisie };
}

type Reponses = { jour: string; theme?: number; connecteur?: number; phrase?: string; vu?: boolean };

export function TexteDuJourRS() {
  const b = useBilan();
  const faites = Math.min(b.faitesAujourdhui, OBJECTIF_DU_JOUR);
  const jour = jourLocal();
  const d = useMemo(() => texteDuJour(jour), [jour]);
  const [stock, setStock] = useStored<Reponses>("rs-texte-du-jour", { jour });
  const rep: Reponses = stock.jour === jour ? stock : { jour };
  const maj = (x: Partial<Reponses>) => setStock({ ...rep, ...x, jour });
  if (!d) return null;
  const { e } = d;
  const lien = e.corrige ? `#/rs/corrige/${e.id}` : `#/rs/atelier/${e.id}`;
  const etape2 = rep.theme !== undefined;
  const etape3 = etape2 && (!d.connecteur || rep.connecteur !== undefined);
  return (
    <section class="pour-toi" aria-labelledby="rs-jour-titre">
      <div class="pour-toi-tete">
        <h2 id="rs-jour-titre" class="pour-toi-titre">Le texte du jour</h2>
        <a class="pour-toi-serie" href="#/progres?vue=progres" aria-label={`Mes progrès : série de ${b.serie} jour${b.serie > 1 ? "s" : ""}, objectif du jour ${faites} sur ${OBJECTIF_DU_JOUR}`}>
          {b.serie > 0 && <span class="serie-badge"><Flamme taille={14} />{b.serie} j</span>}
          <span class="objectif-points" aria-hidden="true">
            {Array.from({ length: OBJECTIF_DU_JOUR }, (_, i) => <span key={i} class={i < faites ? "fait" : ""} />)}
          </span>
          <Icon name="chevron_right" size={18} />
        </a>
      </div>
      <ul class="pour-toi-liste fil">
        <li>
          <div class="fil-carte">
            <p class="fil-etiquette"><Icon name="fact_check" size={16} />1 · Le thème</p>
            <p class="rs-jour-titre"><Texte text={e.titre} /></p>
            <p class="fil-citation"><Texte text={`${d.extrait} […]`} /><span class="fil-auteur">{e.auteur || e.source}</span></p>
            <p class="fil-question">De quoi parle ce texte ?</p>
            <Choix choix={d.themes} bonne={d.bonTheme} reponse={rep.theme} onChoisir={i => { maj({ theme: i }); marquer("fil-rs:theme"); }} />
            {etape2 && <p class="fil-retour" role="status"><strong>{rep.theme === d.bonTheme ? "Bonne réponse." : "Non."}</strong> <Texte text={e.theme} /> <a href={`#/rs/texte/${e.id}`}>Lire tout le texte</a></p>}
          </div>
        </li>
        {etape2 && d.connecteur && (
          <li>
            <div class="fil-carte">
              <p class="fil-etiquette"><Icon name="call_split" size={16} />2 · Le bon connecteur</p>
              <p class="fil-texte">Voici deux phrases du résumé de ce texte. Quel mot les relie le mieux ?</p>
              <p class="fil-citation"><Texte text={d.connecteur.avant} /> <strong>…</strong><Texte text={d.connecteur.reste.replace(/^ /, "\u00a0")} /></p>
              <Choix choix={d.connecteur.choix} bonne={d.connecteur.choix.indexOf(d.connecteur.mot)} reponse={rep.connecteur} onChoisir={i => { maj({ connecteur: i }); marquer("fil-rs:connecteur"); }} />
              {rep.connecteur !== undefined && <p class="fil-retour" role="status"><strong>{d.connecteur.choix[rep.connecteur] === d.connecteur.mot ? "Bonne réponse." : `Non : « ${d.connecteur.mot} ».`}</strong> Ce mot marque {d.connecteur.famille.nom === "ajout" ? "un" : "une"} {d.connecteur.famille.nom} : il {d.connecteur.famille.role}.</p>}
            </div>
          </li>
        )}
        {etape3 && d.phrase && (
          <li>
            <Reformuler phrase={d.phrase} modele={d.modele} texte={rep.phrase ?? ""} vu={!!rep.vu}
              onTexte={t => maj({ phrase: t })} onVoir={() => { maj({ vu: true }); marquer("fil-rs:reformuler"); }} />
          </li>
        )}
      </ul>
      {etape3 && (!d.phrase || rep.vu)
        ? <p class="fil-fin">Bravo, c'est fini pour aujourd'hui. <a href={lien}>{e.corrige ? "Voir le corrigé de ce texte" : "Résumer tout ce texte dans l'atelier"}</a></p>
        : <p class="fil-fin">Un nouveau texte demain.</p>}
    </section>
  );
}

function Choix({ choix, bonne, reponse, onChoisir }: { choix: string[]; bonne: number; reponse?: number; onChoisir: (i: number) => void }) {
  const fait = reponse !== undefined;
  return (
    <ul class="fil-choix">
      {choix.map((x, i) => {
        const etat = !fait ? "" : i === bonne ? "ok" : i === reponse ? "faux" : "";
        return <li key={x}><button type="button" class={`quiz-option ${etat}`} disabled={fait} onClick={() => onChoisir(i)}>
          <span>{x}</span>{etat === "ok" && <Icon name="check" size={18} />}{etat === "faux" && <Icon name="close" size={18} />}
        </button></li>;
      })}
    </ul>
  );
}

function Reformuler({ phrase, modele, texte, vu, onTexte, onVoir }: { phrase: string; modele: string; texte: string; vu: boolean; onTexte: (t: string) => void; onVoir: () => void }) {
  const [brouillon, setBrouillon] = useState(texte);
  const n = compterMots(phrase), m = compterMots(brouillon);
  return (
    <div class="fil-carte">
      <p class="fil-etiquette"><Icon name="edit" size={16} />3 · En moins de mots</p>
      <p class="fil-citation"><Texte text={phrase} /></p>
      <p class="fil-question">Redis ce passage avec tes mots, en moins de {n} mots.</p>
      <label class="sr-only" for="rs-jour-phrase">Ta reformulation</label>
      <textarea id="rs-jour-phrase" class="input rs-jour-champ" rows={3} value={brouillon}
        onInput={ev => setBrouillon((ev.target as HTMLTextAreaElement).value)} onBlur={() => onTexte(brouillon)} />
      <p class={`meta ${m > 0 && m >= n ? "rs-jour-trop" : ""}`}>{m} mot{m > 1 ? "s" : ""} sur {n}{m > 0 && m >= n ? " : c'est encore trop long" : ""}</p>
      {vu
        ? <p class="fil-retour" role="status"><strong>Une reformulation possible ({compterMots(modele)} mots) :</strong> <Texte text={modele} /></p>
        : <button type="button" class="btn btn-secondary align-start" onClick={() => { onTexte(brouillon); onVoir(); }}>Voir une reformulation</button>}
    </div>
  );
}
