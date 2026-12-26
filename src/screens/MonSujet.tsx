import type { ComponentChildren } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { Icon } from "../components/Icon";
import { LockPanel } from "../components/LockPanel";
import { NotFound } from "./NotFound";
import { MiseAJourCC, TexteEtudieBloc } from "./Commentaire";
import { VerrouRS } from "./Resume";
import { CC_COMPLET } from "../data/cc-donnees";
import { RS_COMPLET } from "../data/resume-donnees";
import type { Verbe } from "../data/resume-types";
import { decouperSujet } from "../lib/devoir";
import { ajouterSujetPerso, CONSIGNE, majSujetPerso, retirerSujetPerso, sujetsPerso } from "../lib/entrainement";
import { licence } from "../lib/licence";
import { lirePhoto, ouvrirPhoto, rangerLecture, versToile, type Cadre, type EchecLecture } from "../lib/lecture-photo";
import { citationDe, lireCommentaire, lireDissertation, lireResume, motsDouteux, presenter, verbeDe, type Forme, type Ligne } from "../lib/mise-en-forme";
import { compterMots } from "../lib/mots";
import { read, write } from "../lib/storage";
import { commentairesPerso, effacerCle, garderCommentaire, garderResume, resumesBruts, retirerPerso } from "../lib/sujets-perso";
import { plural } from "../lib/text";

/**
 * L'élève traite le sujet de sa propre feuille : il la photographie page par page, l'appli la lit et la met en forme
 * selon l'exercice, il corrige ce qui a été mal lu, puis le sujet s'ouvre dans l'atelier.
 * Adresses : #/mon-sujet/dissertation, #/mon-sujet/cc, #/mon-sujet/rs ; ?id=… pour modifier un sujet déjà gardé.
 */

type Type = "dissertation" | "cc" | "rs";

interface Champs {
  titre: string; auteur: string; source: string; note: string; texte: string; forme: Forme;
  /** Dissertation : ce qui présente la citation, puis la citation. */
  intro: string; citation: string;
  /** Consigne (dissertation, commentaire) ou sujet de la production écrite (résumé). */
  consigne: string;
  questions: string; mots: string; fraction: 3 | 4; verbe: Verbe;
}
const VIDE: Champs = { titre: "", auteur: "", source: "", note: "", texte: "", forme: "prose", intro: "", citation: "", consigne: "", questions: "", mots: "", fraction: 4, verbe: "étayer" };

interface Zone { nom: string; aide: string }
const INFOS: Record<Type, { nom: string; retour: string; zones: Zone[] }> = {
  dissertation: {
    nom: "Dissertation", retour: "#/entrainement",
    zones: [
      { nom: "L'auteur", aide: "la phrase qui présente la citation" },
      { nom: "La citation", aide: "avec ses guillemets" },
      { nom: "La consigne", aide: "« Expliquez et discutez… »" }
    ]
  },
  cc: {
    nom: "Commentaire composé", retour: "#/cc/entrainement",
    zones: [
      { nom: "Le texte", aide: "de la première à la dernière ligne" },
      { nom: "L'auteur et l'œuvre", aide: "le plus souvent sous le texte" },
      { nom: "La consigne", aide: "« Vous ferez de ce texte un commentaire composé… »" }
    ]
  },
  rs: {
    nom: "Résumé de texte", retour: "#/rs/entrainement",
    zones: [
      { nom: "Le texte", aide: "en entier, même s'il continue au verso" },
      { nom: "L'auteur et la source", aide: "le plus souvent sous le texte" },
      { nom: "Les questions", aide: "numérotées, après le texte" },
      { nom: "Le résumé", aide: "le nombre de mots, au quart ou au tiers" },
      { nom: "La production écrite", aide: "« Étayez… », « Réfutez… », « Discutez… »" }
    ]
  }
};
const FORMES: { id: Forme; nom: string }[] = [{ id: "vers", nom: "Poème" }, { id: "prose", nom: "Récit, prose" }, { id: "theatre", nom: "Théâtre" }];
const VERBES: { id: Verbe; nom: string }[] = [{ id: "étayer", nom: "Étayer" }, { id: "réfuter", nom: "Réfuter" }, { id: "discuter", nom: "Discuter" }];

