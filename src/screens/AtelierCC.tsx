import type { ComponentChildren } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { Icon } from "../components/Icon";
import { Texte } from "../components/Texte";
import { LockPanel } from "../components/LockPanel";
import { GuideIndice, GUIDE_VIDE, type Analyse, type EtatGuide } from "../components/GuideIndice";
import { NotFound } from "./NotFound";
import { MiseAJourCC, TexteEtudieBloc } from "./Commentaire";
import { licence } from "../lib/licence";
import { noterCCUneFois } from "../lib/stats";
import { useStored } from "../lib/storage";
import { useAccesCC as useAccess } from "../data/cc-donnees";
import { commentairesPerso, estPerso } from "../lib/sujets-perso";
import { CORRIGES_CC, LECONS_CC, SUJETS_CC, type TexteEtudie } from "../data/commentaire";

// Atelier du commentaire composé : l'élève refait lui-même, pas à pas, le travail des corrigés.
// Comprendre, trouver les centres d'intérêt, souligner les indices dans le texte, les grouper
// sous des sous-titres, analyser chaque indice, puis rédiger. Tout est gardé sur l'appareil.

type Centre = 0 | 1;
interface Soulignement { d: number; f: number; c: Centre }
interface Groupe { id: string; c: Centre; titre: string; indices: string[] }
/** Indices analysés ensemble (champ lexical, même figure…) : une seule analyse pour tous. */
interface Ensemble { id: string; cles: string[]; nature: string }
interface Atelier {
  paratexte: string; type: string; tonalite: string; theme: string; idee: string;
  centres: [string, string];
  soulignes: Soulignement[];
  groupes: Groupe[];
  /** Comment, pourquoi, et la phrase rédigée quand l'élève a suivi le guide. */
  analyses: Record<string, Analyse>;
  /** Guides en cours : l'élève peut quitter et reprendre où il en était. */
  guides: Record<string, EtatGuide>;
  ensembles: Ensemble[];
  intro: string; dev: string; conclusion: string;
}
const VIDE: Atelier = {
  paratexte: "", type: "", tonalite: "", theme: "", idee: "", centres: ["", ""],
  soulignes: [], groupes: [], analyses: {}, guides: {}, ensembles: [], intro: "", dev: "", conclusion: ""
};
const ETAPES = ["Comprendre", "Centres d'intérêt", "Souligner", "Grouper", "Analyser", "Rédiger"];
const MORCEAUX = ["Introduction", "Développement", "Conclusion"];
/** Une ligne pour savoir quoi faire ; le reste du cours attend, replié, sous « Rappel du cours ». */
const RAPPELS: { court: string; cours: string[]; lecon: string }[] = [
  { court: "Lis le texte deux fois, puis note ce que tu as compris.", lecon: "comprendre",
    cours: ["Interroge d'abord le paratexte : l'auteur, le titre, l'œuvre et la date te donnent tes premières hypothèses.", "Pose ensuite ton diagnostic avec les 3 T : type, tonalité, thème."] },
  { court: "Lis la consigne et recopie les deux idées qu'elle te demande de montrer.", lecon: "definition",
    cours: ["Ces deux idées s'appellent les centres d'intérêt. La consigne te les donne presque toujours, dans l'ordre."] },
  { court: "Cherche un passage qui prouve l'idée choisie. Touche son premier mot, puis son dernier mot.", lecon: "sous-titres",
    cours: ["Chaque passage souligné s'appelle un indice. Choisis un centre d'intérêt, puis souligne ses indices.", "Touche un indice souligné pour l'effacer.", "Un même indice peut être souligné pour les deux centres."] },
  { court: "Mets ensemble les indices qui disent la même chose, puis donne un titre au groupe.", lecon: "sous-titres",
    cours: ["Coche les indices qui se ressemblent, forme un groupe, puis donne-lui un titre.", "Ce titre est un sous-titre : il dit une idée, pas un procédé."] },
  { court: "Un indice, c'est un passage que tu as souligné. Touche-le, puis réponds aux questions.", lecon: "analyser",
    cours: ["Analyser un indice, c'est dire deux choses : ce que l'auteur utilise (une image, une répétition, un verbe au futur…) et ce que cela montre.", "Exemple : « Cet homme est un lion. » L'auteur utilise une métaphore. Cela montre que cet homme est courageux.", "Plusieurs indices se ressemblent ? Touche « Analyser plusieurs indices ensemble », sous la liste."] },
  { court: "Mets ton brouillon en phrases.", lecon: "developpement",
    cours: ["Écris un paragraphe par sous-titre, sans mettre de titres dans la copie.", "Fais une transition entre les deux centres d'intérêt."] }
];
// Ce qui relie des indices analysés ensemble ; « Autre » : l'élève le dit lui-même.
const NATURES = ["Champ lexical", "Même figure de style", "Même temps des verbes", "Même classe de mots", "Ponctuation", "Sonorités", "Autre"];
const DEBUTS: Record<string, string> = {
  "Champ lexical": "Champ lexical de … :", "Même figure de style": "Figure répétée (…) :", "Même temps des verbes": "Verbes au … :",
  "Même classe de mots": "Série de … :", "Ponctuation": "Ponctuation :", "Sonorités": "Sonorités (…) :"
};
const cleEnsemble = (e: Ensemble) => `e:${e.id}`;

