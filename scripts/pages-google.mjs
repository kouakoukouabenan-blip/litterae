// Pages publiques pour Google, écrites dans dist/ après « vite build ».
//
// L'appli est une seule page (#/…) : Google n'y voit pas les fiches. Ce script fabrique de vraies pages HTML,
// légères et sans JavaScript : une par œuvre (aperçu court + thèmes, JAMAIS le résumé ni les arguments rédigés),
// une par thème, une par fonction littéraire, la liste des œuvres au programme, des pages « questions-réponses » sur la
// méthode (scripts/questions-ia.mjs), puis sitemap.xml, robots.txt et llms.txt (la « carte de visite » pour les IA).
//
// Seules les données déjà publiques servent : src/data/oeuvres.json et, si le serveur répond,
// les fiches ajoutées ou corrigées depuis le tableau de bord (route /contenu-libre, sans texte payant).
//
// Sur Cloudflare Pages (litterae.app, variable CF_PAGES) les pages sont ouvertes à Google.
// Ailleurs (site d'essai, ancienne adresse github.io) elles portent « noindex » pour ne pas faire doublon.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AUTEUR, MAJ, METHODES_Q, QUESTIONS } from "./questions-ia.mjs";
import { MAJ_METHODES, METHODES_PAGES } from "./methodes-pages.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(RACINE, "dist");
const SITE = "https://litterae.app";
const INDEXER = !!process.env.CF_PAGES;
const SERVEUR = process.env.VITE_SERVEUR_URL ?? "https://litterae-serveur.kouakoukouabenan.workers.dev";
const AUJOURDHUI = new Date().toISOString().slice(0, 10);

if (!existsSync(join(DIST, "index.html"))) {
  console.error("pages-google : dist/index.html introuvable, lance d'abord vite build.");
  process.exit(1);
}

// ---------- Données ----------

/** Champs qu'une page publique a le droit de montrer. Rien d'autre ne sort de ce script. */
const CHAMPS = ["id", "titre", "auteur", "pays", "paysTexte", "genre", "precision", "annee", "themes", "fonctions", "niveaux", "editeur"];
const garder = o => Object.fromEntries(CHAMPS.filter(k => o[k] != null).map(k => [k, o[k]]));

let oeuvres = JSON.parse(readFileSync(join(RACINE, "src/data/oeuvres.json"), "utf8")).map(garder);
/** Sujets de la banque d'entraînement (citation + consigne, sans corrigé), déjà libres dans l'appli. */
const SUJETS_BANQUE = JSON.parse(readFileSync(join(RACINE, "src/data/entrainement.json"), "utf8"));
/** Les 3 premiers sujets corrigés de dissertation, déjà gratuits dans l'appli. */
const TOUS_CORRIGES = JSON.parse(readFileSync(join(RACINE, "src/data/sujets.json"), "utf8"));
const CORRIGES_LIBRES = TOUS_CORRIGES.slice(0, 3);
/** Exemple de résumé corrigé montré sur la page méthode du résumé (texte écrit pour Litterae). */
const EXEMPLE_RESUME = JSON.parse(readFileSync(join(RACINE, "scripts/exemple-resume.json"), "utf8"));
/** Commentaire composé corrigé montré sur la page méthode (Baudelaire, domaine public), choisi avec l'accord d'Atikan. */
const EXEMPLE_CC = JSON.parse(readFileSync(join(RACINE, "scripts/exemple-commentaire.json"), "utf8"));
/** Prix réglé dans le tableau de bord, lu au moment de construire le site ; sinon 1 000 F. */
let prix = { normal: 1000, promo: null, jusqua: null };
let duree = null;

