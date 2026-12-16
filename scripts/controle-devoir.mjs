// Contrôle de « J'ai un devoir » avant chaque mise en ligne : l'appli lit les 31 sujets corrigés et quelques
// sujets pièges, et on vérifie qu'elle ne recule pas (fonction trouvée, exemples sûrs, consigne respectée…).
// Lancé par « npm run build » : si un seuil n'est pas atteint, la mise en ligne s'arrête.
import { createServer } from "vite";
import { readFileSync } from "node:fs";

// L'analyse tourne normalement dans le téléphone : on lui donne de quoi tourner ici, sans contenu payant.
const memoire = {};
const rien = () => {};
const partout = new Proxy(rien, { get: (_t, k) => (k === Symbol.toPrimitive ? () => "" : partout), apply: () => partout });
Object.assign(globalThis, {
  localStorage: { getItem: k => memoire[k] ?? null, setItem: (k, v) => { memoire[k] = String(v); }, removeItem: k => { delete memoire[k]; } },
  document: partout, addEventListener: rien, removeEventListener: rien, matchMedia: () => ({ matches: false, addEventListener: rien }),
  location: { hash: "", href: "http://localhost/" }, innerWidth: 400
});
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
let echec = false;
try {
  const { analyserSujet } = await vite.ssrLoadModule("/src/lib/devoir.ts");
  const sujets = JSON.parse(readFileSync(new URL("../src/data/sujets.json", import.meta.url), "utf8"));
  const oeuvres = JSON.parse(readFileSync(new URL("../src/data/oeuvres.json", import.meta.url), "utf8"));
  const parId = new Map(oeuvres.map(w => [w.id, w]));
  const NOMS = { Social: "Sociale", Sociale: "Sociale", Engagement: "Engagement", Esthétique: "Esthétique", Évasion: "Évasion", Lyrique: "Lyrique" };

  let premiere = 0, dansListe = 0, reconnus = 0, exemplesSurs = 0, exemplesTotal = 0, doublons = 0, vides = 0, horsGenre = 0;
  const problemes = [];
  const verifierPlan = (nom, a) => {
    const ex = [...a.plan.ex1, ...a.plan.ex2];
    const ids = ex.flat().map(e => e.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) { doublons++; problemes.push(`${nom} : la même œuvre revient deux fois`); }
    for (const e of ex.flat()) if (e.id) { exemplesTotal++; if (parId.get(e.id)?.detaillee !== false) exemplesSurs++; else problemes.push(`${nom} : fiche incomplète en exemple (${e.titre})`); }
    // Le sujet nomme un genre : aucune œuvre d'un autre genre (sauf dans le plan du corrigé, écrit par le professeur).
    if (a.genres.length && !a.corrige?.ouvert) for (const w of [...ex.flat(), ...a.oeuvres]) if (w.id && !a.genres.includes(parId.get(w.id)?.genre)) { horsGenre++; problemes.push(`${nom} : ${w.titre} n'est pas du genre ${a.genres.join("/")}`); }
    // Les éléments repris d'une énumération (« … ») peuvent rester sans exemple : mieux vaut rien qu'une œuvre au hasard.
    const args = [...a.plan.args1, ...a.plan.args2];
    if (ex.some((l, i) => !l.length && !String(args[i] ?? "").startsWith("« "))) { vides++; problemes.push(`${nom} : un argument sans exemple`); }
  };
  for (const s of sujets) {
    const a = analyserSujet(`« ${s.citation} » Expliquez et discutez.`, 6);
    const attendue = NOMS[s.orientation.split("/")[0].trim()];
    if (a.fonctions[0] === attendue || (a.rejet && a.fonctions.includes(attendue))) premiere++;
    else problemes.push(`Sujet ${s.num} : ${a.fonctions.join("/") || "aucune"} au lieu de ${attendue}`);
    if (a.fonctions.includes(attendue)) dansListe++;
    if (a.corrige?.num === s.num) reconnus++; else problemes.push(`Sujet ${s.num} : pas reconnu comme sujet corrigé`);
    if (a.nature !== "dissertation") problemes.push(`Sujet ${s.num} : pris pour « ${a.nature} »`);
    if (a.horsCadre || a.devalorise) problemes.push(`Sujet ${s.num} : sorti du cadre des fonctions`);
    verifierPlan(`Sujet ${s.num}`, a);
  }

  // Sujets pièges : ce que l'appli doit comprendre de la consigne et de l'énoncé.
  const pieges = [
    // Un message collé par erreur n'est pas un sujet (Atikan, 2026-11-02).
    ["Pour installer l'application, tu peux juste aller voir sur mon profil ou bien m'écrire en PV", a => a.nature === "pasSujet"],
    ["Salut, envoie-moi le lien WhatsApp du groupe stp", a => a.nature === "pasSujet"],
    // L'élève écrit à l'appli comme à une IA : on lui demande de recopier seulement le sujet (Atikan, 2026-12-16).
    ["Bonjour, aide-moi à faire le plan de ce sujet : « La littérature doit être une arme au service du peuple. » Expliquez et discutez.", a => a.nature === "demande"],
    ["Peux-tu me donner une introduction pour le sujet « Le roman est un miroir qu'on promène le long d'un chemin » ?", a => a.nature === "demande"],
    ["aide moi a faire mon devoir de francais sur la litterature engagee", a => a.nature === "demande"],
    ["« Dis-moi ce que tu lis, je te dirai qui tu es. » Expliquez et discutez.", a => a.nature === "dissertation"],
    // Un texte tapé au hasard n'est jamais guidé, même si l'élève insiste (Atikan, 2026-11-08).
    ["Hajd jdka klql jdlls jdlls. Osold kzofjb kzlldj.", a => a.nature === "incomprehensible"],
    ["kfkf lele dldl fofo kdkd la le de qsdf", a => a.nature === "incomprehensible"],
    ["« Azjek lmpo qsdkf » Discutez cette affirmation.", a => a.nature === "incomprehensible"],
    ["lécrivin doi ètre engajé pr changé la socièté discuté", a => a.nature !== "incomprehensible"],
    ["la litérature sè koi ? ele sert a koi dan la vi expliké", a => a.nature !== "incomprehensible"],
    ["« L'artiste est un mouton qui se sépare du troupeau » (Witold Gombrowicz)", a => a.nature !== "incomprehensible"],
    ["« L'écrivain doit écrire pour son peuple, pas pour les réseaux. » Discutez.", a => a.nature === "dissertation"],
    ["« La littérature doit être une arme au service du peuple opprimé. » Expliquez.", a => !/^Nuance/.test(a.plan.axe2) && a.travail.startsWith("Expliquer (")],
    ["« La littérature doit être une arme au service du peuple opprimé. » Commentez.", a => /^Nuance/.test(a.plan.axe2)],
    ["« Le roman africain permet de découvrir les traditions du continent. » Expliquez et illustrez.", a => a.plan.ex1.every(l => l.length === 2)],
    ["« Le poète est celui qui fait rêver le lecteur loin des misères du monde. » Partagez-vous ce point de vue ?", a => a.fonctions[0] === "Évasion" && /^Nuance/.test(a.plan.axe2)],
    ["« Le poète chante la beauté du monde. » Expliquez et discutez.", a => [...a.plan.ex1, ...a.plan.ex2].flat().filter(e => parId.get(e.id)?.genre === "Poésie").length >= 2],
    ["Je ne crois pas à l'évasion par les livres. Je crois que la littérature doit réveiller les consciences. Discutez.", a => a.rejet === "Évasion" && !/^Nuance : la littérature peut aussi être un moyen/.test(a.plan.axe1)],
    ["Vous ferez le commentaire composé de ce poème de Senghor.", a => a.nature === "commentaire"],
    ["Résumez ce texte au quart de sa longueur.", a => a.nature === "resume"],
    ["« Le travail des enfants est un fléau pour nos sociétés africaines. » Discutez.", a => a.nature === "generale"],
    ["« La littérature doit être une arme au service du peuple opprimé. » Expliquez et discutez.", a => !!a.plan.problematique && a.plan.problematique.endsWith("?") && !a.corrige],
    ["« L'écrivain doit être la voix de ceux qui souffrent en silence. » Discutez.", a => !a.corrige],
    ["« La poésie est avant tout un jeu avec les mots. » Discutez.", a => !a.corrige],
    // Un sujet qui énumère : chaque élément devient un argument.
    ["« Les livres sont les amis les plus tranquilles et les plus constants ; ils sont les conseillers les plus accessibles et les plus sages, et les professeurs les plus patients. » Expliquez.", a => a.plan.args1.length === 3 && a.plan.args1[2].includes("professeurs")],
    // Un sujet qui nomme un genre : seulement des œuvres de ce genre ; sans genre nommé, tous les genres.
    ["« Le poète est un guide pour son peuple. » Discutez.", a => a.genres.join() === "Poésie"],
    ["« Le romancier est le témoin de son temps. » Expliquez et illustrez.", a => a.genres.join() === "Roman"],
    ["« Le théâtre africain doit éduquer le peuple. » Discutez.", a => a.genres.join() === "Théâtre"],
    ["« La littérature doit éveiller les consciences. » Vous illustrerez votre réflexion d'exemples tirés du roman africain.", a => a.genres.join() === "Roman"],
    ["« La littérature doit nous conduire vers la liberté et rester sur la scène du monde. » Discutez.", a => a.genres.length === 0],
    // Le sujet parle de l'écrivain (ou du roman…) : la problématique reprend ce mot, pas « la littérature ».
    ["« L'écrivain ne peut se mettre aujourd'hui au service de ceux qui font l'histoire ; il est au service de ceux qui la subissent. » (Camus) Expliquez et discutez cette assertion en vous appuyant sur vos expériences de lecture.",
      a => a.objet === "ecrivain" && /l'écrivain/i.test(a.plan.problematique) && !/littérature/.test(a.plan.problematique)],
    ["« Le roman est le reflet de la société. » Expliquez et discutez.", a => a.objet === "roman" && !/littérature/.test(a.plan.problematique + a.plan.axe2)],
    ["Je ne crois pas à l'évasion par les livres. Je crois que la littérature doit réveiller les consciences. Discutez.", a => a.objet === "litterature"],
    // Un sujet corrigé tapé avec des fautes reste reconnu.
    ["faire de la literature cest sarmer pour se faire lecho de ceux qui nont pas de voix expliquer et discuter", a => a.corrige?.num === "01"],
    // Sujets qui ne parlent pas des fonctions de la littérature : pas de plan d'emblée, l'élève passe par le guide (novembre 2026).
    ["« L'écrivain africain doit-il écrire dans sa langue maternelle plutôt qu'en français ? » Discutez.", a => a.horsCadre?.cle === "langue" && !a.sure],
    ["« Le théâtre est fait pour être joué et non pour être lu. » Partagez-vous ce point de vue ?", a => a.horsCadre?.cle === "scene" && !a.sure],
    ["« Un bon roman doit avoir une fin heureuse. » Discutez.", a => a.horsCadre?.cle === "genre" && !a.sure],
    ["« Le personnage de roman doit être un héros exemplaire. » Discutez cette opinion.", a => a.horsCadre?.cle === "personnage" && !a.sure],
    ["« Le critique littéraire est un écrivain raté. » Discutez.", a => a.horsCadre?.cle === "critique" && !a.sure],
    ["« L'œuvre littéraire n'appartient plus à son auteur, elle appartient au lecteur. » Discutez.", a => a.horsCadre?.cle === "lecteur" && !a.sure],
    ["« On écrit toujours pour quelqu'un. » Expliquez et discutez.", a => a.horsCadre?.cle === "lecteur" && !a.sure],
    ["« Le roman policier n'est pas de la littérature. » Qu'en pensez-vous ?", a => a.horsCadre?.cle === "genre" && !a.sure],
    // L'auteur dit que la littérature ne sert à rien : jamais « Montre que la poésie ne sert à rien : c'est la fonction sociale ».
    ["« La poésie ne sert à rien. » Discutez cette affirmation en vous appuyant sur des exemples précis.", a => a.devalorise && a.sure && !/c'est la fonction/.test(a.plan.axe1) && /utile/.test(a.plan.axe2)],
    ["« La lecture est une perte de temps à l'ère d'Internet et des réseaux sociaux. » Qu'en pensez-vous ?", a => a.devalorise && /utile/.test(a.plan.axe2)],
    ["« La littérature doit servir au peuple. Une œuvre littéraire dépourvue de tout message ne sert à rien. » Discutez.", a => !a.devalorise && a.fonctions[0] === "Engagement"],
    // Un sujet en question : pas de « doit-il… ? ? » ni de « Montre que … doit-elle … ».
    ["« La littérature doit-elle plaire ou instruire ? » Discutez.", a => !/\?\s*\?|\? :/.test(a.plan.problematique + a.plan.axe1) && a.sure],
    // Lectures de sens.
    ["« L'écrivain n'a pas à prendre parti : son seul devoir est de bien écrire. » Discutez.", a => a.fonctions[0] === "Esthétique"],
    ["« Le théâtre est l'art de représenter la vie. » Expliquez.", a => a.fonctions[0] === "Sociale"],
    // « mots » et « maux » se prononcent pareil mais ne se confondent pas (Atikan, novembre 2026).
    // Atikan : « l'écriture permet de dévoiler les problèmes de la société » (engagement d'abord).
    ["« Écrire, c'est mettre des mots sur les maux. » Expliquez et discutez.", a => a.fonctions[0] === "Engagement"],
    ["ecrire cest mettre des mots sur les maux discutez", a => a.fonctions[0] === "Engagement"],
    ["« Le poète joue avec les mots. » Discutez.", a => a.fonctions[0] === "Esthétique"],
    // Didactique rattaché au social, autobiographique au lyrique (choix d'Atikan, novembre 2026).
    ["« Le roman ne doit pas seulement distraire, il doit instruire. » Discutez.", a => a.fonctions[0] === "Sociale" && a.precision === "didactique" && a.sure && /rêver|divert/.test(a.plan.axe2)],
    ["« Toute œuvre est le reflet de la vie de son auteur. » Discutez.", a => a.fonctions[0] === "Lyrique" && a.precision === "autobiographique"],
    // Les noms de fonction des cours, rattachés aux cinq fonctions (choix d'Atikan, novembre 2026).
    ["« La fonction première de la littérature est pédagogique. » Discutez.", a => a.fonctions[0] === "Sociale" && a.precision === "pédagogique" && a.sure],
    ["« La littérature a une fonction ludique. » Discutez.", a => a.fonctions[0] === "Évasion" && a.precision === "ludique" && a.sure],
    ["« La littérature a une fonction de témoignage. » Discutez.", a => a.fonctions[0] === "Sociale" && a.sure],
    ["« La littérature a une fonction poétique. » Discutez.", a => a.fonctions[0] === "Esthétique" && a.sure],
    ["« La littérature a une fonction contestataire. » Discutez.", a => a.fonctions[0] === "Engagement" && a.sure],
    ["« La littérature a une fonction confessionnelle. » Discutez.", a => a.fonctions[0] === "Lyrique" && a.sure],
    ["« Le conte africain a une fonction didactique et ludique. » Discutez.", a => a.fonctions[0] === "Sociale" && a.fonctions[1] === "Évasion"],
    ["« La littérature a une fonction religieuse. » Discutez.", a => !a.sure],
    ["« La littérature n'a pas une fonction ludique, elle doit éduquer. » Discutez.", a => a.fonctions[0] !== "Évasion"],
    // Sujets bien lus : le plan reste montré d'emblée.
    ["« Le roman est un miroir qu'on promène le long d'un chemin. » (Stendhal) Expliquez et discutez cette affirmation.", a => a.sure && a.fonctions[0] === "Sociale"],
    ["« Un écrivain qui se tait face à l'injustice est complice. » Discutez.", a => a.sure && a.fonctions[0] === "Engagement"],
    ["« La littérature orale africaine est une école de sagesse. » Expliquez et illustrez.", a => a.sure && !a.horsCadre]
  ];
  let piegesOk = 0;
  for (const [t, ok] of pieges) {
    const a = analyserSujet(t, 6);
    if (ok(a)) piegesOk++; else problemes.push(`Piège raté : ${t}`);
    if (a.nature === "dissertation") verifierPlan(`Piège « ${t.slice(0, 40)}… »`, a);
  }

  // Vrais sujets (BAC, devoirs, Facebook, envoyés par Atikan) : la fonction principale doit être trouvée en premier.
  const reels = JSON.parse(readFileSync(new URL("./sujets-reels.json", import.meta.url), "utf8"));
  let reelsJustes = 0, reelsSurs = 0;
  for (const [i, x] of reels.entries()) {
    const a = analyserSujet(x.texte, 6);
    if (a.sure) reelsSurs++;
    if (a.horsCadre || a.devalorise) problemes.push(`Vrai sujet ${i + 1} : ${a.horsCadre ? `pris pour un sujet sur ${a.horsCadre.nom}` : "pris pour « ne sert à rien »"}`);
    if (a.fonctions[0] === x.fonctions[0] || (a.rejet && a.fonctions.includes(x.fonctions[0]))) reelsJustes++;
    if (a.nature !== "dissertation") problemes.push(`Vrai sujet ${i + 1} : pris pour « ${a.nature} »`);
    else verifierPlan(`Vrai sujet ${i + 1}`, a);
  }

  // Sujets ambigus validés un à un par Atikan (novembre 2026) : la fonction de la Partie 1 doit être la sienne.
  const ambigus = JSON.parse(readFileSync(new URL("./sujets-ambigus.json", import.meta.url), "utf8"));
  let ambigusJustes = 0;
  for (const x of ambigus) {
    const a = analyserSujet(x.texte, 6);
    if (a.fonctions[0] === x.fonctions[0]) ambigusJustes++; else problemes.push(`Sujet ambigu ${x.id} : ${a.fonctions.join("/")} au lieu de ${x.fonctions.join("/")}`);
  }

  // Les mots et images de chaque fonction (« s'indigner », « un refuge », « se confier »…) : la fonction doit être reconnue.
  const lexique = JSON.parse(readFileSync(new URL("./lexique-fonctions.json", import.meta.url), "utf8"));
  let lexiqueJuste = 0, lexiqueTotal = 0;
  for (const [f, l] of Object.entries(lexique)) for (const p of l) {
    lexiqueTotal++;
    const a = analyserSujet(`« ${p} » Discutez.`, 6);
    if (a.fonctions[0] === f) lexiqueJuste++; else problemes.push(`Mot de la fonction ${f} : « ${p} » lu ${a.fonctions.join("/") || "sans fonction"}`);
  }

  // 40 sujets jamais vus (test du 16 novembre 2026) : l'avis de l'auteur (pour ou contre), les sujets hors fonctions, le guide quand l'appli doute.
  const { SUJETS_NOVEMBRE: N1, SUJETS_NOVEMBRE_2: N2, SUJETS_NOVEMBRE_3: N3 } = await import("./sujets-novembre.mjs");
  const { SUJETS_NEGATIONS } = await import("./sujets-negations.mjs");
  const SUJETS_NOVEMBRE = [...N1, ...N2, ...N3, ...SUJETS_NEGATIONS];
  let novembreOk = 0;
  for (const [t, ok] of SUJETS_NOVEMBRE) {
    const a = analyserSujet(t, 6);
    if (ok(a)) novembreOk++; else problemes.push(`Sujet du test de novembre raté : ${t}`);
    if (a.nature === "dissertation") verifierPlan(`Sujet de novembre « ${t.slice(0, 40)}… »`, a);
  }

  // Sujets du bac validés le 29 novembre 2026 : l'appli doit donner la lecture validée, plan compris.
  const { lectureValidee } = await vite.ssrLoadModule("/src/lib/signaler.ts");
  const bac = JSON.parse(readFileSync(new URL("./sujets-bac-valides.json", import.meta.url), "utf8"));
  let bacOk = 0;
  for (const x of bac) {
    const v = lectureValidee(x.texte);
    const a = v && v.p1 !== "libre" ? analyserSujet(x.texte, 6, v.p1, undefined, v.p2 ?? undefined) : null;
    const ok = v && v.p1 === x.p1 && (x.p1 === "libre" || (a.sure && a.fonctions[0] === x.p1 && (!x.p2 || a.partie2 === x.p2)));
    if (ok) bacOk++; else problemes.push(`Sujet du bac validé raté (${x.id}) : ${x.texte.slice(0, 60)}`);
    if (a?.nature === "dissertation") verifierPlan(`Sujet du bac ${x.id}`, a);
  }

  const n = sujets.length;
  console.log(`J'ai un devoir — fonction juste ${premiere}/${n}, dans la liste ${dansListe}/${n}, corrigés reconnus ${reconnus}/${n}, exemples sûrs ${exemplesSurs}/${exemplesTotal}, pièges ${piegesOk}/${pieges.length}, vrais sujets ${reelsJustes}/${reels.length}, plan montré d'emblée ${reelsSurs}/${reels.length}, sujets ambigus ${ambigusJustes}/${ambigus.length}, mots des fonctions ${lexiqueJuste}/${lexiqueTotal}, sujets de novembre ${novembreOk}/${SUJETS_NOVEMBRE.length}, sujets du bac validés ${bacOk}/${bac.length}`);
  for (const p of problemes) console.log("  · " + p);
  // Seuils : ce que l'appli fait déjà. On ne publie pas en dessous.
  const seuils = [[premiere >= 27, "fonction juste ≥ 27"], [dansListe >= 30, "fonction dans la liste ≥ 30"], [reconnus === n, "tous les corrigés reconnus"],
    [exemplesSurs === exemplesTotal, "aucune fiche incomplète en exemple"], [doublons === 0, "pas d'œuvre en double"], [vides === 0, "un exemple par argument"], [horsGenre === 0, "exemples du genre demandé"], [piegesOk === pieges.length, "tous les pièges"],
    [reelsJustes >= Math.floor(reels.length * 0.9), "vrais sujets justes ≥ 90 %"], [reelsSurs >= Math.floor(reels.length * 0.85), "plan d'emblée sur ≥ 85 % des vrais sujets"], [ambigusJustes >= ambigus.length - 1, "sujets ambigus d'Atikan"], [lexiqueJuste >= lexiqueTotal - 3, "mots des fonctions"], [novembreOk === SUJETS_NOVEMBRE.length, "sujets du test de novembre"], [bacOk === bac.length, "sujets du bac validés"]];
  for (const [ok, nom] of seuils) if (!ok) { echec = true; console.error(`Seuil non atteint : ${nom}`); }
} finally {
  await vite.close();
}
process.exit(echec ? 1 : 0);
