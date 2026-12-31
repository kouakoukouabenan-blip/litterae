import type { ComponentChildren } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { usePub } from "../lib/pub";
import { Icon } from "./Icon";
import { montrerSurprise } from "./Surprise";

const FONDU = 220;
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Pub vidéo de l'accueil, à la place de la carte habituelle (`children`). Touchée, elle ouvre son lien et disparaît ; sans lien, elle peut montrer une surprise ;
 * la croix la ferme sans rien ouvrir. La carte revient alors en fondu, la hauteur suit en douceur.
 * Tant que la pub est allumée, une pastille au-dessus de la carte permet de la revoir.
 */
export function PubOuCarte({ children, bande }: { children: ComponentChildren; /** Montré au-dessus de la vidéo, quand elle cache la carte. */ bande?: ComponentChildren }) {
  const { pub, affiche, video, fermer, revoir } = usePub();
  const [enLecture, setEnLecture] = useState(false);
  const [depart, setDepart] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const lecteur = useRef<HTMLVideoElement>(null);
  const avant = useRef<{ id?: string; hauteur: number }>();

  useLayoutEffect(() => {
    const el = boite.current!, hauteur = el.offsetHeight, a = avant.current;
    if (a && a.id !== pub?.id && typeof el.animate === "function" && !calme())
      el.animate([{ height: `${a.hauteur}px`, opacity: 0 }, { height: `${hauteur}px`, opacity: 1 }], { duration: 450, easing: "cubic-bezier(.4, 0, .2, 1)" });
    avant.current = { id: pub?.id, hauteur };
  });
  useEffect(() => { setEnLecture(false); setDepart(false); }, [pub?.id]);
  useEffect(() => {
    const v = lecteur.current;
    if (!v || !video) return;
    // Sans son : condition des téléphones pour qu'une vidéo démarre seule. Si elle est refusée (batterie faible), l'image reste.
    v.muted = true;
    v.play()?.catch(() => {});
  }, [video, pub?.id]);

  const partir = (parLien: boolean) => { if (!depart) { setDepart(true); fermer(parLien, calme() ? 0 : FONDU); } };
  const externe = pub?.lien.startsWith("http");
  const images = <>
    {affiche && <img src={affiche} alt="" />}
    {video && <video ref={lecteur} class={enLecture ? "pub-lecture" : ""} src={video} muted loop autoplay playsInline disablePictureInPicture onPlaying={() => setEnLecture(true)} />}
  </>;
  return (
    <div class="pub-boite" ref={boite}>
      {pub && bande}
      {!pub ? <>
        {revoir && <div class="pub-revoir"><button type="button" onClick={revoir}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>Revoir la vidéo</button></div>}
        {children}
      </> : (
        <div class={`pub-video${depart ? " pub-depart" : ""}`} style={{ paddingTop: `${100 / pub.ratio}%` }}>
          {pub.lien
            ? <a href={pub.lien} aria-label="Publicité : en savoir plus" {...(externe ? { target: "_blank", rel: "noopener" } : {})} onClick={() => partir(true)}>{images}</a>
            : <div onClick={() => { if (depart) return; if (pub.message) montrerSurprise(pub.message, pub.pluie ?? "neige"); partir(!!pub.message); }}>{images}</div>}
          <button type="button" class="pub-fermer" onClick={() => partir(false)} aria-label="Fermer la vidéo"><span><Icon name="close" size={18} /></span></button>
        </div>
      )}
    </div>
  );
}
