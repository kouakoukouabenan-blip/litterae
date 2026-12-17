// Pages « méthode » publiques (dossier /methode/), une par méthode : ce qu'un élève tape dans Google
// (« méthode dissertation bac Côte d'Ivoire », « commentaire composé », « résumé suivi de discussion »).
// Chaque page rassemble TOUTES les étapes de la méthode en quelques lignes, renvoie vers les questions-réponses
// (scripts/questions-ia.mjs) et vers l'appli. Le détail des étapes payantes (leçons, exercices, corrigés) reste dans l'appli.
//
// Exemple corrigé : seulement un corrigé déjà gratuit dans l'appli (dissertation : sujet 01).
// Commentaire composé : « À une passante » (Baudelaire) ; résumé : « Le téléphone portable en classe ».
//
// Dans les textes : **gras**, *italique*, [texte](lien depuis la racine du site), comme dans questions-ia.mjs.

export const MAJ_METHODES = "2026-12-17";

export const METHODES_PAGES = [
  {
    id: "dissertation",
    slug: "dissertation",
    nom: "La dissertation littéraire",
    titre: "Méthode de la dissertation littéraire, bac Côte d’Ivoire : toutes les étapes",
    h1: "Méthode de la dissertation littéraire",
    sousTitre: "Bac de français, Côte d’Ivoire",
    description: "La méthode complète de la dissertation littéraire pour le bac en Côte d’Ivoire : comprendre le sujet (thème, thèse, fonction), problématique, plan, arguments, introduction, conclusion, avec un sujet corrigé.",
    court: "La dissertation littéraire part d’une phrase d’un auteur sur la littérature. Tu dois d’abord l’**expliquer**, puis la **discuter**, avec des arguments et des exemples tirés d’œuvres. Voici la méthode en 12 étapes, telle qu’on l’attend au bac en Côte d’Ivoire (Seconde, Première, Terminale A et C).",
    epreuve: [
      "**Le sujet** : une citation d’un écrivain ou d’un critique, suivie d’une consigne comme « Expliquez et discutez cette affirmation en vous appuyant sur des exemples précis ».",
      "**La copie** : une introduction, un développement en deux parties (expliquer, puis discuter) reliées par une transition, et une conclusion.",
      "**Les exemples** : des œuvres précises, titre et auteur, de préférence celles [au programme](programme/)."
    ],
    etapes: [
      ["Trouver le thème", "De quoi parle l’auteur ? L’écrivain, la poésie, le roman, le lecteur…", "comment-trouver-le-theme"],
      ["Trouver la thèse", "Que dit l’auteur de ce thème ? C’est son opinion.", "comment-trouver-la-these"],
      ["Trouver la fonction", "À quoi sert la littérature selon lui : engagement, sociale, lyrique, esthétique ou évasion.", "fonctions-de-la-litterature"],
      ["Reformuler la citation", "Redire la thèse avec tes mots, simplement, en commençant par le thème.", "comment-reformuler-la-citation"],
      ["Poser la problématique", "Deux questions : l’une sur la thèse, l’autre sur ses limites.", "comment-faire-une-problematique"],
      ["Construire le plan", "Première partie : expliquer et justifier la thèse. Deuxième partie : la discuter.", "quel-plan-pour-une-dissertation-litteraire"],
      ["Trouver les arguments", "Deux ou trois idées pour chaque partie.", null],
      ["Choisir les exemples", "Pour chaque argument, une œuvre qui le prouve.", "comment-choisir-les-exemples"],
      ["Rédiger les paragraphes", "Argument, explication, exemple.", "comment-rediger-un-paragraphe"],
      ["Rédiger l’introduction", "Généralité, insertion du sujet, problématique, annonce du plan.", "comment-rediger-l-introduction"],
      ["Rédiger la transition", "Rappeler la thèse et annoncer la discussion.", "comment-faire-une-transition"],
      ["Rédiger la conclusion", "Bilan, jugement personnel, ouverture.", "comment-rediger-la-conclusion"]
    ],
    exemple: "01",
    appli: "Dans Litterae : la formation en 13 étapes (les 3 premières gratuites), le cours, 31 sujets corrigés, plus de 140 sujets pour t’entraîner et un atelier pour rédiger ta copie.",
    lienAppli: "#/formation"
  },
  {
    id: "commentaire",
    slug: "commentaire-compose",
    nom: "Le commentaire composé",
    titre: "Méthode du commentaire composé, bac Côte d’Ivoire : toutes les étapes",
    h1: "Méthode du commentaire composé",
    sousTitre: "Bac de français, Côte d’Ivoire",
    description: "La méthode complète du commentaire composé pour le bac en Côte d’Ivoire : lire la consigne, les 3 T, relever et interpréter les indices, le tableau du brouillon, l’introduction et la conclusion.",
    court: "Le commentaire composé étudie un texte court (poème, extrait de roman, scène de théâtre) pour montrer **ce qu’il dit**, **comment** il le dit et **pourquoi**. Au bac en Côte d’Ivoire, la consigne donne deux centres d’intérêt : ce sont les deux parties de ton devoir. Voici la méthode en 9 étapes.",
    epreuve: [
      "**Le sujet** : un texte, son paratexte (auteur, œuvre, date) et une consigne qui annonce deux centres d’intérêt.",
      "**La copie** : une introduction, deux parties qui suivent les centres d’intérêt, une transition et une conclusion.",
      "**La règle d’or** : commenter, pas raconter. Chaque citation du texte est suivie du procédé et de son effet."
    ],
    etapes: [
      ["Lire la consigne", "Elle donne les deux centres d’intérêt, dans l’ordre : c’est ton plan.", "centres-d-interet-commentaire-compose"],
      ["Comprendre le texte", "Le paratexte, une lecture sans crayon, une lecture crayon en main, puis les 3 T (type, tonalité, thème).", "les-3-t-du-commentaire-compose"],
      ["Relever les indices", "Les images, l’insistance, les mots, les temps, les pronoms, la ponctuation, les sons.", null],
      ["Interpréter", "Dire pourquoi l’auteur écrit ainsi.", "comment-commenter-sans-paraphraser"],
      ["Trouver les sous-titres", "Grouper les indices par idées, à l’intérieur de chaque centre d’intérêt.", null],
      ["Remplir le tableau du brouillon", "Sous-titre, indice, analyse, interprétation.", null],
      ["Rédiger les paragraphes", "Une idée, les preuves citées, un petit bilan.", "comment-commenter-sans-paraphraser"],
      ["Rédiger l’introduction", "Généralité, présentation du texte, annonce du plan.", null],
      ["Transition et conclusion", "Relier les deux parties, puis finir par un bilan.", null]
    ],
    exemple: null,
    appli: "Dans Litterae : la formation au commentaire en 13 étapes (les 3 premières gratuites), les leçons, des commentaires corrigés, d’anciens sujets du bac (2009-2019) et des textes pour t’entraîner.",
    lienAppli: "#/cc/formation"
  },
  {
    id: "resume",
    slug: "resume-de-texte",
    nom: "Le résumé de texte argumentatif",
    titre: "Méthode du résumé de texte et de la production écrite (résumé suivi de discussion), bac Côte d’Ivoire",
    h1: "Méthode du résumé de texte et de la production écrite",
    sousTitre: "Résumé + production écrite (résumé suivi de discussion) · bac de français, Côte d’Ivoire",
    description: "La méthode complète du résumé de texte argumentatif et de la production écrite (résumé suivi de discussion) pour le bac en Côte d’Ivoire, avec un résumé corrigé : paratexte, thème, thèse, connecteurs, compter ses mots, vocabulaire.",
    court: "Le résumé de texte argumentatif, réduit un texte qui défend une idée, en général **au quart**, en gardant l’ordre et les idées de l’auteur, à sa place. Au bac en Côte d’Ivoire, l’épreuve est **résumé + production écrite** (on dit aussi « résumé suivi de discussion ») : des questions de vocabulaire, le résumé, puis la production écrite. Voici la méthode en 11 étapes.",
    epreuve: [
      "**Le vocabulaire** : expliquer un ou plusieurs mots tels qu’ils sont employés dans le texte.",
      "**Le résumé** : un seul paragraphe, la voix de l’auteur, le nombre de mots demandé (10 % en plus ou en moins).",
      "**La production écrite** : étayer, réfuter ou discuter une idée du texte, avec des arguments et des exemples."
    ],
    etapes: [
      ["Lire le paratexte", "Deviner de quoi parle le texte avant de le lire : titre, auteur, source, date.", "comment-lire-le-paratexte"],
      ["Trouver le thème", "De quoi parle le texte ? Un groupe nominal.", "comment-trouver-la-these-d-un-texte-argumentatif"],
      ["Trouver la thèse", "Que pense l’auteur ? Une phrase complète.", "comment-trouver-la-these-d-un-texte-argumentatif"],
      ["Suivre le fil du texte", "Les connecteurs (mais, donc, en effet…) montrent les parties du raisonnement.", null],
      ["Trier l’essentiel", "Garder l’idée, laisser l’exemple.", null],
      ["Expliquer un mot en contexte", "Le sens du mot dans cette phrase, pas celui du dictionnaire.", null],
      ["Reformuler", "Dire la même chose avec moins de mots.", null],
      ["Compter ses mots", "Respecter la fourchette et indiquer le total à la fin.", null],
      ["Rédiger le résumé", "Un seul paragraphe, dans l’ordre du texte, la voix de l’auteur.", "comment-faire-un-resume-de-texte"],
      ["Comprendre le sujet de production écrite", "Faut-il étayer, réfuter ou discuter ?", "qu-est-ce-que-le-resume-de-texte-argumentatif"],
      ["Rédiger la production écrite", "Introduction, arguments expliqués et illustrés, conclusion.", null]
    ],
    exemple: null,
    appli: "Dans Litterae : la formation au résumé en 13 étapes (les 3 premières gratuites), les leçons, des exercices corrigés et un calculateur de mots.",
    lienAppli: "#/rs/formation"
  }
];