const ECHECS: Record<EchecLecture, string> = {
  "hors-ligne": "Tu es hors connexion. Connecte-toi à Internet pour lire la photo.",
  outil: "La lecture n'a pas démarré. Vérifie ta connexion, puis réessaie. Tu peux aussi écrire le sujet toi-même.",
  photo: "Cette photo ne s'ouvre pas. Reprends-la.",
  vide: "Je n'ai trouvé aucun texte imprimé. Rapproche-toi de la feuille, avec plus de lumière. Un sujet écrit à la main ne peut pas être lu : écris-le toi-même."
};

/** Ce que la feuille contient, et les parties déjà trouvées dans l'ordre des zones. */
function analyser(type: Type, pages: Ligne[][]): { champs: Champs; trouvees: boolean[] } {
  if (type === "dissertation") {
    const lu = lireDissertation(pages);
    if (!lu) return { champs: VIDE, trouvees: [false, false, false] };
    const s = decouperSujet(lu);
    // Auteur absent de nos fiches : le nom écrit juste avant « affirme », « écrit »… ou après « selon ».
    const nom = "(\\p{Lu}[\\p{L}.'-]+(?:\\s(?:de\\s|d')?\\p{Lu}[\\p{L}.'-]+){1,3})";
    const auteur = s.auteur || (new RegExp(`${nom}\\s+(?:affirm|[ée]cri|d[ée]clar|soutien|sout[iî]n|pens|estim|di[ts]|soulign|constat|not|confi|avou|proclam|observ)`, "u").exec(s.introduction) ?? new RegExp(`(?:[Ss]elon|[Pp]our|[Dd]'après)\\s+${nom}`, "u").exec(s.introduction))?.[1] || "";
    const champs = { ...VIDE, intro: s.introduction, citation: s.citation, auteur, consigne: s.consigne };
    return { champs, trouvees: [!!auteur || s.introduction.length > 8, s.citation.split(/\s+/).length >= 4, !!s.consigne] };
  }
  if (type === "cc") {
    const l = lireCommentaire(pages);
    return {
      champs: { ...VIDE, titre: l.titre, auteur: l.auteur, source: l.source, note: l.note, texte: l.texte, forme: l.forme, consigne: l.consigne },
      trouvees: [compterMots(l.texte) >= 25, !!(l.auteur || l.source), l.consigne.length > 15]
    };
  }
  const l = lireResume(pages);
  return {
    champs: {
      ...VIDE, titre: l.titre, auteur: l.auteur, source: l.source, note: l.note, texte: l.texte, questions: l.questions.join("\n"),
      mots: l.mots ? String(l.mots) : "", fraction: l.fraction || 4, consigne: l.production, verbe: l.verbe || "étayer"
    },
    trouvees: [compterMots(l.texte) >= 60, !!(l.auteur || l.source), l.questions.length > 0, l.fraction > 0, l.production.length > 15]
  };
}

/** Un sujet déjà gardé, pour le corriger. */
function charger(type: Type, id: string): Champs | null {
  if (type === "dissertation") {
    const s = sujetsPerso().find(x => x.num === id);
    return s ? { ...VIDE, intro: s.intro ?? "", citation: s.citation, auteur: s.auteur, consigne: s.consigne } : null;
  }
  if (type === "cc") {
    const t = commentairesPerso().find(x => x.id === id);
    return t ? { ...VIDE, titre: t.titre, auteur: t.auteur, source: t.source, note: t.note ?? "", texte: t.texte, forme: t.theatre ? "theatre" : t.prose ? "prose" : "vers", consigne: t.consigne } : null;
  }
  const r = resumesBruts().find(x => x.id === id);
  return r ? { ...VIDE, titre: r.titre, auteur: r.auteur, source: r.source, note: r.note, texte: r.texte, questions: r.questions.join("\n"), mots: String(r.mots), fraction: r.fraction, consigne: r.production, verbe: r.verbe } : null;
}