interface Mot { m: string; ligne: number; debutLigne: boolean; debutPar: boolean }

/** Le texte découpé en mots, avec le numéro du vers (0 en prose). */
function decouper(t: TexteEtudie): Mot[] {
  const mots: Mot[] = [];
  let vers = 0;
  t.texte.split("\n\n").forEach((par, p) => {
    par.split("\n").forEach((ligne, l) => {
      if (!t.prose) vers++;
      ligne.split(/\s+/).filter(Boolean).forEach((m, k) => mots.push({ m, ligne: t.prose ? 0 : vers, debutLigne: k === 0 && l > 0, debutPar: k === 0 && l === 0 && p > 0 }));
    });
  });
  return mots;
}

// Un même passage peut être souligné pour les deux centres : la clé garde le centre.
const cle = (s: Soulignement) => `${s.d}-${s.f}${s.c ? "-2" : ""}`;
function citation(mots: Mot[], s: { d: number; f: number }) {
  // Un signe de ponctuation souligné seul (« ! », « ? ») reste affiché tel quel.
  const brut = mots.slice(s.d, s.f + 1).map(x => x.m).join(" ");
  const texte = brut.replace(/^[,;:.!?)»\s ]+|[,;:.(«\s ]+$/g, "") || brut.trim();
  const a = mots[s.d].ligne, b = mots[s.f].ligne;
  return `« ${texte} »${a ? (a === b ? ` (v. ${a})` : ` (v. ${a}-${b})`) : ""}`;
}

function Champ({ label, sousOnglet, aide, exemple, valeur, lignes = 2, onInput }: { label: string; /** L'onglet porte déjà ce nom : le libellé n'est lu que par les lecteurs d'écran. */ sousOnglet?: boolean; aide?: string; exemple?: string; valeur: string; lignes?: number; onInput: (v: string) => void }) {
  // Le champ grandit avec le texte : petit tant qu'il est vide, jamais de défilement à l'intérieur.
  const zone = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const z = zone.current;
    if (!z) return;
    z.style.height = "auto";
    z.style.height = `${z.scrollHeight + z.offsetHeight - z.clientHeight}px`;
  }, [valeur]);
  return (
    <label class="cc-champ">
      <span class={sousOnglet ? "sr-only" : "cc-champ-label"}>{label}</span>
      {aide && <span class="meta">{aide}</span>}
      <textarea ref={zone} class="textarea" rows={lignes} value={valeur} placeholder={exemple} onInput={e => onInput((e.target as HTMLTextAreaElement).value)} />
    </label>
  );
}

/** Comment et pourquoi passent au second plan quand l'élève a déjà sa phrase rédigée. */
function Replie({ si, children }: { si: boolean; children: ComponentChildren }) {
  return si ? <details class="at-plie"><summary>Voir mes réponses<Icon name="expand_more" size={16} /></summary>{children}</details> : <>{children}</>;
}

/** Le texte où l'élève souligne : premier mot, puis dernier mot de l'indice. */
function TexteASouligner({ mots, soulignes, outil, debut, toucher }: { mots: Mot[]; soulignes: Soulignement[]; outil: Centre; debut: number | null; toucher: (i: number) => void }) {
  // 1 = centre 1, 2 = centre 2, 3 = les deux.
  const marque = new Map<number, number>();
  soulignes.forEach(s => { for (let k = s.d; k <= s.f; k++) marque.set(k, (marque.get(k) ?? 0) | (s.c + 1)); });
  const lignes: { n: number; par: boolean; mots: number[] }[] = [];
  mots.forEach((m, i) => {
    if (i === 0 || m.debutLigne || m.debutPar) lignes.push({ n: m.ligne, par: m.debutPar, mots: [] });
    lignes[lignes.length - 1].mots.push(i);
  });
  return (
    <div class={`cc-souligner outil-${outil + 1}`} onClick={e => {
      const i = (e.target as HTMLElement).dataset.i;
      if (i != null) toucher(Number(i));
    }}>
      {lignes.map((l, k) => (
        <p key={k} class={`cc-souligner-ligne${l.par ? " par" : ""}`}>
          {l.n > 0 && <span class="cc-num" aria-hidden="true">{l.n % 5 === 0 ? l.n : ""}</span>}
          {l.mots.map(i => {
            const c = marque.get(i);
            // L'espace entre deux mots d'un même indice est soulignée avec eux.
            const lie = c != null && marque.get(i + 1) === c && l.mots.includes(i + 1);
            const suite = l.mots.includes(i + 1) && marque.get(i + 1) != null ? c! & marque.get(i + 1)! : 0;
            return <span key={i}><span data-i={i} role="button" tabIndex={0}
              class={`cc-mot${c != null ? ` marque-${c}` : ""}${debut === i ? " debut" : ""}`}>{mots[i].m}</span><span class={lie ? `cc-espace marque-${c}` : suite ? `cc-espace marque-${suite}` : undefined}>{" "}</span></span>;
          })}
        </p>
      ))}
    </div>
  );
}

