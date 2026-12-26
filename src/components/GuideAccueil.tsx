import { useEffect, useState } from "preact/hooks";
import { useRoute } from "../lib/router";
import { guideAVoir, guideBarreAVoir, guideBarreVu, guideMethodeAVoir, guideMethodeVu, guideVu, repereVu } from "../lib/decouverte-methodes";
import { useMethode } from "../lib/methodes";
import { classe, nomClasse } from "../lib/classe";
import { guideOnglet, guideOngletVu, type Etape } from "../lib/guides-onglets";
import { occupe } from "./DecouverteMethodes";

/**
 * Guide de l'accueil (Atikan, 2026-12-16) : après le choix de la classe et de la méthode,
 * tout l'écran s'assombrit sauf l'endroit montré, avec une bulle qui explique.
 * Un toucher n'importe où passe à la bulle suivante. Revu depuis Mon espace.
 * Les mêmes bulles présentent chaque onglet de la barre du bas à sa première ouverture (lib/guides-onglets.ts).
 */

const COMMUNES: Etape[] = [
  { cible: ".topbar .methode-bouton", titre: "Changer de méthode", texte: () => "Touche ici pour passer de la Dissertation au Commentaire composé ou au Résumé de texte." },
  {
    cible: ".topbar .espace-btn|.bottom-nav-espace", titre: "Changer de classe",
    texte: () => {
      const c = classe();
      const ici = c && c !== "autre" ? `Tu es en ${nomClasse(c)}. ` : "";
      return `${ici}Touche ici, puis « Ma classe », pour changer de classe ou dire ce que vous travaillez en classe.`;
    }
  },
  { cible: ".prochaine", titre: "Ta prochaine action", texte: () => "Chaque jour, Litterae te propose ici une chose à faire." }
];

/** Élèves déjà habitués à l'ancienne disposition : ce qui a changé de place. */
const BARRE: Etape[] = [
  { cible: ".bottom-nav-barre", titre: "Une nouvelle barre", texte: () => "Tes onglets sont ici. Touche « Accueil » pour revenir à cette page." },
  { cible: ".bottom-nav-espace", titre: "Mon espace a changé de place", texte: () => "L'icône n'est plus en haut de l'écran. Touche ce rond pour retrouver ta clé, ta classe et ta progression." }
];

const FORMATION: Etape = { cible: ".formation-tuile", titre: "La formation", texte: () => "13 étapes courtes, avec des points à gagner, pour apprendre la méthode en t'amusant." };
const DEVOIRS: Etape = { cible: ".devoirs-lien", titre: "Devoirs de ton professeur", texte: () => "Ton professeur te donne un code : tu composes ici, dans l'appli, et tu reçois ta note." };

/** Ce que chaque méthode offre sur son accueil (Atikan, 2026-12-16 : le guide revient à la première visite de chaque méthode). */
const PAR_METHODE: Record<string, Etape[]> = {
  dissertation: [
    { cible: ".accueil-recherche .field", titre: "Chercher un livre", texte: () => "Tape un thème, un auteur ou une idée : Litterae te montre les œuvres qui peuvent illustrer tes arguments." },
    { cible: ".accueil-boutons a[href='#/devoir']", titre: "J'ai un devoir", texte: () => "Colle ton sujet pour trouver des pistes. Ce n'est pas une IA : c'est toi qui rédiges." },
    { cible: ".choix-methode", titre: "Apprendre la méthode", texte: () => "Des leçons courtes, chacune avec son petit quiz." },
    { cible: ".choix-corriges", titre: "Sujets corrigés", texte: () => "Des dissertations modèles, pour voir ce qu'on attend d'une bonne copie." },
    { cible: ".choix-entrainer", titre: "M'entraîner", texte: () => "De vrais sujets du bac à traiter pas à pas. Ton travail reste sur ton téléphone." },
    { cible: ".choix-outils", titre: "Boîte à outils", texte: () => "Dictionnaire, formules, arguments et perfectionnement de la langue." },
    FORMATION, DEVOIRS
  ],
  commentaire: [
    { cible: ".choix-methode", titre: "Les cours", texte: () => "Toute la méthode du commentaire composé, leçon par leçon, avec des quiz." },
    { cible: ".choix-figures", titre: "Figures de style", texte: () => "Les figures à repérer dans un texte, avec des exercices." },
    { cible: ".choix-genres", titre: "Genres et tonalités", texte: () => "Roman, théâtre, poésie, et les tonalités qui donnent le ton d'un texte." },
    { cible: ".choix-corriges", titre: "Exercices corrigés", texte: () => "Des commentaires modèles, du texte jusqu'à la copie." },
    { cible: ".choix-entrainer", titre: "M'entraîner", texte: () => "Des textes à commenter toi-même." },
    { cible: ".choix-outils", titre: "Outils", texte: () => "Des formules pour ta copie et les cours de perfectionnement de la langue." },
    FORMATION, DEVOIRS
  ],
  resume: [
    { cible: ".choix-methode", titre: "Les cours", texte: () => "Toute la méthode du résumé, leçon par leçon, avec des quiz." },
    { cible: ".choix-bac", titre: "Sujets du bac", texte: () => "De vrais sujets de résumé tombés au bac, avec leur corrigé." },
    { cible: ".choix-corriges", titre: "Textes corrigés", texte: () => "Des textes expliqués pas à pas, jusqu'au résumé final." },
    { cible: ".choix-entrainer", titre: "M'entraîner", texte: () => "Des textes à résumer, des plus courts aux plus longs." },
    { cible: ".choix-outils", titre: "Outils", texte: () => "Le calculateur de mots, un aide-mémoire et le perfectionnement de la langue." },
    FORMATION, DEVOIRS
  ]
};

