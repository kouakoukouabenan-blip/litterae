import type { ContenuEtape, EtapeFormation } from "./formation";

// Formation au résumé de texte : 13 étapes pour un élève qui part de loin, avec de petits textes écrits pour Litterae.
// Les trois premières étapes sont gratuites et dans ce fichier ; le contenu des suivantes arrive du serveur avec la clé
// d'accès, dans le contenu payant du résumé de texte (resume.formation).

const PARATEXTE: ContenuEtape = {
  explication: [
    { p: "Avant de lire un texte, regarde **tout ce qui l'entoure** : le titre au-dessus, puis, en dessous, le nom de l'auteur, la source (livre, journal, revue) et la date. C'est le **paratexte**." },
    { regle: "Le paratexte se lit en premier. En 30 secondes, il te dit souvent de quoi parle le texte et d'où parle l'auteur." },
    { h: "Les quatre questions à poser" },
    { etapes: [
      ["Le titre", "De quoi va parler le texte ? Le titre donne souvent le thème, parfois même l'avis de l'auteur."],
      ["L'auteur", "Qui écrit ? Un médecin, un journaliste, un écrivain, un homme politique ? Son métier te dit ce qu'il connaît."],
      ["La source", "Où le texte a-t-il paru ? Un journal parle de l'actualité, un livre de réflexion prend plus de recul."],
      ["La date", "Quand ? Un texte de 1980 sur l'informatique ne parle pas du même monde qu'un texte de 2020."]
    ] },
    { h: "Fais une hypothèse" },
    { p: "Avec ces quatre indices, écris une phrase qui commence par « Je pense que ce texte va parler de… ». C'est ton **hypothèse**. Tu la vérifieras en lisant." },
    { astuce: "Regarde la ponctuation du titre. Un **point d'interrogation** annonce un débat (« Faut-il interdire le téléphone ? »). Un **point d'exclamation** annonce une alerte ou une colère (« Danger ! »)." },
    { astuce: "Les mots forts du titre trahissent l'avis de l'auteur : « fléau », « danger », « drame » sont négatifs ; « chance », « richesse », « trésor » sont positifs." },
    { piege: "Ne commence jamais à lire le texte sans avoir regardé le paratexte. L'élève qui se jette dans le texte se perd dès la deuxième ligne." },
    { piege: "Une hypothèse n'est pas une certitude. Si ta lecture la contredit, change-la sans hésiter." }
  ],
  exemples: [
    {
      sujet: "Titre : « Le téléphone portable, un ami qui nous veut du mal ? »\n\nAuteur : un médecin. Source : un magazine de santé. Date : 2022.",
      passage: true,
      auteur: "",
      demarche: [
        "Le titre parle du téléphone portable : c'est le thème probable.",
        "« Un ami qui nous veut du mal » : l'image oppose le bon côté (ami) et le danger (du mal). Le point d'interrogation annonce une réflexion.",
        "L'auteur est médecin et écrit dans un magazine de santé : il va sans doute parler des effets du téléphone sur la santé.",
        "La date (2022) : le texte parle du téléphone d'aujourd'hui, celui des réseaux sociaux."
      ],
      reponse: "Je pense que ce texte va montrer que le téléphone, si utile, peut aussi nuire à notre santé."
    },
    {
      sujet: "Titre : « Lire, une chance pour l'Afrique »\n\nAuteur : un écrivain ivoirien. Source : un journal d'Abidjan. Date : 2015.",
      passage: true,
      auteur: "",
      demarche: [
        "Le thème est la lecture.",
        "Le mot « chance » est positif : l'auteur va défendre la lecture.",
        "Un écrivain ivoirien dans un journal d'Abidjan : il s'adresse aux lecteurs de son pays."
      ],
      reponse: "Je pense que ce texte va montrer que la lecture aide l'Afrique à se développer."
    }
  ],
  questions: [
    { sujet: "Titre : « Les réseaux sociaux, un danger pour nos enfants ! »", q: "Que t'annonce le point d'exclamation ?", choix: ["Une alerte : l'auteur veut prévenir d'un danger", "Une question : l'auteur hésite", "Une histoire drôle", "Une liste de conseils de cuisine"], indice: "Le point d'exclamation sert à crier, à avertir.", pourquoi: "Avec le mot « danger », le point d'exclamation annonce une alerte : l'auteur veut prévenir les parents." },
    { sujet: "Titre : « Faut-il interdire le téléphone à l'école ? »", q: "Que t'annonce ce titre ?", choix: ["Un débat : l'auteur va peser le pour et le contre", "Une recette", "Un récit de voyage", "Une loi déjà votée"], indice: "Regarde la ponctuation à la fin du titre.", pourquoi: "Le point d'interrogation annonce une question à débattre : on peut s'attendre à des arguments pour et contre." },
    { q: "Qu'est-ce que le paratexte ?", choix: ["Tout ce qui entoure le texte : titre, auteur, source, date", "Le premier paragraphe du texte", "La conclusion du texte", "Les questions posées après le texte"], indice: "« Para » veut dire « à côté ».", pourquoi: "Le paratexte, c'est ce qui est autour du texte : le titre au-dessus, l'auteur, la source et la date en dessous." },
    { sujet: "Auteur : un médecin. Source : un magazine de santé.", q: "De quel point de vue va probablement parler l'auteur ?", choix: ["Celui de la santé", "Celui du football", "Celui de la mode", "Celui de la cuisine"], indice: "Pense au métier de l'auteur.", pourquoi: "Un médecin qui écrit dans un magazine de santé parlera d'abord des effets sur le corps et l'esprit." },
    { sujet: "Titre : « L'exode rural, un drame silencieux »", q: "Quel mot du titre montre l'avis de l'auteur ?", choix: ["« drame »", "« exode »", "« rural »", "« un »"], indice: "Cherche un mot qui juge.", pourquoi: "« Drame » est un mot fort et négatif : l'auteur juge l'exode rural comme un malheur." },
    { sujet: "Titre : « Le sport, une école de la vie »", q: "Quelle hypothèse est la meilleure ?", choix: ["Le texte va montrer que le sport apprend des valeurs utiles dans la vie", "Le texte va raconter un match de football", "Le texte va dire que le sport est dangereux", "Le texte va parler de l'école primaire"], indice: "« Une école de la vie » est une image positive.", pourquoi: "L'image de l'école montre que le sport apprend quelque chose : discipline, respect, effort. L'hypothèse doit reprendre cette idée." },
    { sujet: "Un texte sur l'informatique écrit en 1982.", q: "Pourquoi la date est-elle importante ici ?", choix: ["L'informatique de 1982 n'est pas celle d'aujourd'hui : l'auteur imagine un avenir", "Elle ne sert à rien", "Elle donne le nombre de mots du texte", "Elle dit où habite l'auteur"], indice: "Pense à ce qu'était un ordinateur en 1982.", pourquoi: "En 1982, l'informatique commençait à peine. L'auteur parle donc de ce qui allait arriver, pas de ce que nous vivons." },
    { q: "Quand dois-tu lire le paratexte ?", choix: ["Avant de lire le texte", "Après avoir fait le résumé", "Jamais, ce n'est pas utile", "Seulement si tu as le temps à la fin"], indice: "Le paratexte prépare la lecture.", pourquoi: "Le paratexte se lit en premier : il prépare ta lecture et t'aide à faire une hypothèse." },
    { sujet: "Titre : « La forêt ivoirienne, un trésor en danger »", q: "Quels sont les deux mots qui s'opposent dans ce titre ?", choix: ["« trésor » et « danger »", "« forêt » et « ivoirienne »", "« la » et « un »", "« forêt » et « trésor »"], indice: "L'un est positif, l'autre négatif.", pourquoi: "« Trésor » dit la valeur de la forêt, « danger » dit la menace. Le texte va sans doute montrer qu'il faut protéger cette richesse." },
    { sujet: "Hypothèse : « Ce texte va parler des dangers du tabac. » En lisant, tu découvres que l'auteur parle surtout des dangers de l'alcool.", q: "Que dois-tu faire ?", choix: ["Changer ton hypothèse : le texte parle de l'alcool", "Garder ton hypothèse quoi qu'il arrive", "Arrêter de lire", "Résumer le texte en parlant du tabac"], indice: "Une hypothèse se vérifie.", pourquoi: "Une hypothèse n'est qu'une supposition. Si la lecture la contredit, tu la corriges : c'est le texte qui a raison." }
  ],
  defi: {
    consigne: "Lis seulement le paratexte ci-dessus. Écris ton hypothèse en une phrase : « Je pense que ce texte va… ». Puis dis quel indice t'a aidé.",
    sujets: [],
    grille: ["J'ai regardé le titre et sa ponctuation", "J'ai tenu compte de l'auteur et de la source", "Mon hypothèse tient en une phrase complète"],
    textes: [
      { texte: "« L'eau potable, un luxe dans nos villages ? »", source: "Un ingénieur hydraulique, dans un journal de Bouaké, 2021" },
      { texte: "« Les jeux d'argent, le piège qui guette la jeunesse »", source: "Un psychologue, dans un magazine pour les parents, 2023" },
      { texte: "« La langue maternelle, une richesse à l'école »", source: "Une linguiste, dans une revue d'enseignants, 2019" }
    ]
  },
  bilan: {
    appris: "Avant de lire, tu regardes le titre, l'auteur, la source et la date, puis tu écris une hypothèse sur le contenu du texte.",
    importance: "Ton hypothèse te guide pendant la lecture : tu comprends plus vite, et tu réponds mieux à la question sur le thème."
  }
};

