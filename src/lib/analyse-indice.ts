import { normalize } from "./text";

// Aides du guide d'analyse d'un indice : questions de départ, vérifications simples, phrase finale.
// Aucune analyse automatique du sens : seulement ce qui se voit dans les mots de la citation.

const decoupe = (s: string) => normalize(s).split(/[^a-z0-9œæ]+/).filter(Boolean);

/** Ce que la citation laisse voir, posé sous forme de question. Deux au plus. */
export function reperes(brut: string, vue: "figure" | "grammaire"): string[] {
  const m = decoupe(brut), a = (...x: string[]) => x.find(y => m.includes(y));
  const q: string[] = [];
  if (vue === "figure") {
    const outil = a("comme", "tel", "telle", "tels", "telles", "semblable", "semblables", "pareil", "pareille");
    if (outil) q.push(`Il y a « ${outil} » dans ta citation : est-ce que l'auteur compare ?`);
    const double = m.find((x, k) => x.length > 3 && m.indexOf(x) !== k);
    if (double) q.push("Un même mot revient dans ta citation : pourquoi l'auteur le répète-t-il ?");
  } else {
    if (/\?/.test(brut)) q.push("Il y a un point d'interrogation : quel est le type de phrase ?");
    if (/!/.test(brut)) q.push("Il y a un point d'exclamation : quel sentiment s'exprime ?");
    const ne = m.findIndex(x => x === "ne" || x === "n");
    if (ne > -1 || m.includes("ni")) q.push(ne > -1 && !a("pas", "jamais", "plus", "rien", "point", "personne", "ni") && m.slice(ne).some(x => x === "que" || x === "qu")
      ? "Il y a « ne… que » : l'auteur nie-t-il, ou veut-il dire « seulement » ?" : "Il y a une négation : que manque-t-il, que refuse-t-on ?");
    const pronom = a("je", "tu", "nous", "vous", "on");
    if (pronom) q.push(`Il y a « ${pronom} » : qui parle, et à qui ?`);
  }
  return q.slice(0, 2);
}

export const motsDuChamp = (s: string) =>
  [...new Set(s.split(/[,;\n]+/).map(x => x.replace(/[«»"“”.]/g, "").trim()).filter(Boolean))];

/** Mots notés par l'élève qu'on ne retrouve pas dans le texte (sans tenir compte des accents). */
export function motsAbsents(mots: string[], texte: string): string[] {
  const t = ` ${decoupe(texte).join(" ")} `;
  return mots.filter(m => { const c = decoupe(m).join(" "); return c && !t.includes(` ${c} `); });
}

const sansDebut = (s: string) => s.trim().replace(/^(cela|ça|elle|il)\s+(montre|révèle|traduit|souligne)\s+/i, "").replace(/^(que\s+|qu['’]\s*)/i, "").replace(/[\s.]+$/, "");

/** Conseils avant d'assembler la phrase ; vide si rien à signaler. */
export function conseils(sens: string, brut: string): string[] {
  const s = sansDebut(sens), m = decoupe(s), c: string[] = [];
  if (m.length < 5) c.push("C'est un peu court. Dis qui, quoi, et ce que le lecteur ressent.");
  if (/plus beau|plus belle|embellir|attirer l.attention|joli/i.test(s)) c.push("Cette idée irait avec n'importe quel texte. Dis ce qui est vrai pour celui-ci.");
  const forts = m.filter(x => x.length > 3), cit = decoupe(brut);
  if (forts.length > 2 && forts.filter(x => cit.includes(x)).length / forts.length > 0.6) c.push("Tu répètes la citation. Explique plutôt ce qu'elle fait comprendre ou ressentir.");
  return c;
}

/** « la tristesse » → « de la tristesse », « le deuil » → « du deuil ». */
export function deNotion(notion: string) {
  const n = notion.trim().replace(/[.\s]+$/, "").replace(/^(La|Le|Les|L['’])(?=\s|\S)/, x => x.toLowerCase());
  if (/^le\s/i.test(n)) return `du ${n.slice(3)}`;
  if (/^les\s/i.test(n)) return `des ${n.slice(4)}`;
  if (/^(la\s|l['’])/i.test(n)) return `de ${n}`;
  return /^[aeiouyhéèêâîô]/i.test(n) ? `d'${n}` : `de ${n}`;
}

const MINUSCULES = new Set(["le", "la", "les", "l", "un", "une", "des", "il", "elle", "ils", "elles", "on", "ce", "cette", "ces", "cet", "son", "sa", "ses", "leur", "leurs", "nous", "vous", "je", "tu", "mon", "notre", "tout", "tous", "rien", "personne", "chaque", "dans", "meme", "malgre", "c"]);

export function assembler({ nom, citation, mots, notion, effets, sens }: { nom: string; citation: string; mots: string[]; notion: string; effets: string[]; sens: string }) {
  let s = sansDebut(sens);
  if (MINUSCULES.has(decoupe(s)[0])) s = s.charAt(0).toLowerCase() + s.slice(1);
  const que = /^[aeiouyéèêâîôàœ]/i.test(s) ? "qu'" : "que ";
  const effet = effets.join(" et ");
  const debut = mots.length
    ? `Le champ lexical ${deNotion(notion)} (${mots.map(m => `« ${m} »`).join(", ")}) traduit ${effet}.`
    : `Dans ${citation}, ${nom.charAt(0).toLowerCase()}${nom.slice(1)} traduit ${effet}.`;
  return `${debut} Cela montre ${que}${s}.`;
}