export function AtelierCC({ id }: { id: string }) {
  const t: TexteEtudie | undefined = CORRIGES_CC.find(x => x.id === id) ?? SUJETS_CC.find(x => x.id === id) ?? commentairesPerso().find(x => x.id === id);
  const perso = estPerso(id);
  const corrige = CORRIGES_CC.some(x => x.id === id);
  const { premium } = useAccess();
  const [a, setA] = useStored<Atelier>(`cc-atelier:${id}`, VIDE);
  const [etape, setEtape] = useStored<number>(`cc-atelier-etape:${id}`, 0);
  const [outil, setOutil] = useState<Centre>(0);
  const [debut, setDebut] = useState<number | null>(null);
  const [choisis, setChoisis] = useState<string[]>([]);
  // Étape « Analyser » : indices cochés pour être analysés ensemble.
  const [aRegrouper, setARegrouper] = useState<string[]>([]);
  // Le groupe où l'élève est en train de cocher des indices à analyser ensemble.
  const [regroupe, setRegroupe] = useState("");
  // Une étape se fait par parties : un centre d'intérêt, puis l'autre ; l'introduction, puis la suite.
  const [part, setPart] = useState(0);
  const [aide, setAide] = useState<"" | "texte" | "rappel">("");
  const [sommaire, setSommaire] = useState(false);
  const [ouverts, setOuverts] = useState<Partial<Record<Centre, string>>>({});
  const premierOuvert = useRef<{ c: Centre | null; cle: string }>({ c: null, cle: "" });
  // Indices que l'élève préfère analyser sans le guide.
  const [libres, setLibres] = useState<string[]>([]);
  // Tableau de bord : atelier commencé, puis arrivé à la dernière étape (une fois par appareil et par texte).
  useEffect(() => {
    if (!t || !premium || perso) return;
    noterCCUneFois(`atelier:${id}`);
    if (etape === ETAPES.length - 1) noterCCUneFois(`fini:${id}`);
  }, [id, etape, premium]);
  if (!t) return <NotFound what="Ce texte n'existe pas." back="#/cc/entrainement" />;
  const retour = perso ? "#/cc/entrainement" : corrige ? `#/cc/corriges/${id}` : `#/cc/entrainement/${id}`;
  const at = { ...VIDE, ...a };
  const maj = (p: Partial<Atelier>) => setA({ ...at, ...p });
  const mots = decouper(t);
  const aller = (k: number) => { setEtape(k); setDebut(null); setChoisis([]); setARegrouper([]); setRegroupe(""); setPart(0); setAide(""); setSommaire(false); setOuverts({}); premierOuvert.current = { c: null, cle: "" }; scrollTo({ top: 0 }); };
  const nomCentre = (c: Centre) => at.centres[c].trim() || `Centre d'intérêt ${c + 1}`;

  const toucher = (i: number) => {
    // Seul l'outil du même centre efface : avec l'autre outil, on peut souligner le même passage.
    const deja = at.soulignes.find(s => s.c === outil && i >= s.d && i <= s.f);
    if (debut == null && deja) {
      // Toucher un indice déjà souligné l'efface (et le retire de son groupe).
      const k = cle(deja);
      maj({ soulignes: at.soulignes.filter(s => s !== deja), groupes: at.groupes.map(g => ({ ...g, indices: g.indices.filter(x => x !== k) })) });
      return;
    }
    if (debut == null) { setDebut(i); return; }
    const s: Soulignement = { d: Math.min(debut, i), f: Math.max(debut, i), c: outil };
    const gardes = at.soulignes.filter(x => x.c !== outil || x.f < s.d || x.d > s.f);
    const partis = new Set(at.soulignes.filter(x => !gardes.includes(x)).map(cle));
    maj({ soulignes: [...gardes, s].sort((x, y) => x.d - y.d), groupes: at.groupes.map(g => ({ ...g, indices: g.indices.filter(x => !partis.has(x)) })) });
    setDebut(null);
  };

  const parCle = new Map(at.soulignes.map(s => [cle(s), s]));
  const groupeDe = (k: string) => at.groupes.find(g => g.indices.includes(k));
  // Ensembles encore valables (au moins deux indices toujours soulignés) ; les autres indices s'analysent un à un.
  const ensembles = at.ensembles.map(e => ({ ...e, cles: e.cles.filter(k => parCle.has(k)) })).filter(e => e.cles.length >= 2);
  const ensembleDe = (k: string) => ensembles.find(e => e.cles.includes(k));
  /** Ce qui s'analyse dans un bloc : un ensemble à la place de ses indices, à la place du premier d'entre eux. */
  const unites = (cles: string[]) => cles.flatMap(k => {
    const e = ensembleDe(k);
    if (!e) return [{ cle: k, cles: [k], ensemble: null as Ensemble | null }];
    return e.cles.find(x => cles.includes(x)) === k ? [{ cle: cleEnsemble(e), cles: e.cles, ensemble: e as Ensemble | null }] : [];
  });
  const toutes = unites(at.soulignes.map(cle));
  const nbAnalyses = toutes.filter(u => { const x = at.analyses[u.cle]; return x && x.a.trim() && x.i.trim(); }).length;
  const citer = (cles: string[]) => cles.map(k => parCle.get(k)).filter(Boolean).map(s => citation(mots, s!)).join(", ");
  /** La citation avec le signe qui la suit (« ! », « ? » sont des mots à part dans le texte). */
  const brut = (cles: string[]) => cles.map(k => parCle.get(k)).filter(Boolean).map(s => mots.slice(s!.d, s!.f + 1 + (/^[!?…]+$/.test(mots[s!.f + 1]?.m ?? "") ? 1 : 0)).map(x => x.m).join(" ")).join(" / ");
  const faites = [
    !!(at.type.trim() && at.tonalite.trim() && at.theme.trim() && at.idee.trim()),
    !!(at.centres[0].trim() && at.centres[1].trim()),
    at.soulignes.some(s => s.c === 0) && at.soulignes.some(s => s.c === 1),
    at.groupes.filter(g => g.titre.trim() && g.indices.length).length >= 2,
    at.soulignes.length > 0 && nbAnalyses === toutes.length,
    !!(at.intro.trim() && at.dev.trim() && at.conclusion.trim())
  ];

  if (!premium) return (
    <Page title="Atelier" back={retour}>
      <header class="page-header"><p class="eyebrow">Atelier</p><h1 class="page-title">{t.titre}</h1></header>
      {licence() ? <MiseAJourCC /> : <LockPanel reason="Le Commentaire composé est réservé à l'accès complet." contenu="Avec ta clé d'accès, tout le Commentaire composé s'ouvre, atelier compris." />}
    </Page>
  );

  /** Les parties d'une étape : un centre d'intérêt à la fois, puis un morceau de la copie à la fois. */
  const nbParties = etape === 5 ? MORCEAUX.length : etape === 3 || etape === 4 ? 2 : 1;
  const partie = Math.min(part, nbParties - 1);
  const c: Centre = partie === 1 ? 1 : 0;
  const allerPartie = (p: number) => { setPart(p); setRegroupe(""); setARegrouper([]); scrollTo({ top: 0 }); };
  const suivant = partie < nbParties - 1
    ? { nom: etape === 5 ? MORCEAUX[partie + 1] : "Second centre", ouvrir: () => allerPartie(partie + 1) }
    : etape < ETAPES.length - 1 ? { nom: ETAPES[etape + 1], ouvrir: () => aller(etape + 1) } : null;
  const precedent = partie > 0
    ? { nom: etape === 5 ? MORCEAUX[partie - 1] : "Premier centre", ouvrir: () => allerPartie(partie - 1) }
    : etape > 0 ? { nom: ETAPES[etape - 1], ouvrir: () => aller(etape - 1) } : null;
  const lecon = LECONS_CC.find(l => l.id === RAPPELS[etape].lecon);

  const choixCentre = (actif: Centre, choisir: (c: Centre) => void, compte: (c: Centre) => string) => (
    <div class="at-centres" role="group" aria-label="Centre d'intérêt">
      {([0, 1] as Centre[]).map(k => (
        <button key={k} type="button" aria-pressed={actif === k} class={`at-centre outil-${k + 1}`} onClick={() => choisir(k)}>
          <span class="at-centre-nom">{nomCentre(k)}</span><span class="at-centre-nb" role="status">{compte(k)}</span>
        </button>
      ))}
    </div>
  );
  const nbIndices = (k: Centre) => { const n = at.soulignes.filter(s => s.c === k).length; return `${n} indice${n > 1 ? "s" : ""}`; };
  const analysee = (u: { cle: string }) => { const x = at.analyses[u.cle]; return !!x && !!x.a.trim() && !!x.i.trim(); };

  const etapeGrouper = () => {
    const seuls = at.soulignes.filter(s => s.c === c && !groupeDe(cle(s)));
    const groupes = at.groupes.filter(g => g.c === c);
    const coches = choisis.filter(k => seuls.some(s => cle(s) === k));
    return <>
      {choixCentre(c, allerPartie, nbIndices)}
      {groupes.map((g, n) => (
        <div key={g.id} class="cc-groupe-carte">
          <label class="cc-champ">
            <span class="cc-champ-label">Sous-titre {n + 1}</span>
            <input class="textarea cc-input" value={g.titre} placeholder="Une idée en quelques mots" onInput={e => maj({ groupes: at.groupes.map(x => x.id === g.id ? { ...x, titre: (e.target as HTMLInputElement).value } : x) })} />
          </label>
          <ul class="cc-groupe-indices">
            {g.indices.map(k => parCle.get(k) && <li key={k}>
              <span>{citation(mots, parCle.get(k)!)}</span>
              <button class="icon-btn" aria-label="Retirer du groupe" onClick={() => maj({ groupes: at.groupes.map(x => x.id === g.id ? { ...x, indices: x.indices.filter(y => y !== k) } : x) })}><Icon name="close" size={16} /></button>
            </li>)}
          </ul>
          <button type="button" class="at-lien align-start" onClick={() => maj({ groupes: at.groupes.filter(x => x.id !== g.id) })}>Défaire ce groupe</button>
        </div>
      ))}
      {seuls.length > 0 ? <div class="at-seuls">
        <p class="meta">{groupes.length ? "Indices pas encore groupés" : "Coche les indices de ton premier groupe"}</p>
        <ul class="cc-cocher">
          {seuls.map(s => { const k = cle(s); return (
            <li key={k}><label><input type="checkbox" checked={choisis.includes(k)} onChange={() => setChoisis(choisis.includes(k) ? choisis.filter(x => x !== k) : [...choisis, k])} /><span>{citation(mots, s)}</span></label></li>
          ); })}
        </ul>
        <button class="btn btn-secondary at-petit align-start" disabled={!coches.length} onClick={() => {
          maj({ groupes: [...at.groupes, { id: String(Date.now()), c, titre: "", indices: coches }] });
          setChoisis(choisis.filter(k => !coches.includes(k)));
        }}><Icon name="add" size={18} />Former un groupe{coches.length ? ` (${coches.length})` : ""}</button>
      </div> : <p class="meta">{at.soulignes.some(s => s.c === c) ? "Tous les indices sont groupés." : "Souligne d'abord des indices pour ce centre d'intérêt, à l'étape 3."}</p>}
    </>;
  };

  const etapeAnalyser = () => {
    const blocs = [...at.groupes.filter(g => g.c === c).map(g => ({ id: g.id, titre: g.titre.trim() || "Groupe sans titre", cles: g.indices.filter(k => parCle.has(k)) })),
      { id: `libres-${c}`, titre: "Indices sans sous-titre", cles: at.soulignes.filter(s => s.c === c && !groupeDe(cle(s))).map(cle) }].filter(b => b.cles.length);
    const liste = blocs.flatMap(b => unites(b.cles));
    // Un seul indice ouvert : le premier qui reste à analyser quand on arrive, puis celui que l'élève touche.
    if (premierOuvert.current.c !== c) premierOuvert.current = { c, cle: liste.find(u => !analysee(u))?.cle ?? "" };
    const ouvert = ouverts[c] ?? premierOuvert.current.cle;
    const ouvrir = (k: string) => setOuverts({ ...ouverts, [c]: k });
    return <>
      {choixCentre(c, allerPartie, k => {
        const l = unites([...at.groupes.filter(g => g.c === k).flatMap(g => g.indices.filter(x => parCle.has(x))), ...at.soulignes.filter(s => s.c === k && !groupeDe(cle(s))).map(cle)]);
        return l.length ? `${l.filter(analysee).length} sur ${l.length} expliqué${l.filter(analysee).length > 1 ? "s" : ""}` : "0 indice";
      })}
      {!blocs.length && <p class="meta">Souligne d'abord des indices pour ce centre d'intérêt, à l'étape 3.</p>}
      {blocs.map(b => {
        const coches = aRegrouper.filter(k => b.cles.includes(k));
        const enChoix = regroupe === b.id;
        const seuls = unites(b.cles).filter(u => !u.ensemble).length;
        return <div key={b.id} class="cc-groupe">
          <div class="at-groupe-tete">
            <h2 class="cc-sous-titre">{b.titre}</h2>
            {enChoix && <button type="button" class="at-lien" onClick={() => { setRegroupe(""); setARegrouper([]); }}>Annuler</button>}
          </div>
          {enChoix && <p class="meta">Coche les indices qui se ressemblent : tu les expliqueras en une seule fois.</p>}
          <ul class="cc-fiches">{unites(b.cles).map(u => {
            const x: Analyse = at.analyses[u.cle] ?? { a: "", i: "" };
            const ecrire = (p: Partial<Analyse>) => maj({ analyses: { ...at.analyses, [u.cle]: { ...x, ...p } } });
            const e = u.ensemble;
            if (enChoix && !e) {
              const coche = aRegrouper.includes(u.cle);
              return <li key={u.cle} class="cc-fiche"><label class="at-indice">
                <input type="checkbox" checked={coche} onChange={() => setARegrouper(coche ? aRegrouper.filter(k => k !== u.cle) : [...aRegrouper, u.cle])} />
                <span class="cc-fiche-indice">{citer(u.cles)}</span>
              </label></li>;
            }
            const deplie = ouvert === u.cle && !enChoix;
            const tete = <button type="button" class="at-indice" aria-expanded={deplie} disabled={enChoix} onClick={() => ouvrir(deplie ? "" : u.cle)}>
              <span class={`at-rond${analysee(u) ? " fait" : ""}`}>{analysee(u) && <><Icon name="check" size={14} /><span class="sr-only">Analysé : </span></>}</span>
              <span class="cc-fiche-indice">{e && <span class="at-ensemble">{e.cles.length} indices ensemble{e.nature && e.nature !== "Autre" ? ` · ${e.nature}` : ""}</span>}{citer(u.cles)}</span>
              <Icon name={deplie ? "expand_less" : "expand_more"} size={18} />
            </button>;
            if (!deplie) return <li key={u.cle} class="cc-fiche">{tete}</li>;

            const vide = !x.a.trim() && !x.i.trim() && !x.p;
            const guide = at.guides[u.cle];
            const ouvrirGuide = () => maj({ guides: { ...at.guides, [u.cle]: { ...GUIDE_VIDE, mots: e ? e.cles.map(k => citation(mots, parCle.get(k)!).replace(/^« | »(?: \(v\. .*\))?$/g, "")).join(", ") : "" } } });
            const sansGuide = () => { const guides = { ...at.guides }; delete guides[u.cle]; return guides; };
            const separer = e && <button type="button" class="at-lien" onClick={() => {
              // Séparer : l'analyse écrite revient au premier indice s'il n'en avait pas.
              const premier = e.cles[0], avant = at.analyses[premier];
              const analyses = { ...at.analyses };
              if (!avant || (!avant.a.trim() && !avant.i.trim())) analyses[premier] = x;
              delete analyses[u.cle];
              maj({ ensembles: at.ensembles.filter(y => y.id !== e.id), analyses });
              ouvrir(premier);
            }}>Séparer ces indices</button>;
            const choisir = (nature: string) => {
              const debutTexte = DEBUTS[nature];
              // Le début proposé ne remplace jamais ce que l'élève a écrit : c'est une aide, il reste libre.
              const a = !x.a.trim() && debutTexte ? `${debutTexte} ${citer(e!.cles)}. ` : x.a;
              maj({ ensembles: at.ensembles.map(y => y.id === e!.id ? { ...y, nature } : y), analyses: { ...at.analyses, [u.cle]: { ...x, a } } });
            };
            const reste = liste.find(y => y.cle !== u.cle && !analysee(y));
            return <li key={u.cle} class="cc-fiche ouverte">
              {tete}
              {guide ? <GuideIndice etat={guide} citation={citer(u.cles)} brut={brut(u.cles)} texte={t.texte} vers={!t.prose && !t.theatre} centre={nomCentre(c)}
                changer={g => maj({ guides: { ...at.guides, [u.cle]: g } })} fermer={() => maj({ guides: sansGuide() })}
                valider={v => maj({ guides: sansGuide(), analyses: { ...at.analyses, [u.cle]: v } })} />
              : vide && !libres.includes(u.cle) ? <div class="guide-appel">
                <button type="button" class="btn btn-primary" onClick={ouvrirGuide}>Répondre aux questions</button>
                <button type="button" class="at-lien" onClick={() => setLibres([...libres, u.cle])}>Écrire sans aide</button>
                {separer}
              </div>
              : <>
                {x.p != null && <Champ label="Ma phrase" valeur={x.p} lignes={3} onInput={v => ecrire({ p: v })} />}
                <Replie si={x.p != null}>
                  {e && <p class="meta">Qu'est-ce que ces indices ont en commun ?</p>}
                  {e && <div class="cc-natures" role="group" aria-label="Ce qui les relie">
                    {NATURES.map(n => <button key={n} type="button" class="chip" aria-pressed={e.nature === n} onClick={() => choisir(n)}>{n}</button>)}
                  </div>}
                  <Champ label="Qu'est-ce que l'auteur utilise ?" aide={!e ? "Une image, une répétition, un verbe au futur…" : e.nature === "Autre" ? "Dis ce que ces indices ont en commun." : "Complète la phrase, ou écris-la à ta façon."} valeur={x.a} lignes={2} onInput={v => ecrire({ a: v })} />
                  <Champ label="Qu'est-ce que cela montre ?" aide="Ce que l'auteur veut faire comprendre ou sentir." valeur={x.i} lignes={2} onInput={v => ecrire({ i: v })} />
                </Replie>
                <div class="at-liens">
                  {analysee(u) && reste && <button type="button" class="btn btn-secondary at-petit" onClick={() => ouvrir(reste.cle)}>Indice suivant</button>}
                  <button type="button" class="at-lien" onClick={ouvrirGuide}>{vide ? "Répondre aux questions" : "Refaire avec les questions"}</button>
                  {separer}
                </div>
              </>}
            </li>;
          })}</ul>
          {!enChoix && seuls > 1 && <button type="button" class="at-lien" onClick={() => { setRegroupe(b.id); setARegrouper([]); }}>Analyser plusieurs indices ensemble</button>}
          {enChoix && <button class="btn btn-primary align-start cc-ensemble-btn" disabled={coches.length < 2} onClick={() => {
            const ens: Ensemble = { id: String(Date.now()), cles: b.cles.filter(k => coches.includes(k)), nature: "" };
            // Ce qui était déjà écrit pour ces indices est repris dans l'analyse commune.
            const ecrits = ens.cles.map(k => at.analyses[k]).filter(v => v && (v.a.trim() || v.i.trim()));
            const analyses = { ...at.analyses, [cleEnsemble(ens)]: { a: ecrits.map(v => v!.a.trim()).filter(Boolean).join(" "), i: ecrits.map(v => v!.i.trim()).filter(Boolean).join(" ") } };
            maj({ ensembles: [...at.ensembles.filter(y => !y.cles.some(k => ens.cles.includes(k))), ens], analyses });
            setRegroupe(""); setARegrouper([]); ouvrir(cleEnsemble(ens));
          }}>{coches.length < 2 ? "Coche au moins 2 indices" : `Analyser ensemble (${coches.length})`}</button>}
        </div>;
      })}
    </>;
  };

  const plan = <details class="at-plie">
    <summary>Mon plan<Icon name="expand_more" size={16} /></summary>
    {([0, 1] as Centre[]).map(k => <div key={k}>
      <p><strong>{nomCentre(k)}</strong></p>
      <ol class="outline">{at.groupes.filter(g => g.c === k).map(g => <li key={g.id}>{g.titre || "Groupe sans titre"}
        <ul class="cc-plan-analyses">{unites(g.indices.filter(x => parCle.has(x))).map(u => { const x = at.analyses[u.cle];
          if (x?.p?.trim()) return <li key={u.cle}>{x.p.trim()}</li>;
          return <li key={u.cle}>{citer(u.cles)}{x?.a.trim() ? ` : ${x.a.trim()}` : ""}{x?.i.trim() ? ` → ${x.i.trim()}` : ""}</li>; })}</ul>
      </li>)}</ol>
    </div>)}
  </details>;

  return (
    <Page title={t.titre || "Atelier"} back={retour}>
      <article class="reading atelier-cc">
        <header class="at-tete">
          <button type="button" class="at-ou" aria-expanded={sommaire} onClick={() => setSommaire(!sommaire)}>
            Étape {etape + 1} sur {ETAPES.length}<Icon name={sommaire ? "expand_less" : "expand_more"} size={16} />
          </button>
          <div class="at-barre" role="progressbar" aria-label="Avancement" aria-valuemin={1} aria-valuemax={ETAPES.length} aria-valuenow={etape + 1}>
            {ETAPES.map((nom, k) => <span key={nom} class={k === etape ? "actif" : faites[k] ? "faite" : undefined} />)}
          </div>
          {sommaire && <ol class="at-sommaire">
            {ETAPES.map((nom, k) => <li key={nom}><button type="button" aria-current={k === etape ? "step" : undefined} onClick={() => aller(k)}>
              <span class={`at-rond${faites[k] ? " fait" : ""}`}>{faites[k] ? <Icon name="check" size={14} /> : k + 1}</span>{nom}{faites[k] && <span class="sr-only"> (fait)</span>}
            </button></li>)}
          </ol>}
          <h1 class="at-titre">{ETAPES[etape]}</h1>
          <p class="at-quoi">{RAPPELS[etape].court}</p>
          <div class="at-aides">
            {etape !== 2 && <button type="button" class="at-lien" aria-expanded={aide === "texte"} onClick={() => setAide(aide === "texte" ? "" : "texte")}>Le texte<Icon name={aide === "texte" ? "expand_less" : "expand_more"} size={16} /></button>}
            <button type="button" class="at-lien" aria-expanded={aide === "rappel"} onClick={() => setAide(aide === "rappel" ? "" : "rappel")}>Rappel du cours<Icon name={aide === "rappel" ? "expand_less" : "expand_more"} size={16} /></button>
            {perso && <a class="at-lien" href={`#/mon-sujet/cc?id=${id}`}>Modifier le sujet</a>}
          </div>
          {aide === "rappel" && <div class="at-rappel">
            {RAPPELS[etape].cours.map(p => <p key={p}>{p}</p>)}
            {lecon && <a class="at-lien" href={`#/cc/cours/${lecon.id}`}>Revoir la leçon</a>}
          </div>}
          {aide === "texte" && etape !== 2 && <div class="at-texte">
            <TexteEtudieBloc t={t} />
            {etape !== 1 && <p><strong>Consigne.</strong> {t.consigne}</p>}
          </div>}
        </header>

        <div class="at-corps">
          {etape === 0 && <>
            {(t.auteur || t.source) && <p class="meta">{t.auteur}{t.auteur && t.source && ", "}<Texte text={t.source} /></p>}
            <Champ label="Autour du texte (le paratexte)" aide="Qui est l'auteur ? Que t'apprennent le titre et la date ?" valeur={at.paratexte} onInput={v => maj({ paratexte: v })} />
            <Champ label="Quel type de texte ?" exemple="Poème, récit, dialogue…" lignes={1} valeur={at.type} onInput={v => maj({ type: v })} />
            <Champ label="Quelle tonalité ?" aide="Le sentiment que donne le texte." exemple="Lyrique, tragique, satirique…" lignes={1} valeur={at.tonalite} onInput={v => maj({ tonalite: v })} />
            <Champ label="Quel thème ?" aide="De quoi parle le texte ?" lignes={1} valeur={at.theme} onInput={v => maj({ theme: v })} />
            <Champ label="L'idée générale" aide="Réunis le type, la tonalité et le thème dans une seule phrase." valeur={at.idee} onInput={v => maj({ idee: v })} />
          </>}

          {etape === 1 && <>
            <p class="at-consigne">{t.consigne}</p>
            <Champ label="Premier centre d'intérêt" lignes={1} valeur={at.centres[0]} onInput={v => maj({ centres: [v, at.centres[1]] })} />
            <Champ label="Second centre d'intérêt" lignes={1} valeur={at.centres[1]} onInput={v => maj({ centres: [at.centres[0], v] })} />
          </>}

          {etape === 2 && <>
            <div class="at-colle">{choixCentre(outil, k => { setOutil(k); setDebut(null); }, k => debut != null && k === outil ? "Touche le dernier mot" : nbIndices(k))}</div>
            <figure class="cc-texte"><TexteASouligner mots={mots} soulignes={at.soulignes} outil={outil} debut={debut} toucher={toucher} /></figure>
            {at.soulignes.length > 0 && <details class="at-plie">
              <summary>Mes indices ({at.soulignes.length})<Icon name="expand_more" size={16} /></summary>
              {([0, 1] as Centre[]).map(k => {
                const liste = at.soulignes.filter(s => s.c === k);
                return liste.length > 0 && <div key={k}>
                  <p class={`cc-liste-titre outil-${k + 1}`}>{nomCentre(k)}</p>
                  <ul class="at-indices">{liste.map(s => <li key={cle(s)}>{citation(mots, s)}</li>)}</ul>
                </div>;
              })}
            </details>}
          </>}

          {etape === 3 && etapeGrouper()}
          {etape === 4 && etapeAnalyser()}

          {etape === 5 && <>
            <div class="at-centres" role="group" aria-label="Partie de la copie">
              {MORCEAUX.map((nom, k) => <button key={nom} type="button" class="at-centre at-morceau" aria-pressed={partie === k} onClick={() => allerPartie(k)}><span class="at-centre-nom">{nom}</span></button>)}
            </div>
            {plan}
            {partie === 0 && <Champ key="intro" sousOnglet label="Introduction" aide="Généralité, présentation du texte, annonce du plan." lignes={8} valeur={at.intro} onInput={v => maj({ intro: v })} />}
            {partie === 1 && <Champ key="dev" sousOnglet label="Développement" aide="Un paragraphe par sous-titre." lignes={12} valeur={at.dev} onInput={v => maj({ dev: v })} />}
            {partie === 2 && <Champ key="conclusion" sousOnglet label="Conclusion" aide="Bilan, appréciation, ouverture." lignes={6} valeur={at.conclusion} onInput={v => maj({ conclusion: v })} />}
            {partie === 2 && corrige && <a class="btn btn-secondary align-start" href={`#/cc/corriges/${id}`}><Icon name="history_edu" size={20} />Comparer avec le corrigé</a>}
          </>}
        </div>

        <nav class="at-nav" aria-label="Étapes">
          {precedent ? <button type="button" class="at-retour" onClick={precedent.ouvrir} aria-label={`Retour : ${precedent.nom}`}><Icon name="arrow_back" size={18} />Retour</button> : <span />}
          {suivant && <button type="button" class="btn btn-primary" onClick={suivant.ouvrir}>Suivant : {suivant.nom}<Icon name="arrow_forward" size={18} /></button>}
        </nav>
        <p class="at-garde">Ton travail est gardé sur ce téléphone.</p>
      </article>
    </Page>
  );
}