/** Enregistre et renvoie l'adresse de l'atelier. */
function garder(type: Type, c: Champs, id?: string): string {
  const net = (s: string) => s.trim();
  if (type === "dissertation") {
    const s = { citation: net(c.citation).replace(/^[«"\s]+|[»"\s]+$/g, ""), auteur: net(c.auteur) || "Auteur non précisé", consigne: net(c.consigne) || CONSIGNE, intro: net(c.intro) };
    if (id) { majSujetPerso(id, s); return `#/entrainement/${id}`; }
    return `#/entrainement/${ajouterSujetPerso(s.citation, s.auteur, s.consigne, s.intro)}`;
  }
  const titre = net(c.titre) || `${net(c.texte).split(/\s+/).slice(0, 5).join(" ").replace(/[.,;:!?]+$/, "")}…`;
  const texte = net(c.texte).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  const commun = { titre, auteur: net(c.auteur), source: net(c.source), texte };
  if (type === "cc") return `#/cc/atelier/${garderCommentaire({ ...commun, note: net(c.note) || undefined, prose: c.forme !== "vers", theatre: c.forme === "theatre", consigne: net(c.consigne) || "Vous ferez de ce texte un commentaire composé." }, id)}`;
  return `#/rs/atelier/${garderResume({
    ...commun, note: net(c.note), mots: Number(c.mots) || 0, fraction: c.fraction, questions: c.questions.split("\n").map(net).filter(Boolean),
    production: net(c.consigne), citation: citationDe(c.consigne), verbe: c.verbe
  }, id)}`;
}

interface Brouillon { pages: Ligne[][]; champs: Champs | null }

export function MonSujetScreen({ type, modifie }: { type?: string; modifie: string }) {
  if (type !== "dissertation" && type !== "cc" && type !== "rs") return <NotFound what="Cette page n'existe pas." back="#/entrainement" />;
  const info = INFOS[type];
  // L'atelier du commentaire et celui du résumé vont avec la clé : on le dit avant que l'élève prenne ses photos.
  if ((type === "cc" && !CC_COMPLET) || (type === "rs" && !RS_COMPLET)) return (
    <Page title="Mon sujet" back={info.retour}>
      <header class="page-header"><p class="eyebrow">{info.nom}</p><h1 class="page-title">Traiter mon propre sujet</h1></header>
      {type === "rs" ? <VerrouRS /> : licence() ? <MiseAJourCC /> : <LockPanel reason="Le Commentaire composé est réservé à l'accès complet." contenu="Avec ta clé d'accès, tu photographies ton sujet et tu le traites pas à pas dans l'atelier." />}
    </Page>
  );
  return <Formulaire type={type} modifie={modifie} />;
}