const THEME: ContenuEtape = {
  explication: [
    { p: "Le **thème**, c'est **ce dont parle** le texte. Ce n'est pas encore l'avis de l'auteur : c'est seulement le sujet." },
    { regle: "Le thème s'écrit avec un **groupe nominal** : un nom et ses compléments. Exemple : « l'usage du téléphone à l'école »." },
    { h: "La méthode en trois gestes" },
    { etapes: [
      ["Repère les mots qui reviennent", "Le mot répété, ou ses synonymes, te met sur la piste. Si « eau », « puits », « fontaine » reviennent, le texte parle de l'eau."],
      ["Pose la question « de quoi ? »", "Complète : « Dans ce texte, on parle de… ». Ta réponse est le thème."],
      ["Précise", "« L'eau » est trop vague. « Le manque d'eau potable dans les villages » est précis : c'est un bon thème."]
    ] },
    { astuce: "Le titre contient souvent le thème. Commence par lui, puis vérifie avec les mots qui reviennent dans le texte." },
    { astuce: "Ton thème doit pouvoir servir de **titre** au texte. S'il ne pourrait pas être un titre, il est trop long ou c'est une phrase." },
    { piege: "Le thème n'est pas une phrase avec un verbe. « Le téléphone rend les élèves distraits » est une thèse. Le thème est : « le téléphone et les élèves »." },
    { piege: "Ne prends pas un exemple pour le thème. Si l'auteur cite le football pour parler du sport en général, le thème est le sport, pas le football." }
  ],
  exemples: [
    {
      sujet: "Dans beaucoup de villages, les femmes marchent des kilomètres chaque matin pour chercher de l'eau. Les puits sont rares, et l'eau des marigots rend les enfants malades. Sans eau propre, pas de santé, pas d'école pour les filles qui passent leur journée sur les chemins.",
      passage: true,
      auteur: "Texte écrit pour Litterae",
      demarche: [
        "Les mots qui reviennent : « eau », « puits », « marigots », « eau propre ».",
        "De quoi parle-t-on ? De l'eau, mais pas en général : du manque d'eau potable.",
        "Où ? Dans les villages."
      ],
      reponse: "Le manque d'eau potable dans les villages."
    },
    {
      sujet: "Le footballeur qui se lève tôt pour courir, l'athlète qui répète cent fois le même saut apprennent une chose précieuse : rien ne s'obtient sans effort. Le sport forme la volonté mieux que bien des leçons.",
      passage: true,
      auteur: "Texte écrit pour Litterae",
      demarche: [
        "Le footballeur et l'athlète sont des exemples.",
        "La dernière phrase parle du sport en général.",
        "On parle de ce que le sport apprend : l'effort, la volonté."
      ],
      reponse: "Le rôle éducatif du sport (et non « le football »)."
    }
  ],
  questions: [
    { sujet: "Le tabac tue chaque année des millions de personnes. Il abîme les poumons, le cœur, et coûte cher aux familles. Pourtant, des jeunes commencent à fumer dès le collège.", q: "Quel est le thème de ce texte ?", choix: ["Les méfaits du tabac", "Les poumons", "Le collège", "Les familles"], indice: "Quel mot porte tout le texte ?", pourquoi: "Tout le texte parle du tabac et de ses dégâts. Les poumons, le collège, les familles sont des détails." },
    { q: "Comment s'écrit un thème ?", choix: ["Avec un groupe nominal, sans verbe conjugué", "Avec une phrase complète qui donne un avis", "Avec un seul mot obligatoirement", "Avec une question"], indice: "Le thème pourrait servir de titre.", pourquoi: "Le thème est un groupe nominal : « la pollution des villes », « le rôle de l'école »." },
    { q: "Laquelle de ces formules est un thème, et non une thèse ?", choix: ["L'influence de la télévision sur les enfants", "La télévision rend les enfants violents", "Il faut éteindre la télévision", "Les enfants regardent trop la télévision"], indice: "Cherche la formule sans verbe conjugué.", pourquoi: "Les trois autres formules donnent un avis avec un verbe. Seule « l'influence de la télévision sur les enfants » dit de quoi on parle sans juger." },
    { sujet: "Dans nos marchés, tout est emballé dans des sachets plastiques. Ils finissent dans les caniveaux, bouchent les égouts et provoquent des inondations à chaque pluie.", q: "Quel thème est le plus précis ?", choix: ["La pollution causée par les sachets plastiques", "Le marché", "La pluie", "L'environnement"], indice: "Un bon thème n'est ni trop vague, ni trop petit.", pourquoi: "« L'environnement » est trop vague, « le marché » et « la pluie » sont des détails. Le texte parle de la pollution des sachets plastiques." },
    { sujet: "Grâce au téléphone, le commerçant de Korhogo connaît le prix du cacao à Abidjan. L'élève révise avec des vidéos. La mère appelle son fils parti à l'étranger.", q: "Le commerçant, l'élève et la mère sont…", choix: ["Des exemples qui illustrent le thème", "Le thème du texte", "Les auteurs du texte", "Des personnages de roman"], indice: "Ils montrent une même idée sous trois formes.", pourquoi: "Ce sont trois exemples. Le thème est ce qu'ils ont en commun : les services rendus par le téléphone portable." },
    { sujet: "La lecture ouvre l'esprit. Celui qui lit voyage sans quitter sa chambre, découvre d'autres vies, apprend des mots nouveaux. Un livre est un ami qui ne trahit jamais.", q: "Complète : « Dans ce texte, on parle… »", choix: ["des bienfaits de la lecture", "d'un voyage en avion", "de l'amitié", "de la chambre des enfants"], indice: "Le voyage et l'ami sont des images.", pourquoi: "« Voyager sans quitter sa chambre » et « un ami » sont des images pour dire ce que la lecture apporte. Le thème : les bienfaits de la lecture." },
    { q: "Où trouves-tu souvent un premier indice du thème ?", choix: ["Dans le titre", "Dans la date", "Dans le nombre de mots", "Dans la dernière virgule"], indice: "Tu l'as vu à l'étape 1.", pourquoi: "Le titre annonce souvent le thème. Tu le vérifies ensuite avec les mots qui reviennent dans le texte." },
    { sujet: "Chaque année, des milliers de jeunes quittent les villages pour la ville. Ils espèrent un travail, une vie meilleure. Mais les champs restent sans bras, et les villes se remplissent de quartiers pauvres.", q: "Quel est le thème ?", choix: ["L'exode rural des jeunes", "Les quartiers pauvres", "Le travail des champs", "La vie meilleure"], indice: "Quel mouvement décrit le texte ?", pourquoi: "Le texte décrit le départ des jeunes du village vers la ville : c'est l'exode rural. Les champs et les quartiers en sont les conséquences." },
    { q: "Un mot revient cinq fois dans un texte : « violence ». Que peux-tu en penser ?", choix: ["La violence est sans doute au cœur du thème", "Ce mot n'a aucune importance", "Le texte parle forcément de la guerre", "L'auteur ne sait pas écrire"], indice: "Les mots répétés sont des indices.", pourquoi: "Un mot qui revient souvent est un indice fort du thème. Il faut ensuite préciser : quelle violence, où, chez qui ?" },
    { q: "« Le football » est-il un bon thème pour un texte qui parle de tous les sports en citant le football une fois ?", choix: ["Non : le football n'est qu'un exemple, le thème est le sport", "Oui, car le mot apparaît dans le texte", "Oui, car le football est populaire", "Non : le thème est l'auteur"], indice: "Un exemple n'est pas le thème.", pourquoi: "Le football n'est cité qu'une fois, pour illustrer. Le thème est plus large : le sport." }
  ],
  defi: {
    consigne: "Écris le thème de ce texte avec un groupe nominal précis. Puis, en une phrase, dis quels mots du texte t'ont aidé.",
    sujets: [],
    grille: ["Mon thème est un groupe nominal, sans verbe conjugué", "Il n'est ni trop vague ni trop étroit", "J'ai cité au moins deux mots du texte qui le prouvent"],
    textes: [
      { texte: "Dans les cours de récréation, on ne joue plus : on regarde son écran. Les enfants restent assis, la tête penchée sur un téléphone. Ils ne courent plus, ne parlent plus, ne se disputent même plus. Les jeux d'autrefois, le football, la corde à sauter, disparaissent peu à peu.", source: "Texte écrit pour Litterae" },
      { texte: "Le marché de Treichville ouvre avant le jour. Les commerçantes y font vivre des familles entières. Grâce à leurs petites ventes, des enfants vont à l'école, des malades se soignent. Ce commerce qu'on dit petit porte une grande part de l'économie du pays.", source: "Texte écrit pour Litterae" }
    ]
  },
  bilan: {
    appris: "Tu trouves le thème grâce au titre et aux mots qui reviennent, et tu l'écris avec un groupe nominal précis.",
    importance: "Le thème est la première question de presque tous les sujets de résumé. Et sans thème clair, ton résumé part dans tous les sens."
  }
};

