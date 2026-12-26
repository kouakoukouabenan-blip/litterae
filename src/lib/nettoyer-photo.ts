/**
 * Prépare la photo d'une feuille pour la lecture : gris, ombres effacées, grain adouci, encre bien noire.
 * Sans ce passage, le grain du papier dans les marges est lu comme des lettres.
 */

/** Moyenne autour de chaque point (carré de côté 2r + 1), en un seul passage quel que soit r. */
function moyenne(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let s = 0, n = 0;
    const l = y * w;
    for (let x = 0; x < Math.min(r, w); x++) { s += src[l + x]; n++; }
    for (let x = 0; x < w; x++) {
      if (x + r < w) { s += src[l + x + r]; n++; }
      if (x - r - 1 >= 0) { s -= src[l + x - r - 1]; n--; }
      tmp[l + x] = s / n;
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let y = 0; y < Math.min(r, h); y++) { s += tmp[y * w + x]; n++; }
    for (let y = 0; y < h; y++) {
      if (y + r < h) { s += tmp[(y + r) * w + x]; n++; }
      if (y - r - 1 >= 0) { s -= tmp[(y - r - 1) * w + x]; n--; }
      out[y * w + x] = s / n;
    }
  }
  return out;
}

/** Transforme sur place les points (rouge, vert, bleu, transparence) d'une image. */
export function nettoyerPixels(d: Uint8ClampedArray | Uint8Array, w: number, h: number) {
  let g: Float32Array = new Float32Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  g = moyenne(g, w, h, 1);
  const r = Math.max(12, Math.round(Math.max(w, h) / 60));
  // Couleur du papier à cet endroit : la moyenne autour, puis la même sans l'encre.
  const autour = moyenne(g, w, h, r);
  const papier = new Float32Array(g.length);
  for (let i = 0; i < g.length; i++) papier[i] = g[i] < autour[i] * 0.93 ? autour[i] : g[i];
  const fond = moyenne(papier, w, h, r);
  for (let i = 0; i < g.length; i++) {
    const v = Math.max(0, Math.min(1, (g[i] / (fond[i] + 1) - 0.55) / 0.33)) * 255;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    d[i * 4 + 3] = 255;
  }
}
