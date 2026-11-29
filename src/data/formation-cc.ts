import type { ContenuEtape, EtapeFormation } from "./formation";

// Formation au commentaire composé : 13 étapes pour un élève qui part de loin, avec de petits textes
// (poèmes et extraits écrits pour Litterae, ou vers célèbres tombés dans le domaine public).
// Les trois premières étapes sont gratuites et dans ce fichier ; le contenu des suivantes arrive du serveur
// avec la clé d'accès, dans le contenu payant du commentaire composé (commentaire.formation).

const COMMENTER: ContenuEtape = {
  explication: [
    { p: "Au bac, on te donne un texte court (un poème, un extrait de roman ou une scène de théâtre) et une consigne. Commenter, c'est montrer **ce que dit** le texte, **comment** il le dit et **pourquoi** il le dit ainsi." },
    { regle: "Commenter, ce n'est pas raconter. Redire le texte avec tes mots s'appelle la **paraphrase** : c'est l'erreur numéro un, et elle rapporte presque zéro." },
    { h: "Le fond et la forme" },
    { def: [
      ["Le fond", "Ce que dit l'auteur : ses idées, ses sentiments, ce qu'il raconte ou décrit."],
      ["La forme", "Comment il le dit : les mots choisis, les images, les répétitions, la ponctuation, le temps des verbes, le rythme."]
    ] },
    { texte: "« Mon cœur est un tambour qui bat la guerre. »", source: "Vers écrit pour Litterae" },
    { p: "Le **fond** : celui qui parle est en colère, prêt à se battre. La **forme** : il compare son cœur à un tambour de guerre, sans « comme » (c'est une métaphore). Le tambour fait du bruit, il appelle au combat : on **entend** la colère. C'est la forme qui donne sa force au fond." },
    { h: "Le chemin en trois pas" },
    { etapes: [
      ["1. L'indice", "Je cite le texte : « Mon cœur est un tambour » (v. 1)."],
      ["2. L'analyse", "Je nomme le procédé : une métaphore."],
      ["3. L'interprétation", "Je dis pourquoi : le cœur bat fort comme un tambour de guerre, le lecteur sent une colère qui appelle au combat."]
    ] },
    { astuce: "Le test du camarade : « Un élève qui a lu le texte apprend-il quelque chose en lisant ma phrase ? » Si non, tu racontes. Ajoute un « comment » et un « pourquoi »." },
    { astuce: "Après chaque citation, oblige-toi à écrire « **ce qui montre que…** » ou « **pour suggérer que…** ». Ces mots te forcent à interpréter." },
    { piege: "Interdit : le **catalogue**. « Au vers 2, il y a une métaphore. Au vers 4, une hyperbole. » Nommer un procédé sans dire à quoi il sert ne prouve rien." },
    { piege: "Interdit : donner **ton avis sur le sujet** (« Moi aussi je trouve que la guerre est mauvaise »). Tu commentes le texte, tu ne débats pas." }
  ],
  exemples: [
    {
      sujet: "Le soleil s'est couché sur le village.\nLes mortiers se taisent, les pilons dorment,\nEt ma mère, enfin, s'assoit.",
      passage: true,
      auteur: "Poème écrit pour Litterae",
      demarche: [
        "Paraphrase (à éviter) : « Le soir arrive, les femmes arrêtent de piler et la mère se repose. »",
        "Indice : « les pilons dorment » (v. 2).",
        "Analyse : personnification, les pilons « dorment » comme des personnes.",
        "Interprétation : tout le village se repose, même les objets ; le calme du soir contraste avec la fatigue de la journée, et « enfin » montre que la mère a travaillé longtemps."
      ],
      reponse: "Commentaire : « En prêtant le sommeil aux pilons (v. 2), le poète installe le calme du soir ; l'adverbe « enfin » (v. 3) laisse deviner la longue fatigue de la mère. »"
    },
    {
      sujet: "Un élève a écrit : « Au vers 1, il y a une métaphore. Au vers 2, il y a une personnification. Au vers 3, il y a un adverbe. »",
      passage: true,
      auteur: "",
      demarche: [
        "Il nomme des procédés : c'est bien.",
        "Mais il ne cite pas le texte et ne dit jamais pourquoi l'auteur les emploie.",
        "C'est un catalogue : le correcteur se demande « et alors ? »."
      ],
      reponse: "Il manque l'indice cité et surtout l'interprétation : pourquoi l'auteur écrit ainsi, et quel effet sur le lecteur."
    }
  ],
  questions: [
    { q: "Qu'est-ce que la paraphrase ?", choix: ["Redire le texte avec ses mots, sans l'expliquer", "Expliquer une figure de style", "Citer le texte entre guillemets", "Annoncer le plan"], indice: "C'est l'erreur numéro un.", pourquoi: "Paraphraser, c'est raconter de nouveau le texte. Le lecteur n'apprend rien : il faut dire comment et pourquoi." },
    { q: "Le « fond » d'un texte, c'est…", choix: ["Ce que dit l'auteur : ses idées, ses sentiments", "Les figures de style", "La ponctuation", "Le nombre de vers"], indice: "Le « quoi ».", pourquoi: "Le fond, c'est le contenu : idées, sentiments, ce qui est raconté. La forme, c'est la manière de le dire." },
    { q: "La « forme » d'un texte, c'est…", choix: ["La manière de dire : mots, images, rythme, ponctuation", "Le sujet du texte", "L'avis de l'élève", "Le nom de l'auteur"], indice: "Le « comment ».", pourquoi: "La forme regroupe tous les choix d'écriture : vocabulaire, figures, phrases, sons." },
    { q: "Dans quel ordre fait-on les trois pas ?", choix: ["Indice, analyse, interprétation", "Interprétation, indice, analyse", "Analyse, interprétation, indice", "Avis, résumé, citation"], indice: "Citer, nommer, expliquer.", pourquoi: "On cite le texte (indice), on nomme le procédé (analyse), puis on dit pourquoi (interprétation)." },
    { q: "Quelle étape rapporte le plus de points ?", choix: ["L'interprétation", "La citation seule", "Le nom du procédé seul", "La paraphrase"], indice: "C'est le « pourquoi ».", pourquoi: "Citer et nommer, beaucoup savent le faire. Expliquer l'effet et le sens, c'est ce qui fait la différence." },
    { sujet: "« Ses yeux étaient deux étoiles. »", q: "Quelle phrase commente (et ne raconte pas) ?", choix: ["La métaphore des étoiles fait de son regard une lumière précieuse et lointaine.", "Elle avait de beaux yeux.", "Au vers 1, il y a une métaphore.", "Le poète parle de ses yeux."], indice: "Cherche le procédé ET l'effet.", pourquoi: "Seule la première phrase nomme le procédé et dit ce qu'il apporte. Les autres racontent ou font un catalogue." },
    { q: "Un élève écrit : « Moi aussi, je pense que l'exil est triste. » Quel est le problème ?", choix: ["Il donne son avis au lieu de commenter le texte", "Il cite trop", "Il fait une interprétation", "Aucun problème"], indice: "Commenter n'est pas débattre.", pourquoi: "Le commentaire explique le texte. Ton opinion sur le sujet n'a pas sa place dans l'analyse." },
    { q: "Quels mots t'obligent à interpréter après une citation ?", choix: ["« ce qui montre que », « pour suggérer que »", "« au vers 3 il y a »", "« et puis »", "« etc. »"], indice: "Des mots qui expliquent.", pourquoi: "« Ce qui montre que » et « pour suggérer que » obligent à dire l'effet et le sens de l'indice." },
    { q: "Qu'est-ce qu'un « catalogue » ?", choix: ["Une liste de procédés nommés sans explication", "Un bon commentaire", "Une introduction", "Un résumé du texte"], indice: "« Au vers 2, il y a… Au vers 4, il y a… »", pourquoi: "Le catalogue empile les procédés sans jamais dire à quoi ils servent : il ne démontre rien." },
    { q: "Que montre le commentaire, au fond ?", choix: ["Comment la forme met en valeur le fond", "Que l'élève connaît l'auteur", "Que le texte est long", "Que l'élève est d'accord"], indice: "Les deux mots clés de cette étape.", pourquoi: "Le cœur du commentaire, c'est de montrer comment les choix d'écriture donnent de la force aux idées et aux sentiments." }
  ],
  defi: {
    consigne: "Choisis un vers ou une phrase de ce texte. Écris les trois pas : l'indice (cité), l'analyse (le procédé), l'interprétation (pourquoi).",
    sujets: [],
    grille: ["J'ai cité le texte entre guillemets", "J'ai nommé un procédé ou un choix d'écriture", "J'ai dit pourquoi l'auteur écrit ainsi, sans raconter"],
    textes: [
      { texte: "La pluie frappe à la porte comme un mendiant,\nElle pleure toute la nuit sur le toit de tôle,\nEt l'enfant, sous le pagne, ne dort pas.", source: "Poème écrit pour Litterae" },
      { texte: "Le marché hurle, le marché transpire, le marché vend tout : du poisson, des pagnes, des rêves.", source: "Phrase écrite pour Litterae" }
    ]
  },
  bilan: {
    appris: "Commenter, c'est dire ce que dit le texte, comment et pourquoi. Pour chaque élément : l'indice, l'analyse, l'interprétation. Sans paraphrase ni catalogue.",
    importance: "Tout le commentaire est fait de ces trois pas. Si tu les maîtrises, tu sais déjà écrire une phrase qui rapporte des points."
  }
};

