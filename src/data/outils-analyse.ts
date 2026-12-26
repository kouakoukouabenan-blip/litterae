// Guide d'analyse d'un indice (atelier du commentaire composé, étape « Analyser »).
// Même ordre que la leçon « Comment analyser les indices » : figure de style, champ lexical, grammaire, ponctuation et rythme.
// Les définitions et exemples des figures viennent du cours (contenu de la clé) : ici, seulement les vérifications et les pistes.

export interface Verification {
  /** Question posée à l'élève sur sa citation. */
  q: string;
  /** Réponse attendue quand l'outil est le bon. */
  bonne: "oui" | "non";
  /** Ce qu'on lui dit sinon. */
  sinon: string;
  /** Outil plus probable dans ce cas. */
  vers?: string;
}
export interface OutilAnalyse {
  id: string;
  /** Avec son article : « La métaphore ». Sert aussi à écrire la phrase finale. */
  nom: string;
  /** Pour la grammaire et la ponctuation ; pour les figures, la définition vient du cours. */
  definition?: string;
  exemple?: string;
  /** En quelques mots très simples, pour choisir dans la liste ; sinon, la définition. */
  bref?: string;
  verif?: Verification;
  /** Ce que l'outil peut révéler, avec l'article : « la colère ». */
  pistes: string[];
}
export interface FamilleOutils { id: string; question: string; aide: string; outils: OutilAnalyse[]; versSeulement?: boolean }