/** Première visite d'une autre méthode : une bulle d'accueil sur le bouton de méthode, puis ce qu'elle offre. */
const AVEC_ARTICLE: Record<string, string> = { dissertation: "la Dissertation littéraire", commentaire: "le Commentaire composé", resume: "le Résumé de texte" };
const bienvenue = (nom: string): Etape => ({ cible: ".topbar .methode-bouton", titre: `Bienvenue dans ${nom}`, texte: () => "Voici ce que tu trouves ici. Tu peux revenir à ton autre méthode en touchant ce bouton." });

interface Place { trou: { top: number; left: number; width: number; height: number }; bulle: { top?: number; bottom?: number; left: number; width: number }; fleche: number; dessous: boolean; collee?: boolean }

const visible = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).getBoundingClientRect().width > 0;
/** Première cible visible parmi les choix séparés par « | » (barre du bas sur téléphone, onglets en haut sur ordinateur). */
const trouver = (cible: string) => cible.split("|").map(c => document.querySelector<HTMLElement>(c)).find(visible) ?? null;

/** Place qu'il faut à la bulle au-dessus ou au-dessous de l'endroit montré. Sinon (petit écran), elle se pose en bas, par-dessus. */
const HAUTEUR_BULLE = 215;

function placer(el: HTMLElement): Place {
  const r = el.getBoundingClientRect();
  const ecran = document.documentElement.clientWidth || innerWidth;
  const haut = innerHeight;
  const marge = 6;
  const trou = { top: r.top - marge, left: r.left - marge, width: r.width + 2 * marge, height: r.height + 2 * marge };
  const width = Math.min(300, ecran - 24);
  const left = Math.min(Math.max(12, r.left + r.width / 2 - width / 2), ecran - 12 - width);
  const fleche = Math.min(Math.max(14, r.left + r.width / 2 - left - 6), width - 26);
  const dessous = haut - trou.top - trou.height >= HAUTEUR_BULLE;
  if (!dessous && trou.top < HAUTEUR_BULLE) return { trou, bulle: { bottom: 12, left, width }, fleche, dessous, collee: true };
  return dessous
    ? { trou, bulle: { top: trou.top + trou.height + 12, left, width }, fleche, dessous }
    : { trou, bulle: { bottom: haut - trou.top + 12, left, width }, fleche, dessous };
}

