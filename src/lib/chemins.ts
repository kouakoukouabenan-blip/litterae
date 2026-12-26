import { ACHAT_URL } from "./site";
import { licence } from "./licence";
import { read, write } from "./storage";
import { jourLocal } from "./progres";
import { endroit, noter } from "./stats";

/**
 * Chemins vers l'achat, comptés sans rien savoir de l'élève.
 *
 * - « usage » : chaque partie de l'appli utilisée, une fois par jour et par appareil (élèves par jour, pas de clics).
 * - « profil » : une seule fois par appareil et par partie.
 *   « tous:… » quand l'appareil utilise une partie pour la première fois ;
 *   « achat:… » au moment où l'appareil active sa première clé : les parties utilisées avant, combien de jours
 *   après la première ouverture, combien de jours de visite, et d'où l'élève a touché « Acheter ».
 *
 * Le serveur ne reçoit que ces totaux : il ne peut relier aucun achat à un appareil ni à une personne.
 * Tout le détail reste sur le téléphone.
 */

/** Parties suivies, dans l'ordre de l'adresse (#/section/…). */
const PARTIES: Record<string, string> = {
  cours: "cours", sujets: "sujets", oeuvres: "oeuvres", outils: "outils", carnet: "espace", "mes-fiches": "espace",
  entrainement: "entrainement", devoir: "devoir", devoirs: "devoirs", composa: "devoirs", defi: "defi", revisions: "revisions",
  progres: "progres", collection: "collection", duel: "duel", "bac-blanc": "bac-blanc", "mon-sujet": "entrainement", formation: "formation", contact: "contact"
};

/** Partie de l'appli correspondant à une adresse ; null pour l'accueil, la page de la clé et les pages légales. */
export function partie(path: string[]): string | null {
  const [section = "accueil", sous] = path;
  if (section === "cc" || section === "rs") return sous === "formation" ? "formation" : section;
  return PARTIES[section] ?? null;
}

const DEBUT = "chemins-debut";       // { t: date de la 1re ouverture suivie, ancien: l'appareil servait déjà avant }
const JOURS = "chemins-jours";       // { dernier: "aaaa-mm-jj", n: jours de visite différents }
const VUES = "chemins-parties";      // parties déjà utilisées une fois (jamais renvoyées)
const AUJOURDHUI = "chemins-jour";   // { jour, parties } : déjà comptées aujourd'hui
const DEPUIS = "chemins-depuis";     // dernier endroit où « Acheter » a été touché
const ACHAT = "chemins-achat";       // "a-envoyer" après la 1re activation, puis "envoye"
const HORS = "chemins-hors";         // appareil déjà payant quand le suivi a commencé : pas compté avec les autres

/** Première ouverture avec le suivi : l'appareil entre dans « tous » (sauf s'il avait déjà la clé). */
function debuter() {
  if (read<{ t: number } | null>(DEBUT, null)) return;
  // Un appareil qui servait déjà (fiche ouverte, atelier) : ses jours avant achat ne sont pas connus.
  const ancien = read<unknown>("parcours", null) !== null || read<unknown>("parcours-fiches", null) !== null;
  write(DEBUT, { t: Date.now(), ancien });
  if (licence()) { write(HORS, true); return; }
  noter({ t: "profil", ref: "tous:total" });
}

function compterJour() {
  const j = jourLocal(), d = read<{ dernier: string; n: number }>(JOURS, { dernier: "", n: 0 });
  if (d.dernier !== j) write(JOURS, { dernier: j, n: d.n + 1 });
}

/** L'élève utilise une partie : comptée une fois par jour, et une fois pour toutes dans son profil. */
export function noterPartie(p: string | null) {
  if (!p) return;
  const j = jourLocal(), a = read<{ jour: string; parties: string[] }>(AUJOURDHUI, { jour: "", parties: [] });
  const auj = a.jour === j ? a.parties : [];
  if (!auj.includes(p)) {
    write(AUJOURDHUI, { jour: j, parties: [...auj, p] });
    noter({ t: "usage", ref: p });
  }
  const vues = read<string[]>(VUES, []);
  if (vues.includes(p)) return;
  write(VUES, [...vues, p]);
  if (!licence() && !read<boolean>(HORS, false)) noter({ t: "profil", ref: `tous:f:${p}` });
}

const tranche = (n: number, bornes: [number, string][], fin: string) => bornes.find(([b]) => n <= b)?.[1] ?? fin;

/** Profil envoyé une fois, au démarrage qui suit la première activation d'une clé sur l'appareil. */
function envoyerAchat() {
  if (read<string>(ACHAT, "") !== "a-envoyer" || !licence()) return;
  write(ACHAT, "envoye");
  const d = read<{ t: number; ancien: boolean } | null>(DEBUT, null);
  const jours = !d || d.ancien ? "inconnu" : tranche(Math.floor((Date.now() - d.t) / 864e5), [[0, "0"], [2, "1-2"], [7, "3-7"], [30, "8-30"]], "31+");
  const visites = tranche(read<{ n: number }>(JOURS, { n: 1 }).n, [[1, "1"], [3, "2-3"], [7, "4-7"]], "8+");
  const refs = ["total", `jours:${jours}`, `visites:${visites}`, `depuis:${read<string>(DEPUIS, "") || "inconnu"}`,
    ...read<string[]>(VUES, []).map(p => `f:${p}`)];
  for (const r of refs) noter({ t: "profil", ref: `achat:${r}` });
}

/**
 * Première clé activée sur cet appareil (pas un renouvellement) : le profil partira au redémarrage.
 * Un appareil compté avec les payants dès le début du suivi n'est pas compté.
 */
export function marquerAchat(renouvellement: boolean) {
  if (renouvellement || read<boolean>(HORS, false) || read<string>(ACHAT, "")) return;
  write(ACHAT, "a-envoyer");
}

export function demarrerChemins() {
  debuter();
  compterJour();
  envoyerAchat();
  document.addEventListener("click", e => {
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (a && ACHAT_URL && a.href.startsWith(ACHAT_URL) && a.dataset.direct == null) write(DEPUIS, endroit());
  });
}
