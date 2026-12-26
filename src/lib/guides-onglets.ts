import { read, write } from "./storage";
import { FICHES_GRATUITES } from "./fiches";

/**
 * Guide de chaque onglet (Atikan, 2026-12-26) : la première fois que l'élève ouvre un onglet de la barre du bas,
 * dans chaque méthode, les mêmes bulles que sur l'accueil lui montrent ce qu'il y trouve. Une seule fois par onglet ;
 * « Revoir le guide » (Mon espace) les remet tous.
 */
export interface Etape {
  /** Endroit montré (sélecteur CSS). Plusieurs choix séparés par « | » : le premier visible. Absent de la page : l'étape est sautée. */
  cible: string;
  titre: string;
  texte: () => string;
}
const e = (cible: string, titre: string, texte: string): Etape => ({ cible, titre, texte: () => texte });

const LIGNE = "main .list > li:first-child";
const FILTRE = (quoi: string) => e(".filtre-bouton", "Filtrer", quoi);
const LANGUE = e("main .lien-langue", "Perfectionnement de la langue", "Des cours courts pour écrire sans fautes et bien enchaîner tes phrases.");

interface GuideOnglet { id: string; methode?: string; pages: string[]; etapes: Etape[] }

const GUIDES: GuideOnglet[] = [
  // Dissertation littéraire
  { id: "dissertation:cours", methode: "dissertation", pages: ["cours", "outils"], etapes: [
    e("main .segments", "L'onglet Cours", "D'un côté les leçons, de l'autre la boîte à outils. Touche un nom, ou glisse le doigt de côté."),
    e(`${LIGNE} a[href^='#/cours/']`, "Les leçons", "Lis-les dans l'ordre. Chacune finit par un petit quiz."),
    e("main .onglets-outils", "Tes outils", "Le dictionnaire, des formules pour ta copie, des arguments par fonction et le perfectionnement de la langue.")
  ] },
  { id: "dissertation:sujets", methode: "dissertation", pages: ["sujets", "entrainement"], etapes: [
    e("main .segments", "L'onglet Sujets", "Entraîne-toi, lis des sujets corrigés, ou cherche des pistes pour ton propre devoir."),
    FILTRE("Choisis les sujets d'une seule fonction de la littérature."),
    e(`main .entrainement-liste > li:first-child`, "Traiter un sujet", "Touche un sujet : l'atelier te guide pas à pas, du plan à la rédaction. Ton travail reste sur ton téléphone."),
    e(`${LIGNE} a[href^='#/sujets/']`, "Un sujet corrigé", "Touche un sujet pour lire la dissertation rédigée, partie par partie.")
  ] },
  { id: "dissertation:oeuvres", methode: "dissertation", pages: ["oeuvres"], etapes: [
    e("main .search-bar .field", "Chercher une œuvre", "Tape un titre, un auteur, un thème, un pays, ou même ton sujet de dissertation."),
    e("main .filter-btn", "Les filtres", "Trie par fonction, genre, pays, classe et plus encore."),
    e("main .fn-rangee", "Par fonction", "Touche une fonction pour voir les œuvres qui peuvent l'illustrer."),
    e("main .quota", "Tes fiches gratuites", `Tu choisis toi-même tes ${FICHES_GRATUITES} fiches gratuites.`),
    e("main .segments", "Ton carnet", "Les fiches que tu enregistres t'attendent dans « Mon carnet ».")
  ] },

  // Commentaire composé
  { id: "commentaire:cours", methode: "commentaire", pages: ["cc/cours", "cc/figures", "cc/outils"], etapes: [
    e("main .segments", "L'onglet Cours", "Les leçons, les figures de style et les outils pour ta copie. Touche un nom, ou glisse le doigt de côté."),
    e(`${LIGNE} a[href^='#/cc/cours/']`, "Les leçons", "Lis-les dans l'ordre, de la définition à la conclusion. Chacune finit par un quiz."),
    e(`${LIGNE} a[href^='#/cc/figures/']`, "Les figures de style", "Elles sont rangées par famille, avec des exemples et des exercices."),
    LANGUE
  ] },
  { id: "commentaire:sujets", methode: "commentaire", pages: ["cc/corriges", "cc/entrainement"], etapes: [
    e("main .segments", "L'onglet Sujets", "Lis des commentaires corrigés, puis entraîne-toi sur d'autres textes."),
    FILTRE("Affiche seulement les textes qui t'intéressent, comme ceux du bac."),
    e(`${LIGNE} a[href^='#/cc/corriges/']`, "Un commentaire corrigé", "Tout est expliqué : comprendre le texte, trouver les sous-titres, analyser les indices, rédiger."),
    e(`${LIGNE} a[href^='#/cc/entrainement/']`, "Un texte à commenter", "L'atelier te guide : tu soulignes les indices, tu les groupes, puis tu rédiges.")
  ] },
  { id: "commentaire:oeuvres", methode: "commentaire", pages: ["cc/genres", "cc/tonalites"], etapes: [
    e("main .segments", "L'onglet Genres", "D'un côté les genres, de l'autre les tonalités, comme le lyrique ou le tragique."),
    e(LIGNE, "Une fiche par notion", "Touche une ligne pour savoir reconnaître et analyser ce type de texte.")
  ] },

  // Résumé de texte
  { id: "resume:cours", methode: "resume", pages: ["rs/cours"], etapes: [
    e("main .rs-partie:first-of-type .rs-partie-titre", "L'onglet Cours", "Les leçons sont rangées par partie, du texte jusqu'à la copie."),
    e("main .rs-partie .list > li:first-child", "Les leçons", "Commence par la première. Chaque leçon finit par un quiz.")
  ] },
  { id: "resume:sujets", methode: "resume", pages: ["rs/sujets", "rs/entrainement", "rs/bac"], etapes: [
    e("main .segments", "L'onglet Exercices", "Des sujets du bac, des textes corrigés pas à pas, et des textes pour t'entraîner."),
    e("main .list > li:first-child", "Choisir un texte", "Le nombre de mots est écrit sous le titre. Commence par un texte court.")
  ] },
  { id: "resume:oeuvres", methode: "resume", pages: ["rs/outils", "rs/aide"], etapes: [
    e("main .rs-calcul:first-of-type", "Le calculateur de mots", "Écris le nombre de mots du texte : il te dit combien ton résumé doit en faire."),
    e("main .rs-calcul:nth-of-type(2)", "Compter ton résumé", "Colle ou écris ton résumé ici : les mots sont comptés comme au bac."),
    e("main .segments", "L'aide-mémoire", "Les règles à garder sous la main quand tu rédiges."),
    LANGUE
  ] },

  // Histoire-géographie
  ...(["d", "c"] as const).flatMap((m): GuideOnglet[] => {
    const racine = `hg${m}`, methode = m === "d" ? "hg-dissertation" : "hg-commentaire";
    return [
      { id: `${methode}:cours`, methode, pages: [`${racine}/cours`], etapes: [
        e("main .rs-partie:first-of-type .rs-partie-titre", "L'onglet Cours", "Les leçons sont rangées par partie, dans l'ordre du devoir."),
        e("main .rs-partie .list > li:first-child", "Les leçons", "Commence par la première. Chaque leçon finit par un quiz.")
      ] },
      { id: `${methode}:sujets`, methode, pages: [`${racine}/exercices`], etapes: [
        e(LIGNE, "Les exercices", "Ils sont corrigés tout de suite, et tu peux les refaire autant que tu veux."),
        e("main .hg-atelier-lien", "L'atelier", m === "d" ? "Traite un vrai sujet, guidé écran par écran." : "Traite un vrai document, guidé écran par écran."),
        e("main .hg-atelier-lien[href='#/hgc/graphiques']", "Graphiques et tableaux", "Apprends à les lire et à les construire.")
      ] },
      { id: `${methode}:oeuvres`, methode, pages: [`${racine}/outils`], etapes: [
        e("main .segments", "L'onglet Outils", "Des fiches mémo, une liste pour vérifier ta copie, les erreurs à éviter et les mots de la méthode.")
      ] }
    ];
  }),

  // Mon espace : le même pour toutes les méthodes
  { id: "espace", pages: ["carnet"], etapes: [
    e("main .access-row[href='#/acces']", "Ton accès", "Ta clé d'accès se trouve ici : pour la saisir, ou pour la retrouver."),
    e("main .access-row[href='#/progres']", "Ta progression", "Ta série de jours, tes révisions et ton niveau à chaque étape."),
    e("main .ligne-classe", "Ta classe", "Change de classe, ou dis ce que vous travaillez en ce moment."),
    e("main .messages-row", "Une question ?", "Écris à l'auteur : une question, une proposition ou une erreur à signaler.")
  ] }
];

const VUS = "guides-onglets-vus";

/** Le guide de l'onglet ouvert, s'il n'a pas encore été montré. */
export function guideOnglet(path: string[], methode: string): GuideOnglet | undefined {
  const page = path.join("/");
  const g = GUIDES.find(x => (!x.methode || x.methode === methode) && x.pages.includes(page));
  return g && !read<string[]>(VUS, []).includes(g.id) ? g : undefined;
}
export function guideOngletVu(id: string) {
  const vus = read<string[]>(VUS, []);
  if (!vus.includes(id)) write(VUS, [...vus, id]);
}
export const revoirGuidesOnglets = () => write(VUS, []);
