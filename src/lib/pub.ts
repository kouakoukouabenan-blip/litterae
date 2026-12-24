import { useEffect, useState } from "preact/hooks";
import { SERVEUR_URL } from "./site";
import { noter } from "./stats";
import { read, useStored, write } from "./storage";

/** Pub vidéo de l'accueil, réglée dans le tableau de bord (Annonces › Pub vidéo). Le numéro change avec la vidéo. */
export interface Pub { id: string; /** Vide : toucher la vidéo la ferme, rien ne s'ouvre. */ lien: string; /** Largeur divisée par hauteur, entre 2 et 4. */ ratio: number; /** Surprise au toucher d'une vidéo sans lien. */ message?: string; pluie?: "neige" | "confettis" }

const RESERVE = "litterae-pub";
/** Vidéo touchée ou fermée par l'élève : elle ne revient pas, jusqu'à la prochaine. */
const FERMEE = "pub-fermee";
/** Vidéo déjà gardée sur ce téléphone : la bannière s'affiche tout de suite à l'ouverture. */
const PRETE = "pub-prete";

/** Fichier gardé sur le téléphone : téléchargé une seule fois, puis lu même sans connexion. */
async function fichier(url: string): Promise<string> {
  const c = "caches" in window ? await caches.open(RESERVE).catch(() => null) : null;
  let r = await c?.match(url);
  if (!r) {
    r = await fetch(url);
    if (!r.ok) throw new Error("pub");
    // Attendu : si le téléphone est plein, la vidéo se lit quand même cette fois-ci.
    await c?.put(url, r.clone()).catch(() => {});
  }
  return URL.createObjectURL(await r.blob());
}
const memoire = new Map<string, Promise<string>>();
function garder(url: string) {
  let p = memoire.get(url);
  if (!p) {
    p = fichier(url);
    memoire.set(url, p);
    p.catch(() => memoire.delete(url));
  }
  return p;
}

/** Économiseur de données, connexion très lente ou animations réduites : l'image seule, sans télécharger la vidéo. */
function imageSeule() {
  const c = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c?.saveData || /2g/.test(c?.effectiveType ?? "") || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const adresses = (p: Pub) => ({ affiche: `${SERVEUR_URL}/pub/affiche?id=${p.id}`, video: `${SERVEUR_URL}/pub/video?id=${p.id}` });

/** La pub à montrer (null : aucune, déjà fermée, ou pas encore téléchargée) et ses fichiers. */
export function usePub() {
  const [recue] = useStored<Pub | null>("pub", null);
  const [fermee, setFermee] = useState(() => read(FERMEE, ""));
  const pub = recue && recue.id !== fermee && /^(https:\/\/|#\/|$)/.test(recue.lien ?? "") ? recue : null;
  const id = pub?.id;
  const [fichiers, setFichiers] = useState<{ id?: string; affiche?: string; video?: string }>(() => ({ id: read(PRETE, "") }));

  useEffect(() => {
    if (!pub) return;
    let parti = false;
    const { affiche, video } = adresses(pub);
    const poser = (f: { affiche?: string; video?: string }) => { if (!parti) setFichiers(x => ({ ...(x.id === pub.id ? x : {}), ...f, id: pub.id })); };
    garder(affiche).then(url => {
      poser({ affiche: url });
      if (read(PRETE, "") !== pub.id) {
        write(PRETE, pub.id);
        // Les fichiers de l'ancienne pub sont effacés du téléphone.
        if ("caches" in window) caches.open(RESERVE).then(async c => { for (const r of await c.keys()) if (!r.url.endsWith(`id=${pub.id}`)) c.delete(r); }).catch(() => {});
      }
      if (!imageSeule()) return garder(video).then(url => poser({ video: url }));
    }).catch(() => {});
    return () => { parti = true; };
  }, [id]);

  const montree = pub && fichiers.id === pub.id ? pub : null;
  useEffect(() => {
    if (!montree || read("pub-vue", "") === montree.id) return;
    write("pub-vue", montree.id);
    noter({ t: "vue", ref: `pub-${montree.id}` });
  }, [montree?.id]);

  return {
    pub: montree,
    affiche: fichiers.affiche,
    video: fichiers.video,
    /** Retenu tout de suite sur le téléphone ; l'écran change après le fondu. */
    fermer(parLien: boolean, fondu: number) {
      if (!pub) return;
      write(FERMEE, pub.id);
      if (parLien) noter({ t: "clic", ref: `pub-${pub.id}` });
      setTimeout(() => setFermee(pub.id), fondu);
    }
  };
}
