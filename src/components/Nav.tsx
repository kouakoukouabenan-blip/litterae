import { useLayoutEffect, useRef } from "preact/hooks";
import { useRoute } from "../lib/router";
import { read, write } from "../lib/storage";
import { Icon } from "./Icon";
import { useQuestions } from "../lib/contact";
import { useMethode } from "../lib/methodes";

/** Pastille sur « Mon espace » quand l'auteur a répondu à une question. */
function Pastille() {
  const { nouvellesReponses } = useQuestions();
  if (!nouvellesReponses) return null;
  return <span class="nav-pastille" aria-label={`${nouvellesReponses} nouvelle${nouvellesReponses > 1 ? "s" : ""} réponse${nouvellesReponses > 1 ? "s" : ""}`} />;
}

// « Mon espace » est à part : le rond à côté de la barre du bas sur téléphone, l'icône en haut à droite (EspaceBouton) sur grand écran.
const ITEMS = [
  { section: "accueil", label: "Accueil", icon: "home" },
  { section: "cours", label: "Cours", icon: "menu_book" },
  { section: "sujets", label: "Sujets", icon: "history_edu", lien: "entrainement" },
  { section: "oeuvres", label: "Œuvres", icon: "local_library" }
] as const;

/** Pages à deux onglets : l'onglet de la barre du bas qui les regroupe. */
const DOUBLES: Record<string, string> = { cours: "cours", outils: "cours", entrainement: "sujets", sujets: "sujets", devoir: "sujets", oeuvres: "oeuvres", "mes-fiches": "oeuvres" };

/**
 * Retient le dernier des deux onglets ouvert dans chaque partie (et la rubrique de la boîte à outils),
 * pour y revenir en touchant la barre du bas. Renvoie l'adresse à ouvrir pour chaque partie.
 */
function useDerniersOnglets() {
  const { path, params } = useRoute();
  const partie = path.length === 1 ? DOUBLES[path[0]] : undefined;
  if (partie) {
    const vue = path[0] === "outils" ? params.get("vue") : null;
    const adresse = vue ? `outils?vue=${vue}` : path[0];
    if (read(`onglet-${partie}`, "") !== adresse) write(`onglet-${partie}`, adresse);
  }
  const [methode] = useMethode();
  if (path[0] === "cc" && path.length === 2) {
    const partieCC = path[1] === "cours" || path[1] === "outils" || path[1] === "figures" ? "cours" : path[1] === "genres" || path[1] === "tonalites" ? "genres" : "sujets";
    const adresseCC = `cc/${path[1]}`;
    if (read(`onglet-cc-${partieCC}`, "") !== adresseCC) write(`onglet-cc-${partieCC}`, adresseCC);
  }
  // Résumé de texte : ses propres onglets Cours, Exercices et Outils.
  if (path[0] === "rs" && path.length === 2) {
    const partieRS = ["sujets", "entrainement", "bac"].includes(path[1]) ? "sujets" : ["outils", "aide"].includes(path[1]) ? "outils" : "";
    if (partieRS && read(`onglet-rs-${partieRS}`, "") !== path[1]) write(`onglet-rs-${partieRS}`, path[1]);
  }
  if (methode.id === "resume") return (i: (typeof ITEMS)[number]) =>
    i.section === "cours" ? "#/rs/cours" : i.section === "sujets" ? `#/rs/${read("onglet-rs-sujets", "sujets")}` : i.section === "oeuvres" ? `#/rs/${read("onglet-rs-outils", "outils")}` : `#/${read(`onglet-${i.section}`, i.section)}`;
  // Commentaire composé : la barre du bas mène à ses propres leçons et sujets.
  if (methode.id === "commentaire") return (i: (typeof ITEMS)[number]) =>
    i.section === "cours" ? `#/${read("onglet-cc-cours", "cc/cours")}` : i.section === "sujets" ? `#/${read("onglet-cc-sujets", "cc/corriges")}` : i.section === "oeuvres" ? `#/${read("onglet-cc-genres", "cc/genres")}` : `#/${read(`onglet-${i.section}`, i.section)}`;
  return (i: (typeof ITEMS)[number]) => `#/${read(`onglet-${i.section}`, "lien" in i ? i.lien : i.section)}`;
}

/** Commentaire composé : l'onglet Œuvres devient Genres. Résumé : Sujets devient Exercices et Œuvres devient Outils. */
function useLibelle() {
  const [methode] = useMethode();
  if (methode.id === "resume") return (i: (typeof ITEMS)[number]) =>
    i.section === "sujets" ? { label: "Exercices", icon: "history_edu" as const } : i.section === "oeuvres" ? { label: "Outils", icon: "tune" as const } : i;
  return (i: (typeof ITEMS)[number]) => methode.id === "commentaire" && i.section === "oeuvres" ? { label: "Genres", icon: "account_tree" as const } : i;
}

