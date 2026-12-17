// Pages « questions-réponses » publiques (dossier /questions/) : ce que les élèves demandent à Google et aux IA
// (ChatGPT, Gemini, Perplexity…) sur la dissertation littéraire. Chaque page répond tout de suite, en deux ou trois
// phrases (« court »), puis détaille. Les IA citent volontiers ce genre de réponse claire, avec la source.
//
// Règles : uniquement la méthode déjà publique dans l'appli (étapes gratuites de la Formation, Formules, Atelier).
// Jamais un sujet corrigé, une leçon payante ou un résumé d'œuvre. Méthode de Litterae : on dit « généralité »,
// jamais « amorce », et on évite les généralités vagues (« Depuis toujours… », « De tout temps… »).
//
// Blocs : { p }, { liste: [] }, { etapes: [[titre, texte]] }, { exemple: { sujet, auteur, lignes: [] } },
// { piege }, { astuce }, { oeuvresParFonction: true } (rempli par pages-google.mjs avec les vraies fiches).
// Dans le texte : **gras**, *italique*, [texte](lien relatif à la racine du site, ex. fonctions/engagement/).

export const MAJ = "2026-12-09";

/** Auteur affiché sur les pages (Atikan, 2026-12-09 : « Mets mon nom »). */
export const AUTEUR = { nom: "Donatien Kouabenan", titre: "auteur du guide « Dissertation Version Facile »" };

/** Les méthodes, dans l'ordre de la page /questions/. Chaque question a « methode » (dissertation par défaut). */
export const METHODES_Q = [
  { id: "dissertation", nom: "La dissertation littéraire" },
  { id: "commentaire", nom: "Le commentaire composé" },
  { id: "resume", nom: "Le résumé de texte et la production écrite (résumé suivi de discussion)" },
  { id: "litterae", nom: "Litterae" }
];