async function nouveautesDuTableauDeBord() {
  try {
    const r = await fetch(SERVEUR + "/contenu-libre", { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const c = await r.json();
    if (c.prix?.normal) prix = c.prix;
    duree = c.duree ?? null;
    const parId = new Map(oeuvres.map(o => [o.id, o]));
    for (const [id, corr] of Object.entries(c.corrections ?? {})) {
      const o = parId.get(id);
      if (o) Object.assign(o, garder({ ...corr, id }));
    }
    let ajoutees = 0;
    for (const a of c.ajouts?.oeuvres ?? []) {
      if (!a?.id || !a.titre || parId.has(a.id)) continue;
      const o = garder(a);
      oeuvres.push(o);
      parId.set(o.id, o);
      ajoutees++;
    }
    console.log(`pages-google : ${ajoutees} fiche(s) ajoutée(s) depuis le tableau de bord.`);
  } catch (e) {
    console.log("pages-google : serveur injoignable (" + e.message + "), seules les fiches du dépôt sont publiées.");
  }
}
await nouveautesDuTableauDeBord();
oeuvres = oeuvres.filter(o => /^[a-z0-9-]+$/.test(o.id) && o.titre && o.auteur);

/** « 1 000 F », promo comprise si elle court encore le jour de la construction. */
const PRIX_TEXTE = (() => {
  const promo = prix.promo && (!prix.jusqua || prix.jusqua >= new Date().toISOString().slice(0, 10));
  const n = promo ? prix.promo : prix.normal;
  return `${n.toLocaleString("fr-FR").replace(/\s/g, "\u00a0")}\u00a0F`;
})();
/** « pour un an » seulement si la durée d'accès est réglée dans le tableau de bord. */
const PRIX_DUREE = duree ? " pour un an" : "";
const OFFRE = `Gratuit pour commencer. Accès complet : ${PRIX_TEXTE}${PRIX_DUREE}, payé par Mobile Money. L’appli s’installe sur le téléphone et marche aussi sans connexion.`;

// ---------- Petits outils ----------

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sansAccents = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = s => sansAccents(s).toLowerCase().replace(/[’']/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tri = (a, b) => sansAccents(a).localeCompare(sansAccents(b), "fr", { sensitivity: "base" });
const liste = mots => mots.length < 2 ? mots.join("") : mots.slice(0, -1).join(", ") + " et " + mots[mots.length - 1];
const de = nom => /^[aeiouyàâéèêëîïôöûüœ]/i.test(sansAccents(nom).trim()) ? "d’" + nom : "de " + nom;
/** Thèmes en minuscule dans une phrase, sauf les noms propres. */
const NOMS_PROPRES = new Set(["afrique", "europe", "occident", "amerique", "dieu", "france", "paris", "orient", "antiquite"]);
const minus = t => NOMS_PROPRES.has(slug(t).split("-")[0]) ? t : t.charAt(0).toLowerCase() + t.slice(1);

const FONCTIONS = {
  Engagement: { slug: "engagement", nom: "la fonction d’engagement", texte: "Dénoncer, éveiller les consciences, défendre une cause.", couleur: "#C4562B" },
  Esthétique: { slug: "esthetique", nom: "la fonction esthétique", texte: "Travailler la beauté de la forme, l’art pour l’art.", couleur: "#2E5E8C" },
  Évasion: { slug: "evasion", nom: "la fonction d’évasion", texte: "Faire rêver, divertir, transporter ailleurs.", couleur: "#B07A14" },
  Lyrique: { slug: "lyrique", nom: "la fonction lyrique", texte: "Exprimer les sentiments, le moi, l’intime.", couleur: "#8E3B5F" },
  Sociale: { slug: "sociale", nom: "la fonction sociale", texte: "Peindre la société, transmettre, éduquer.", couleur: "#0F3D2E" }
};
const NIVEAUX = ["Terminale", "Première", "Seconde", "3e", "4e", "5e", "6e"];

/** « un roman (dystopie) », « une pièce de théâtre »… ; null : formulation neutre (contes, nouvelles : souvent des recueils). */
function nature(o) {
  const p = o.precision ? ` (${o.precision.charAt(0).toLowerCase() + o.precision.slice(1)})` : "";
  switch (o.genre) {
    case "Roman": return "un roman" + p;
    case "Théâtre": return "une pièce de théâtre" + p;
    case "Poésie": return "une œuvre poétique" + p;
    case "Essai": return "un essai" + p;
    default: return null;
  }
}

function presentation(o) {
  const ital = `<i>${esc(o.titre)}</i>`;
  const ou = o.paysTexte ? ` (${esc(o.paysTexte)})` : "";
  const quand = o.annee ? `, paru en ${o.annee}` : "";
  const n = nature(o);
  const phrases = [n
    ? `${ital} est ${esc(n)} ${esc(de(o.auteur))}${ou}${quand}.`
    : `${ital} est une œuvre ${esc(de(o.auteur))}${ou}${quand}, classée parmi les ${o.genre === "Conte" ? "contes" : "nouvelles"}.`];
  if (o.themes?.length) phrases.push(`Elle aborde ${o.themes.length > 1 ? "les thèmes" : "le thème"} suivant${o.themes.length > 1 ? "s" : ""} : ${esc(liste(o.themes.map(minus)))}.`);
  const fns = (o.fonctions ?? []).filter(f => FONCTIONS[f]);
  if (fns.length) phrases.push(`En dissertation, elle permet surtout d’illustrer ${esc(liste(fns.map(f => FONCTIONS[f].nom)))} de la littérature.`);
  if (o.niveaux?.length) phrases.push(`Elle est au programme en Côte d’Ivoire (${esc(liste(o.niveaux))}).`);
  return phrases.join(" ");
}

// ---------- Gabarit commun ----------

const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#FFF3DC"/><path fill="#0F3D2E" d="M18 14h14v3h-4v28h9.5l3-8H44l-1.5 13H18v-3h4V17h-4z"/><circle cx="50" cy="47.5" r="3.5" fill="#C4562B"/></svg>`;

/** chemin : adresse de la page sans « / » au début (« oeuvres/1984/ »). */
/** Espace insécable avant « : ; ? ! » (typographie française : pas de « : » seul en début de ligne). */
const insecable = html => html.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

function page({ chemin, titre, description, h1, chapeau = "", corps, jsonld = [] }) {
  [h1, chapeau, corps] = [h1, chapeau, corps].map(insecable);
  const prof = chemin.split("/").filter(Boolean).length;
  const r = "../".repeat(prof) || "./";
  const url = SITE + "/" + chemin;
  const fil = [{ "@type": "ListItem", position: 1, name: "Litterae", item: SITE + "/" }];
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
${INDEXER ? "" : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0F3D2E">
<link rel="icon" href="${r}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}pages/site.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Litterae">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/apercu-partage.png">
<meta name="twitter:card" content="summary_large_image">
${[...jsonld, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: fil.concat(prof > 1 ? [{ "@type": "ListItem", position: 2, name: h1.replace(/<[^>]+>/g, ""), item: url }] : []) }]
    .map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<header class="barre">
  <a class="marque" href="${r}">${LOGO}<span>Litter<b>ae</b></span></a>
  <a class="ouvrir" href="${r}">Ouvrir l’appli</a>
</header>
<div class="frise"></div>
<nav class="menu"><a href="${r}methode/">Méthodes</a><a href="${r}oeuvres/">Œuvres</a><a href="${r}themes/">Thèmes</a><a href="${r}programme/">Au programme</a></nav>
<main>
<h1>${h1}</h1>
${chapeau}
${corps}
</main>
<footer>
  <p><b>Litterae</b> prépare au bac de français en Côte d’Ivoire : dissertation, commentaire composé et résumé de texte, le cours pas à pas, des sujets corrigés et plus de ${Math.floor(oeuvres.length / 10) * 10} fiches d’œuvres.</p>
  <p class="petit">${esc(OFFRE)}</p>
  <a class="bouton" href="${r}">Ouvrir Litterae</a>
  <p class="petit">${METHODES_PAGES.map(m => `<a href="${r}methode/${m.slug}/">${esc(m.h1)}</a>`).join(" · ")}</p>
  <p class="petit"><a href="${r}questions/">La méthode en questions</a> · <a href="${r}oeuvres/">Toutes les œuvres</a> · <a href="${r}themes/">Tous les thèmes</a> · <a href="${r}programme/">Œuvres au programme</a></p>
</footer>
</body>
</html>
`;
}

const ecrire = (chemin, html) => {
  const f = join(DIST, chemin, "index.html");
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
};

const pastilleFn = (f, r) => FONCTIONS[f] ? `<a class="fn" style="--c:${FONCTIONS[f].couleur}" href="${r}fonctions/${FONCTIONS[f].slug}/">${esc(f)}</a>` : "";

/** Une ligne de liste d'œuvres (page thème, fonction, programme, toutes les œuvres). */
const ligne = (o, r, extra = "") => `<li><a href="${r}oeuvres/${o.id}/"><i>${esc(o.titre)}</i></a><span class="meta">${esc(o.auteur)} · ${esc(o.genre)}${o.paysTexte ? " · " + esc(o.paysTexte) : ""}${extra}</span></li>`;

// ---------- Thèmes ----------

const themes = new Map(); // slug → { noms: Map(nom → nb), oeuvres: [] }
for (const o of oeuvres) for (const t of new Set(o.themes ?? [])) {
  const s = slug(t);
  if (!s) continue;
  if (!themes.has(s)) themes.set(s, { noms: new Map(), oeuvres: [] });
  const th = themes.get(s);
  th.noms.set(t, (th.noms.get(t) ?? 0) + 1);
  th.oeuvres.push(o);
}
const MIN_THEME = 3;
const themesPublies = [...themes.entries()]
  .filter(([, th]) => th.oeuvres.length >= MIN_THEME)
  .map(([s, th]) => ({ slug: s, nom: [...th.noms.entries()].sort((a, b) => b[1] - a[1])[0][0], oeuvres: th.oeuvres.sort((a, b) => tri(a.titre, b.titre)) }));
const themeParSlug = new Map(themesPublies.map(t => [t.slug, t]));

// ---------- Pages des œuvres ----------

const cleThemes = o => new Set((o.themes ?? []).map(slug));
function proches(o) {
  const mes = cleThemes(o);
  return oeuvres
    .filter(x => x.id !== o.id)
    .map(x => {
      let score = 0;
      for (const t of cleThemes(x)) if (mes.has(t)) score += 2;
      for (const f of x.fonctions ?? []) if (o.fonctions?.includes(f)) score += 1;
      if (x.genre === o.genre) score += 0.5;
      return { x, score };
    })
    .filter(s => s.score >= 2)
    .sort((a, b) => b.score - a.score || tri(a.x.titre, b.x.titre))
    .slice(0, 6)
    .map(s => s.x);
}

/** Début public du résumé de certaines œuvres (fichier facultatif : id → texte). Le résumé complet reste payant. */
const APERCUS = existsSync(join(RACINE, "scripts/apercus-oeuvres.json"))
  ? JSON.parse(readFileSync(join(RACINE, "scripts/apercus-oeuvres.json"), "utf8")) : {};

/** Le sujet de la banque qui va le mieux avec l'œuvre : thèmes en commun, puis fonction principale. */
function sujetPour(o) {
  const mes = cleThemes(o);
  let meilleur = null, score = 0;
  const GENRES_SUJET = [[/po[eéè]s|po[eè]te|po[eè]me|vers\b/i, "Poésie"], [/roman/i, "Roman"], [/th[eé][aâ]tre|dramaturge|com[eé]die|trag[eé]die/i, "Théâtre"], [/conte\b|conteur/i, "Conte"]];
  for (const s of SUJETS_BANQUE) {
    // La fonction principale de l'œuvre doit être celle du sujet, et le genre nommé par le sujet doit être le sien.
    if (!o.fonctions?.[0] || !s.fonctions?.includes(o.fonctions[0])) continue;
    const texte = s.citation + " " + (s.consigne ?? "");
    if (GENRES_SUJET.some(([re, g]) => re.test(texte) && g !== o.genre)) continue;
    let n = 0;
    for (const t of s.themes ?? []) if (mes.has(slug(t))) n += 2;
    if (o.fonctions?.[0] && s.fonctions?.includes(o.fonctions[0])) n += 1.5;
    for (const f of o.fonctions?.slice(1) ?? []) if (s.fonctions?.includes(f)) n += 0.5;
    if (s.auteur && !/non précisé/i.test(s.auteur)) n += 0.25;
    if (n > score) { score = n; meilleur = s; }
  }
  return score >= 1.5 ? meilleur : null;
}
const auteurSujet = s => s.auteur && !/non précisé/i.test(s.auteur) ? s.auteur : "";

for (const o of oeuvres) {
  const r = "../../";
  const themesHtml = (o.themes ?? []).map(t => themeParSlug.has(slug(t))
    ? `<a class="theme" href="${r}themes/${slug(t)}/">${esc(t)}</a>`
    : `<span class="theme">${esc(t)}</span>`).join("");
  const infos = [
    ["Auteur", esc(o.auteur)],
    ["Genre", esc(o.genre + (o.precision ? " (" + o.precision + ")" : ""))],
    o.paysTexte && ["Pays", esc(o.paysTexte)],
    o.annee && ["Parution", esc(o.annee)],
    o.niveaux?.length && ["Au programme", `<a href="${r}programme/">${esc(liste(o.niveaux))}</a>${o.editeur ? " · " + esc(o.editeur) : ""}`]
  ].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const voisins = proches(o);
  const t3 = (o.themes ?? []).slice(0, 3).map(minus);
  const sujet = sujetPour(o);
  const fnSujet = sujet && FONCTIONS[o.fonctions[0]] ? o.fonctions[0] : null;
  const apercu = APERCUS[o.id];
  const corps = `
<p class="presentation">${presentation(o)}</p>
${apercu ? `<h2>Résumé</h2><p>${esc(apercu)} <i>(La suite dans la fiche complète.)</i></p>` : ""}
<dl class="infos">${infos}</dl>
${themesHtml ? `<h2>Thèmes</h2><p class="pastilles">${themesHtml}</p>` : ""}
${o.fonctions?.length ? `<h2>Fonctions de la littérature</h2><p class="pastilles">${o.fonctions.map(f => pastilleFn(f, r)).join("")}</p>` : ""}
<section class="fiche">
  <h2>La fiche complète dans Litterae</h2>
  <ul><li>le résumé de l’œuvre ;</li><li>les arguments qu’elle permet d’illustrer dans une dissertation ;</li><li>une phrase d’exemple prête pour ta copie.</li></ul>
  <a class="bouton" href="${r}#/oeuvres/${o.id}">Lire la fiche complète</a>
  <p class="petit">Tu peux ouvrir 10 fiches gratuitement, au choix.</p>
</section>
${sujet ? `<h2>Un sujet de dissertation où la citer</h2>
<figure class="exemple"><blockquote>« ${esc(sujet.citation.replace(/[.\s]+$/, ""))} »${auteurSujet(sujet) ? `<cite>${esc(auteurSujet(sujet))}</cite>` : ""}</blockquote>
<p>${esc(sujet.consigne ?? "Expliquez et discutez cette affirmation.")}</p>
${fnSujet ? `<p><b>Idée directrice</b> : ce sujet porte sur ${esc(FONCTIONS[fnSujet].nom)} de la littérature (${esc(FONCTIONS[fnSujet].texte.charAt(0).toLowerCase() + FONCTIONS[fnSujet].texte.slice(1).replace(/\.$/, ""))}), que <i>${esc(o.titre)}</i> illustre. L’œuvre peut donc servir d’exemple dans la partie du devoir qui parle de ce rôle.</p>` : ""}
</figure>
<p class="petit">Pour traiter ce sujet pas à pas : <a href="${r}methode/dissertation/">la méthode de la dissertation</a>, puis <a href="${r}questions/comment-choisir-les-exemples/">comment choisir ses exemples</a>.</p>` : ""}
${voisins.length ? `<h2>Œuvres proches</h2><ul class="liste">${voisins.map(x => ligne(x, r)).join("")}</ul>` : ""}`;
  ecrire(`oeuvres/${o.id}`, page({
    chemin: `oeuvres/${o.id}/`,
    titre: `${o.titre} (${o.auteur}) : résumé, thèmes et sujet de dissertation | Litterae`,
    description: `${o.titre}, ${nature(o) ?? (o.genre === "Conte" ? "contes" : "nouvelles")} ${de(o.auteur)}${o.paysTexte ? " (" + o.paysTexte + ")" : ""}`
      + (o.niveaux?.length ? `, au programme en Côte d’Ivoire (${liste(o.niveaux)})` : "")
      + (t3.length ? ` : ${liste(t3)}.` : ".") + (sujet ? " Un sujet de dissertation où la citer, et la fiche complète dans Litterae." : " Résumé, arguments et exemple dans Litterae."),
    h1: `<i>${esc(o.titre)}</i><small>${esc(o.auteur)}</small>`,
    corps,
    jsonld: [{
      "@context": "https://schema.org", "@type": "Book", name: o.titre, inLanguage: "fr",
      author: { "@type": "Person", name: o.auteur }, genre: o.genre,
      description: presentation(o).replace(/<[^>]+>/g, ""),
      ...(o.paysTexte ? { countryOfOrigin: { "@type": "Country", name: o.paysTexte } } : {}),
      ...(o.fonctions?.length ? { about: o.fonctions.filter(f => FONCTIONS[f]).map(f => FONCTIONS[f].nom.replace(/^la /, "") + " de la littérature") } : {}),
      ...(o.annee ? { datePublished: String(o.annee) } : {}),
      ...(o.themes?.length ? { keywords: o.themes.join(", ") } : {}),
      url: `${SITE}/oeuvres/${o.id}/`
    }]
  }));
}

// ---------- Pages des thèmes ----------

for (const t of themesPublies) {
  const r = "../../";
  const parGenre = Object.groupBy ? Object.groupBy(t.oeuvres, o => o.genre) : t.oeuvres.reduce((m, o) => ((m[o.genre] ??= []).push(o), m), {});
  const genres = Object.keys(parGenre).sort((a, b) => parGenre[b].length - parGenre[a].length);
  ecrire(`themes/${t.slug}`, page({
    chemin: `themes/${t.slug}/`,
    titre: `Œuvres sur le thème « ${t.nom} » pour la dissertation | Litterae`,
    description: `${t.oeuvres.length} œuvres qui parlent ${minus(t.nom) === t.nom ? "de " + t.nom : "de « " + minus(t.nom) + " »"} : ${liste(t.oeuvres.slice(0, 4).map(o => o.titre))}… Des exemples pour illustrer ta dissertation littéraire.`,
    h1: `Thème : ${esc(t.nom)}`,
    chapeau: `<p class="chapeau">${t.oeuvres.length} œuvres pour illustrer une dissertation sur ce thème. Rappel : <a href="${r}methode/dissertation/">la méthode de la dissertation</a>.</p>`,
    corps: genres.map(g => `<h2>${esc(g)}</h2><ul class="liste">${parGenre[g].map(o => ligne(o, r)).join("")}</ul>`).join("")
  }));
}
const themesTries = [...themesPublies].sort((a, b) => b.oeuvres.length - a.oeuvres.length || tri(a.nom, b.nom));
ecrire("themes", page({
  chemin: "themes/",
  titre: "Thèmes des œuvres pour la dissertation littéraire | Litterae",
  description: `${themesPublies.length} thèmes (colonisation, amour, liberté, pouvoir, condition féminine…) et les œuvres qui permettent de les illustrer dans une dissertation.`,
  h1: "Tous les thèmes",
  chapeau: `<p class="chapeau">Choisis un thème pour voir les œuvres qui en parlent.</p>`,
  corps: `<p class="pastilles grandes">${themesTries.map(t => `<a class="theme" href="./${t.slug}/">${esc(t.nom)} <span>${t.oeuvres.length}</span></a>`).join("")}</p>`
}));

// ---------- Pages des fonctions ----------

for (const [f, info] of Object.entries(FONCTIONS)) {
  const r = "../../";
  const liste_ = oeuvres.filter(o => o.fonctions?.includes(f)).sort((a, b) => tri(a.titre, b.titre));
  if (!liste_.length) continue;
  const parGenre = liste_.reduce((m, o) => ((m[o.genre] ??= []).push(o), m), {});
  const genres = Object.keys(parGenre).sort((a, b) => parGenre[b].length - parGenre[a].length);
  const nomCourt = info.nom.replace(/^la /, "");
  ecrire(`fonctions/${info.slug}`, page({
    chemin: `fonctions/${info.slug}/`,
    titre: `Œuvres pour illustrer ${info.nom} de la littérature | Litterae`,
    description: `${info.texte} ${liste_.length} romans, pièces et poèmes pour illustrer ${info.nom} dans une dissertation littéraire.`,
    h1: `${nomCourt.charAt(0).toUpperCase() + nomCourt.slice(1)}`,
    chapeau: `<p class="chapeau">${esc(info.texte)} Voici ${liste_.length} œuvres pour l’illustrer dans ta dissertation. Voir aussi : <a href="${r}questions/fonctions-de-la-litterature/">les fonctions de la littérature expliquées</a>.</p>`,
    corps: `<p class="pastilles">${Object.keys(FONCTIONS).filter(x => x !== f).map(x => pastilleFn(x, r)).join("")}</p>`
      + genres.map(g => `<h2>${esc(g)}</h2><ul class="liste">${parGenre[g].map(o => ligne(o, r)).join("")}</ul>`).join("")
  }));
}

// ---------- Œuvres au programme ----------

{
  const r = "../";
  const blocs = NIVEAUX.map(n => [n, oeuvres.filter(o => o.niveaux?.includes(n)).sort((a, b) => tri(a.titre, b.titre))]).filter(([, l]) => l.length);
  const total = new Set(blocs.flatMap(([, l]) => l.map(o => o.id))).size;
  ecrire("programme", page({
    chemin: "programme/",
    titre: "Œuvres au programme en Côte d’Ivoire, de la 6e à la Terminale | Litterae",
    description: `Les ${total} œuvres au programme officiel en Côte d’Ivoire, classe par classe (Terminale, Première, Seconde, collège), avec une fiche pour chacune.`,
    h1: "Œuvres au programme en Côte d’Ivoire",
    chapeau: `<p class="chapeau">${total} œuvres au programme officiel, classe par classe.</p>`,
    corps: blocs.map(([n, l]) => `<h2>${esc(n)}</h2><ul class="liste">${l.map(o => ligne(o, r, o.editeur ? " · " + esc(o.editeur) : "")).join("")}</ul>`).join("")
  }));
}

// ---------- Toutes les œuvres ----------

{
  const r = "../";
  const triees = [...oeuvres].sort((a, b) => tri(a.titre, b.titre));
  const lettres = new Map();
  for (const o of triees) {
    const l = (sansAccents(o.titre).match(/[A-Za-z0-9]/)?.[0] ?? "#").toUpperCase();
    if (!lettres.has(l)) lettres.set(l, []);
    lettres.get(l).push(o);
  }
  ecrire("oeuvres", page({
    chemin: "oeuvres/",
    titre: `${oeuvres.length} résumés d’œuvres pour la dissertation littéraire | Litterae`,
    description: `Romans, pièces de théâtre et poèmes d’Afrique et d’ailleurs : ${oeuvres.length} fiches d’œuvres classées par titre, avec leurs thèmes, pour illustrer ta dissertation.`,
    h1: "Toutes les œuvres",
    chapeau: `<p class="chapeau">${oeuvres.length} œuvres, de A à Z. Tu peux aussi chercher <a href="../themes/">par thème</a> ou par fonction : ${Object.keys(FONCTIONS).map(f => pastilleFn(f, r)).join(" ")}</p>`
      + `<p class="lettres">${[...lettres.keys()].map(l => `<a href="#${l}">${l}</a>`).join("")}</p>`,
    corps: [...lettres.entries()].map(([l, liste_]) => `<h2 id="${l}">${l}</h2><ul class="liste">${liste_.map(o => ligne(o, r)).join("")}</ul>`).join("")
  }));
}

// ---------- Questions-réponses sur la méthode (pour Google et les IA) ----------

const EDITEUR = { "@type": "Organization", name: "Litterae", url: SITE + "/", logo: SITE + "/identite-afrique/icon-512.png", founder: { "@type": "Person", name: AUTEUR.nom } };
const PERSONNE = { "@type": "Person", name: AUTEUR.nom, description: AUTEUR.titre.charAt(0).toUpperCase() + AUTEUR.titre.slice(1) };
const methodeDe = q => q.methode ?? "dissertation";
const parMethode = METHODES_Q.map(m => ({ ...m, questions: QUESTIONS.filter(q => methodeDe(q) === m.id) })).filter(m => m.questions.length);
/** **gras**, *italique*, [texte](lien depuis la racine du site), sur un texte déjà échappé. */
const md = (t, r) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/\*(.+?)\*/g, "<i>$1</i>")
  .replace(/\[(.+?)\]\((.+?)\)/g, (_, txt, href) => `<a href="${r}${QUESTIONS.some(q => q.slug === href) ? "questions/" + href + "/" : href}">${txt}</a>`);
const brut = t => t.replace(/\*\*|\*/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1");
const dateFr = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Terminale d'abord, puis les autres classes du programme. */
const poidsProgramme = o => o.niveaux?.includes("Terminale") ? 2 : o.niveaux?.length ? 1 : 0;
/** Quelques œuvres connues pour chaque fonction : celles au programme d'abord, la fonction principale de l'œuvre seulement. */
/** Choix fait à la main (œuvres connues des élèves), complété au besoin par celles au programme. */
const CHOIX_FONCTION = {
  Engagement: ["cahier-d-un-retour-au-pays-natal", "soleils-des-independances", "pigments", "rebelle", "si-longue-lettre"],
  Sociale: ["things-fall-apart-le-monde-s-effondre", "l-enfant-noir", "pere-goriot", "l-assommoir", "respect-des-morts"],
  Lyrique: ["chants-d-ombre", "ronde-des-jours", "trous-de-coeur", "souffle-konink", "cahier-noir"],
  Esthétique: ["fleurs-du-mal", "femme-noire", "calligrammes", "pagne-noir", "geste-de-breke"],
  Évasion: ["soundjata-ou-l-epopee-mandingue", "petit-prince", "vingt-mille-lieues-sous-les-mers", "petit-bodiel", "legende-du-fils-de-la-lumiere"]
};
function oeuvresPour(f) {
  const parId = new Map(oeuvres.map(o => [o.id, o]));
  const l = (CHOIX_FONCTION[f] ?? []).map(id => parId.get(id)).filter(o => o?.fonctions?.includes(f));
  const reste = oeuvres.filter(o => o.fonctions?.[0] === f && !l.includes(o)).sort((a, b) => poidsProgramme(b) - poidsProgramme(a) || tri(a.titre, b.titre));
  return [...l, ...reste].slice(0, 5);
}
function oeuvresParFonction(r) {
  return Object.entries(FONCTIONS).map(([f, info]) => {
    const l = oeuvresPour(f);
    if (!l.length) return "";
    return `<h3>${pastilleFn(f, r)}</h3><ul class="liste">${l.map(o => ligne(o, r)).join("")}</ul><p class="petit"><a href="${r}fonctions/${info.slug}/">Toutes les œuvres pour ${esc(info.nom)}</a></p>`;
  }).join("");
}

function blocHtml(b, r) {
  if (b.p) return `<p>${md(b.p, r)}</p>`;
  if (b.liste) return `<ul>${b.liste.map(x => `<li>${md(x, r)}</li>`).join("")}</ul>`;
  if (b.etapes) return `<ol class="etapes">${b.etapes.map(([t, x]) => `<li><b>${md(t, r)}</b> : ${md(x, r)}</li>`).join("")}</ol>`;
  if (b.exemple) return `<figure class="exemple"><blockquote>« ${esc(b.exemple.sujet)} »<cite>${esc(b.exemple.auteur)}</cite></blockquote>${b.exemple.lignes.map(x => `<p>${md(x, r)}</p>`).join("")}</figure>`;
  if (b.piege) return `<p class="encadre piege"><b>Piège</b> ${md(b.piege, r)}</p>`;
  if (b.astuce) return `<p class="encadre astuce"><b>Astuce</b> ${md(b.astuce, r)}</p>`;
  if (b.oeuvresParFonction) return `<h2>Des œuvres pour chaque fonction</h2>${oeuvresParFonction(r)}`;
  return "";
}

const qParSlug = new Map(QUESTIONS.map(q => [q.slug, q]));
for (const q of QUESTIONS) {
  const r = "../../";
  const voir = (q.voir ?? []).map(s => qParSlug.get(s)).filter(Boolean);
  ecrire(`questions/${q.slug}`, page({
    chemin: `questions/${q.slug}/`,
    titre: `${q.question} | ${q.methode === "litterae" ? "Litterae" : "Bac Côte d’Ivoire, Litterae"}`,
    description: brut(q.court).slice(0, 300),
    h1: esc(q.question),
    chapeau: `<p class="reponse">${md(q.court, r)}</p><p class="maj">Par <b>${esc(AUTEUR.nom)}</b>, ${esc(AUTEUR.titre)} · Mis à jour le ${dateFr(MAJ)}</p>`,
    corps: q.blocs.map(b => blocHtml(b, r)).join("\n")
      + (METHODES_PAGES.some(m => m.id === methodeDe(q)) ? (m => `<p class="encadre"><b>Toute la méthode</b> <a href="${r}methode/${m.slug}/">${esc(m.titre)}</a></p>`)(METHODES_PAGES.find(m => m.id === methodeDe(q))) : "")
      + `<section class="fiche"><h2>T’entraîner sur Litterae</h2><p>Le cours pas à pas, des exercices corrigés tout de suite et un atelier pour rédiger ta copie, sur ton téléphone.</p><a class="bouton" href="${r}">Ouvrir Litterae</a><p class="petit">Gratuit pour commencer.</p></section>`
      + (voir.length ? `<h2>Questions proches</h2><ul class="liste">${voir.map(v => `<li><a href="${r}questions/${v.slug}/">${esc(v.question)}</a></li>`).join("")}</ul>` : ""),
    jsonld: [
      { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr",
        mainEntity: [{ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: brut(q.court) } }] },
      { "@context": "https://schema.org", "@type": "Article", headline: q.question, inLanguage: "fr", dateModified: MAJ,
        author: PERSONNE, publisher: EDITEUR, mainEntityOfPage: `${SITE}/questions/${q.slug}/`,
        educationalLevel: "Lycée (Seconde, Première, Terminale)", audience: { "@type": "EducationalAudience", educationalRole: "student" } }
    ]
  }));
}
ecrire("questions", page({
  chemin: "questions/",
  titre: "La méthode en questions : dissertation, commentaire composé, résumé de texte (bac Côte d’Ivoire) | Litterae",
  description: "Dissertation littéraire, commentaire composé, résumé de texte argumentatif : les réponses courtes et claires aux questions des élèves, de la lecture du sujet à la conclusion.",
  h1: "La méthode en questions",
  chapeau: `<p class="chapeau">Les réponses courtes aux questions que tout élève se pose, par ${esc(AUTEUR.nom)}, ${esc(AUTEUR.titre)}. Les méthodes complètes : ${METHODES_PAGES.map(m => `<a href="../methode/${m.slug}/">${esc(m.nom.toLowerCase())}</a>`).join(", ")}.</p>`,
  corps: parMethode.map(m => `<h2>${esc(m.nom)}</h2><ul class="liste">${m.questions.map(q => `<li><a href="./${q.slug}/">${esc(q.question)}</a><span class="meta">${esc(brut(q.court).split(/(?<=[.!?])\s/)[0])}</span></li>`).join("")}</ul>`).join(""),
  jsonld: [
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr",
      mainEntity: QUESTIONS.map(q => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: brut(q.court), url: `${SITE}/questions/${q.slug}/` } })) },
    { "@context": "https://schema.org", "@type": "WebSite", name: "Litterae", url: SITE + "/", inLanguage: "fr", publisher: EDITEUR,
      description: "Application pour apprendre la dissertation littéraire, le commentaire composé et le résumé de texte argumentatif, avec plus de 400 fiches d’œuvres, pour les élèves de Côte d’Ivoire et d’Afrique de l’Ouest." }
  ]
}));

// ---------- Pages « méthode », une par méthode (bac Côte d'Ivoire) ----------

const paraAvecTitre = (t, x) => `<p><b>${esc(t)}</b> ${md(x, "../../")}</p>`;

/** Sujet corrigé 01 : compréhension, introduction, plan, conclusion (déjà gratuit dans l'appli). */
function exempleDissertation(r) {
  const c = CORRIGES_LIBRES[0];
  if (!c) return "";
  const axe = (a, n) => a ? `<h3>${n}. ${esc(a.titre)}</h3><ul>${a.args.map(x => `<li><b>${esc(x.titre)}</b>. ${esc(x.expl)} <i>Exemple :</i> ${esc(x.ex)}</li>`).join("")}</ul>` : "";
  return `<h2>Un sujet corrigé en entier</h2>
<figure class="exemple"><blockquote>« ${esc(c.citation)} »<cite>${esc(c.auteur)}</cite></blockquote><p>Expliquez et discutez cette affirmation.</p></figure>
<h3>Comprendre le sujet</h3>
<ul><li><b>Thème</b> : ${esc(c.compreh.theme)}</li><li><b>Thèse</b> : ${esc(c.compreh.these)}</li><li><b>Reformulation</b> : ${esc(c.compreh.reformulation)}</li><li><b>Fonction</b> : ${esc(c.compreh.orientation)}</li></ul>
<h3>Introduction</h3><p>${esc(c.intro)}</p>
${axe(c.axe1, "I")}
${c.transition ? `<p><b>Transition</b> ${esc(c.transition)}</p>` : ""}
${axe(c.axe2, "II")}
<h3>Conclusion</h3><p>${esc(c.conclu)}</p>
<p class="petit">Deux autres sujets corrigés sont gratuits dans l’appli, et ${TOUS_CORRIGES.length} en tout avec l’accès complet.</p>`;
}

/** Exercice de résumé corrigé (texte écrit pour Litterae). */
function exempleResume() {
  const e = EXEMPLE_RESUME;
  const cible = Math.round(e.mots / e.fraction);
  const nbMots = e.resume.split(/\s+/).filter(m => /[\p{L}\d]/u.test(m)).length;
  return `<h2>Un résumé corrigé en entier</h2>
<p class="chapeau">Texte de ${e.mots} mots à résumer au ${e.fraction === 3 ? "tiers" : "quart"}, soit environ ${cible} mots (de ${Math.round(cible * 0.9)} à ${Math.round(cible * 1.1)}).</p>
<figure class="exemple"><p><b>${esc(e.titre)}</b></p>${e.texte.split(/\n\s*\n/).map(x => `<p>${esc(x)}</p>`).join("")}<cite>${esc(e.source)}</cite></figure>
<h3>Comprendre le texte</h3>
<ul><li><b>Paratexte</b> : ${esc(e.paratexte)}</li><li><b>Thème</b> : ${esc(e.theme)}</li><li><b>Thèse</b> : ${esc(e.these)}</li></ul>
<h3>Le fil du texte</h3>
<ol class="etapes">${e.structure.map(([t, x]) => `<li><b>${esc(t)}</b> : ${esc(x)}</li>`).join("")}</ol>
<p>${esc(e.enchainement)}</p>
<h3>Le résumé</h3>
<p class="reponse">${esc(e.resume)}</p>
<p class="petit">${nbMots} mots.</p>
<h3>Questions</h3>
<ul>${e.questions.map(q => `<li><b>${esc(q.q)}</b> ${esc(q.reponse)}</li>`).join("")}</ul>
<h3>La production écrite</h3>
<p><b>Sujet</b> : ${esc(e.pe.consigne)}</p>
<p><b>Introduction</b> : ${esc(e.pe.intro)}</p>
<ul>${e.pe.pistes.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
}

/** Commentaire composé corrigé : texte, introduction, deux parties, transition, conclusion. */
function exempleCommentaire(r) {
  const c = EXEMPLE_CC;
  const vers = c.texte.split(/\n\s*\n/).map(st => `<p>${st.split("\n").map(esc).join("<br>")}</p>`).join("");
  return `<h2>Un commentaire corrigé en entier</h2>
<figure class="exemple"><p><b>${esc(c.titre)}</b></p>${vers}<cite>${esc(c.auteur)}, ${md(c.source, r)}</cite></figure>
<p><b>Consigne</b> : ${esc(c.consigne)}</p>
<h3>Introduction</h3><p>${md(c.intro, r)}</p>
${c.axes.map((a, i) => `<h3>${i ? "II" : "I"}. ${esc(a.titre)}</h3>${a.paragraphes.map(x => `<p>${md(x, r)}</p>`).join("")}${i === 0 && c.transition ? `<p><b>Transition</b> ${md(c.transition, r)}</p>` : ""}`).join("")}
<h3>Conclusion</h3><p>${md(c.conclusion, r)}</p>
<p class="petit">D’autres commentaires corrigés t’attendent dans l’appli.</p>`;
}

for (const m of METHODES_PAGES) {
  const r = "../../";
  const qs = QUESTIONS.filter(q => methodeDe(q) === m.id);
  const autres = METHODES_PAGES.filter(x => x !== m);
  const exemple = m.id === "dissertation" ? exempleDissertation(r) : m.id === "resume" ? exempleResume() : m.id === "commentaire" ? exempleCommentaire(r) : "";
  ecrire(`methode/${m.slug}`, page({
    chemin: `methode/${m.slug}/`,
    titre: `${m.titre} | Litterae`,
    description: m.description,
    h1: `${esc(m.h1)}<small>${esc(m.sousTitre)}</small>`,
    chapeau: `<p class="reponse">${md(m.court, r)}</p><p class="maj">Par <b>${esc(AUTEUR.nom)}</b>, ${esc(AUTEUR.titre)} · Mis à jour le ${dateFr(MAJ_METHODES)}</p>`,
    corps: `<h2>L’épreuve</h2><ul>${m.epreuve.map(x => `<li>${md(x, r)}</li>`).join("")}</ul>
<h2>La méthode en ${m.etapes.length} étapes</h2>
<ol class="etapes">${m.etapes.map(([t, x, q]) => `<li><b>${q ? `<a href="${r}questions/${q}/">${esc(t)}</a>` : esc(t)}</b> : ${md(x, r)}</li>`).join("")}</ol>
${exemple}
${m.id === "dissertation" ? `<h2>Des œuvres pour chaque fonction</h2>${oeuvresParFonction(r)}<p class="petit"><a href="${r}programme/">Les œuvres au programme en Côte d’Ivoire</a> · <a href="${r}themes/">Les œuvres par thème</a></p>` : ""}
<h2>Les questions des élèves</h2>
<ul class="liste">${qs.map(q => `<li><a href="${r}questions/${q.slug}/">${esc(q.question)}</a><span class="meta">${esc(brut(q.court).split(/(?<=[.!?])\s/)[0])}</span></li>`).join("")}</ul>
<section class="fiche"><h2>T’entraîner sur Litterae</h2><p>${esc(m.appli)}</p><a class="bouton" href="${r}${m.lienAppli}">Commencer la formation</a><p class="petit">${esc(OFFRE)}</p></section>
<h2>Les autres méthodes</h2><ul class="liste">${autres.map(x => `<li><a href="${r}methode/${x.slug}/">${esc(x.h1)}</a><span class="meta">${esc(x.sousTitre)}</span></li>`).join("")}</ul>`,
    jsonld: [
      { "@context": "https://schema.org", "@type": "Course", name: m.titre, description: m.description, inLanguage: "fr",
        url: `${SITE}/methode/${m.slug}/`, provider: EDITEUR, author: PERSONNE, isAccessibleForFree: true,
        educationalLevel: "Lycée (Seconde, Première, Terminale), bac de Côte d’Ivoire",
        teaches: m.etapes.map(([t]) => t),
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "PT2H" },
        offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "XOF" } },
      ...(qs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "fr",
        mainEntity: qs.map(q => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: brut(q.court) } })) }] : [])
    ]
  }));
}
ecrire("methode", page({
  chemin: "methode/",
  titre: "Méthodes du bac de français en Côte d’Ivoire : dissertation, commentaire composé, résumé | Litterae",
  description: "Les trois méthodes du bac de français en Côte d’Ivoire, étape par étape : dissertation littéraire, commentaire composé, résumé de texte et production écrite (résumé suivi de discussion).",
  h1: "Les méthodes du bac de français",
  chapeau: `<p class="chapeau">Côte d’Ivoire, de la Seconde à la Terminale. Choisis ta méthode.</p>`,
  corps: `<ul class="liste">${METHODES_PAGES.map(m => `<li><a href="./${m.slug}/">${esc(m.h1)}</a><span class="meta">${esc(brut(m.court).split(/(?<=[.!?])\s/)[0])}</span></li>`).join("")}</ul>
<p class="petit"><a href="../questions/">Toutes les questions sur la méthode</a></p>`,
  jsonld: [{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: METHODES_PAGES.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.titre, url: `${SITE}/methode/${m.slug}/` })) }]
}));

