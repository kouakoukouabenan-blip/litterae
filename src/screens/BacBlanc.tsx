import { introSujet } from "../components/EnonceDissertation";
import { useEffect, useRef, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { PageHeader } from "../components/PageHeader";
import { Icon } from "../components/Icon";
import { Texte } from "../components/Texte";
import { LockPanel } from "../components/LockPanel";
import { NotFound } from "./NotFound";
import { TexteEtudieBloc } from "./Commentaire";
import { fourchette, nomFraction, texteEtudie } from "./ResumeExercices";
import { CC } from "../data/cc-donnees";
import { exerciceRS } from "../data/resume-donnees";
import { SUJETS } from "../lib/data";
import { CONSIGNE } from "../lib/entrainement";
import { compterMots } from "../lib/mots";
import { noter } from "../lib/stats";
import {
  BACS_BLANCS, DUREE, NOMS_EXERCICES, bacBlancOuvert, chrono, commencer, duree, ecrireBac, etapesDe, etatBac,
  grille, heure, noteSur20, pause, prochainBac, reprendre, serie, tempsPasse, type EtatBac, type Exercice, type Mode, type SerieBac
} from "../lib/bac-blanc";

// Adresses : #/bac-blanc (entrée et mes bacs blancs), #/bac-blanc/<n> (les trois sujets, l'épreuve, puis la correction).

const ORDRE: Exercice[] = ["rs", "cc", "diss"];
const lienCorrige = (s: SerieBac, ex: Exercice) => ex === "rs" ? `#/rs/corrige/${s.rs}` : ex === "cc" ? `#/cc/corriges/${s.cc}` : `#/sujets/${s.diss}`;

/** Ce qu'il faut pour afficher les sujets d'une série (textes reçus avec la clé). */
function sujetsDe(s: SerieBac) {
  const rs = exerciceRS(s.rs), cc = CC.corriges.find(c => c.id === s.cc), diss = SUJETS.find(x => x.num === s.diss);
  return rs && cc && diss && rs.texte && cc.texte ? { rs, cc, diss } : null;
}
type Sujets = NonNullable<ReturnType<typeof sujetsDe>>;

function titreCourt(su: Sujets, ex: Exercice) {
  if (ex === "rs") return `${su.rs.auteur}, « ${su.rs.titre} »`;
  if (ex === "cc") return `${su.cc.auteur}, « ${su.cc.titre} »`;
  const c = su.diss.citation;
  return `${su.diss.auteur.split(" — ")[0]}, « ${c.length > 70 ? c.slice(0, c.lastIndexOf(" ", 68)) + "…" : c} »`;
}

/** Le sujet tel qu'il est posé à l'examen. */
function EnonceSujet({ su, ex }: { su: Sujets; ex: Exercice }) {
  if (ex === "diss") return (
    <div class="bb-enonce">
      <p class="enonce-intro"><Texte text={introSujet(su.diss.num, su.diss.auteur)} auto={false} /></p>
      <blockquote class="bb-citation"><Texte text={`« ${su.diss.citation} »`} /></blockquote>
      <p class="bb-consigne">{CONSIGNE}</p>
    </div>
  );
  if (ex === "cc") return (
    <div class="bb-enonce">
      <TexteEtudieBloc t={su.cc} />
      <p class="bb-consigne"><Texte text={su.cc.consigne} /></p>
    </div>
  );
  const e = su.rs;
  return (
    <div class="bb-enonce">
      <TexteEtudieBloc t={texteEtudie(e)} />
      <ol class="rs-sujet-liste bb-consigne">
        {e.questions.map((q, k) => <li key={k}><Texte text={q.q} /></li>)}
        <li>Résumez ce texte de {e.mots} mots {nomFraction(e)} de son volume. Une marge de 10 % en plus ou en moins est tolérée.</li>
        <li><Texte text={e.pe.consigne} /></li>
      </ol>
    </div>
  );
}

// ——— Entrée : choisir le mode, commencer, retrouver ses bacs blancs ———

export function BacBlancAccueil() {
  const [mode, setMode] = useState<Mode>("entier");
  const ouvert = bacBlancOuvert();
  const p = prochainBac();
  const enCours = p?.e && !p.e.fini ? p : null;
  const nouveau = BACS_BLANCS.find(s => !etatBac(s.n));
  const faits = BACS_BLANCS.map(s => ({ s, e: etatBac(s.n) })).filter(x => x.e);

  const lancer = () => {
    if (!nouveau) return;
    commencer(nouveau.n, mode);
    noter({ t: "ecran", ref: "bac-blanc:debut" });
    location.hash = `#/bac-blanc/${nouveau.n}`;
  };

  return (
    <Page title="Bac blanc" back="#/accueil">
      <div class="reading bac-blanc">
        <PageHeader eyebrow="Français" title="Bac blanc">Trois sujets comme le jour J, tous corrigés. Tu le fais quand tu veux.</PageHeader>
        {!ouvert ? (
          <LockPanel reason="Le Bac blanc fait partie de l'accès complet." contenu={`${BACS_BLANCS.length} bacs blancs : à chaque fois un résumé, un commentaire et une dissertation, avec leurs corrigés.`} />
        ) : (
          <>
            {enCours && (
              <a class="bb-reprendre" href={`#/bac-blanc/${enCours.s.n}`}>
                <span class="bb-reprendre-texte">
                  <strong>Bac blanc {enCours.s.n}{enCours.e!.choix ? ` · ${NOMS_EXERCICES[enCours.e!.choix]}` : ""}</strong>
                  <span class="meta">En pause · {duree(tempsPasse(enCours.e!))} déjà faites</span>
                </span>
                <span class="bb-lien">Reprendre</span>
              </a>
            )}
            {nouveau ? (
              <section class="bb-depart" aria-labelledby="bb-nouveau">
                <h2 id="bb-nouveau" class="section-title">{enCours ? "Ou commencer un autre" : `Bac blanc ${nouveau.n}`}</h2>
                <div class="bb-modes" role="radiogroup" aria-label="Durée">
                  <label class={`bb-mode ${mode === "entier" ? "is-choisi" : ""}`}>
                    <input type="radio" name="bb-mode" checked={mode === "entier"} onChange={() => setMode("entier")} />
                    <span><strong>Épreuve entière</strong><span class="meta">Tu traites un sujet en entier. Chrono de 4 h, comme au bac.</span></span>
                  </label>
                  <label class={`bb-mode ${mode === "partie" ? "is-choisi" : ""}`}>
                    <input type="radio" name="bb-mode" checked={mode === "partie"} onChange={() => setMode("partie")} />
                    <span><strong>Juste une partie</strong><span class="meta">Comprendre, le plan et l'introduction (pour le résumé : les questions et le résumé). Environ 45 min.</span></span>
                  </label>
                </div>
                <p class="bb-note"><Icon name="pause" size={18} /><span>Tu peux faire une pause et reprendre plus tard. Ton brouillon reste sur ton téléphone.</span></p>
                <button type="button" class="btn btn-primary bb-gros" onClick={lancer}>Tirer mes 3 sujets</button>
              </section>
            ) : <p class="meta">Tu as commencé les {BACS_BLANCS.length} bacs blancs. D'autres arrivent bientôt.</p>}

            {faits.length > 0 && (
              <section aria-labelledby="bb-mes">
                <h2 id="bb-mes" class="eyebrow bb-titre-liste">Mes bacs blancs</h2>
                <ul class="bb-liste">
                  {faits.map(({ s, e }) => (
                    <li key={s.n}>
                      <a class="bb-ligne" href={`#/bac-blanc/${s.n}`}>
                        <span class="bb-reprendre-texte">
                          <strong>Bac blanc {s.n}{e!.choix ? ` · ${NOMS_EXERCICES[e!.choix]}` : ""}</strong>
                          <span class="meta">{e!.fini ? `Fini le ${new Date(e!.fini).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · ${duree(e!.ecoule)}` : `En pause · ${duree(tempsPasse(e!))}`}</span>
                        </span>
                        {e!.fini && e!.note != null ? <span class="bb-note-finale">{String(e!.note).replace(".", ",")}/20</span> : <Icon name="chevron_right" size={20} />}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </Page>
  );
}

// ——— Un bac blanc : les sujets, l'épreuve, la correction ———

export function BacBlancScreen({ n }: { n: string }) {
  const s = serie(Number(n));
  const [etat, setEtatBrut] = useState<EtatBac | null>(() => s ? etatBac(s.n) : null);
  if (!s) return <NotFound what="Ce bac blanc n'existe pas." back="#/bac-blanc" />;
  if (!bacBlancOuvert()) return <BacBlancAccueil />;
  const su = sujetsDe(s);
  if (!su) return <NotFound what="Les textes de ce bac blanc ne sont pas encore sur ton téléphone. Reviens avec une connexion." back="#/bac-blanc" />;
  const setEtat = (e: EtatBac | null) => { ecrireBac(s.n, e); setEtatBrut(e); };

  if (!etat) return <Depart s={s} demarrer={mode => setEtat(commencer(s.n, mode))} />;
  if (etat.fini) return <Correction s={s} su={su} etat={etat} setEtat={setEtat} />;
  return <Epreuve s={s} su={su} etat={etat} setEtat={setEtat} />;
}

/** Arrivée par « Ta prochaine action » sur un bac blanc pas encore commencé. */
function Depart({ s, demarrer }: { s: SerieBac; demarrer: (m: Mode) => void }) {
  return (
    <Page title={`Bac blanc ${s.n}`} back="#/bac-blanc">
      <div class="reading bac-blanc">
        <PageHeader eyebrow="Français" title={`Bac blanc ${s.n}`}>Trois sujets comme le jour J. Tu en choisis un.</PageHeader>
        <div class="bb-actions-col">
          <button type="button" class="btn btn-primary bb-gros" onClick={() => demarrer("entier")}>Épreuve entière, 4 h</button>
          <button type="button" class="btn btn-secondary bb-gros" onClick={() => demarrer("partie")}>Juste une partie, 45 min</button>
        </div>
        <p class="bb-note"><Icon name="pause" size={18} /><span>Tu peux faire une pause quand tu veux.</span></p>
      </div>
    </Page>
  );
}

/**
 * Le chrono tourne tant que l'écran est ouvert ; quitter l'appli ou l'écran met en pause.
 * Renvoie aussi `changer`, à utiliser pour tout changement de l'épreuve : il garde le dernier état en mémoire,
 * pour que la mise en pause au départ de l'écran n'efface pas une copie qu'on vient de rendre.
 */
function useChrono(etat: EtatBac, setEtat: (e: EtatBac) => void): [number, (e: EtatBac) => void] {
  const ref = useRef(etat);
  ref.current = etat;
  const [, tic] = useState(0);
  const changer = (e: EtatBac) => { ref.current = e; setEtat(e); };
  useEffect(() => {
    if (!ref.current.depuis && !ref.current.enPauseVoulue) changer(reprendre(ref.current));
    const t = setInterval(() => tic(x => x + 1), 1000);
    const vis = () => {
      if (ref.current.fini) return;
      if (document.visibilityState === "hidden") changer(pause(ref.current));
      else if (!ref.current.enPauseVoulue) changer(reprendre(ref.current));
    };
    document.addEventListener("visibilitychange", vis);
    // Copie rendue : rien à mettre en pause (sinon l'ancien état, sans « fini », reviendrait à l'écran).
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); if (!ref.current.fini) setEtat(pause(ref.current)); };
  }, []);
  return [tempsPasse(etat), changer];
}

function Epreuve({ s, su, etat, setEtat: enregistrer }: { s: SerieBac; su: Sujets; etat: EtatBac; setEtat: (e: EtatBac) => void }) {
  const [passe, setEtat] = useChrono(etat, enregistrer);
  const total = DUREE[etat.mode];
  const min = passe / 60000;
  const enPause = !etat.depuis;
  const mettreEnPause = () => setEtat({ ...pause(etat), enPauseVoulue: true });
  const continuer = () => setEtat(reprendre({ ...etat, enPauseVoulue: false }));

  const barre = (
    <div class="bb-barre" role="timer" aria-live="off">
      <span class="bb-barre-temps">
        <span class="bb-barre-label">{enPause ? "En pause" : "Temps écoulé"}</span>
        <span class="bb-chrono">{chrono(passe)}</span>
      </span>
      {enPause
        ? <button type="button" class="bb-pause" onClick={continuer}><Icon name="play_arrow" size={18} />Reprendre</button>
        : <button type="button" class="bb-pause" onClick={mettreEnPause}><Icon name="pause" size={18} />Pause</button>}
      <span class="bb-jauge" aria-hidden="true"><span style={{ width: `${Math.min(100, (min / total) * 100)}%` }} /></span>
    </div>
  );

  // Pause : l'écran se cache, comme une copie retournée.
  if (enPause && etat.enPauseVoulue) return (
    <Page title={`Bac blanc ${s.n}`} back="#/bac-blanc">
      <div class="reading bac-blanc">
        {barre}
        <div class="bb-en-pause" role="status">
          <h1 class="page-title">Épreuve en pause</h1>
          <p>Le chrono est arrêté à {duree(passe)}. Ton brouillon est gardé sur ton téléphone.</p>
          <button type="button" class="btn btn-primary bb-gros" onClick={continuer}><Icon name="play_arrow" size={20} />Reprendre maintenant</button>
          <a class="btn btn-secondary bb-gros" href="#/bac-blanc">Reprendre plus tard</a>
        </div>
      </div>
    </Page>
  );

  if (!etat.choix) return (
    <Page title={`Bac blanc ${s.n}`} back="#/bac-blanc">
      <div class="reading bac-blanc">
        {barre}
        <PageHeader eyebrow={`Bac blanc ${s.n} · ${etat.mode === "entier" ? "4 h" : "45 min"}`} title="Choisis ton sujet">
          Lis les trois. Prends celui que tu comprends le mieux. Au bac, on prend environ 10 minutes pour choisir.
        </PageHeader>
        {ORDRE.map((ex, k) => (
          <details key={ex} class={`bb-sujet bb-sujet-${ex}`}>
            <summary>
              <span class="bb-sujet-num">Sujet {k + 1} · {NOMS_EXERCICES[ex]}</span>
              <span class="bb-sujet-titre"><Texte text={ex === "diss" ? `« ${su.diss.citation} »` : titreCourt(su, ex)} /></span>
              <span class="bb-lien">Lire le sujet</span>
            </summary>
            <EnonceSujet su={su} ex={ex} />
            <button type="button" class="btn btn-primary bb-gros" onClick={() => { setEtat({ ...etat, choix: ex, etape: 0 }); noter({ t: "ecran", ref: `bac-blanc:${ex}` }); scrollTo(0, 0); }}>
              Je prends le sujet {k + 1}
            </button>
          </details>
        ))}
        <p class="meta bb-centre">À la fin, tu pourras lire le corrigé des trois sujets.</p>
      </div>
    </Page>
  );

  const ex = etat.choix;
  const etapes = etapesDe(etat.mode, ex);
  const i = Math.min(etat.etape, etapes.length - 1);
  const et = etapes[i];
  const derniere = i === etapes.length - 1;
  const texte = etat.brouillon[et.id] ?? "";
  const ecrire = (v: string) => setEtat({ ...etat, brouillon: { ...etat.brouillon, [et.id]: v } });
  const aller = (k: number) => { setEtat({ ...etat, etape: k }); scrollTo(0, 0); };
  const rendre = () => { const e = pause(etat); setEtat({ ...e, fini: Date.now(), coches: [] }); scrollTo(0, 0); };

  // Repère de temps : doux, jamais bloquant.
  const reste = Math.round(et.repere - min);
  const repere = min > total
    ? `Les ${heure(total)} sont passées. Au bac, il faudrait rendre ta copie. Ici, tu peux finir tranquillement.`
    : reste >= 0
      ? `Repère : vers ${heure(et.repere)}, cette étape devrait être finie. Il te reste ${heure(Math.max(1, reste))}.`
      : `Repère : cette étape devait être finie vers ${heure(et.repere)}. Avance un peu plus vite.`;
  const f = ex === "rs" && et.id === "resume" ? fourchette(su.rs) : null;

  return (
    <Page title={`Bac blanc ${s.n}`} back="#/bac-blanc">
      <div class="reading bac-blanc">
        {barre}
        <ol class="bb-etapes" aria-label="Étapes">
          {etapes.map((x, k) => (
            <li key={x.id}>
              <button type="button" class={`bb-etape ${k === i ? "is-active" : ""} ${(etat.brouillon[x.id] ?? "").trim() ? "is-faite" : ""}`} aria-current={k === i ? "step" : undefined} onClick={() => aller(k)}>{x.titre}</button>
            </li>
          ))}
        </ol>
        <p class={`bb-repere ${reste < 0 || min > total ? "is-retard" : ""}`}><Icon name="lightbulb" size={18} /><span>{repere}</span></p>
        <details class="bb-revoir">
          <summary>Revoir le sujet · {NOMS_EXERCICES[ex]}</summary>
          <EnonceSujet su={su} ex={ex} />
        </details>

        <h1 class="bb-etape-titre">{et.titre}</h1>
        <p class="meta">{et.aide}</p>
        {et.lignes > 0 ? (
          <label class="cc-champ bb-champ">
            <span class="sr-only">{et.titre}, mon brouillon</span>
            <textarea class="textarea" rows={et.lignes} value={texte} onInput={ev => ecrire((ev.target as HTMLTextAreaElement).value)} />
            {f && <span class={`meta ${compterMots(texte) >= f.min && compterMots(texte) <= f.max ? "bb-ok" : ""}`}>{compterMots(texte)} mots · la fourchette va de {f.min} à {f.max} mots</span>}
          </label>
        ) : (
          <div class="bb-copie">
            {etapes.filter(x => x.lignes > 0 && (etat.brouillon[x.id] ?? "").trim()).map(x => (
              <section key={x.id}><p class="eyebrow">{x.titre}</p><p class="bb-copie-texte">{etat.brouillon[x.id]}</p></section>
            ))}
            {!etapes.some(x => (etat.brouillon[x.id] ?? "").trim()) && <p class="meta">Ton brouillon est vide pour l'instant.</p>}
          </div>
        )}

        <div class="bb-boutons">
          {i > 0 && <button type="button" class="btn btn-secondary" onClick={() => aller(i - 1)}>Étape précédente</button>}
          {derniere
            ? <button type="button" class="btn btn-primary" onClick={rendre}><Icon name="check" size={20} />Rendre ma copie</button>
            : <button type="button" class="btn btn-primary" onClick={() => aller(i + 1)}>Étape suivante</button>}
        </div>
        {!derniere && <button type="button" class="link-strong bb-rendre-tot" onClick={rendre}>J'ai fini, rendre ma copie</button>}
      </div>
    </Page>
  );
}

function Correction({ s, su, etat, setEtat }: { s: SerieBac; su: Sujets; etat: EtatBac; setEtat: (e: EtatBac | null) => void }) {
  const ex = etat.choix ?? "diss";
  const g = grille(etat.mode, ex);
  const coches = etat.coches ?? [];
  const note = noteSur20(etat.mode, ex, coches);
  const cocher = (k: number) => {
    const c = coches.includes(k) ? coches.filter(x => x !== k) : [...coches, k];
    setEtat({ ...etat, coches: c, note: noteSur20(etat.mode, ex, c) });
  };
  const etapes = etapesDe(etat.mode, ex);
  return (
    <Page title={`Bac blanc ${s.n}`} back="#/bac-blanc">
      <div class="reading bac-blanc">
        <PageHeader eyebrow={`Bac blanc ${s.n} · ${NOMS_EXERCICES[ex]} · ${duree(etat.ecoule)}`} title="Corrige-toi">
          Ouvre le corrigé, compare-le à ta copie, puis coche ce que tu as réussi.
        </PageHeader>
        <a class="btn btn-primary bb-gros" href={lienCorrige(s, ex)}><Icon name="history_edu" size={20} />Lire le corrigé de mon sujet</a>

        <h2 class="section-title bb-grille-titre">Ma grille</h2>
        <fieldset class="bb-grille">
          <legend class="sr-only">Ma grille</legend>
          {g.map((c, k) => (
            <label key={k} class="bb-critere">
              <input type="checkbox" checked={coches.includes(k)} onChange={() => cocher(k)} />
              <span>{c.texte}</span>
              <span class="meta">{c.points} pt{c.points > 1 ? "s" : ""}</span>
            </label>
          ))}
        </fieldset>
        <p class="bb-note-estimee"><span>Note estimée{etat.mode === "partie" ? " sur cette partie" : ""}</span><strong>{String(note).replace(".", ",")}/20</strong></p>
        <p class="meta">C'est une estimation : au bac, le correcteur juge aussi la qualité de tes idées.</p>

        <details class="cc-plie">
          <summary>Relire ma copie</summary>
          <div class="bb-copie">
            {etapes.filter(x => (etat.brouillon[x.id] ?? "").trim()).map(x => (
              <section key={x.id}><p class="eyebrow">{x.titre}</p><p class="bb-copie-texte">{etat.brouillon[x.id]}</p></section>
            ))}
          </div>
        </details>

        <section aria-labelledby="bb-autres">
          <h2 id="bb-autres" class="eyebrow bb-titre-liste">Les corrigés des autres sujets</h2>
          <ul class="bb-liste">
            {ORDRE.filter(x => x !== ex).map(x => (
              <li key={x}><a class="bb-ligne" href={lienCorrige(s, x)}>
                <span class="bb-reprendre-texte"><strong>{NOMS_EXERCICES[x]}</strong><span class="meta"><Texte text={titreCourt(su, x)} /></span></span>
                <span class="bb-lien">Voir</span>
              </a></li>
            ))}
          </ul>
        </section>

        <div class="bb-boutons">
          <a class="btn btn-secondary" href="#/bac-blanc">Mes bacs blancs</a>
        </div>
        <button type="button" class="link-strong bb-rendre-tot" onClick={() => { setEtat(null); scrollTo(0, 0); }}>Refaire ce bac blanc</button>
      </div>
    </Page>
  );
}