const CONSIGNE: ContenuEtape = {
  explication: [
    { p: "Le sujet donne toujours une **consigne** sous le texte. Elle n'est pas là pour décorer : elle te donne presque toujours **ton plan**." },
    { regle: "Ton commentaire a **deux parties**, appelées **centres d'intérêt**. La consigne te les donne, dans l'ordre. Souligne-les avant même de lire le texte." },
    { texte: "Vous ferez de ce texte un commentaire composé. Vous montrerez, par exemple, comment le poète exprime sa nostalgie du village et sa révolte contre la ville.", source: "Exemple de consigne" },
    { p: "Ici, les deux centres d'intérêt sont : 1. **la nostalgie du village** ; 2. **la révolte contre la ville**. Ton devoir aura ces deux parties, dans cet ordre." },
    { h: "Les mots qui séparent les deux idées" },
    { liste: [
      "« **et** » : « la nostalgie du village **et** la révolte contre la ville ».",
      "« **puis** », « **ensuite** » : deux moments.",
      "« **à travers… / en montrant…** » : « Montrez comment, **à travers** la description de la nature, le poète exprime sa tristesse » : centre 1 = la description de la nature, centre 2 = la tristesse du poète."
    ] },
    { astuce: "Transforme chaque centre d'intérêt en **titre court**. « Comment le poète exprime sa nostalgie du village » devient « Un village regretté ». Tu le reliras d'un coup d'œil au brouillon." },
    { astuce: "« Par exemple » dans la consigne veut dire que ces pistes sont conseillées. Suis-les : c'est le chemin le plus sûr." },
    { piege: "Interdit : inventer un troisième centre d'intérêt qui n'a rien à voir, ou en oublier un. C'est le **hors-sujet**, même si tes analyses sont justes." },
    { piege: "Interdit : inverser l'ordre de la consigne sans raison. Le correcteur suit la consigne pour lire ta copie." }
  ],
  exemples: [
    {
      sujet: "Consigne : « Vous montrerez comment l'auteur peint la misère du quartier et dénonce l'indifférence des riches. »",
      passage: true,
      auteur: "Consigne écrite pour Litterae",
      demarche: [
        "Je souligne les deux idées reliées par « et ».",
        "Centre 1 : la misère du quartier. Titre court : « Un quartier misérable ».",
        "Centre 2 : l'indifférence des riches. Titre court : « Des riches indifférents »."
      ],
      reponse: "Deux centres d'intérêt : 1. la peinture de la misère du quartier ; 2. la dénonciation de l'indifférence des riches."
    },
    {
      sujet: "Consigne : « Montrez comment, à travers l'évocation de la mer déchaînée, le narrateur traduit la peur des pêcheurs. »",
      passage: true,
      auteur: "Consigne écrite pour Litterae",
      demarche: [
        "« À travers » sépare le moyen (la mer déchaînée) et ce qu'il exprime (la peur).",
        "Centre 1 : l'évocation d'une mer déchaînée.",
        "Centre 2 : la peur des pêcheurs."
      ],
      reponse: "Deux centres d'intérêt : 1. une mer déchaînée ; 2. la peur des pêcheurs."
    }
  ],
  questions: [
    { q: "Combien de centres d'intérêt attend-on au bac ?", choix: ["Deux", "Un", "Cinq", "Autant que de vers"], indice: "Deux parties.", pourquoi: "Le commentaire composé se construit en deux centres d'intérêt, souvent donnés par la consigne." },
    { q: "Où trouves-tu le plus souvent tes centres d'intérêt ?", choix: ["Dans la consigne", "Dans la biographie de l'auteur", "Dans le titre de l'œuvre seulement", "Dans ton imagination"], indice: "Relis ce qui est écrit sous le texte.", pourquoi: "La consigne te donne presque toujours tes deux idées, dans l'ordre." },
    { sujet: "« Vous montrerez comment le poète célèbre la beauté de la femme noire et exprime son amour pour elle. »", q: "Quels sont les deux centres d'intérêt ?", choix: ["La beauté de la femme noire ; l'amour du poète", "La femme ; le poète", "La beauté ; la laideur", "Le poème ; la consigne"], indice: "Cherche les deux idées reliées par « et ».", pourquoi: "« Et » sépare les deux idées : la célébration de la beauté, puis l'expression de l'amour." },
    { sujet: "« Montrez comment, à travers la description de la forêt, l'auteur exprime son angoisse. »", q: "Quel est le premier centre d'intérêt ?", choix: ["La description de la forêt", "L'angoisse de l'auteur", "La vie de l'auteur", "Les animaux"], indice: "Ce qui vient après « à travers ».", pourquoi: "« À travers » introduit le moyen : la description de la forêt. Le second centre est l'angoisse." },
    { q: "Que fais-tu de la consigne avant même de lire le texte ?", choix: ["Je souligne les deux idées qu'elle me demande de montrer", "Je la saute", "Je la recopie dans l'introduction mot pour mot", "Je la change"], indice: "C'est ta boussole.", pourquoi: "Souligner les deux idées te donne ton plan et oriente toute ta lecture." },
    { q: "Un élève oublie le second centre d'intérêt. C'est…", choix: ["Un hors-sujet partiel qui coûte cher", "Sans importance", "Mieux, c'est plus court", "Conseillé si on manque de temps"], indice: "La consigne demande deux choses.", pourquoi: "Ne traiter qu'une partie de la consigne, c'est ne répondre qu'à moitié : le correcteur sanctionne." },
    { q: "Quel titre court convient pour « comment l'auteur dénonce la cruauté du colon » ?", choix: ["Un colon cruel dénoncé", "Les métaphores", "Le colon a fait ceci et cela", "Introduction"], indice: "Une idée sur le texte, en peu de mots.", pourquoi: "Un titre court reprend l'idée du centre d'intérêt. « Les métaphores » est un procédé, pas une idée." },
    { q: "Que veut dire « par exemple » dans une consigne ?", choix: ["Ce sont des pistes conseillées : il vaut mieux les suivre", "Il faut faire l'inverse", "Il faut ajouter des exemples personnels", "Rien"], indice: "C'est une aide.", pourquoi: "Ces pistes sont proposées pour t'aider. Les suivre est le chemin le plus sûr." },
    { q: "Dans quel ordre traites-tu les centres d'intérêt ?", choix: ["Dans l'ordre de la consigne", "Le plus facile d'abord, toujours", "Au hasard", "Le second en introduction"], indice: "Le correcteur suit la consigne.", pourquoi: "On respecte l'ordre de la consigne : le correcteur la lit en même temps que ta copie." },
    { sujet: "« Vous montrerez comment le dramaturge rend la scène comique et critique l'avarice. »", q: "Quel est le second centre d'intérêt ?", choix: ["La critique de l'avarice", "Une scène comique", "Le théâtre en général", "La biographie de l'auteur"], indice: "Ce qui vient après « et ».", pourquoi: "Le premier centre est le comique de la scène, le second la critique de l'avarice." }
  ],
  defi: {
    consigne: "Pour chaque consigne, écris les deux centres d'intérêt, puis un titre court (quatre à six mots) pour chacun.",
    sujets: [],
    grille: ["J'ai trouvé deux centres d'intérêt, dans l'ordre de la consigne", "Mes titres disent une idée, pas un procédé", "Je n'ai rien inventé ni oublié"],
    textes: [
      { texte: "Vous montrerez comment le poète évoque la beauté du fleuve et exprime sa crainte de le voir mourir.", source: "Consigne écrite pour Litterae" },
      { texte: "Montrez comment, à travers le portrait du chef du village, le narrateur critique l'abus de pouvoir.", source: "Consigne écrite pour Litterae" },
      { texte: "Vous étudierez la douleur de la mère qui voit partir son fils, puis l'espoir qu'elle garde malgré tout.", source: "Consigne écrite pour Litterae" }
    ]
  },
  bilan: {
    appris: "La consigne te donne tes deux centres d'intérêt, dans l'ordre. Tu les soulignes, tu les transformes en titres courts, tu n'en oublies aucun et tu n'en inventes pas.",
    importance: "Le plan est la colonne vertébrale du commentaire. Avec la consigne bien lue, tu ne peux plus être hors sujet."
  }
};