export const FAMILLES_FIGURES: FamilleOutils[] = [
  { id: "image", question: "Il compare, ou il crée une image", aide: "Exemple : « Cet homme est un lion. »", outils: [
    { id: "comparaison", nom: "La comparaison", bref: "Deux choses se ressemblent, avec « comme », « tel », « pareil à ».", verif: { q: "Y a-t-il un mot de comparaison : « comme », « tel », « semblable à », « pareil à », « ainsi que » ?", bonne: "oui", sinon: "Sans mot de comparaison, c'est plutôt une métaphore.", vers: "metaphore" },
      pistes: ["l'admiration", "le mépris", "la force", "la fragilité", "la menace", "la beauté", "la souffrance", "l'enfermement"] },
    { id: "metaphore", nom: "La métaphore", bref: "Une image sans « comme » : « cet homme est un lion ».", verif: { q: "Y a-t-il un mot de comparaison : « comme », « tel », « semblable à », « pareil à » ?", bonne: "non", sinon: "Avec un mot de comparaison, c'est plutôt une comparaison.", vers: "comparaison" },
      pistes: ["la force", "la fragilité", "la beauté", "la cruauté", "la menace", "la souffrance", "l'admiration", "le mépris"] },
    { id: "personnification", nom: "La personnification", bref: "Une chose ou un animal agit comme une personne : « le vent pleure ».", verif: { q: "Une chose, un animal ou une idée fait-il ici un geste humain, ou éprouve-t-il un sentiment humain ?", bonne: "oui", sinon: "S'il n'y a ni geste ni sentiment humain, regarde plutôt du côté de la métaphore.", vers: "metaphore" },
      pistes: ["une présence vivante", "la menace", "la tendresse", "la souffrance", "la complicité avec la nature", "l'hostilité"] },
    { id: "allegorie", nom: "L'allégorie", bref: "Une idée devient un être vivant : la mort qui marche avec sa faux.", verif: { q: "Une idée qu'on ne peut pas toucher (la mort, l'espoir, le temps…) est-elle montrée comme un être vivant ?", bonne: "oui", sinon: "Si ce n'est pas une idée, c'est plutôt une personnification.", vers: "personnification" },
      pistes: ["la puissance d'une idée", "l'angoisse", "l'espoir", "la fatalité", "la défaite"] }
  ] },
  { id: "remplacement", question: "Il remplace un mot par un autre", aide: "Exemple : « boire un verre ». On boit l'eau, pas le verre.", outils: [
    { id: "metonymie", nom: "La métonymie", bref: "Un mot en remplace un autre qui lui est lié : « toute la ville dort ».", verif: { q: "Le mot employé est-il lié à ce qu'il remplace (le lieu pour les habitants, l'objet pour la personne…) ?", bonne: "oui", sinon: "Si c'est un groupe de mots qui décrit la chose, c'est plutôt une périphrase.", vers: "periphrase" },
      pistes: ["une émotion partagée par tous", "l'importance d'un objet", "la grandeur", "l'effacement des personnes"] },
    { id: "synecdoque", nom: "La synecdoque", bref: "Une partie désigne le tout : « une voile » pour « un bateau ».", verif: { q: "L'auteur nomme-t-il une partie pour parler du tout (ou le tout pour une partie) ?", bonne: "oui", sinon: "S'il s'agit d'un autre lien que la partie et le tout, c'est plutôt une métonymie.", vers: "metonymie" },
      pistes: ["la mise en valeur d'un détail", "la fierté", "la force", "la déshumanisation"] },
    { id: "periphrase", nom: "La périphrase", bref: "Plusieurs mots à la place d'un seul : « le roi des animaux » pour « le lion ».", verif: { q: "Peux-tu remplacer tout ce groupe de mots par un seul mot ?", bonne: "oui", sinon: "Une périphrase remplace toujours un mot simple. Cherche peut-être une autre figure." },
      pistes: ["l'éloge", "la noblesse", "le mépris", "le mystère", "l'ironie"] }
  ] },
  { id: "insistance", question: "Il exagère, il répète ou il fait une liste", aide: "Exemple : « Je meurs de faim. »", outils: [
    { id: "hyperbole", nom: "L'hyperbole", bref: "L'auteur exagère : « je meurs de faim ».", verif: { q: "L'auteur en dit-il beaucoup plus que la réalité ?", bonne: "oui", sinon: "Sans exagération, ce n'est pas une hyperbole. Y a-t-il une liste de mots ?", vers: "accumulation" },
      pistes: ["la grandeur", "la démesure d'un sentiment", "l'admiration", "le ridicule", "la violence"] },
    { id: "repetition", nom: "La répétition", bref: "Le même mot revient plusieurs fois.", definition: "Un même mot ou groupe de mots revient plusieurs fois.", exemple: "« Ces soleils crispés qui tombent tombent tombent » (Mukala Kadima N'Zuji)", verif: { q: "Le mot répété se trouve-t-il au début de plusieurs vers ou de plusieurs phrases ?", bonne: "non", sinon: "Répété en début de vers ou de phrase, c'est plutôt une anaphore.", vers: "anaphore" },
      pistes: ["l'insistance", "l'obsession", "la douleur", "la colère", "un mouvement sans fin"] },
    { id: "anaphore", nom: "L'anaphore", bref: "Le même mot revient au début de chaque vers ou de chaque phrase.", verif: { q: "Le mot répété se trouve-t-il au début de plusieurs vers ou de plusieurs phrases ?", bonne: "oui", sinon: "S'il est répété ailleurs, c'est une simple répétition.", vers: "repetition" },
      pistes: ["l'insistance", "la colère qui monte", "le ton d'une prière", "l'obsession", "la force d'une accusation"] },
    { id: "accumulation", nom: "L'accumulation", bref: "Une longue liste de mots.", verif: { q: "Les mots de la liste vont-ils du plus faible au plus fort (ou l'inverse) ?", bonne: "non", sinon: "Si les mots sont rangés par force, c'est plutôt une gradation.", vers: "gradation" },
      pistes: ["l'abondance", "le désordre", "l'écrasement", "la misère", "la richesse"] },
    { id: "gradation", nom: "La gradation", bref: "Une liste de plus en plus forte, ou de plus en plus faible.", verif: { q: "Les mots de la liste vont-ils du plus faible au plus fort (ou l'inverse) ?", bonne: "oui", sinon: "S'il n'y a pas d'ordre, c'est plutôt une accumulation.", vers: "accumulation" },
      pistes: ["la montée de l'émotion", "la montée de la violence", "la tension", "l'affaiblissement"] }
  ] },
  { id: "opposition", question: "Il met des contraires ensemble, ou il se moque", aide: "Exemples : « un silence bruyant » ; « Bravo ! » à quelqu'un qui a tout cassé.", outils: [
    { id: "antithese", nom: "L'antithèse", bref: "Deux contraires dans la même phrase : le jour et la nuit.", verif: { q: "Les deux mots contraires sont-ils collés dans un même groupe, comme « un silence bruyant » ?", bonne: "non", sinon: "S'ils sont collés dans le même groupe, c'est plutôt un oxymore.", vers: "oxymore" },
      pistes: ["le conflit", "l'injustice", "un changement brutal", "le déchirement"] },
    { id: "oxymore", nom: "L'oxymore", bref: "Deux contraires collés : « un silence bruyant ».", verif: { q: "Les deux mots contraires sont-ils collés dans un même groupe, comme « un silence bruyant » ?", bonne: "oui", sinon: "S'ils sont éloignés dans la phrase, c'est plutôt une antithèse.", vers: "antithese" },
      pistes: ["un sentiment partagé", "l'absurdité d'une situation", "le trouble", "la dénonciation"] },
    { id: "chiasme", nom: "Le chiasme", bref: "Les mots se croisent : « manger pour vivre, et non vivre pour manger ».", verif: { q: "Les mots reviennent-ils dans l'ordre inverse, comme « manger pour vivre, et non vivre pour manger » ?", bonne: "oui", sinon: "Si l'ordre n'est pas inversé, regarde plutôt du côté de l'antithèse.", vers: "antithese" },
      pistes: ["l'enfermement", "l'équilibre", "la confrontation de deux idées"] },
    { id: "antiphrase", nom: "L'antiphrase", bref: "L'auteur dit le contraire de ce qu'il pense, pour se moquer.", verif: { q: "L'auteur pense-t-il le contraire de ce qu'il écrit ?", bonne: "oui", sinon: "S'il pense ce qu'il écrit, ce n'est pas une antiphrase." },
      pistes: ["l'ironie", "la moquerie", "la dénonciation", "l'indignation"] }
  ] },
  { id: "attenuation", question: "Il dit une chose forte avec des mots doux", aide: "Exemple : « Il nous a quittés » pour dire « Il est mort ».", outils: [
    { id: "euphemisme", nom: "L'euphémisme", bref: "Une réalité triste dite doucement : « il nous a quittés ».", verif: { q: "L'auteur adoucit-il une réalité pénible, comme la mort ou la maladie ?", bonne: "oui", sinon: "Si la réalité n'est pas pénible, c'est peut-être une litote.", vers: "litote" },
      pistes: ["la pudeur", "la tendresse", "une douleur qui se cache", "le respect"] },
    { id: "litote", nom: "La litote", bref: "Dire peu pour faire comprendre beaucoup : « ce n'est pas mauvais ».", verif: { q: "La phrase en dit-elle moins pour faire comprendre plus, souvent avec une négation ?", bonne: "oui", sinon: "Si elle adoucit une réalité pénible, c'est plutôt un euphémisme.", vers: "euphemisme" },
      pistes: ["la retenue", "la critique discrète", "l'ironie", "un sentiment très fort"] }
  ] },
  { id: "sons", question: "Le même son revient", aide: "Lis à voix basse et écoute : « ces serpents qui sifflent sur vos têtes » (Racine).", outils: [
    { id: "alliteration", nom: "L'allitération", bref: "Une consonne revient : s, r, t, p…", verif: { q: "Le son répété est-il une consonne (s, r, t, p, m…) ?", bonne: "oui", sinon: "Si c'est une voyelle, c'est une assonance.", vers: "assonance" },
      pistes: ["la violence", "la dureté", "la douceur", "le bruit de la scène", "l'agitation"] },
    { id: "assonance", nom: "L'assonance", bref: "Une voyelle revient : a, i, ou, an…", verif: { q: "Le son répété est-il une voyelle (a, i, ou, an, on…) ?", bonne: "oui", sinon: "Si c'est une consonne, c'est une allitération.", vers: "alliteration" },
      pistes: ["la plainte", "la douceur", "la mélancolie", "la musique du poème"] },
    { id: "paronomase", nom: "La paronomase", bref: "Deux mots se prononcent presque pareil : « qui vole un œuf vole un bœuf ».", verif: { q: "Deux mots différents se prononcent-ils presque pareil ?", bonne: "oui", sinon: "Si c'est un seul son qui revient, pense à l'allitération ou à l'assonance.", vers: "alliteration" },
      pistes: ["le jeu sur les mots", "le lien entre deux idées", "l'insistance"] }
  ] }
];

