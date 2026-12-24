import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { titulaire } from "../lib/licence";

export type Pluie = "neige" | "confettis";

const DUREE = 4600;
const FONDU = 500;

/** « AWA » ou « awa » devient « Awa » ; un prénom trop long ou étrange (e-mail, numéro) n'est pas affiché. */
function prenomNet(): string {
  const p = (titulaire()?.prenom ?? "").trim();
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ'’\- ]{2,20}$/.test(p)) return "";
  return p === p.toUpperCase() || p === p.toLowerCase() ? p.toLowerCase().replace(/(^|[\s'’-])(\S)/g, (_, a, b) => a + b.toUpperCase()) : p;
}

/** « Joyeux Noël ! » devient « Joyeux Noël, Awa ! » pour l'élève dont on connaît le prénom (clé enregistrée). */
export function avecPrenom(message: string, prenom = prenomNet()): string {
  if (!prenom) return message;
  const [, texte, fin] = /^([\s\S]*?)(\s*[!.…]*)$/.exec(message.trim())!;
  return `${texte}, ${prenom}${fin}`;
}

/** Flocons ou confettis qui tombent lentement en se balançant, chacun à sa profondeur. Rend la fonction qui arrête tout. */
function tomber(toile: HTMLCanvasElement, pluie: Pluie) {
  const c = toile.getContext("2d");
  if (!c) return () => {};
  const L = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  toile.width = L * d; toile.height = H * d;
  c.scale(d, d);
  const neige = pluie === "neige", couleurs = neige ? ["#fff"] : ["#F0B94A", "#E07A5F", "#fff", "#8FC1A3"];
  const grains = Array.from({ length: Math.min(90, Math.round(L * H / 4500)) }, (_, i) => {
    const pres = Math.random();
    return { x: Math.random() * L, y: Math.random() * (H + 20) - 20, r: neige ? 1.5 + pres * 3.5 : 4 + pres * 4, v: 70 + pres * 130, b: 10 + Math.random() * 22, f: .5 + Math.random() * .8, p: Math.random() * 6.3, o: .4 + pres * .6, k: couleurs[i % couleurs.length] };
  });
  let image = 0, avant = 0, t = 0;
  const pas = (quand: number) => {
    const dt = avant ? Math.min((quand - avant) / 1000, .05) : 0;
    avant = quand; t += dt;
    c.clearRect(0, 0, L, H);
    for (const g of grains) {
      g.y += g.v * dt;
      if (g.y > H + 20) g.y = -20;
      const x = g.x + Math.sin(t * g.f * 2 + g.p) * g.b;
      c.globalAlpha = g.o; c.fillStyle = g.k;
      if (neige) { c.beginPath(); c.arc(x, g.y, g.r, 0, 6.3); c.fill(); }
      else { c.save(); c.translate(x, g.y); c.rotate(t * g.f * 2 + g.p); c.scale(1, Math.cos(t * g.f * 4 + g.p)); c.fillRect(-g.r / 2, -g.r, g.r, g.r * 2); c.restore(); }
    }
    image = requestAnimationFrame(pas);
  };
  image = requestAnimationFrame(pas);
  return () => cancelAnimationFrame(image);
}

function Surprise({ message, pluie, fin }: { message: string; pluie: Pluie; fin: () => void }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const [montre, setMontre] = useState(false);
  const partir = () => { setMontre(false); setTimeout(fin, FONDU); };
  useEffect(() => {
    // Un court délai pour que le navigateur dessine l'état invisible : l'apparition se fait en fondu.
    const a = setTimeout(() => setMontre(true), 30), b = setTimeout(partir, DUREE);
    const arreter = matchMedia("(prefers-reduced-motion: reduce)").matches ? () => {} : tomber(toile.current!, pluie);
    return () => { clearTimeout(a); clearTimeout(b); arreter(); };
  }, []);
  return (
    <div class={`surprise${montre ? " surprise-la" : ""}`} onClick={partir}>
      <canvas ref={toile} aria-hidden="true" />
      <p role="status">{message}</p>
    </div>
  );
}

let ouverte = false;
/** Surprise plein écran quand l'élève touche une vidéo sans lien. Elle s'en va seule, ou dès qu'il touche l'écran. */
export function montrerSurprise(message: string, pluie: Pluie) {
  if (ouverte) return;
  ouverte = true;
  const hote = document.body.appendChild(document.createElement("div"));
  render(<Surprise message={avecPrenom(message)} pluie={pluie} fin={() => { render(null, hote); hote.remove(); ouverte = false; }} />, hote);
}