const THESE: ContenuEtape = {
  explication: [
    { p: "La **thèse**, c'est **ce que pense l'auteur** sur le thème. Le thème dit « de quoi on parle » ; la thèse dit « ce qu'on en pense »." },
    { def: [["Thème", "Le téléphone à l'école."], ["Thèse", "Le téléphone à l'école distrait les élèves et doit être interdit en classe."]] },
    { regle: "La thèse est une **phrase complète** avec un verbe. Elle commence bien par : « L'auteur pense que… »." },
    { h: "Où la trouver ?" },
    { liste: [
      "**Au début** du texte : l'auteur annonce son idée, puis la prouve.",
      "**À la fin** : l'auteur conclut avec son idée (après « donc », « ainsi », « en somme »).",
      "**Après une idée qu'il refuse** : « On dit que… Mais en réalité… ». La thèse vient après le « mais »."
    ] },
    { h: "Les mots qui trahissent l'avis" },
    { liste: [
      "Les verbes d'opinion : « je pense », « je crois », « il faut », « on doit ».",
      "Les mots qui jugent : « malheureusement », « heureusement », « dangereux », « précieux ».",
      "Les formules de conclusion : « en somme », « c'est pourquoi », « il est temps de »."
    ] },
    { astuce: "Fais le test du **« oui ou non ? »**. On peut répondre « je suis d'accord » ou « je ne suis pas d'accord » à une thèse. On ne peut pas le faire avec un thème." },
    { astuce: "Quand le texte commence par « On dit que… », « Beaucoup pensent que… », méfie-toi : c'est souvent l'idée que l'auteur va **combattre**, pas sa thèse." },
    { piege: "Ne confonds pas la thèse avec un exemple. « Mon voisin a eu un accident en téléphonant » est un exemple ; la thèse serait : « Le téléphone au volant est dangereux »." }
  ],
  exemples: [
    {
      sujet: "On croit souvent que le sport fait perdre du temps aux élèves. C'est une erreur. L'élève qui court, nage ou joue au ballon dort mieux, se concentre mieux et apprend la discipline. Le sport, loin d'éloigner de l'école, aide à y réussir.",
      passage: true,
      auteur: "Texte écrit pour Litterae",
      demarche: [
        "« On croit souvent que… » : c'est l'idée que l'auteur refuse.",
        "« C'est une erreur » confirme le refus.",
        "La dernière phrase dit son avis : le sport aide à réussir à l'école."
      ],
      reponse: "L'auteur pense que le sport, loin de nuire aux études, aide les élèves à réussir."
    },
    {
      sujet: "Nos grands-parents savaient conter. Le soir, autour du feu, ils transmettaient l'histoire du village, les règles de vie, la sagesse des anciens. Aujourd'hui, la télévision a remplacé le conteur. Il est temps de rallumer le feu des contes.",
      passage: true,
      auteur: "Texte écrit pour Litterae",
      demarche: [
        "Le texte décrit d'abord le passé, puis le présent.",
        "La dernière phrase contient « il est temps de » : c'est l'avis de l'auteur.",
        "Il veut qu'on revienne aux contes."
      ],
      reponse: "L'auteur pense qu'il faut faire revivre les contes, qui transmettaient la sagesse aux jeunes."
    }
  ],
  questions: [
    { sujet: "L'école est la clé de l'avenir. Un enfant instruit pourra choisir son métier, comprendre ses droits et aider sa famille. Envoyer tous les enfants à l'école est le meilleur investissement d'un pays.", q: "Quelle est la thèse de l'auteur ?", choix: ["Scolariser tous les enfants est le meilleur investissement pour un pays", "L'école", "Les enfants aident leur famille", "Les métiers sont nombreux"], indice: "Cherche la phrase qui donne un avis.", pourquoi: "La dernière phrase donne l'avis de l'auteur. « L'école » seule est le thème, pas la thèse." },
    { q: "Quelle est la différence entre le thème et la thèse ?", choix: ["Le thème dit de quoi on parle, la thèse dit ce qu'on en pense", "C'est la même chose", "La thèse est toujours plus courte que le thème", "Le thème est l'avis de l'auteur"], indice: "Thème : « de quoi ? » Thèse : « qu'en pense-t-il ? »", pourquoi: "Le thème est le sujet du texte ; la thèse est l'opinion de l'auteur sur ce sujet." },
    { sujet: "On répète que les jeunes ne lisent plus. Pourtant, ils lisent chaque jour des centaines de messages, d'articles et de commentaires. Ils lisent autrement, voilà tout.", q: "Quelle phrase n'est PAS la thèse de l'auteur ?", choix: ["Les jeunes ne lisent plus", "Les jeunes lisent autrement", "Les jeunes lisent beaucoup, mais sur écran", "Les jeunes n'ont pas abandonné la lecture"], indice: "« On répète que… » présente l'idée refusée.", pourquoi: "« Les jeunes ne lisent plus » est l'idée que l'auteur combat. Sa thèse : ils lisent, mais autrement." },
    { q: "Quel test permet de reconnaître une thèse ?", choix: ["On peut répondre « je suis d'accord » ou « je ne suis pas d'accord »", "Elle contient toujours le mot « thèse »", "Elle est toujours dans le titre", "Elle se termine par un point d'interrogation"], indice: "Une thèse est un avis.", pourquoi: "Une thèse est une opinion : on peut l'approuver ou la contester. Un thème, non." },
    { sujet: "Les déchets envahissent nos rues. Les caniveaux débordent, les moustiques prolifèrent, le paludisme progresse. C'est pourquoi chaque citoyen doit apprendre à ne plus jeter ses ordures n'importe où.", q: "Quelle expression annonce la thèse ?", choix: ["« C'est pourquoi »", "« Les déchets »", "« Les caniveaux »", "« le paludisme »"], indice: "Cherche un connecteur de conclusion.", pourquoi: "« C'est pourquoi » amène la conclusion de l'auteur : chaque citoyen doit cesser de jeter ses ordures dans la rue." },
    { sujet: "Mon cousin a perdu son travail parce qu'il passait ses journées sur les réseaux sociaux.", q: "Cette phrase est…", choix: ["Un exemple", "Une thèse", "Un thème", "Un titre"], indice: "Elle raconte un cas particulier.", pourquoi: "C'est un cas précis qui sert à illustrer une idée. La thèse serait plus générale : « L'abus des réseaux sociaux nuit au travail »." },
    { q: "Comment commencer ta réponse quand on te demande la thèse ?", choix: ["« L'auteur pense que… »", "« Le thème est… »", "« Dans le texte il y a… »", "« Je pense que… »"], indice: "On rapporte l'avis de l'auteur, pas le tien.", pourquoi: "La thèse est l'avis de l'auteur. On l'introduit par « L'auteur pense que » ou « L'auteur soutient que »." },
    { sujet: "Certes, la ville offre du travail et des loisirs. Mais elle isole les hommes : on y vit à côté de voisins qu'on ne connaît pas. Le village, lui, garde la chaleur des liens.", q: "Où se trouve la thèse ?", choix: ["Après « Mais » : la ville isole, le village garde les liens", "Avant « Mais » : la ville offre du travail", "Dans le mot « Certes »", "Il n'y a pas de thèse"], indice: "« Certes… mais » : l'auteur reconnaît, puis affirme.", pourquoi: "Avec « certes », l'auteur accorde un point. Après « mais » vient ce qu'il pense vraiment." },
    { q: "« Le mariage des filles mineures » est…", choix: ["Un thème", "Une thèse", "Un connecteur", "Une conclusion"], indice: "Y a-t-il un verbe conjugué ? un avis ?", pourquoi: "C'est un groupe nominal sans avis : c'est un thème. La thèse serait : « Le mariage des filles mineures doit être interdit »." },
    { sujet: "Certains disent que l'argent fait le bonheur. Il permet sans doute de manger, de se soigner, de voyager. Mais combien de riches vivent seuls et inquiets ? Le bonheur se trouve d'abord dans l'amour des siens.", q: "Quelle est la thèse ?", choix: ["Le bonheur vient d'abord de l'amour des proches, pas de l'argent", "L'argent fait le bonheur", "Les riches voyagent beaucoup", "Il faut se soigner"], indice: "Lis la dernière phrase.", pourquoi: "L'auteur rapporte d'abord l'idée des autres (« certains disent »), puis donne la sienne dans la dernière phrase." }
  ],
  defi: {
    consigne: "Écris le thème (groupe nominal), puis la thèse (phrase complète qui commence par « L'auteur pense que… »).",
    sujets: [],
    grille: ["Mon thème est un groupe nominal", "Ma thèse est une phrase complète qui donne l'avis de l'auteur", "Je n'ai pas pris l'idée que l'auteur refuse pour sa thèse"],
    textes: [
      { texte: "On dit que les devoirs à la maison sont inutiles. Pourtant, c'est seul, devant son cahier, que l'élève découvre ce qu'il n'a pas compris. Le devoir est un miroir : il montre à l'élève où il en est. Le supprimer, ce serait casser ce miroir.", source: "Texte écrit pour Litterae" },
      { texte: "Les motos-taxis rendent service : elles vont partout, vite et pour pas cher. Mais combien d'accidents chaque semaine ! Sans casque, sans permis, les conducteurs risquent leur vie et celle des passagers. Il faut organiser ce métier avant qu'il ne devienne un cimetière roulant.", source: "Texte écrit pour Litterae" }
    ]
  },
  bilan: {
    appris: "Tu sais distinguer le thème (de quoi on parle) et la thèse (ce que l'auteur en pense), et trouver la thèse au début, à la fin ou après un « mais »." ,
    importance: "La thèse est le cœur du texte. Ton résumé doit la garder, et la production écrite part souvent d'elle."
  }
};