const COMPRENDRE: ContenuEtape = {
  explication: [
    { p: "Tu ne peux pas commenter ce que tu n'as pas compris. Avant d'analyser, fais trois choses : **interroger le paratexte**, **lire deux fois**, puis poser ton diagnostic avec **les 3 T**." },
    { h: "1. Le paratexte" },
    { p: "C'est tout ce qui entoure le texte : le nom de l'auteur, le titre de l'œuvre, le titre du passage, la date, parfois une phrase de présentation. Demande-toi : qu'est-ce que cela m'annonce ?" },
    { h: "2. Deux lectures" },
    { def: [
      ["Lecture passive", "D'un seul trait, sans crayon. Quelle impression le texte me laisse-t-il ? Triste, joyeux, révolté, drôle ?"],
      ["Lecture active", "Crayon en main : j'entoure les mots qui reviennent, je souligne les images, je note qui parle, à qui, quand et où."]
    ] },
    { h: "3. Les 3 T" },
    { def: [
      ["Le Type", "Poème, récit, description, dialogue, scène de théâtre."],
      ["La Tonalité", "L'impression dominante : lyrique (sentiments personnels), pathétique (pitié), épique (héros grandis), satirique (moquerie qui dénonce), comique (fait rire), tragique (destin qui écrase), réaliste (peinture fidèle du réel)."],
      ["Le Thème", "Le sujet principal, dit avec précision : pas « l'amour », mais « l'amour d'une mère pour son fils parti »."]
    ] },
    { regle: "Les 3 T réunis donnent l'**idée générale** en une phrase : « Poème lyrique où le poète exprime sa nostalgie du village natal. » Elle servira dans ton introduction." },
    { astuce: "Pour trouver la tonalité, demande-toi : « **Qu'est-ce que je ressens ?** » Pitié → pathétique. Admiration pour un héros → épique. Envie de rire d'un personnage ridicule → satirique ou comique. Émotion intime → lyrique." },
    { astuce: "Les pronoms disent qui parle : beaucoup de « je », « mon », « ma » → souvent lyrique. Un « nous » → la voix d'un peuple, d'un groupe." },
    { piege: "Interdit : un thème trop vague (« la vie », « l'Afrique »). Précise toujours : la vie de qui ? l'Afrique comment ?" },
    { piege: "Ne commence jamais à rédiger après une seule lecture. Tu risques de te tromper sur celui qui parle ou de rater l'ironie." }
  ],
  exemples: [
    {
      sujet: "Ô mon village, je te revois dans mes rêves,\nTes manguiers lourds, ta rivière qui chante,\nEt moi, ici, dans la ville sans visage,\nJe compte les jours qui me séparent de toi.",
      passage: true,
      auteur: "Poème écrit pour Litterae",
      demarche: [
        "Type : un poème (vers, retours à la ligne).",
        "Tonalité : « Ô mon village », « je », « mes rêves » : sentiments personnels, donc lyrique.",
        "Thème : le regret du village natal pour quelqu'un qui vit en ville.",
        "Idée générale : type + tonalité + thème."
      ],
      reponse: "Idée générale : poème lyrique où le poète, exilé en ville, exprime sa nostalgie du village natal."
    },
    {
      sujet: "Le chef du quartier avançait, gonflé comme un crapaud, distribuant des sourires aux riches et des coups de canne aux pauvres.",
      passage: true,
      auteur: "Phrase écrite pour Litterae",
      demarche: [
        "Type : un récit (portrait d'un personnage en mouvement).",
        "Tonalité : « gonflé comme un crapaud » ridiculise le chef ; l'opposition « sourires aux riches / coups aux pauvres » dénonce : satirique.",
        "Thème : l'injustice d'un chef qui méprise les pauvres."
      ],
      reponse: "Idée générale : portrait satirique d'un chef de quartier injuste envers les pauvres."
    }
  ],
  questions: [
    { q: "Que sont les 3 T ?", choix: ["Le type, la tonalité, le thème", "Le titre, le texte, le temps", "Trois lectures du texte", "Les trois parties de l'introduction"], indice: "Type, Tonalité, Thème.", pourquoi: "Les 3 T sont le diagnostic du texte : sa nature, l'impression qu'il produit et son sujet." },
    { sujet: "« Ô ma mère, ta main sur mon front brûlant, / Je la cherche encore dans la nuit froide. »", q: "Quelle est la tonalité ?", choix: ["Lyrique", "Comique", "Satirique", "Épique"], indice: "« Ô », « ma », « mon », « je » : des sentiments intimes.", pourquoi: "Le poète exprime son émotion personnelle et son manque : c'est la tonalité lyrique." },
    { sujet: "« Seul contre cent, le jeune chasseur leva sa lance, et la forêt entière trembla. »", q: "Quelle est la tonalité ?", choix: ["Épique", "Lyrique", "Comique", "Réaliste"], indice: "Un héros grandi au-delà de l'humain.", pourquoi: "Le héros est exagérément grandi (seul contre cent, la forêt tremble) : c'est la tonalité épique." },
    { sujet: "« L'enfant, couvert de plaies, tendait sa petite main vide vers les passants qui ne le regardaient pas. »", q: "Quelle est la tonalité ?", choix: ["Pathétique", "Comique", "Épique", "Satirique"], indice: "Que ressens-tu ?", pourquoi: "La souffrance de l'enfant et l'indifférence des passants font naître la pitié : c'est la tonalité pathétique." },
    { q: "Qu'est-ce que la lecture active ?", choix: ["Lire crayon en main, en entourant et en annotant", "Lire très vite une seule fois", "Lire à voix haute devant la classe", "Lire seulement la consigne"], indice: "Le crayon travaille.", pourquoi: "La lecture active est une lecture d'enquête : on entoure, on souligne, on note les questions." },
    { q: "Lequel est un thème bien formulé ?", choix: ["La douleur d'une mère qui voit partir son fils à la guerre", "La vie", "Le poème", "Les sentiments"], indice: "Précis, pas vague.", pourquoi: "Un bon thème dit précisément de quoi parle le texte. « La vie » ou « les sentiments » ne disent rien." },
    { q: "Que donne l'addition des 3 T ?", choix: ["L'idée générale du texte", "Le plan", "La conclusion", "Le nombre de vers"], indice: "Une phrase qui résume le texte.", pourquoi: "Type + tonalité + thème = l'idée générale, une phrase qui servira dans l'introduction." },
    { q: "Pourquoi lire le paratexte ?", choix: ["Il donne des pistes sur le texte avant de le lire", "Pour remplir la copie", "Il remplace le texte", "Ce n'est pas utile"], indice: "Auteur, œuvre, date, présentation.", pourquoi: "Le nom de l'auteur, l'œuvre ou la date permettent de faire des hypothèses de lecture." },
    { sujet: "Un texte rempli de « nous », « notre peuple », « nos ancêtres ».", q: "Que t'apprennent ces pronoms ?", choix: ["Le texte parle au nom d'un groupe, d'un peuple", "Le texte est comique", "L'auteur parle seulement de lui", "Rien du tout"], indice: "Qui est « nous » ?", pourquoi: "Le « nous » fait entendre une voix collective : celle d'un peuple ou d'une communauté." },
    { sujet: "« Le roi, qui se croyait un lion, s'enfuit à la vue d'une souris. »", q: "Quelle est la tonalité ?", choix: ["Satirique (ou comique)", "Tragique", "Lyrique", "Pathétique"], indice: "On se moque du roi.", pourquoi: "Le contraste entre le lion qu'il croit être et sa fuite devant une souris ridiculise le roi : c'est satirique." }
  ],
  defi: {
    consigne: "Lis ce texte deux fois. Écris ses 3 T (type, tonalité, thème), puis son idée générale en une phrase.",
    sujets: [],
    grille: ["J'ai donné le type, la tonalité et le thème", "Ma tonalité est justifiée par un mot du texte", "Mon idée générale tient en une phrase précise"],
    textes: [
      { texte: "Ils sont partis à l'aube, les fils du village,\nLe sac léger, le cœur lourd,\nEt la mer a fermé sur eux ses grandes mains bleues.\nDepuis, chaque soir, les mères regardent l'horizon.", source: "Poème écrit pour Litterae" },
      { texte: "Monsieur le Directeur ne marchait pas : il défilait. Son ventre passait la porte bien avant lui, et ses employés, courbés jusqu'au sol, semblaient chercher une pièce tombée.", source: "Texte écrit pour Litterae" }
    ]
  },
  bilan: {
    appris: "Avant d'analyser, tu interroges le paratexte, tu lis deux fois (passive puis active) et tu poses les 3 T pour obtenir l'idée générale.",
    importance: "Si tu te trompes sur la tonalité ou sur celui qui parle, tout ton commentaire est faux. Comprendre d'abord, c'est assurer la base."
  }
};