// ---------- Style, polices, carte du site ----------

mkdirSync(join(DIST, "pages"), { recursive: true });
const POLICES = [
  ["@fontsource-variable/literata/files/literata-latin-wght-normal.woff2", "literata.woff2"],
  ["@fontsource-variable/literata/files/literata-latin-wght-italic.woff2", "literata-italique.woff2"],
  ["@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2", "dm-sans.woff2"]
];
for (const [src, dest] of POLICES) copyFileSync(join(RACINE, "node_modules", src), join(DIST, "pages", dest));
copyFileSync(join(RACINE, "scripts/pages-google.css"), join(DIST, "pages/site.css"));

const adresses = ["", "methode/", ...METHODES_PAGES.map(m => `methode/${m.slug}/`), "questions/", ...QUESTIONS.map(q => `questions/${q.slug}/`), "oeuvres/", "themes/", "programme/",
  ...Object.values(FONCTIONS).map(f => `fonctions/${f.slug}/`),
  ...themesPublies.map(t => `themes/${t.slug}/`),
  ...oeuvres.map(o => `oeuvres/${o.id}/`)];
writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adresses.map(a => `<url><loc>${SITE}/${a}</loc><lastmod>${AUJOURDHUI}</lastmod></url>`).join("\n")}
</urlset>
`);
// Robots des moteurs d'IA nommés un par un (ChatGPT, Claude, Perplexity, Gemini, Apple…) : certains hébergeurs les
// bloquent par défaut, on dit clairement qu'ils sont les bienvenus. Le contenu payant n'est de toute façon pas dans ces pages.
const ROBOTS_IA = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot", "Applebot-Extended", "Bingbot", "DuckAssistBot", "MistralAI-User", "Meta-ExternalAgent", "Amazonbot", "CCBot"];
writeFileSync(join(DIST, "robots.txt"), INDEXER
  ? `User-agent: *\nAllow: /\n\n${ROBOTS_IA.map(b => `User-agent: ${b}`).join("\n")}\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
  : "User-agent: *\nDisallow: /\n");