export const PISTES_LEXIQUE = ["la tristesse", "la violence", "la joie", "la peur", "la nostalgie", "la révolte", "la misère", "la beauté", "la grandeur", "la foi", "l'enfermement", "la mort"];

export const FAMILLES_GRAMMAIRE: FamilleOutils[] = [
  { id: "type", question: "Elle raconte, demande, s'exclame ou ordonne", aide: "C'est le type de phrase.", outils: [
    { id: "declarative", nom: "La phrase déclarative", definition: "Elle raconte, décrit ou informe. Elle se termine en général par un point.", exemple: "« Il a deux trous rouges au côté droit. » (Rimbaud)", pistes: ["la certitude", "le calme", "la froideur du constat", "la précision du témoignage"] },
    { id: "interrogative", nom: "La phrase interrogative", definition: "Elle pose une question. Si la réponse est évidente, c'est une question rhétorique.", exemple: "« Pourquoi vers ma perte, je m'entête ? » (Sophie Heidi Kam)", pistes: ["le doute", "l'inquiétude", "l'incompréhension", "l'indignation", "l'appel à la réflexion"] },
    { id: "exclamative", nom: "La phrase exclamative", definition: "Elle exprime un sentiment fort et se termine par un point d'exclamation.", exemple: "« Ô rage ! ô désespoir ! » (Corneille)", pistes: ["la colère", "la douleur", "la joie", "l'admiration", "la surprise", "l'indignation"] },
    { id: "imperative", nom: "La phrase impérative", definition: "Elle cherche à faire agir quelqu'un.", exemple: "« Ô temps ! suspends ton vol » (Lamartine)", pistes: ["l'ordre", "le conseil", "l'encouragement", "la menace", "la supplication"] }
  ] },
  { id: "forme", question: "Elle dit oui, elle dit non, ou elle insiste", aide: "C'est la forme de phrase.", outils: [
    { id: "affirmative", nom: "La forme affirmative", definition: "Elle présente un fait comme vrai, sans négation.", exemple: "« Je partirai. » (Victor Hugo)", pistes: ["la certitude", "la volonté", "l'engagement"] },
    { id: "negative", nom: "La forme négative", definition: "Elle nie : « ne… pas », « ne… jamais », « ne… plus », « ni… ni… ».", exemple: "« Jamais on ne s'arrête et jamais on ne joue. » (Victor Hugo)", pistes: ["le refus", "le manque", "l'absence", "l'impuissance", "l'interdiction"] },
    { id: "restriction", nom: "La tournure « ne… que »", definition: "Elle veut dire « seulement » : elle limite, elle ne nie pas.", exemple: "« Ma jeunesse ne fut qu'un ténébreux orage » (Baudelaire)", pistes: ["le regret", "le mépris", "la pauvreté d'une vie", "l'absence de choix"] },
    { id: "emphatique", nom: "La forme emphatique", definition: "Elle met un élément en relief, souvent avec « c'est… qui » ou « c'est… que ».", exemple: "« C'est à ce prix que vous mangez du sucre en Europe. » (Voltaire)", pistes: ["l'insistance", "l'orgueil", "l'accusation", "la fierté"] },
    { id: "passive", nom: "La forme passive", definition: "Le sujet subit l'action.", exemple: "« Tu seras châtié de ta témérité. » (La Fontaine)", pistes: ["l'impuissance", "la soumission", "la souffrance subie", "le silence sur le coupable"] },
    { id: "impersonnelle", nom: "La forme impersonnelle", definition: "Le sujet « il » ne désigne personne.", exemple: "« Il pleure dans mon cœur » (Verlaine)", pistes: ["une force qui échappe à la volonté", "une tristesse sans cause", "l'obligation"] }
  ] },
  { id: "longueur", question: "Elle est très courte, très longue ou sans verbe", aide: "C'est la longueur de la phrase.", outils: [
    { id: "nominale", nom: "La phrase nominale", definition: "Elle n'a pas de verbe conjugué.", exemple: "« Un éclair… puis la nuit ! » (Baudelaire)", pistes: ["la rapidité", "le choc", "une émotion trop forte", "la description par touches"] },
    { id: "courte", nom: "La phrase courte", definition: "Quelques mots seulement.", exemple: "« Ils travaillent. » (Victor Hugo)", pistes: ["la brutalité d'un fait", "la tension", "la rapidité de l'action"] },
    { id: "longue", nom: "La phrase longue", definition: "Elle s'étire et enchaîne plusieurs propositions.", pistes: ["la rêverie", "l'ampleur", "l'essoufflement", "une émotion qui déborde"] }
  ] },
  { id: "temps", question: "Son verbe est au passé, au présent ou au futur", aide: "C'est le temps du verbe.", outils: [
    { id: "present", nom: "Le présent", definition: "Action en cours, vérité générale, ou passé raconté comme si on y était.", exemple: "« La raison du plus fort est toujours la meilleure » (La Fontaine)", pistes: ["une scène vivante", "une vérité valable pour tous", "l'urgence"] },
    { id: "imparfait", nom: "L'imparfait", definition: "Action passée qui dure ou se répète. Terminaisons : -ais, -ait, -ions, -iez, -aient.", exemple: "« Ils allaient / Front haut » (Zadi Zaourou)", pistes: ["la durée", "l'habitude", "la nostalgie", "une action sans fin visible"] },
    { id: "passe-simple", nom: "Le passé simple", definition: "Action passée, brève et terminée.", exemple: "« Une femme passa » (Baudelaire)", pistes: ["la soudaineté", "un événement qui change tout", "la rapidité du récit"] },
    { id: "passe-compose", nom: "Le passé composé", definition: "Action passée dont on sent encore les effets : « avoir » ou « être » au présent, puis un participe.", exemple: "« J'ai perdu ma force et ma vie » (Musset)", pistes: ["le bilan", "une perte toujours présente", "le témoignage"] },
    { id: "plus-que-parfait", nom: "Le plus-que-parfait", definition: "Action antérieure à une autre action passée : « avoir » ou « être » à l'imparfait, puis un participe.", pistes: ["le retour en arrière", "le remords", "le regret"] },
    { id: "futur", nom: "Le futur", definition: "Action à venir.", exemple: "« Le printemps prendra chair sous nos pas de clarté » (David Diop)", pistes: ["l'espoir", "la promesse", "la certitude", "la menace", "la fatalité"] }
  ] },
  { id: "mode", question: "L'action est souhaitée, imaginée ou ordonnée", aide: "C'est le mode du verbe.", outils: [
    { id: "subjonctif", nom: "Le subjonctif", definition: "Action souhaitée, voulue, crainte ou douteuse, souvent après « que ».", exemple: "« que ces erreurs ne fassent point nos calamités » (Voltaire)", pistes: ["le souhait", "la prière", "la volonté", "la crainte"] },
    { id: "conditionnel", nom: "Le conditionnel", definition: "Action possible, imaginée ou soumise à une condition. Terminaisons : -rais, -rait, -raient.", exemple: "« Je vous défendrais de l'orage » (La Fontaine)", pistes: ["l'hypothèse", "le rêve", "le regret", "la politesse", "le doute"] },
    { id: "imperatif", nom: "L'impératif", definition: "Verbe sans sujet exprimé, pour un ordre, un conseil ou une prière.", exemple: "« Cueillez dès aujourd'hui les roses de la vie. » (Ronsard)", pistes: ["l'autorité", "l'invitation", "l'urgence", "la supplication"] },
    { id: "infinitif", nom: "L'infinitif", definition: "Verbe sans sujet ni temps précis.", exemple: "« Où courir ? Où ne pas courir ? » (Molière)", pistes: ["l'affolement", "une idée valable pour tous", "le projet"] },
    { id: "participe", nom: "Le participe passé", definition: "Il décrit souvent un état subi.", exemple: "« mal nourris, faméliques, rossés » (Mongo Beti)", pistes: ["la passivité", "la souffrance subie", "l'épuisement"] }
  ] },
  { id: "pronom", question: "On y lit « je », « tu », « nous », « vous »…", aide: "C'est le pronom : il dit qui parle, et à qui.", outils: [
    { id: "je", nom: "Le pronom « je »", definition: "Celui qui parle se met en avant.", exemple: "« Je marcherai les yeux fixés sur mes pensées » (Victor Hugo)", pistes: ["la confidence", "la solitude", "l'émotion personnelle", "le témoignage direct"] },
    { id: "tu", nom: "Le pronom « tu »", definition: "Il s'adresse à quelqu'un de proche, ou que l'on domine.", exemple: "« je sais que tu m'attends » (Victor Hugo)", pistes: ["la tendresse", "l'intimité", "le mépris", "le dialogue avec un absent"] },
    { id: "nous", nom: "Le pronom « nous »", definition: "Celui qui parle s'unit à un groupe.", exemple: "« C'est nous qui décidons » (Seydou Badian)", pistes: ["la solidarité", "l'appartenance à un groupe", "la force du groupe"] },
    { id: "vous", nom: "Le pronom « vous »", definition: "Il s'adresse à plusieurs personnes, au lecteur, ou à quelqu'un que l'on respecte.", exemple: "« Vous rappelez-vous l'époque ? » (Mongo Beti)", pistes: ["le respect", "la distance", "l'accusation", "l'appel au lecteur"] },
    { id: "on", nom: "Le pronom « on »", definition: "Il ne nomme personne.", exemple: "« on nous coupe la main » (Voltaire)", pistes: ["le silence sur le coupable", "l'habitude", "une expérience partagée par tous"] },
    { id: "ils", nom: "Le pronom de la troisième personne", definition: "« Il », « elle », « ils », « elles » : on parle de quelqu'un, on ne lui parle pas.", exemple: "« Ils vont, de l'aube au soir » (Victor Hugo)", pistes: ["la distance", "l'anonymat", "le regard d'un témoin"] }
  ] },
  { id: "mots", question: "Un mot attire mon attention", aide: "Un mot flatteur ou méchant, un verbe fort, un mot en -ment, « mon », « mais »…", outils: [
    { id: "melioratif", nom: "Le vocabulaire mélioratif", definition: "Les mots donnent une image positive.", exemple: "« la somptuosité de ses villas » (Serge Grah)", pistes: ["l'admiration", "l'éloge", "l'émerveillement", "l'ironie"] },
    { id: "pejoratif", nom: "Le vocabulaire péjoratif", definition: "Les mots donnent une image négative.", exemple: "« des moniteurs ignares » (Mongo Beti)", pistes: ["le mépris", "la critique", "la dénonciation", "le dégoût"] },
    { id: "verbe-action", nom: "Le verbe d'action", definition: "Il montre la force d'un geste.", exemple: "« broyaient les broussailles avec mépris » (Jean Routaud)", pistes: ["la violence", "l'énergie", "la destruction", "le courage"] },
    { id: "adverbe", nom: "L'adverbe", definition: "Il précise la manière ou l'intensité, souvent en -ment.", exemple: "« Laissent piteusement leurs grandes ailes blanches » (Baudelaire)", pistes: ["l'intensité", "la pitié", "la moquerie", "la durée"] },
    { id: "possessif", nom: "Le possessif", definition: "« Mon », « ton », « notre »…", exemple: "« Mon peuple aux flancs poignardés » (Mukala Kadima N'Zuji)", pistes: ["l'affection", "l'appartenance", "la solidarité", "la domination"] },
    { id: "liaison", nom: "Le mot de liaison", definition: "« Mais », « car », « donc », « pourtant »…", exemple: "« Et pourtant elle est éternelle » (Musset)", pistes: ["le renversement", "l'opposition", "la rigueur du raisonnement", "la conséquence"] }
  ] }
];

