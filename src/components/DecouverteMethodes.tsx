import { useEffect, useRef, useState } from "preact/hooks";
import { MATIERES, METHODES, useMethode, type Methode } from "../lib/methodes";
import { write } from "../lib/storage";
import { useRoute } from "../lib/router";
import { choixAFaire, choixFait, repereAMontrer, repereVu } from "../lib/decouverte-methodes";
import { IconeMethode } from "./Marque";
import { animerMethode } from "./ChoixMethode";
import { CLASSES, choisirClasse, choisirEnClasse, classe, methodeDevinee, nomClasse, ordonner, plusTard } from "../lib/classe";

const DESCRIPTION: Record<string, string> = {
  dissertation: "Comprendre un sujet, trouver des arguments, rédiger ta copie.",
  commentaire: "Lire un texte de près et rédiger ton commentaire.",
  resume: "Réduire un texte argumentatif en gardant ses idées."
};
const AVEC_ARTICLE: Record<string, string> = {
  dissertation: "la Dissertation littéraire",
  commentaire: "le Commentaire composé",
  resume: "le Résumé de texte argumentatif"
};

const surAccueil = () => ["", "#", "#/", "#/accueil"].includes(location.hash);

/** Tout premier lancement : l'élève dit sa classe, puis ce qu'il travaille en classe (seulement s'il arrive sur l'accueil). */
export function PremierChoix() {
  const [visible, setVisible] = useState(() => choixAFaire() && surAccueil());
  const [etape, setEtape] = useState<"classe" | "methode">(() => classe() ? "methode" : "classe");
  const [, choisir] = useMethode();
  if (!visible) return null;
  const c = classe();
  const prendre = (m: Methode) => {
    if (!m.prete) return;
    write("methode", m.id);
    choisir(m.id);
    if (c && c !== "autre") choisirEnClasse(m.id);
    choixFait();
    animerMethode(m);
    setVisible(false);
  };
  if (etape === "classe") return (
    <div class="premier-choix" role="dialog" aria-modal="true" aria-labelledby="premier-choix-titre">
      <div class="premier-choix-inner">
        <p class="premier-choix-marque">Litter<span>ae</span></p>
        <h1 id="premier-choix-titre" class="premier-choix-titre">Tu es en quelle classe ?</h1>
        <p class="premier-choix-sous">Litterae met en avant ce qui te sert le plus. Tout reste ouvert à tous.</p>
        <ul class="premier-choix-liste premier-choix-classes">
          {CLASSES.map(x => (
            <li key={x.id}>
              <button type="button" class="premier-choix-classe" onClick={() => { choisirClasse(x.id); setEtape("methode"); }}>{x.nom}</button>
            </li>
          ))}
          <li>
            <button type="button" class="premier-choix-classe" onClick={() => { choisirClasse("autre"); setEtape("methode"); }}>
              Autre<span class="premier-choix-classe-detail">Collège, université, concours, professeur, parent…</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
  const auLycee = !!c && c !== "autre";
  const devinee = methodeDevinee(c);
  const ordre = (liste: Methode[]) => auLycee ? ordonner(liste).sort((a, b) => (a.id === devinee ? -1 : b.id === devinee ? 1 : 0)) : liste;
  return (
    <div class="premier-choix" role="dialog" aria-modal="true" aria-labelledby="premier-choix-titre">
      <div class="premier-choix-inner">
        <p class="premier-choix-marque">Litter<span>ae</span></p>
        <h1 id="premier-choix-titre" class="premier-choix-titre">{auLycee ? "En classe, vous travaillez sur quoi en ce moment ?" : "Que veux-tu travailler ?"}</h1>
        <p class="premier-choix-sous">Tu pourras changer quand tu veux.</p>
        {MATIERES.map(x => x.prete ? (
          <section key={x.id} class="premier-choix-matiere">
            <h2 class="premier-choix-matiere-nom">{x.nom}</h2>
            <ul class="premier-choix-liste">
              {ordre(METHODES.filter(m => m.matiere === x.id)).map(m => {
                const tard = plusTard(m, c);
                return (
                  <li key={m.id}>
                    <button type="button" class={`premier-choix-carte ${m.prete ? "" : "is-bientot"} ${m.id === devinee ? "is-devinee" : ""} ${tard ? "is-plus-tard" : ""}`} disabled={!m.prete}
                      style={{ "--m": m.couleur, "--m-fond": m.fond, "--m-encre": m.encre }} onClick={() => prendre(m)}>
                      <span class="premier-choix-icone"><IconeMethode id={m.id} /></span>
                      <span class="premier-choix-texte">
                        <strong>{m.nom}</strong>
                        <span>{!m.prete ? "Bientôt dans Litterae" : tard ? `${tard}, mais tu peux déjà la découvrir.` : DESCRIPTION[m.id]}</span>
                        {m.id === devinee && <em class="premier-choix-moment">En général, à ce moment de l'année en {nomClasse(c)}</em>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <p key={x.id} class="premier-choix-autre"><strong>{x.nom}</strong><span>Bientôt</span></p>
        ))}
        <button type="button" class="link-btn premier-choix-pas-lycee" onClick={() => setEtape("classe")}>Changer de classe</button>
      </div>
    </div>
  );
}

/** Quelque chose occupe déjà l'écran : le repère attend. */
export const occupe = () => !!document.querySelector("#splash, .install-gate, .premier-choix, dialog[open], .transition-methode, .salle-entree, .menu-matiere-fond, .repere-methode, .relance-paiement, .guide-accueil");

interface Position { top: number; left: number; largeur: number; fleche: number; trou: { top: number; left: number; width: number; height: number } }

/**
 * Petit repère sous le bouton de méthode de la barre du haut : « Il y a aussi le Commentaire composé. »
 * Le fond est légèrement assombri autour du bouton (Atikan, 2026-12-16) ; il disparaît au premier toucher, n'importe où.
 */
export function RepereMethode() {
  const { path } = useRoute();
  const section = path[0] ?? "accueil";
  const [active] = useMethode();
  const [pos, setPos] = useState<Position | null>(null);
  const bouton = useRef<HTMLElement | null>(null);
  const bulle = useRef<HTMLDivElement>(null);
  // Juste après le tout premier choix, le repère suit.
  const [tour, setTour] = useState(0);
  useEffect(() => {
    const fn = () => setTour(n => n + 1);
    addEventListener("choix-methode-fait", fn);
    return () => removeEventListener("choix-methode-fait", fn);
  }, []);

  const placer = () => {
    const b = bouton.current;
    if (!b) return;
    // La bulle reste toujours entière dans l'écran : alignée sur le bord droit du bouton si possible,
    // sinon poussée vers l'intérieur ; la petite flèche continue de viser le milieu du bouton.
    const r = b.getBoundingClientRect();
    const ecran = document.documentElement.clientWidth || innerWidth;
    const largeur = Math.min(250, ecran - 24);
    const left = Math.min(Math.max(12, r.right + 4 - largeur), ecran - 12 - largeur);
    const fleche = Math.min(Math.max(12, r.left + r.width / 2 - left - 6), largeur - 24);
    setPos({ top: r.bottom + 12, left, largeur, fleche, trou: { top: r.top - 4, left: r.left - 4, width: r.width + 8, height: r.height + 8 } });
  };
  const fermer = () => { bouton.current?.classList.remove("repere-actif"); bouton.current = null; setPos(null); };

  // Attend un écran libre sur l'accueil, puis montre le repère (jusqu'à 40 secondes d'attente).
  useEffect(() => {
    if (section !== "accueil" || pos || !repereAMontrer()) return;
    let essais = 0;
    const t = setInterval(() => {
      if (++essais > 50) return clearInterval(t);
      if (occupe() || document.visibilityState !== "visible") return;
      const b = document.querySelector<HTMLElement>(".topbar .methode-bouton");
      if (!b || !b.getBoundingClientRect().width) return;
      clearInterval(t);
      bouton.current = b;
      b.classList.add("repere-actif");
      repereVu();
      placer();
    }, 800);
    return () => clearInterval(t);
  }, [section, tour]);

  useEffect(() => {
    if (!pos) return;
    // Un toucher sur la bulle elle-même ne la retire pas tout de suite : sinon le doigt « tombe »
    // sur ce qu'il y a dessous (le devoir du jour, par exemple). La bulle se ferme au clic, sans rien ouvrir.
    const toucher = (e: Event) => { if (!(e.target instanceof Node && bulle.current?.contains(e.target))) fermer(); };
    // Le toucher qui ouvre le choix de méthode ferme aussi le repère.
    const t = setTimeout(() => document.addEventListener("pointerdown", toucher), 300);
    addEventListener("resize", placer);
    addEventListener("hashchange", toucher);
    return () => { clearTimeout(t); document.removeEventListener("pointerdown", toucher); removeEventListener("resize", placer); removeEventListener("hashchange", toucher); };
  }, [!!pos]);

  if (!pos) return null;
  const autres = METHODES.filter(m => m.prete && m.id !== active.id).map(m => AVEC_ARTICLE[m.id] ?? m.nom);
  return (<>
    <div class="repere-voile" aria-hidden="true" style={{ top: `${pos.trou.top}px`, left: `${pos.trou.left}px`, width: `${pos.trou.width}px`, height: `${pos.trou.height}px` }} />
    <div ref={bulle} class="repere-methode" role="status" onClick={e => { e.preventDefault(); e.stopPropagation(); fermer(); }} style={{ top: `${pos.top}px`, left: `${pos.left}px`, width: `${pos.largeur}px`, "--fleche": `${pos.fleche}px` }}>
      <p><strong>Il y a aussi {autres.join(" et ")}.</strong> Touche ici pour changer de méthode.</p>
      <button type="button" class="repere-methode-ok">Compris</button>
    </div>
  </>);
}