export const ETAPES_RS: EtapeFormation[] = [
  { id: "paratexte", num: 1, titre: "Lire le paratexte", court: "Deviner le texte avant de le lire", gratuite: true, contenu: PARATEXTE },
  { id: "theme", num: 2, titre: "Trouver le thème", court: "De quoi parle le texte ?", gratuite: true, contenu: THEME },
  { id: "these", num: 3, titre: "Trouver la thèse", court: "Que pense l'auteur ?", gratuite: true, contenu: THESE },
  { id: "structure", num: 4, titre: "Suivre le fil du texte", court: "Les connecteurs et les parties", gratuite: false },
  { id: "essentiel", num: 5, titre: "Trier l'essentiel", court: "Garder l'idée, laisser l'exemple", gratuite: false },
  { id: "vocabulaire", num: 6, titre: "Expliquer un mot en contexte", court: "Réussir les questions de vocabulaire", gratuite: false },
  { id: "reformuler", num: 7, titre: "Reformuler", court: "Dire la même chose avec moins de mots", gratuite: false },
  { id: "compter", num: 8, titre: "Compter ses mots", court: "La fourchette et le décompte", gratuite: false },
  { id: "rediger", num: 9, titre: "Rédiger le résumé", court: "Un seul paragraphe, la voix de l'auteur", gratuite: false },
  { id: "sujet-pe", num: 10, titre: "Comprendre le sujet de production écrite", court: "Étayer, réfuter ou discuter", gratuite: false },
  { id: "arguments", num: 11, titre: "Construire un argument", court: "Argument, explication, exemple", gratuite: false },
  { id: "intro-conclusion", num: 12, titre: "Rédiger l'introduction et la conclusion", court: "Ouvrir et fermer sa production écrite", gratuite: false },
  { id: "epreuve", num: 13, titre: "L'épreuve complète", court: "Un sujet entier, du texte à la production écrite", gratuite: false }
];
