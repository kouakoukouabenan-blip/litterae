/** Minuscules sans accents, pour comparer et chercher. */
export const normalize = (s: string | null | undefined) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Enlève les étoiles qui marquent l'italique : pour un texte copié, partagé ou comparé. */
export const sansEtoiles = (s: string | null | undefined) => String(s ?? "").replace(/\*([^*\n]+)\*/g, "$1");

export const plural = (n: number, one: string, many = one + "s") => `${n} ${n > 1 ? many : one}`;

/**
 * Citation prête à être mise entre guillemets par l'écran. Un énoncé collé en entier dans le tableau de bord
 * (« Yves Berger affirme : « C'est… » ») garde seulement la citation si l'auteur est déjà connu par ailleurs ;
 * sinon rien n'est retiré, et les guillemets intérieurs deviennent “ ”.
 */
export function citationNue(texte: string, auteur = ""): string {
  let t = texte.trim();
  const seule = t.match(/^«\s*([^«»]+?)\s*»?\s*\.?$/);
  if (seule) return seule[1];
  const m = t.match(/^([^«»]{2,120}?)\s*:\s*«\s*([^«»]+?)\s*(?:»\s*\.?\s*)*$/);
  const mots = normalize(auteur.split(/,| — /)[0]).split(" ");
  const nom = mots[mots.length - 1];
  if (m && nom && normalize(m[1]).split(/[^a-z0-9-]+/).includes(nom)) return m[2];
  if (!/[«»]/.test(t)) return t;
  t = t.replace(/«\s*/g, "“").replace(/\s*»/g, "”");
  const manque = t.split("“").length - t.split("”").length;
  return manque > 0 ? t + "”".repeat(manque) : t;
}

/** Découpe un texte en morceaux pour surligner les termes cherchés. */
export function splitHighlight(text: string, terms: string[]): { t: string; hit: boolean }[] {
  if (!terms.length) return [{ t: text, hit: false }];
  // normalize() peut changer la longueur : on travaille caractère par caractère.
  const base = [...text].map(c => normalize(c) || " ").join("");
  const marks: [number, number][] = [];
  for (const term of terms) {
    let i = base.indexOf(term);
    while (i > -1) {
      marks.push([i, i + term.length]);
      i = base.indexOf(term, i + term.length);
    }
  }
  if (!marks.length) return [{ t: text, hit: false }];
  marks.sort((a, b) => a[0] - b[0]);
  const chars = [...text];
  const parts: { t: string; hit: boolean }[] = [];
  let pos = 0;
  for (const [a, b] of marks) {
    if (a < pos) continue;
    if (a > pos) parts.push({ t: chars.slice(pos, a).join(""), hit: false });
    parts.push({ t: chars.slice(a, b).join(""), hit: true });
    pos = b;
  }
  if (pos < chars.length) parts.push({ t: chars.slice(pos).join(""), hit: false });
  return parts;
}