export const ETAPES_CC: EtapeFormation[] = [
  { id: "commenter", num: 1, titre: "Commenter, pas raconter", court: "Le fond, la forme et le pourquoi", gratuite: true, contenu: COMMENTER },
  { id: "consigne", num: 2, titre: "Lire la consigne", court: "Trouver les deux centres d'intérêt", gratuite: true, contenu: CONSIGNE },
  { id: "comprendre", num: 3, titre: "Comprendre le texte", court: "Le paratexte et les 3 T", gratuite: true, contenu: COMPRENDRE },
  { id: "images", num: 4, titre: "Reconnaître les images", court: "Comparaison, métaphore, personnification", gratuite: false },
  { id: "insistance", num: 5, titre: "Repérer l'insistance", court: "Hyperbole, répétition, gradation, antithèse", gratuite: false },
  { id: "indices", num: 6, titre: "Lire les autres indices", court: "Mots, temps, pronoms, ponctuation, sons", gratuite: false },
  { id: "interpreter", num: 7, titre: "Interpréter", court: "Dire pourquoi l'auteur écrit ainsi", gratuite: false },
  { id: "sous-titres", num: 8, titre: "Trouver les sous-titres", court: "Grouper les indices par idées", gratuite: false },
  { id: "tableau", num: 9, titre: "Remplir le tableau du brouillon", court: "Sous-titre, indice, analyse, interprétation", gratuite: false },
  { id: "paragraphe", num: 10, titre: "Rédiger un paragraphe", court: "Idée, preuves citées, bilan", gratuite: false },
  { id: "introduction", num: 11, titre: "Rédiger l'introduction", court: "Généralité, présentation, annonce du plan", gratuite: false },
  { id: "transition-conclusion", num: 12, titre: "Transition et conclusion", court: "Relier les parties et finir", gratuite: false },
  { id: "epreuve", num: 13, titre: "Le commentaire complet", court: "Un texte, du brouillon à la copie", gratuite: false }
];