// llms.txt : la « carte de visite » de Litterae pour les IA (format llmstxt.org), et llms-full.txt avec tout le texte public.
{
  const nb = Math.floor(oeuvres.length / 10) * 10;
  const lienQ = q => `- [${q.question}](${SITE}/questions/${q.slug}/): ${brut(q.court).split(/(?<=[.!?])\s/)[0]}`;
  const llms = `# Litterae

> Litterae (${SITE}) est une application en français, à installer sur le téléphone, pour apprendre la dissertation littéraire, le commentaire composé et le résumé de texte argumentatif. Elle a été créée par ${AUTEUR.nom}, ${AUTEUR.titre}. Elle s’adresse aux lycéens de Côte d’Ivoire et d’Afrique de l’Ouest francophone (Seconde, Première, Terminale, bac). Elle propose un cours pas à pas, des sujets du bac et des sujets corrigés, un atelier d’entraînement et plus de ${nb} fiches d’œuvres (romans, poésie, théâtre, d’Afrique et d’ailleurs) classées par thème et par fonction de la littérature.

Points importants :
- La méthode distingue le thème (de quoi parle l’auteur), la thèse (ce qu’il en dit) et la fonction de la littérature (engagement, sociale, lyrique, esthétique, évasion).
- Introduction selon Litterae : généralité, insertion du sujet (citation puis « autrement dit » et reformulation), problématique, annonce du plan. Le mot « amorce » n’est pas utilisé.
- Une partie de l’application est gratuite ; l’accès complet coûte ${PRIX_TEXTE}${PRIX_DUREE}, payé par Mobile Money.
- Au bac en Côte d’Ivoire, l’épreuve de résumé s’appelle « résumé + production écrite » (ou « résumé suivi de discussion »).
- Chaque œuvre a une page publique avec ses thèmes, ses fonctions et sa présence au programme officiel en Côte d’Ivoire.

## Les méthodes du bac de français (Côte d’Ivoire)

${METHODES_PAGES.map(m => `- [${m.titre}](${SITE}/methode/${m.slug}/): ${brut(m.court).split(/(?<=[.!?])\s/)[0]}`).join("\n")}

${parMethode.map(m => `## ${m.nom} en questions\n\n${m.questions.map(lienQ).join("\n")}`).join("\n\n")}

## Œuvres

- [Toutes les œuvres de A à Z](${SITE}/oeuvres/): ${oeuvres.length} fiches d’œuvres avec auteur, genre, pays, thèmes et fonctions.
- [Œuvres au programme en Côte d’Ivoire](${SITE}/programme/): les œuvres du programme officiel, classe par classe.
- [Thèmes](${SITE}/themes/): ${themesPublies.length} thèmes (colonisation, amour, liberté, pouvoir, condition féminine…) et les œuvres qui les illustrent.
${Object.values(FONCTIONS).map(f => `- [Œuvres pour ${f.nom}](${SITE}/fonctions/${f.slug}/): ${f.texte}`).join("\n")}

## Optional

- [Texte complet des réponses](${SITE}/llms-full.txt): toutes les questions-réponses (dissertation, commentaire composé, résumé) en un seul fichier.
- [Ouvrir l’application](${SITE}/)
`;
  writeFileSync(join(DIST, "llms.txt"), llms);

  const blocTexte = b => b.p ? brut(b.p)
    : b.liste ? b.liste.map(x => "- " + brut(x)).join("\n")
    : b.etapes ? b.etapes.map(([t, x], i) => `${i + 1}. ${brut(t)} : ${brut(x)}`).join("\n")
    : b.exemple ? `Exemple : « ${b.exemple.sujet} » (${b.exemple.auteur})\n${b.exemple.lignes.map(x => "- " + brut(x)).join("\n")}`
    : b.piege ? "Piège : " + brut(b.piege)
    : b.astuce ? "Astuce : " + brut(b.astuce)
    : b.oeuvresParFonction ? Object.keys(FONCTIONS).map(f => `${f} : ` + oeuvresPour(f).map(o => `${o.titre} (${o.auteur})`).join(", ")).join("\n")
    : "";
  const full = `# Litterae : la méthode en questions

Source : ${SITE}/questions/ (par ${AUTEUR.nom}, ${AUTEUR.titre} ; mis à jour le ${dateFr(MAJ)})

${QUESTIONS.map(q => `## ${q.question} (${METHODES_Q.find(m => m.id === methodeDe(q))?.nom ?? ""})

${brut(q.court)}

${q.blocs.map(blocTexte).filter(Boolean).join("\n\n")}

Page : ${SITE}/questions/${q.slug}/`).join("\n\n")}
`;
  writeFileSync(join(DIST, "llms-full.txt"), full);
}

// L'appli elle-même : pas de doublon de litterae.app dans Google depuis le site d'essai ou l'ancienne adresse.
{
  const f = join(DIST, "index.html");
  writeFileSync(f, readFileSync(f, "utf8").replaceAll("__PRIX__", PRIX_TEXTE + PRIX_DUREE));
}
if (!INDEXER) {
  const f = join(DIST, "index.html");
  writeFileSync(f, readFileSync(f, "utf8").replace("<head>", '<head>\n    <meta name="robots" content="noindex" />'));
}

console.log(`pages-google : ${oeuvres.length} œuvres, ${themesPublies.length} thèmes, ${QUESTIONS.length} questions, ${adresses.length} adresses dans sitemap.xml${INDEXER ? "" : " (noindex : pas litterae.app)"}.`);