export function GuideAccueil() {
  const { path } = useRoute();
  const section = path[0] ?? "accueil", page = path.join("/");
  const [demande, setDemande] = useState(0);
  const [etapes, setEtapes] = useState<Etape[] | null>(null);
  const [i, setI] = useState(0);
  const [place, setPlace] = useState<Place | null>(null);
  const [active] = useMethode();
  const [pour, setPour] = useState<string>("general");

  useEffect(() => {
    const fn = () => setDemande(n => n + 1);
    addEventListener("guide-accueil", fn);
    addEventListener("choix-methode-fait", fn);
    return () => { removeEventListener("guide-accueil", fn); removeEventListener("choix-methode-fait", fn); };
  }, []);

  // Attend un accueil libre (fin de l'animation de méthode, pas de fenêtre ouverte), puis commence.
  useEffect(() => {
    if (etapes) return;
    const onglet = section === "accueil" ? undefined : guideOnglet(path, active.id);
    const general = !onglet && guideAVoir();
    const barre = !onglet && !general && guideBarreAVoir();
    if (!onglet && (section !== "accueil" || !(general || barre || guideMethodeAVoir(active.id)))) return;
    const liste = onglet ? onglet.etapes : barre ? BARRE : general ? [...COMMUNES, ...(PAR_METHODE[active.id] ?? [])] : [bienvenue(AVEC_ARTICLE[active.id] ?? active.nom), ...(PAR_METHODE[active.id] ?? [])];
    let essais = 0;
    const t = setInterval(() => {
      if (++essais > 60) return clearInterval(t);
      if (occupe() || document.visibilityState !== "visible") return;
      const presentes = liste.filter(e => trouver(e.cible));
      if (!presentes.length) return;
      clearInterval(t);
      setI(0);
      setPour(onglet ? `onglet:${onglet.id}` : barre ? "barre" : general ? "general" : active.id);
      setEtapes(presentes);
    }, 600);
    return () => clearInterval(t);
  }, [page, demande, !!etapes, active.id]);

  // Bouton « retour » du téléphone pendant le guide : on change de page, le guide se ferme (il reviendra la prochaine fois).
  useEffect(() => { setEtapes(null); setPlace(null); }, [page]);

  // Place le trou et la bulle sur l'élément de l'étape (après l'avoir fait venir à l'écran).
  useEffect(() => {
    if (!etapes) return;
    const el = trouver(etapes[i].cible);
    if (!visible(el)) { suivant(); return; }
    setPlace(null);
    const r = el.getBoundingClientRect();
    const fixe = !!el.closest(".topbar, .bottom-nav");
    if (!fixe && (r.top < 70 || r.bottom > innerHeight - 90)) el.scrollIntoView({ block: "center", behavior: "smooth" });
    const t = setTimeout(() => setPlace(placer(el)), fixe ? 50 : 450);
    const re = () => setPlace(placer(el));
    addEventListener("resize", re);
    return () => { clearTimeout(t); removeEventListener("resize", re); };
  }, [etapes, i]);

  const finir = () => {
    if (pour.startsWith("onglet:")) {
      guideOngletVu(pour.slice("onglet:".length));
      scrollTo({ top: 0, behavior: "smooth" });
    } else if (pour === "barre") {
      guideBarreVu();
    } else {
      if (pour === "general") { guideVu(); repereVu(); guideBarreVu(); }
      guideMethodeVu(active.id);
    }
    setEtapes(null); setPlace(null);
  };
  function suivant() { if (!etapes || i >= etapes.length - 1) finir(); else setI(i + 1); }

  if (!etapes) return null;
  const e = etapes[i];
  const dernier = i === etapes.length - 1;
  return (
    <div class={`guide-accueil ${place ? "a-trou" : ""}`} role="dialog" aria-modal="true" aria-label="Guide" onClick={ev => { ev.preventDefault(); ev.stopPropagation(); suivant(); }}>
      {place && <>
        <div class="guide-trou" style={{ top: `${place.trou.top}px`, left: `${place.trou.left}px`, width: `${place.trou.width}px`, height: `${place.trou.height}px` }} />
        <div key={i} class={`guide-bulle ${place.dessous ? "" : "is-dessus"} ${place.collee ? "sans-fleche" : ""}`} style={{
          ...(place.bulle.top !== undefined ? { top: `${place.bulle.top}px` } : { bottom: `${place.bulle.bottom}px` }),
          left: `${place.bulle.left}px`, width: `${place.bulle.width}px`, "--fleche": `${place.fleche}px`
        }}>
          {etapes.length > 1 && <p class="guide-compte">{i + 1} / {etapes.length}</p>}
          <p><strong>{e.titre}</strong>{e.texte()}</p>
          <div class="guide-actions">
            {!dernier && <button type="button" class="guide-passer" onClick={ev => { ev.stopPropagation(); finir(); }}>Passer</button>}
            <button type="button" class="guide-suivant">{dernier ? "J'ai compris" : "Suivant"}</button>
          </div>
        </div>
      </>}
    </div>
  );
}