function Formulaire({ type, modifie }: { type: Type; modifie: string }) {
  const info = INFOS[type];
  const cleBrouillon = `mon-sujet:${type}`;
  // Gardé à chaque étape : un petit téléphone peut fermer l'appli pendant que l'appareil photo est ouvert.
  const [b, setB] = useState<Brouillon>(() => modifie ? { pages: [], champs: charger(type, modifie) } : read<Brouillon | null>(cleBrouillon, null) ?? { pages: [], champs: null });
  const maj = (n: Brouillon) => { setB(n); if (!modifie) write(cleBrouillon, n); };
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [echec, setEchec] = useState<EchecLecture | null>(null);
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  useEffect(() => {
    const f = () => setEnLigne(navigator.onLine);
    addEventListener("online", f); addEventListener("offline", f);
    return () => { removeEventListener("online", f); removeEventListener("offline", f); rangerLecture(); };
  }, []);
  const etape = photo ? "cadrer" : b.champs ? "relire" : "photos";
  useEffect(() => { scrollTo(0, 0); }, [etape]);
  const lu = useMemo(() => analyser(type, b.pages), [type, b.pages]);

  if (modifie && !b.champs) return <NotFound what="Ce sujet n'existe plus." back={info.retour} />;

  async function choisir(e: Event) {
    const champ = e.target as HTMLInputElement, f = champ.files?.[0];
    champ.value = "";
    if (!f) return;
    setEchec(null);
    const url = URL.createObjectURL(f);
    try { setPhoto(await ouvrirPhoto(url)); } catch { setEchec("photo"); URL.revokeObjectURL(url); }
  }
  const fermerPhoto = () => { if (photo) URL.revokeObjectURL(photo.src); setPhoto(null); };

  return (
    <Page title="Mon sujet" back={info.retour}>
      <article class="reading mon-sujet">
        <header class="page-header page-header-compact">
          <p class="eyebrow">{info.nom}</p>
          <h1 class="page-title">{etape === "relire" ? (modifie ? "Modifier mon sujet" : "Relis ton sujet") : etape === "cadrer" ? "Garde seulement le texte" : "Traiter mon propre sujet"}</h1>
          {etape === "photos" && <p class="lede">Photographie ta feuille : l'appli lit le sujet et l'ouvre dans l'atelier.</p>}
          {etape === "relire" && !modifie && <p class="lede">{b.pages.length ? "Compare avec ta feuille et corrige ce qui a été mal lu." : "Recopie ou colle ton sujet, partie par partie."}</p>}
        </header>
        {photo ? <Cadrer img={photo} annuler={fermerPhoto} fini={r => {
          fermerPhoto();
          if (typeof r === "string") setEchec(r);
          else { setEchec(null); maj({ ...b, pages: [...b.pages, r] }); }
        }} />
          : b.champs ? <Relire type={type} pages={b.pages} c={b.champs} auto={lu.champs} modifie={modifie} maj={champs => maj({ ...b, champs })}
            retourPhotos={() => maj({ ...b, champs: null })}
            enregistrer={() => {
              const lien = garder(type, b.champs!, modifie || undefined);
              if (!modifie) effacerCle(cleBrouillon);
              location.replace(lien);
            }}
            supprimer={() => {
              if (type === "dissertation") retirerSujetPerso(modifie); else retirerPerso(type, modifie);
              location.replace(info.retour);
            }} />
          : <Photos type={type} pages={b.pages} trouvees={lu.trouvees} echec={echec} enLigne={enLigne} choisir={choisir}
            retirer={i => maj({ ...b, pages: b.pages.filter((_, k) => k !== i) })}
            relire={() => { rangerLecture(); maj({ ...b, champs: b.pages.length ? lu.champs : VIDE }); }} />}
      </article>
    </Page>
  );
}

// ——— Prendre les photos ———

function BoutonPhoto({ appareil, principal, children, choisir }: { appareil: boolean; principal: boolean; children: ComponentChildren; choisir: (e: Event) => void }) {
  return (
    <label class={`btn ${principal ? "btn-primary" : "btn-secondary"} ms-photo`}>
      {children}
      <input type="file" class="sr-only" accept="image/*" {...(appareil ? { capture: "environment" as const } : {})} onChange={choisir} />
    </label>
  );
}

function Photos({ type, pages, trouvees, echec, enLigne, choisir, retirer, relire }: {
  type: Type; pages: Ligne[][]; trouvees: boolean[]; echec: EchecLecture | null; enLigne: boolean;
  choisir: (e: Event) => void; retirer: (i: number) => void; relire: () => void;
}) {
  const { zones } = INFOS[type];
  const manque = zones.filter((_, i) => !trouvees[i]);
  const tout = pages.length > 0 && !manque.length;
  return (
    <>
      <section class="ms-feuille" aria-label="Ce qu'il faut photographier">
        <p class="ms-feuille-titre">{!pages.length ? "Sur tes photos, on doit voir" : tout ? "Tout est là" : "Ce que j'ai trouvé"}</p>
        <ul>
          {zones.map((z, i) => (
            <li key={z.nom} class={trouvees[i] ? "est-trouvee" : undefined}>
              <span class="ms-rond" aria-hidden="true">{trouvees[i] ? <Icon name="check" size={16} /> : i + 1}</span>
              <span><strong>{z.nom}</strong><span class="meta">{trouvees[i] ? "C'est bon" : pages.length ? `Il manque : ${z.aide}` : z.aide}</span></span>
            </li>
          ))}
        </ul>
      </section>

      {pages.length > 0 && <ul class="ms-pages" aria-label="Pages lues">
        {pages.map((p, i) => (
          <li key={i}>
            <span>Page {i + 1} <span class="meta">{plural(compterMots(p.map(l => l.t).join(" ")), "mot")} lus{p.filter(l => l.doute).length > p.length * 0.4 ? ", photo difficile à lire" : ""}</span></span>
            <button type="button" class="icon-btn" aria-label={`Retirer la page ${i + 1}`} onClick={() => retirer(i)}><Icon name="delete" size={20} /></button>
          </li>
        ))}
      </ul>}

      {echec && <p class="field-error" role="alert"><Icon name="error" size={18} />{ECHECS[echec]}</p>}
      {!enLigne && !echec && <p class="field-error" role="status"><Icon name="wifi_off" size={18} />{ECHECS["hors-ligne"]}</p>}

      <div class="ms-actions">
        {tout && <button type="button" class="btn btn-primary" onClick={relire}>Relire mon sujet<Icon name="arrow_forward" size={20} /></button>}
        {enLigne && <>
          <BoutonPhoto appareil principal={!tout} choisir={choisir}><Icon name="photo_camera" size={22} />{pages.length ? `Prendre la page ${pages.length + 1}` : "Prendre la page 1"}</BoutonPhoto>
          <BoutonPhoto appareil={false} principal={false} choisir={choisir}>Choisir une photo du téléphone</BoutonPhoto>
        </>}
        {!tout && <button type="button" class={pages.length ? "btn btn-secondary" : "link-btn ms-ecrire"} onClick={relire}>{pages.length ? "Continuer, je compléterai moi-même" : "Écrire le sujet moi-même"}</button>}
      </div>

      {!pages.length && <details class="repli">
        <summary>Réussir ses photos</summary>
        <ul class="bullets">
          <li>Pose la feuille à plat, à la lumière du jour, sans ton ombre dessus.</li>
          <li>Tiens le téléphone bien au-dessus, droit, et approche-toi jusqu'à ce que le texte remplisse l'écran.</li>
          <li>Le texte est long ? Prends-le en plusieurs photos, dans l'ordre, sans répéter de lignes.</li>
          <li>Seuls les textes imprimés se lisent. Un sujet écrit à la main se recopie.</li>
        </ul>
        <p class="meta">Tes photos restent sur ton téléphone : elles ne sont ni envoyées, ni gardées par l'appli.</p>
      </details>}
    </>
  );
}

// ——— Cadrer, puis lire ———

const COINS = ["hg", "hd", "bg", "bd"] as const;
const MINI = 0.12;

function Cadrer({ img, annuler, fini }: { img: HTMLImageElement; annuler: () => void; fini: (r: Ligne[] | EchecLecture) => void }) {
  const [quarts, setQuarts] = useState(0);
  const [cadre, setCadre] = useState<Cadre>({ x: 0, y: 0, w: 1, h: 1 });
  const [avance, setAvance] = useState<{ etape: "outil" | "lecture"; p: number } | null>(null);
  const toile = useRef<HTMLCanvasElement>(null), boite = useRef<HTMLDivElement>(null);
  const prise = useRef<{ coin: (typeof COINS)[number]; id: number } | null>(null);
  const vivant = useRef(true);
  useEffect(() => () => { vivant.current = false; }, []);
  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    const v = versToile(img, quarts, { x: 0, y: 0, w: 1, h: 1 }, 1100);
    c.width = v.width; c.height = v.height;
    c.getContext("2d")?.drawImage(v, 0, 0);
  }, [img, quarts]);

  const bouger = (e: PointerEvent) => {
    const p = prise.current, r = boite.current?.getBoundingClientRect();
    if (!p || p.id !== e.pointerId || !r) return;
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setCadre(c => {
      const g = p.coin[1] === "g", h = p.coin[0] === "h", droite = c.x + c.w, bas = c.y + c.h;
      const x0 = g ? Math.min(x, droite - MINI) : c.x, x1 = g ? droite : Math.max(x, c.x + MINI);
      const y0 = h ? Math.min(y, bas - MINI) : c.y, y1 = h ? bas : Math.max(y, c.y + MINI);
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    });
  };

  async function lire() {
    setAvance({ etape: "outil", p: 0 });
    const r = await lirePhoto(img, quarts, cadre, (etape, p) => { if (vivant.current) setAvance({ etape, p }); });
    if (vivant.current) fini(typeof r === "string" ? r : r.lignes);
  }
  const pct = (n: number) => `${n * 100}%`;
  return (
    <>
      {!avance && <p class="ms-consigne">Déplace les coins pour laisser dehors la table, les doigts et les autres sujets. Le texte doit être à l'endroit.</p>}
      <div class="ms-cadre-zone">
        <div ref={boite} class={`ms-cadre-photo${avance ? " en-lecture" : ""}`} onPointerMove={bouger} onPointerUp={() => { prise.current = null; }} onPointerCancel={() => { prise.current = null; }}>
          <canvas ref={toile} aria-label="Ta photo" role="img" />
          <span class="ms-dehors" aria-hidden="true" style={{ clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${[[cadre.x, cadre.y], [cadre.x + cadre.w, cadre.y], [cadre.x + cadre.w, cadre.y + cadre.h], [cadre.x, cadre.y + cadre.h], [cadre.x, cadre.y]].map(([x, y]) => `${pct(x)} ${pct(y)}`).join(", ")})` }} />
          <div class="ms-cadre" style={{ left: pct(cadre.x), top: pct(cadre.y), width: pct(cadre.w), height: pct(cadre.h) }}>
            {!avance && COINS.map(k => <span key={k} class={`ms-coin ms-coin-${k}`} onPointerDown={e => {
              e.preventDefault();
              prise.current = { coin: k, id: e.pointerId };
              boite.current?.setPointerCapture(e.pointerId);
            }} />)}
          </div>
        </div>
      </div>
      {avance ? (
        <div class="ms-avance" role="status">
          <p><strong>{avance.etape === "outil" ? "Préparation de la lecture…" : "Je lis ta feuille…"}</strong></p>
          <div class="progress-bar" aria-hidden="true"><span style={{ width: pct(avance.etape === "outil" ? 0.05 : 0.1 + avance.p * 0.9) }} /></div>
          {avance.etape === "outil" && <p class="meta">La première fois, l'outil de lecture se télécharge (environ 2 Mo).</p>}
        </div>
      ) : (
        <div class="ms-actions">
          <button type="button" class="btn btn-primary" onClick={lire}>Lire cette photo</button>
          <div class="ms-deux">
            <button type="button" class="btn btn-secondary" onClick={() => { setQuarts((quarts + 1) % 4); setCadre({ x: 0, y: 0, w: 1, h: 1 }); }}>Tourner</button>
            <button type="button" class="btn btn-secondary" onClick={annuler}>Reprendre</button>
          </div>
        </div>
      )}
    </>
  );
}

// ——— Relire et corriger ———

function Champ({ label, aide, valeur, lignes, onInput, zone, numerique }: { label: string; aide?: ComponentChildren; valeur: string; lignes?: number; onInput: (v: string) => void; zone?: (t: HTMLTextAreaElement | null) => void; numerique?: boolean }) {
  return (
    <label class="cc-champ">
      <span class="cc-champ-label">{label}</span>
      {aide && <span class="meta">{aide}</span>}
      {lignes
        ? <textarea class="textarea" ref={zone} rows={lignes} value={valeur} onInput={e => onInput((e.target as HTMLTextAreaElement).value)} />
        : <input class="textarea cc-input" value={valeur} inputMode={numerique ? "numeric" : undefined} onInput={e => onInput((e.target as HTMLInputElement).value)} />}
    </label>
  );
}

function Choix<T extends string | number>({ label, options, valeur, choisir }: { label: string; options: { id: T; nom: string }[]; valeur: T; choisir: (v: T) => void }) {
  return (
    <div class="cc-champ" role="group" aria-label={label}>
      <span class="cc-champ-label">{label}</span>
      <div class="ms-choix">{options.map(o => <button key={o.id} type="button" class="chip" aria-pressed={valeur === o.id} onClick={() => choisir(o.id)}>{o.nom}</button>)}</div>
    </div>
  );
}

function Relire({ type, pages, c, auto, modifie, maj, retourPhotos, enregistrer, supprimer }: {
  type: Type; pages: Ligne[][]; c: Champs; auto: Champs; modifie: string;
  maj: (c: Champs) => void; retourPhotos: () => void; enregistrer: () => void; supprimer: () => void;
}) {
  const zone = useRef<HTMLTextAreaElement | null>(null);
  const [effacer, setEffacer] = useState(false);
  const [vide, setVide] = useState(false);
  const mettre = (p: Partial<Champs>) => { setVide(false); maj({ ...c, ...p }); };
  const principal = type === "dissertation" ? c.citation : c.texte;
  const douteux = useMemo(() => motsDouteux(pages, principal), [pages, principal]);
  const compte = compterMots(c.texte), annonce = Number(c.mots) || 0;

  /** Montre dans le texte un mot dont la lecture n'est pas sûre. */
  const montrer = (m: string) => {
    const t = zone.current, i = principal.indexOf(m);
    if (!t || i < 0) return;
    t.focus();
    t.setSelectionRange(i, i + m.length);
    // Hauteur du mot dans la zone, à peu près : la part de texte qui le précède.
    t.scrollTop = Math.max(0, t.scrollHeight * (i / principal.length) - t.clientHeight / 2);
  };

  const changerForme = (forme: Forme) => {
    if (forme === c.forme) return;
    // Texte pas encore corrigé : on repart de la photo. Sinon on garde les corrections, et on réunit seulement les lignes pour la prose.
    const intact = pages.length > 0 && [auto.forme, c.forme].some(f => presenter(lireCommentaire(pages).pages, f) === c.texte);
    mettre({ forme, texte: intact ? presenter(lireCommentaire(pages).pages, forme) : forme === "prose" ? c.texte.replace(/([^\n])\n(?!\n)/g, "$1 ") : c.texte });
  };

  const assez = type === "dissertation" ? c.citation.trim().split(/\s+/).length >= 3 : compte >= 20;
  const verifier = <>
    {douteux.length > 0 && <div class="ms-douteux">
      <p class="meta">À vérifier d'abord, la photo n'était pas nette ici :</p>
      <div class="ms-choix">{douteux.map(m => <button key={m} type="button" class="chip" onClick={() => montrer(m)}>{m}</button>)}</div>
    </div>}
  </>;

  return (
    <div class="ms-relire">
      {type === "dissertation" ? <>
        <Champ label="Présentation" aide="Ce qui vient avant la citation : l'auteur, l'œuvre." lignes={2} valeur={c.intro} onInput={intro => mettre({ intro })} />
        <Champ label="Citation" aide="La phrase entre guillemets." lignes={5} valeur={c.citation} onInput={citation => mettre({ citation })} zone={t => { zone.current = t; }} />
        {verifier}
        <Champ label="Auteur" valeur={c.auteur} onInput={auteur => mettre({ auteur })} />
        <Champ label="Consigne" lignes={2} valeur={c.consigne} onInput={consigne => mettre({ consigne })} />
      </> : <>
        <Champ label="Titre" aide="S'il n'y en a pas sur ta feuille, laisse vide." valeur={c.titre} onInput={titre => mettre({ titre })} />
        {type === "cc" && <Choix label="C'est quel genre de texte ?" options={FORMES} valeur={c.forme} choisir={changerForme} />}
        <Champ label="Texte" aide={type === "cc" && c.forme === "vers" ? "Un vers par ligne, une ligne vide entre deux strophes." : type === "cc" && c.forme === "theatre" ? "Une réplique par paragraphe : « Nom : ce qu'il dit »." : "Une ligne vide entre deux paragraphes."}
          lignes={14} valeur={c.texte} onInput={texte => mettre({ texte })} zone={t => { zone.current = t; }} />
        {verifier}
        {type === "cc" && compte > 0 && <details class="cc-plie"><summary>Voir la mise en page</summary>
          <TexteEtudieBloc t={{ id: "apercu", titre: c.titre, auteur: c.auteur, source: c.source, note: c.note || undefined, texte: c.texte.trim(), prose: c.forme !== "vers", theatre: c.forme === "theatre", consigne: "" }} />
        </details>}
        <Champ label="Auteur" valeur={c.auteur} onInput={auteur => mettre({ auteur })} />
        <Champ label="Œuvre et date" valeur={c.source} onInput={source => mettre({ source })} />
        <Champ label="Notes sous le texte" aide="Les mots expliqués, s'il y en a." valeur={c.note} onInput={note => mettre({ note })} />
        {type === "cc" ? <Champ label="Consigne" lignes={4} valeur={c.consigne} onInput={consigne => mettre({ consigne })} /> : <>
          <Champ label="Questions" aide="Une question par ligne, sans son numéro." lignes={4} valeur={c.questions} onInput={questions => mettre({ questions })} />
          <Champ label="Nombre de mots annoncé" numerique valeur={c.mots} onInput={v => mettre({ mots: v.replace(/\D/g, "") })}
            aide={`J'en compte ${compte} dans le texte ci-dessus.`} />
          {annonce > 0 && compte > 0 && Math.abs(annonce - compte) > annonce * 0.12 && <p class="field-error" role="status"><Icon name="error" size={18} />
            {compte < annonce ? "Le texte lu est plus court que sur ta feuille : il manque peut-être un passage." : "Le texte lu est plus long que sur ta feuille : un passage est peut-être en double."}</p>}
          <Choix label="Résumer" options={[{ id: 4, nom: "Au quart" }, { id: 3, nom: "Au tiers" }]} valeur={c.fraction} choisir={fraction => mettre({ fraction: fraction as 3 | 4 })} />
          <Champ label="Production écrite" aide="Le sujet, avec la citation entre guillemets « »." lignes={4} valeur={c.consigne}
            onInput={consigne => mettre({ consigne, verbe: verbeDe(consigne) || c.verbe })} />
          {c.consigne.trim() && <Choix label="Ce qu'on te demande" options={VERBES} valeur={c.verbe} choisir={verbe => mettre({ verbe })} />}
        </>}
      </>}

      {vide && <p class="field-error" role="alert"><Icon name="error" size={18} />{type === "dissertation" ? "Écris d'abord la citation." : "Le texte est vide ou trop court."}</p>}
      <div class="ms-actions">
        <button type="button" class="btn btn-primary" onClick={() => assez ? enregistrer() : setVide(true)}>{modifie ? "Enregistrer" : "Ouvrir l'atelier"}<Icon name={modifie ? "check" : "arrow_forward"} size={20} /></button>
        {!modifie && <button type="button" class="btn btn-secondary" onClick={retourPhotos}>{pages.length ? "Revenir aux photos" : "Prendre plutôt une photo"}</button>}
        {modifie && (effacer
          ? <p class="rs-effacer" role="alert">Supprimer ce sujet et ton travail dessus ? <button type="button" class="btn cc-btn-discret" onClick={supprimer}>Oui, supprimer</button> <button type="button" class="btn cc-btn-discret" onClick={() => setEffacer(false)}>Non</button></p>
          : <button type="button" class="btn cc-btn-discret align-start" onClick={() => setEffacer(true)}><Icon name="delete" size={18} />Supprimer ce sujet</button>)}
      </div>
      <p class="meta">Ton sujet est gardé sur ce téléphone.</p>
    </div>
  );
}