function useSection() {
  const [premier, second] = useRoute().path;
  // Commentaire composé : les leçons et outils vont avec Cours, les corrigés et l'entraînement avec Sujets.
  if (premier === "rs") return second === "cours" || second === "texte" || second === "formation" ? "cours" : second === "sujets" || second === "entrainement" || second === "bac" || second === "corrige" || second === "atelier" ? "sujets" : second === "outils" || second === "aide" ? "oeuvres" : "accueil";
  if (premier === "cc") return second === "cours" || second === "outils" || second === "figures" || second === "formation" ? "cours" : second === "corriges" || second === "entrainement" || second === "atelier" ? "sujets" : second === "genres" || second === "tonalites" ? "oeuvres" : "accueil";
  const section = premier ?? "accueil";
  // Les sujets d'entraînement et « J'ai un devoir » sont des onglets de Sujets ; la boîte à outils se range avec le cours.
  return ["defi", "revisions", "progres", "parcours"].includes(section) ? "accueil" : ["acces", "devoirs", "collection"].includes(section) ? "carnet" : section === "entrainement" || section === "devoir" || section === "mon-sujet" ? "sujets" : section === "outils" || section === "formation" ? "cours" : section === "mes-fiches" ? "oeuvres" : section;
}

/** Onglets dans la barre du haut, sur tablette et ordinateur. */
export function NavTabs() {
  const current = useSection();
  const lien = useDerniersOnglets();
  const libelle = useLibelle();
  return (
    <nav class="nav-tabs" aria-label="Navigation principale">
      {ITEMS.map(i => (
        <a key={i.section} href={lien(i)} class="nav-tab" aria-current={current === i.section ? "page" : undefined}>
          {libelle(i).label}
        </a>
      ))}
    </nav>
  );
}

/**
 * Passage d'un onglet à l'autre en touchant la barre : le contenu arrive du côté où l'élève est allé,
 * comme pour les onglets en haut de page (Segments). Un lien dans la page ou « Retour » ne glisse pas.
 */
function useGlissement(rang: number) {
  const avant = useRef(rang), touchee = useRef(false);
  useLayoutEffect(() => {
    const de = avant.current;
    avant.current = rang;
    if (!touchee.current || rang === de) return;
    touchee.current = false;
    const racine = document.documentElement;
    racine.dataset.glisse = rang > de ? "droite" : "gauche";
    const t = setTimeout(() => { delete racine.dataset.glisse; }, 450);
    return () => clearTimeout(t);
  }, [rang]);
  return (cible: number) => { touchee.current = cible !== avant.current; };
}

/** Barre du bas, sur téléphone : les quatre parties dans une barre flottante, « Mon espace » dans son propre rond à côté. */
export function BottomNav() {
  const current = useSection();
  const lien = useDerniersOnglets();
  const libelle = useLibelle();
  const dansEspace = current === "carnet";
  const rang = ITEMS.findIndex(i => i.section === current);
  const toucher = useGlissement(dansEspace ? ITEMS.length : rang);
  // Hors des quatre parties, la pastille s'efface là où elle était.
  const place = useRef(0);
  if (rang >= 0) place.current = rang;
  return (
    <nav class="bottom-nav" aria-label="Navigation principale">
      <div class="bottom-nav-barre">
        <span class={`bottom-nav-curseur${rang < 0 ? " est-cache" : ""}`} style={{ transform: `translateX(${place.current * 100}%)` }} aria-hidden="true" />
        {ITEMS.map((i, k) => {
          const active = current === i.section;
          return (
            <a key={i.section} href={lien(i)} class="bottom-nav-item" aria-current={active ? "page" : undefined} onClick={() => toucher(k)}>
              <Icon name={libelle(i).icon} filled={active} />
              <span>{libelle(i).label}</span>
            </a>
          );
        })}
      </div>
      <a href="#/carnet" class="bottom-nav-item bottom-nav-espace" aria-label="Mon espace" aria-current={dansEspace ? "page" : undefined} onClick={() => toucher(ITEMS.length)}>
        <span class="bottom-nav-icone"><Icon name="person" filled={dansEspace} /><Pastille /></span>
        <span>Espace</span>
      </a>
    </nav>
  );
}

/** « Mon espace » (clé d'accès, carnet, questions à l'auteur) : icône de profil dans la barre du haut, sur tablette et ordinateur. */
export function EspaceBouton() {
  const actif = useSection() === "carnet";
  return (
    <a class="icon-btn espace-btn" href="#/carnet" aria-label="Mon espace" aria-current={actif ? "page" : undefined}>
      <Icon name="person" filled={actif} /><Pastille />
    </a>
  );
}