export const FAMILLES_RYTHME: FamilleOutils[] = [
  { id: "ponctuation", question: "Les signes : ! ? … ,", aide: "Regarde dans ton indice, et juste après.", outils: [
    { id: "p-exclamation", nom: "Le point d'exclamation", definition: "Il marque une émotion forte.", exemple: "« Ah, la guerre ! » (François d'Assise N'Da)", pistes: ["la colère", "la douleur", "la joie", "l'admiration", "l'indignation"] },
    { id: "p-interrogation", nom: "Le point d'interrogation", definition: "Il marque la question, la recherche.", exemple: "« Où est-il ? Où se cache-t-il ? » (Molière)", pistes: ["le doute", "l'angoisse", "l'affolement"] },
    { id: "suspension", nom: "L'emploi des points de suspension", definition: "La phrase reste en suspens.", exemple: "« Un éclair… puis la nuit ! » (Baudelaire)", pistes: ["l'hésitation", "l'émotion qui coupe la parole", "le sous-entendu", "la rêverie"] },
    { id: "virgules", nom: "La suite de virgules", definition: "La phrase avance par petits morceaux.", exemple: "« Longue, mince, en grand deuil, douleur majestueuse » (Baudelaire)", pistes: ["un rythme haché", "un regard qui découvre peu à peu", "l'essoufflement"] },
    { id: "sans-ponctuation", nom: "L'absence de ponctuation", definition: "Aucun signe ne sépare les mots.", exemple: "« tombent tombent tombent » (Mukala Kadima N'Zuji)", pistes: ["un mouvement continu", "un cri sans pause", "la liberté du poète"] }
  ] },
  { id: "vers", question: "La façon dont le vers est coupé", aide: "Il est très court, il continue à la ligne suivante, ou il revient plusieurs fois.", versSeulement: true, outils: [
    { id: "vers-court", nom: "Le vers court", definition: "Il ne contient qu'un ou quelques mots.", exemple: "« Eux, » (Zadi Zaourou)", pistes: ["la mise en valeur d'un mot", "le silence", "l'arrêt"] },
    { id: "enjambement", nom: "L'enjambement", definition: "La phrase continue au vers suivant.", pistes: ["l'élan", "l'ampleur", "un mouvement qui se prolonge"] },
    { id: "rejet", nom: "Le rejet", definition: "Un mot de la phrase est renvoyé seul au début du vers suivant.", exemple: "« Un soldat jeune […] / Dort » (Rimbaud)", pistes: ["la mise en valeur d'un mot", "la surprise", "la rupture"] },
    { id: "refrain", nom: "Le refrain", definition: "Un vers ou un groupe de vers revient dans le poème.", exemple: "« Les jours s'en vont je demeure » (Apollinaire)", pistes: ["l'obsession", "la mélancolie", "le retour du temps"] }
  ] }
];

const TOUS = [...FAMILLES_FIGURES, ...FAMILLES_GRAMMAIRE, ...FAMILLES_RYTHME].flatMap(f => f.outils);
export const outilDe = (id: string) => TOUS.find(o => o.id === id);
