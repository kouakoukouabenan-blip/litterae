import { useEffect, useState } from "preact/hooks";
import { useRoute } from "../lib/router";
import { guideAVoir, guideVu, repereVu } from "../lib/decouverte-methodes";
import { classe, nomClasse } from "../lib/classe";
import { occupe } from "./DecouverteMethodes";

/**
 * Guide de l'accueil (Atikan, 2026-12-16) : après le choix de la classe et de la méthode,
 * tout l'écran s'assombrit sauf l'endroit montré, avec une bulle qui explique.
 * Un toucher n'importe où passe à la bulle suivante. Revu depuis Mon espace.
 */
interface Etape { cible: string; titre: string; texte: () => string }

const ETAPES: Etape[] = [
  { cible: ".topbar .methode-bouton", titre: "Changer de méthode", texte: () => "Touche ici pour passer de la Dissertation au Commentaire composé ou au Résumé de texte." },
  {
    cible: ".topbar .espace-btn", titre: "Changer de classe",
    texte: () => {
      const c = classe();
      const ici = c && c !== "autre" ? `Tu es en ${nomClasse(c)}. ` : "";
      return `${ici}Touche ici, puis « Ma classe », pour changer de classe ou dire ce que vous travaillez en classe.`;
    }
  },
  { cible: ".prochaine", titre: "Ta prochaine action", texte: () => "Chaque jour, Litterae te propose ici une chose à faire." },
  { cible: ".accueil-boutons a[href='#/devoir']", titre: "J'ai un devoir", texte: () => "Colle ton sujet pour trouver des pistes. Ce n'est pas une IA : c'est toi qui rédiges." },
  { cible: ".choix-outils", titre: "Boîte à outils", texte: () => "Dictionnaire, formules, arguments et perfectionnement de la langue : utiles pour toutes les méthodes." }
];

interface Place { trou: { top: number; left: number; width: number; height: number }; bulle: { top?: number; bottom?: number; left: number; width: number }; fleche: number; dessous: boolean }

const visible = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).getBoundingClientRect().width > 0;
/** Première cible visible parmi les choix séparés par « | » (barre du bas sur téléphone, onglets en haut sur ordinateur). */
const trouver = (cible: string) => cible.split("|").map(c => document.querySelector<HTMLElement>(c)).find(visible) ?? null;

function placer(el: HTMLElement): Place {
  const r = el.getBoundingClientRect();
  const ecran = document.documentElement.clientWidth || innerWidth;
  const haut = innerHeight;
  const marge = 6;
  const trou = { top: r.top - marge, left: r.left - marge, width: r.width + 2 * marge, height: r.height + 2 * marge };
  const width = Math.min(300, ecran - 24);
  const left = Math.min(Math.max(12, r.left + r.width / 2 - width / 2), ecran - 12 - width);
  const fleche = Math.min(Math.max(14, r.left + r.width / 2 - left - 6), width - 26);
  const dessous = r.bottom + 14 + 160 < haut || r.top < haut / 2;
  return dessous
    ? { trou, bulle: { top: trou.top + trou.height + 12, left, width }, fleche, dessous }
    : { trou, bulle: { bottom: haut - trou.top + 12, left, width }, fleche, dessous };
}

export function GuideAccueil() {
  const { path } = useRoute();
  const section = path[0] ?? "accueil";
  const [demande, setDemande] = useState(0);
  const [etapes, setEtapes] = useState<Etape[] | null>(null);
  const [i, setI] = useState(0);
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(() => {
    const fn = () => setDemande(n => n + 1);
    addEventListener("guide-accueil", fn);
    addEventListener("choix-methode-fait", fn);
    return () => { removeEventListener("guide-accueil", fn); removeEventListener("choix-methode-fait", fn); };
  }, []);

  // Attend un accueil libre (fin de l'animation de méthode, pas de fenêtre ouverte), puis commence.
  useEffect(() => {
    if (section !== "accueil" || etapes || !guideAVoir()) return;
    let essais = 0;
    const t = setInterval(() => {
      if (++essais > 60) return clearInterval(t);
      if (occupe() || document.visibilityState !== "visible") return;
      const presentes = ETAPES.filter(e => trouver(e.cible));
      if (!presentes.length) return;
      clearInterval(t);
      setI(0);
      setEtapes(presentes);
    }, 600);
    return () => clearInterval(t);
  }, [section, demande, !!etapes]);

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

  const finir = () => { guideVu(); repereVu(); setEtapes(null); setPlace(null); };
  function suivant() { if (!etapes || i >= etapes.length - 1) finir(); else setI(i + 1); }

  if (!etapes) return null;
  const e = etapes[i];
  const dernier = i === etapes.length - 1;
  return (
    <div class={`guide-accueil ${place ? "a-trou" : ""}`} role="dialog" aria-modal="true" aria-label="Guide de l'accueil" onClick={ev => { ev.preventDefault(); ev.stopPropagation(); suivant(); }}>
      {place && <>
        <div class="guide-trou" style={{ top: `${place.trou.top}px`, left: `${place.trou.left}px`, width: `${place.trou.width}px`, height: `${place.trou.height}px` }} />
        <div key={i} class={`guide-bulle ${place.dessous ? "" : "is-dessus"}`} style={{
          ...(place.bulle.top !== undefined ? { top: `${place.bulle.top}px` } : { bottom: `${place.bulle.bottom}px` }),
          left: `${place.bulle.left}px`, width: `${place.bulle.width}px`, "--fleche": `${place.fleche}px`
        }}>
          <p class="guide-compte">{i + 1} / {etapes.length}</p>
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