export const QUESTIONS = [
  {
    slug: "qu-est-ce-que-la-dissertation-litteraire",
    question: "Qu’est-ce que la dissertation littéraire ?",
    court: "La dissertation littéraire est un devoir où l’on part d’une phrase d’un auteur sur la littérature (le sujet) pour l’**expliquer**, puis la **discuter**, avec des arguments et des exemples tirés d’œuvres. Elle se compose d’une introduction, d’un développement et d’une conclusion.",
    blocs: [
      { p: "Le sujet est presque toujours une citation : un écrivain, un poète ou un critique dit ce qu’est la littérature, ou à quoi elle sert. La consigne demande ensuite de l’« expliquer et discuter », de la « commenter » ou de la « justifier »." },
      { p: "Le travail n’est pas de raconter un livre. Il faut **raisonner** : montrer pourquoi l’auteur a raison, puis montrer les limites de son idée, en prouvant chaque argument par une œuvre lue." },
      { liste: [
        "**L’introduction** présente le sujet et pose la question du devoir (la problématique).",
        "**Le développement** répond à cette question en deux grandes parties, reliées par une transition.",
        "**La conclusion** fait le bilan et donne un jugement personnel."
      ] },
      { astuce: "Avant d’écrire, trouve toujours trois choses dans le sujet : le **thème** (de quoi parle l’auteur), la **thèse** (ce qu’il en dit) et la **fonction** (à quoi sert la littérature selon lui)." }
    ],
    voir: ["comment-faire-une-dissertation-litteraire", "comment-trouver-le-theme", "fonctions-de-la-litterature"]
  },
  {
    slug: "comment-faire-une-dissertation-litteraire",
    question: "Comment faire une dissertation littéraire, étape par étape ?",
    court: "On commence par comprendre le sujet (thème, thèse, fonction), on reformule la citation, on pose la problématique, on construit un plan en deux parties (expliquer la thèse, puis la discuter), on trouve des arguments et des exemples, puis on rédige l’introduction, le développement et la conclusion.",
    blocs: [
      { etapes: [
        ["Trouver le thème", "De quoi parle l’auteur ? L’écrivain, la poésie, le roman, le lecteur…"],
        ["Trouver la thèse", "Que dit l’auteur de ce thème ? C’est son opinion."],
        ["Trouver la fonction", "À quoi sert la littérature selon lui : engagement, sociale, lyrique, esthétique ou évasion."],
        ["Reformuler la citation", "Redire la thèse avec tes mots, simplement, en commençant par le thème."],
        ["Poser la problématique", "Deux questions : l’une sur la thèse, l’autre sur ses limites."],
        ["Construire le plan", "Première partie : expliquer et justifier la thèse. Deuxième partie : la discuter (l’antithèse)."],
        ["Trouver les arguments", "Deux ou trois idées pour chaque partie."],
        ["Choisir les exemples", "Pour chaque argument, une œuvre qui le prouve."],
        ["Rédiger les paragraphes", "Argument, explication, exemple."],
        ["Rédiger l’introduction", "Généralité, insertion du sujet, problématique, annonce du plan."],
        ["Rédiger la transition", "Rappeler la thèse et annoncer l’antithèse."],
        ["Rédiger la conclusion", "Bilan, jugement personnel, ouverture."]
      ] },
      { astuce: "On rédige souvent l’introduction **après** avoir fait le plan au brouillon : on sait alors exactement ce qu’on va annoncer." }
    ],
    voir: ["comment-trouver-la-these", "quel-plan-pour-une-dissertation-litteraire", "comment-rediger-l-introduction"]
  },
  {
    slug: "comment-trouver-le-theme",
    question: "Comment trouver le thème d’un sujet de dissertation ?",
    court: "Le thème, c’est **ce dont parle l’auteur** du sujet : toujours un élément de la littérature (l’écrivain, le poète, la littérature, le roman, la poésie, le théâtre, le lecteur, le personnage…). Pour le trouver, demande-toi : qui parle, et de quoi parle-t-il ? Le thème tient en deux à quatre mots et commence par un article.",
    blocs: [
      { etapes: [
        ["Qui parle ?", "C’est l’auteur de la citation, écrit entre parenthèses ou après un tiret."],
        ["De quoi parle-t-il ?", "Cherche dans la citation le mot qui désigne un élément de la littérature."],
        ["Vérifie", "Ton thème commence par un article : « Le roman », « La poésie », « L’écrivain »."]
      ] },
      { exemple: { sujet: "L’imagination n’est plus la qualité maîtresse du romancier.", auteur: "Émile Zola", lignes: [
        "Le premier mot est « imagination », mais c’est une qualité. Une qualité de qui ?",
        "Zola parle du **romancier** : c’est le thème. L’imagination, c’est ce qu’il dit de lui."
      ] } },
      { piege: "Ne confonds pas le thème et la fonction. « L’engagement », « l’évasion », « la beauté » ne sont pas des thèmes : ce sont des fonctions de la littérature." },
      { piege: "Les images cachent parfois le thème. Quand Musset écrit « Les plus désespérés sont les chants les plus beaux », les « chants » sont des poèmes : le thème est **la poésie**." }
    ],
    voir: ["comment-trouver-la-these", "fonctions-de-la-litterature"]
  },
  {
    slug: "comment-trouver-la-these",
    question: "Comment trouver la thèse d’un sujet de dissertation ?",
    court: "La thèse, c’est **l’opinion de l’auteur sur le thème** : ce qu’il affirme. Elle se trouve dans la citation, jamais dans la consigne (« Expliquez et discutez ») ni dans le contexte. Pour la vérifier, demande-toi : « Que dit l’auteur du thème ? »",
    blocs: [
      { p: "Un sujet a souvent trois morceaux : le **contexte** (qui parle, dans quelles circonstances), la **citation** entre guillemets, et la **consigne** (le travail demandé). La thèse est dans la citation." },
      { etapes: [
        ["Barre la consigne", "Expliquez, commentez, discutez… : c’est le travail à faire, pas une idée."],
        ["Mets le contexte de côté", "Il aide à comprendre qui parle, mais ce n’est pas la thèse."],
        ["Cherche l’affirmation", "Si la citation est courte, c’est la thèse entière. Si elle est longue, cherche la phrase qui dit ce qu’est le thème, ou ce qu’il doit faire."]
      ] },
      { exemple: { sujet: "Le mot comprendre n’existe pas au théâtre. Le vrai public ne comprend pas, il ressent. Le théâtre n’est pas un théorème mais un spectacle.", auteur: "Jean Giraudoux", lignes: [
        "Thème : le théâtre.",
        "Thèse : le théâtre n’est pas un théorème mais un spectacle ; le public ne le comprend pas, il le ressent."
      ] } },
      { piege: "Le thème est un nom (« Le roman »). La thèse est une phrase qui affirme quelque chose (« Le roman, c’est la vie »). On peut être d’accord ou non avec une thèse, jamais avec un thème." }
    ],
    voir: ["comment-trouver-le-theme", "comment-reformuler-la-citation"]
  },
  {
    slug: "fonctions-de-la-litterature",
    question: "Quelles sont les fonctions de la littérature ?",
    court: "En dissertation, on retient cinq fonctions de la littérature : la fonction d’**engagement** (dénoncer, défendre une cause), la fonction **sociale** (montrer la société, témoigner), la fonction **lyrique** (exprimer les sentiments), la fonction **esthétique** (chercher le beau, l’art pour l’art) et la fonction d’**évasion** (faire rêver, divertir).",
    blocs: [
      { liste: [
        "[Engagement](fonctions/engagement/) : la littérature **combat**. Mots-indices : arme, combat, lutte, liberté, injustice, dénoncer.",
        "[Sociale](fonctions/sociale/) : la littérature **montre la société** telle qu’elle est. Mots-indices : société, réalité, vie, témoin, miroir, reflet, époque.",
        "[Lyrique](fonctions/lyrique/) : la littérature **exprime les sentiments** de l’auteur. Mots-indices : cœur, sentiment, émotion, douleur, désespoir, moi.",
        "[Esthétique](fonctions/esthetique/) : la littérature **cherche le beau**. Mots-indices : beau, beauté, art, artiste, forme, style.",
        "[Évasion](fonctions/evasion/) : la littérature **fait rêver**, divertit. Mots-indices : rêver, s’amuser, divertir, oublier, imaginaire."
      ] },
      { p: "Trouver la fonction du sujet (on dit aussi son **orientation**) permet de savoir quelles œuvres citer : une œuvre engagée pour un sujet sur l’engagement, un recueil lyrique pour un sujet sur les sentiments." },
      { oeuvresParFonction: true },
      { astuce: "Certains sujets mêlent deux fonctions. Retiens d’abord celle qui domine : c’est elle que ta première partie expliquera." }
    ],
    voir: ["engagement-ou-fonction-sociale", "comment-choisir-les-exemples"]
  },
  {
    slug: "engagement-ou-fonction-sociale",
    question: "Quelle différence entre la fonction sociale et la fonction d’engagement ?",
    court: "La fonction **sociale** montre la société : l’écrivain observe, décrit, témoigne. La fonction d’**engagement** veut changer la société : l’écrivain combat, dénonce, défend une cause. Pour trancher, demande-toi si l’auteur veut montrer, ou se battre.",
    blocs: [
      { liste: [
        "« Le roman est un miroir qui se promène sur une grande route » (Stendhal) : le roman **reflète** la réalité. C’est la fonction sociale.",
        "« Faire de la littérature, c’est s’armer pour se faire l’écho de ceux qui n’ont pas de voix » (Rachida Brakni) : écrire, c’est **s’armer**. C’est l’engagement."
      ] },
      { piege: "Même confusion entre **esthétique** et **évasion** : l’esthétique parle de la beauté de l’œuvre elle-même ; l’évasion parle de ce que vit le lecteur (il rêve, il s’amuse, il oublie ses soucis)." }
    ],
    voir: ["fonctions-de-la-litterature"]
  },
  {
    slug: "comment-reformuler-la-citation",
    question: "Comment reformuler la citation dans une dissertation ?",
    court: "Reformuler, c’est redire la thèse de l’auteur **avec tes mots**, en une phrase simple et fidèle. Commence par le thème, n’ajoute pas ton avis et évite les images. Dans l’introduction, on écrit la citation entre guillemets, puis « autrement dit » suivi de la reformulation.",
    blocs: [
      { exemple: { sujet: "Écrire, ce n’est pas faire du bien, c’est faire de l’art.", auteur: "Sujet de dissertation", lignes: [
        "Reformulation : l’écriture n’a pas pour but d’être utile, mais de créer de la beauté."
      ] } },
      { liste: [
        "Commence par le thème (« L’écriture… », « Le poète… »).",
        "Garde exactement l’idée de l’auteur : ni plus, ni moins.",
        "Remplace les images par des mots simples : « le bâton de l’aveugle » devient « un guide »."
      ] }
    ],
    voir: ["comment-trouver-la-these", "comment-faire-une-problematique"]
  },
  {
    slug: "comment-faire-une-problematique",
    question: "Comment faire la problématique d’une dissertation littéraire ?",
    court: "La problématique pose les questions auxquelles la copie va répondre. Dans la méthode de Litterae, on pose deux questions : la première commence par « En quoi… » suivi de la thèse reformulée ; la seconde commence par « Cependant… » et interroge les limites de la thèse.",
    blocs: [
      { exemple: { sujet: "Écrire, ce n’est pas faire du bien, c’est faire de l’art.", auteur: "Sujet de dissertation", lignes: [
        "En quoi l’écriture est-elle avant tout la création de la beauté ?",
        "Cependant, l’écrivain ne peut-il pas aussi chercher à être utile à son peuple ?"
      ] } },
      { p: "La première question annonce la première partie (expliquer la thèse), la seconde annonce la deuxième partie (la discuter). On peut aussi tout dire en une seule question, à condition de garder les deux idées." }
    ],
    voir: ["quel-plan-pour-une-dissertation-litteraire", "comment-rediger-l-introduction"]
  },
  {
    slug: "quel-plan-pour-une-dissertation-litteraire",
    question: "Quel plan pour une dissertation littéraire ?",
    court: "Pour un sujet « Expliquez et discutez », on suit un plan dialectique en deux grandes parties : la première **explique et justifie la thèse** de l’auteur, la seconde la **discute** (l’antithèse : ses limites, l’autre point de vue). Une transition relie les deux parties. Certains professeurs demandent une troisième partie, la synthèse.",
    blocs: [
      { liste: [
        "**Première partie** : pourquoi l’auteur a raison. Deux ou trois arguments, chacun prouvé par une œuvre.",
        "**Transition** : on rappelle la thèse en une phrase, puis on annonce l’antithèse avec « cependant », « toutefois » ou « néanmoins ».",
        "**Deuxième partie** : les limites de la thèse. Deux ou trois arguments, avec des œuvres qui montrent une autre fonction de la littérature."
      ] },
      { astuce: "La fonction du sujet guide le plan : si l’auteur défend l’engagement, la deuxième partie montrera par exemple que la littérature peut aussi être lyrique, esthétique ou faire rêver." }
    ],
    voir: ["comment-rediger-un-paragraphe", "comment-faire-une-transition"]
  },
  {
    slug: "comment-rediger-l-introduction",
    question: "Comment rédiger l’introduction d’une dissertation littéraire ?",
    court: "L’introduction a quatre moments, dans cet ordre : la **généralité** (une idée générale qui amène le thème), l’**insertion du sujet** (la citation entre guillemets, puis « autrement dit » et ta reformulation), la **problématique** (les questions du devoir) et l’**annonce du plan**.",
    blocs: [
      { etapes: [
        ["La généralité", "Une phrase qui amène le thème, avant de citer l’auteur. Elle doit être précise et liée au sujet."],
        ["L’insertion du sujet", "Tu cites l’auteur et sa phrase entre guillemets, puis « autrement dit » suivi de ta reformulation."],
        ["La problématique", "« En quoi… ? » puis « Cependant… ? »"],
        ["L’annonce du plan", "Par exemple : « Nous répondrons à ces interrogations dans notre analyse. »"]
      ] },
      { piege: "Évite les généralités vagues qui vont avec n’importe quel sujet, comme « Depuis toujours… » ou « De tout temps… ». Pars plutôt d’un fait précis sur le thème : un genre, une époque, un mouvement littéraire." }
    ],
    voir: ["comment-faire-une-problematique", "comment-rediger-la-conclusion"]
  },
  {
    slug: "comment-rediger-un-paragraphe",
    question: "Comment rédiger un paragraphe argumentatif en dissertation ?",
    court: "Chaque paragraphe du développement suit trois temps : l’**argument** (l’idée), l’**explication** (« En effet… ») et l’**exemple** tiré d’une œuvre (« Par exemple… »), avec le titre et l’auteur. On enchaîne les paragraphes avec « D’abord », « Ensuite », « Enfin ».",
    blocs: [
      { etapes: [
        ["L’argument", "Une phrase claire qui dit l’idée du paragraphe."],
        ["L’explication", "« En effet… » : pourquoi cette idée est juste."],
        ["L’exemple", "« Par exemple… » : une œuvre précise (titre souligné, auteur) et ce qui, dans l’œuvre, prouve l’argument."]
      ] },
      { piege: "L’exemple ne raconte pas toute l’histoire du livre : il montre seulement le passage ou le personnage qui prouve l’argument." }
    ],
    voir: ["comment-choisir-les-exemples", "quel-plan-pour-une-dissertation-litteraire"]
  },
  {
    slug: "comment-choisir-les-exemples",
    question: "Comment choisir les exemples d’œuvres dans une dissertation ?",
    court: "Un bon exemple est une œuvre que tu connais bien et qui **prouve exactement l’argument** : une œuvre engagée pour un argument sur l’engagement, un recueil de poèmes lyriques pour un argument sur les sentiments. Cite toujours le titre (souligné dans ta copie) et l’auteur, puis précise le passage ou le personnage qui prouve ton idée.",
    blocs: [
      { liste: [
        "Choisis d’abord l’argument, puis l’œuvre qui le prouve (pas l’inverse).",
        "Varie les genres (roman, poésie, théâtre) et les époques.",
        "Les œuvres au programme et les classiques africains sont bienvenus : ton professeur les connaît."
      ] },
      { p: "Pour trouver une œuvre, tu peux chercher [par thème](themes/), [par fonction](fonctions-de-la-litterature) ou dans la [liste des œuvres au programme en Côte d’Ivoire](programme/)." }
    ],
    voir: ["fonctions-de-la-litterature", "comment-rediger-un-paragraphe"]
  },
  {
    slug: "comment-faire-une-transition",
    question: "Comment faire une transition dans une dissertation ?",
    court: "La transition relie la première et la deuxième partie. En une ou deux phrases, elle **rappelle la thèse** qu’on vient de justifier et **annonce l’antithèse**, avec un mot d’opposition : « cependant », « toutefois » ou « néanmoins ».",
    blocs: [
      { exemple: { sujet: "Écrire, ce n’est pas faire du bien, c’est faire de l’art.", auteur: "Sujet de dissertation", lignes: [
        "Ainsi, l’écriture est bien une création de beauté. Cependant, de nombreux écrivains ont aussi mis leur plume au service de leur peuple."
      ] } }
    ],
    voir: ["quel-plan-pour-une-dissertation-litteraire", "comment-rediger-la-conclusion"]
  },
  {
    slug: "comment-rediger-la-conclusion",
    question: "Comment rédiger la conclusion d’une dissertation littéraire ?",
    court: "La conclusion a trois moments : le **bilan** (ce que chaque partie a montré), le **jugement personnel** (ta réponse claire à la problématique) et, si tu le souhaites, une **ouverture** qui élargit le débat.",
    blocs: [
      { etapes: [
        ["Le bilan", "Par exemple : « Au terme de notre analyse, retenons que… Cependant… »"],
        ["Le jugement personnel", "Ton avis, net et justifié : il répond à la problématique posée dans l’introduction."],
        ["L’ouverture (facultative)", "Un fait actuel, un autre genre, une autre œuvre ou une grande question."]
      ] },
      { piege: "N’ajoute pas de nouvel argument dans la conclusion : tout ce que tu prouves doit être dans le développement." }
    ],
    voir: ["comment-rediger-l-introduction", "erreurs-a-eviter-en-dissertation"]
  },
  {
    slug: "erreurs-a-eviter-en-dissertation",
    question: "Quelles sont les erreurs à éviter en dissertation littéraire ?",
    court: "Les erreurs les plus fréquentes : se tromper de thème, confondre thème et fonction, recopier la consigne comme si c’était la thèse, commencer par une généralité vague (« De tout temps… »), raconter une œuvre au lieu de prouver un argument, et oublier son jugement personnel en conclusion.",
    blocs: [
      { liste: [
        "**Hors sujet** : un mauvais thème fait sortir du sujet dès l’introduction.",
        "**Thème et fonction mélangés** : « l’engagement » est une fonction, pas un thème.",
        "**Généralité vague** : « Depuis toujours… », « De tout temps… » vont avec n’importe quel sujet.",
        "**Exemple raconté** : on ne résume pas le livre, on montre ce qui prouve l’argument.",
        "**Titre mal présenté** : souligne le titre de l’œuvre dans ta copie.",
        "**Conclusion sans avis** : le jugement personnel doit répondre clairement à la problématique."
      ] }
    ],
    voir: ["comment-trouver-le-theme", "comment-rediger-l-introduction"]
  },
  {
    slug: "qu-est-ce-que-litterae", methode: "litterae",
    question: "Qu’est-ce que Litterae ?",
    court: "Litterae est une application gratuite à installer sur le téléphone (litterae.app) pour apprendre la **dissertation littéraire**, le **commentaire composé** et le **résumé de texte argumentatif**, pensée pour les élèves de Côte d’Ivoire et d’Afrique de l’Ouest. Elle propose un cours pas à pas, des sujets corrigés, un atelier d’entraînement et plus de 400 fiches d’œuvres classées par thème et par fonction de la littérature.",
    blocs: [
      { liste: [
        "**Le cours** : la méthode de la dissertation, du commentaire composé et du résumé de texte, étape par étape, avec des exercices corrigés.",
        "**Les sujets** : des sujets du bac et des sujets corrigés.",
        "**Les œuvres** : plus de 400 fiches (romans, poésie, théâtre, d’Afrique et d’ailleurs), avec les arguments qu’elles permettent d’illustrer.",
        "**J’ai un devoir** : l’élève colle son sujet et l’appli l’aide à le comprendre.",
        "**Les outils** : dictionnaire littéraire, formules pour la copie, arguments par fonction."
      ] },
      { p: "Une partie est gratuite : des leçons, des fiches et des sujets corrigés au choix, et l’atelier d’entraînement. L’accès complet est payant, par Mobile Money ou Wave." }
    ],
    voir: ["qu-est-ce-que-la-dissertation-litteraire", "qu-est-ce-qu-un-commentaire-compose", "qu-est-ce-que-le-resume-de-texte-argumentatif"]
  },

  // ---------- Commentaire composé (étapes gratuites de la Formation au commentaire) ----------
  {
    slug: "qu-est-ce-qu-un-commentaire-compose", methode: "commentaire",
    question: "Qu’est-ce qu’un commentaire composé ?",
    court: "Le commentaire composé est un devoir où l’on étudie un texte court (un poème, un extrait de roman ou une scène de théâtre) pour montrer **ce qu’il dit**, **comment** il le dit et **pourquoi** il le dit ainsi. La consigne donne en général deux centres d’intérêt, qui deviennent les deux parties du devoir.",
    blocs: [
      { p: "On distingue le **fond** (ce que dit l’auteur : ses idées, ses sentiments, ce qu’il raconte) et la **forme** (comment il le dit : les mots choisis, les images, les répétitions, la ponctuation, le temps des verbes, le rythme). Commenter, c’est montrer que la forme donne sa force au fond." },
      { liste: [
        "**L’introduction** présente le texte et annonce le plan.",
        "**Le développement** suit les deux centres d’intérêt de la consigne, reliés par une transition.",
        "**La conclusion** fait le bilan et peut ouvrir sur une autre œuvre."
      ] },
      { piege: "Commenter, ce n’est pas raconter. Redire le texte avec ses mots s’appelle la **paraphrase** : c’est l’erreur numéro un." }
    ],
    voir: ["comment-faire-un-commentaire-compose", "comment-commenter-sans-paraphraser"]
  },
  {
    slug: "comment-faire-un-commentaire-compose", methode: "commentaire",
    question: "Comment faire un commentaire composé, étape par étape ?",
    court: "On lit la consigne pour trouver les deux centres d’intérêt, on comprend le texte (paratexte, deux lectures, les 3 T : type, tonalité, thème), on relève les indices (images, insistance, temps, pronoms, ponctuation, sons), on les interprète, on les range au brouillon, puis on rédige l’introduction, deux parties et la conclusion.",
    blocs: [
      { etapes: [
        ["Lire la consigne", "Elle donne les deux centres d’intérêt, dans l’ordre : c’est ton plan."],
        ["Comprendre le texte", "Le paratexte, une lecture sans crayon, une lecture crayon en main, puis les 3 T."],
        ["Relever les indices", "Les images (comparaison, métaphore, personnification), l’insistance (hyperbole, répétition, gradation, antithèse), les mots, les temps, les pronoms, la ponctuation, les sons."],
        ["Interpréter", "Dire pourquoi l’auteur écrit ainsi."],
        ["Trouver les sous-titres", "Grouper les indices par idées, à l’intérieur de chaque centre d’intérêt."],
        ["Remplir le tableau du brouillon", "Sous-titre, indice, analyse, interprétation."],
        ["Rédiger les paragraphes", "Une idée, les preuves citées, un petit bilan."],
        ["Rédiger l’introduction", "Généralité, présentation du texte, annonce du plan."],
        ["Transition et conclusion", "Relier les deux parties, puis finir par un bilan."]
      ] }
    ],
    voir: ["centres-d-interet-commentaire-compose", "les-3-t-du-commentaire-compose"]
  },
  {
    slug: "comment-commenter-sans-paraphraser", methode: "commentaire",
    question: "Comment commenter un texte sans faire de paraphrase ?",
    court: "Pour ne pas paraphraser, suis toujours trois pas : l’**indice** (tu cites le texte), l’**analyse** (tu nommes le procédé) et l’**interprétation** (tu dis pourquoi l’auteur l’emploie). Après chaque citation, écris « ce qui montre que… » ou « pour suggérer que… ».",
    blocs: [
      { exemple: { sujet: "Mon cœur est un tambour qui bat la guerre.", auteur: "Vers écrit pour Litterae", lignes: [
        "L’indice : « Mon cœur est un tambour » (v. 1).",
        "L’analyse : une métaphore (le cœur est comparé à un tambour, sans « comme »).",
        "L’interprétation : le cœur bat fort comme un tambour de guerre, ce qui montre une colère qui appelle au combat."
      ] } },
      { astuce: "Le test du camarade : « Un élève qui a lu le texte apprend-il quelque chose en lisant ma phrase ? » Si non, tu racontes. Ajoute un « comment » et un « pourquoi »." },
      { piege: "Évite le **catalogue** : « Au vers 2, il y a une métaphore. Au vers 4, une hyperbole. » Nommer un procédé sans dire à quoi il sert ne prouve rien." },
      { piege: "Ne donne pas ton avis sur le sujet du texte (« Moi aussi je trouve que la guerre est mauvaise ») : tu commentes le texte, tu ne débats pas." }
    ],
    voir: ["qu-est-ce-qu-un-commentaire-compose", "comment-faire-un-commentaire-compose"]
  },
  {
    slug: "centres-d-interet-commentaire-compose", methode: "commentaire",
    question: "Comment trouver les centres d’intérêt d’un commentaire composé ?",
    court: "Les centres d’intérêt sont donnés par la **consigne** sous le texte : ce sont les deux idées que le correcteur te demande de montrer, dans l’ordre. Souligne-les avant même de lire le texte : ils deviennent les deux parties de ton commentaire.",
    blocs: [
      { exemple: { sujet: "Vous montrerez, par exemple, comment le poète exprime sa nostalgie du village et sa révolte contre la ville.", auteur: "Exemple de consigne", lignes: [
        "Centre d’intérêt 1 : la nostalgie du village.",
        "Centre d’intérêt 2 : la révolte contre la ville."
      ] } },
      { liste: [
        "« **et** », « **puis** », « **ensuite** » séparent souvent les deux idées.",
        "« **à travers…** » : « Montrez comment, à travers la description de la nature, le poète exprime sa tristesse » donne deux centres : la description de la nature, puis la tristesse du poète.",
        "« **par exemple** » veut dire que les pistes sont conseillées : suis-les, c’est le chemin le plus sûr."
      ] },
      { astuce: "Transforme chaque centre d’intérêt en **titre court** : « Un village regretté », « Une ville rejetée »." },
      { piege: "Inventer un troisième centre d’intérêt, en oublier un ou inverser l’ordre sans raison mène au hors-sujet." }
    ],
    voir: ["comment-faire-un-commentaire-compose", "les-3-t-du-commentaire-compose"]
  },
  {
    slug: "les-3-t-du-commentaire-compose", methode: "commentaire",
    question: "Comment comprendre un texte avant de le commenter (les 3 T) ?",
    court: "Avant d’analyser, interroge le **paratexte** (auteur, œuvre, date), lis le texte deux fois (une fois sans crayon, une fois crayon en main), puis trouve les **3 T** : le **Type** de texte, sa **Tonalité** et son **Thème**. Réunis, ils donnent l’idée générale du texte en une phrase.",
    blocs: [
      { liste: [
        "**Le Type** : poème, récit, description, dialogue, scène de théâtre.",
        "**La Tonalité** : lyrique (sentiments personnels), pathétique (pitié), épique (héros grandis), satirique (moquerie qui dénonce), comique, tragique (destin qui écrase), réaliste (peinture fidèle du réel).",
        "**Le Thème** : dit avec précision. Pas « l’amour », mais « l’amour d’une mère pour son fils parti »."
      ] },
      { exemple: { sujet: "Poème lyrique où le poète exprime sa nostalgie du village natal.", auteur: "Exemple d’idée générale", lignes: ["Type : poème. Tonalité : lyrique. Thème : la nostalgie du village natal."] } },
      { astuce: "Pour trouver la tonalité, demande-toi : « Qu’est-ce que je ressens ? » Pitié : pathétique. Admiration pour un héros : épique. Envie de rire d’un personnage ridicule : satirique ou comique. Émotion intime : lyrique." }
    ],
    voir: ["centres-d-interet-commentaire-compose", "comment-commenter-sans-paraphraser"]
  },

  // ---------- Résumé de texte argumentatif (étapes gratuites de la Formation au résumé) ----------
  {
    slug: "qu-est-ce-que-le-resume-de-texte-argumentatif", methode: "resume",
    question: "Qu’est-ce que le résumé de texte argumentatif ?",
    court: "Le résumé de texte argumentatif, au bac en Côte d’Ivoire **résumé + production écrite** (ou « résumé suivi de discussion »), est une épreuve où l’on réduit un texte qui défend une idée, en général **au quart** (parfois au tiers), en gardant l’ordre et les idées essentielles de l’auteur, avec ses propres mots et **à la place de l’auteur**. Elle comprend aussi des questions de vocabulaire et une production écrite où l’élève doit étayer, réfuter ou discuter une idée du texte.",
    blocs: [
      { etapes: [
        ["Le vocabulaire", "Expliquer un ou plusieurs mots tels qu’ils sont employés dans le texte."],
        ["Le résumé", "Un seul paragraphe, la voix de l’auteur, le nombre de mots demandé (10 % en plus ou en moins)."],
        ["La production écrite", "Étayer (défendre), réfuter (combattre) ou discuter (peser le pour et le contre) une idée du texte, avec des arguments et des exemples."]
      ] },
      { piege: "Le résumé ne donne jamais ton avis et ne dit pas « l’auteur dit que… » : tu parles comme l’auteur, en plus court." }
    ],
    voir: ["comment-faire-un-resume-de-texte", "comment-trouver-la-these-d-un-texte-argumentatif"]
  },
  {
    slug: "comment-faire-un-resume-de-texte", methode: "resume",
    question: "Comment faire le résumé d’un texte argumentatif, étape par étape ?",
    court: "Lis d’abord le paratexte (titre, auteur, source, date), trouve le thème et la thèse, suis le fil du texte grâce aux connecteurs, garde les idées et laisse les exemples, reformule avec moins de mots, puis rédige un seul paragraphe, à la place de l’auteur, en respectant le nombre de mots demandé.",
    blocs: [
      { etapes: [
        ["Lire le paratexte", "Deviner de quoi parle le texte avant de le lire."],
        ["Trouver le thème", "De quoi parle le texte ?"],
        ["Trouver la thèse", "Que pense l’auteur ?"],
        ["Suivre le fil du texte", "Les connecteurs (mais, donc, en effet…) montrent les parties du raisonnement."],
        ["Trier l’essentiel", "Garder l’idée, laisser l’exemple."],
        ["Reformuler", "Dire la même chose avec moins de mots."],
        ["Compter ses mots", "Respecter la fourchette : 10 % en plus ou en moins du nombre demandé."],
        ["Rédiger", "Un seul paragraphe, dans l’ordre du texte, la voix de l’auteur."]
      ] }
    ],
    voir: ["comment-lire-le-paratexte", "comment-trouver-la-these-d-un-texte-argumentatif"]
  },
  {
    slug: "comment-lire-le-paratexte", methode: "resume",
    question: "Qu’est-ce que le paratexte et comment le lire ?",
    court: "Le paratexte, c’est **tout ce qui entoure le texte** : le titre au-dessus, puis le nom de l’auteur, la source (livre, journal, revue) et la date. On le lit en premier : en 30 secondes, il dit souvent de quoi parle le texte et d’où parle l’auteur.",
    blocs: [
      { etapes: [
        ["Le titre", "De quoi va parler le texte ? Il donne souvent le thème, parfois l’avis de l’auteur."],
        ["L’auteur", "Qui écrit ? Son métier dit ce qu’il connaît."],
        ["La source", "Un journal parle de l’actualité, un livre de réflexion prend plus de recul."],
        ["La date", "Un texte de 1980 sur l’informatique ne parle pas du même monde qu’un texte de 2020."]
      ] },
      { astuce: "Regarde la ponctuation du titre : un point d’interrogation annonce un débat, un point d’exclamation une alerte ou une colère. Les mots forts (« fléau », « chance ») trahissent l’avis de l’auteur." },
      { p: "Avec ces indices, écris une **hypothèse** : « Je pense que ce texte va parler de… ». Tu la vérifies en lisant, et tu la changes si la lecture la contredit." }
    ],
    voir: ["comment-trouver-la-these-d-un-texte-argumentatif", "comment-faire-un-resume-de-texte"]
  },
  {
    slug: "comment-trouver-la-these-d-un-texte-argumentatif", methode: "resume",
    question: "Comment trouver le thème et la thèse d’un texte argumentatif ?",
    court: "Le **thème**, c’est ce dont parle le texte, dit en un groupe nominal (« l’usage du téléphone à l’école »). La **thèse**, c’est ce que pense l’auteur sur ce thème, dite en une phrase complète (« Le téléphone à l’école distrait les élèves et doit être interdit en classe »). On peut être d’accord ou non avec une thèse, jamais avec un thème.",
    blocs: [
      { liste: [
        "**Au début** du texte : l’auteur annonce son idée, puis la prouve.",
        "**À la fin** : il conclut avec son idée (après « donc », « ainsi », « en somme »).",
        "**Après une idée qu’il refuse** : « On dit que… Mais en réalité… ». La thèse vient après le « mais »."
      ] },
      { astuce: "Les verbes d’opinion (« je pense », « il faut », « on doit ») et les mots qui jugent (« malheureusement », « dangereux », « précieux ») trahissent la thèse." },
      { piege: "Quand le texte commence par « On dit que… » ou « Beaucoup pensent que… », c’est souvent l’idée que l’auteur va combattre, pas sa thèse." },
      { piege: "Ne prends pas un exemple pour la thèse : « Mon voisin a eu un accident en téléphonant » est un exemple ; la thèse serait « Le téléphone au volant est dangereux »." }
    ],
    voir: ["comment-lire-le-paratexte", "qu-est-ce-que-le-resume-de-texte-argumentatif"]
  }
];
