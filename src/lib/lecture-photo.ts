import { nettoyerPixels } from "./nettoyer-photo";
import { lignesLues, type Ligne } from "./mise-en-forme";

/**
 * Lecture d'une photo de feuille imprimée. L'outil (environ 2 Mo) est téléchargé à la première photo ;
 * la lecture se fait ensuite sur le téléphone : la photo n'est envoyée nulle part et n'est pas gardée.
 */

/** Partie de la photo à lire, en fractions de sa largeur et de sa hauteur. */
export interface Cadre { x: number; y: number; w: number; h: number }
export type EchecLecture = "hors-ligne" | "outil" | "photo" | "vide";
export interface Lecture { lignes: Ligne[]; confiance: number }

/** Grand côté de l'image lue : assez pour les petites lettres, sans saturer les petits téléphones. */
const COTE = 2200;
/** Sans aucun progrès pendant ce temps, on considère que l'outil est bloqué. */
const ATTENTE = 60_000;

type Ouvrier = Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>>;
let ouvrier: Promise<Ouvrier> | null = null;
let suivre: (etape: "outil" | "lecture", p: number) => void = () => {};

function preparer(): Promise<Ouvrier> {
  if (ouvrier) return ouvrier;
  const base = new URL("lecture/", document.baseURI.replace(/#.*$/, "")).href;
  const o = import("tesseract.js").then(({ createWorker, OEM }) => new Promise<Ouvrier>((ok, ko) => {
    createWorker("fra", OEM.LSTM_ONLY, {
      workerPath: `${base}worker.min.js`, corePath: base.replace(/\/$/, ""), langPath: base.replace(/\/$/, ""), workerBlobURL: false,
      logger: m => { if (m.status === "recognizing text") suivre("lecture", m.progress); else suivre("outil", m.progress); },
      errorHandler: ko
    }).then(ok, ko);
  }));
  ouvrier = o;
  o.catch(() => { if (ouvrier === o) ouvrier = null; });
  return o;
}

/** Libère la mémoire quand l'élève quitte la prise de photo. */
export function rangerLecture() {
  const o = ouvrier;
  ouvrier = null;
  o?.then(w => w.terminate()).catch(() => {});
}

/** Ouvre la photo, droite (les téléphones notent le sens de la photo à part). */
export function ouvrirPhoto(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ko(new Error("photo"));
    img.src = url;
  });
}

/** La photo réduite et tournée d'un quart de tour autant de fois que demandé. */
export function versToile(img: HTMLImageElement, quarts: number, cadre: Cadre, cote = COTE): HTMLCanvasElement {
  const droit = quarts % 2 === 0;
  const W = droit ? img.naturalWidth : img.naturalHeight, H = droit ? img.naturalHeight : img.naturalWidth;
  const cw = Math.max(1, W * cadre.w), ch = Math.max(1, H * cadre.h);
  // Un petit passage est agrandi un peu : les lettres trop fines se lisent mal.
  const k = Math.min(cote / Math.max(cw, ch), 1.5);
  const c = document.createElement("canvas");
  c.width = Math.round(cw * k); c.height = Math.round(ch * k);
  const x = c.getContext("2d");
  if (!x) throw new Error("photo");
  x.imageSmoothingQuality = "high";
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.scale(k, k);
  x.translate(-W * cadre.x + W / 2, -H * cadre.y + H / 2);
  x.rotate(quarts * Math.PI / 2);
  x.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return c;
}

export async function lirePhoto(img: HTMLImageElement, quarts: number, cadre: Cadre, progres: (etape: "outil" | "lecture", p: number) => void): Promise<Lecture | EchecLecture> {
  if (!navigator.onLine) return "hors-ligne";
  let toile: HTMLCanvasElement;
  try {
    toile = versToile(img, quarts, cadre);
    const x = toile.getContext("2d")!;
    const d = x.getImageData(0, 0, toile.width, toile.height);
    nettoyerPixels(d.data, toile.width, toile.height);
    x.putImageData(d, 0, 0);
  } catch { return "photo"; }

  let bouge = Date.now(), garde: ReturnType<typeof setInterval> | undefined;
  suivre = (e, p) => { bouge = Date.now(); progres(e, p); };
  const bloque = new Promise<never>((_, ko) => { garde = setInterval(() => { if (Date.now() - bouge > ATTENTE) ko(new Error("bloqué")); }, 2000); });
  try {
    const w = await Promise.race([preparer(), bloque]);
    const { data } = await Promise.race([w.recognize(toile, {}, { blocks: true, text: false }), bloque]);
    const lignes = lignesLues(data.blocks as never);
    if (!lignes.length) return "vide";
    return { lignes, confiance: data.confidence };
  } catch {
    rangerLecture();
    return navigator.onLine ? "outil" : "hors-ligne";
  } finally {
    clearInterval(garde);
    suivre = () => {};
    toile.width = toile.height = 0;
  }
}
