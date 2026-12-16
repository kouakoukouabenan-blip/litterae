import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { read, write } from "../lib/storage";
import { noter } from "../lib/stats";

/**
 * Vu une fois par appareil. Le nom porte une version : changer le guide demande de le remontrer à tout le monde,
 * y compris aux élèves qui ont déjà utilisé « J'ai un devoir » (décembre 2026 : « ce n'est pas une IA »).
 */
export const GUIDE_DEVOIR_VU = "devoir-guide-ia-vu-1";

export function guideDevoirAVoir() {
  return !read<boolean>(GUIDE_DEVOIR_VU, false);
}

/** Les trois écrans du guide : ce n'est pas une IA, colle seulement le sujet, l'appli peut se tromper. */
const ECRANS = [
  {
    icone: "info",
    titre: "Ce n'est pas une IA",
    texte: <>« J'ai un devoir » ne discute pas avec toi et n'écrit pas ta copie. Il lit ton sujet et cherche des pistes dans une base préparée par un professeur : fonctions de la littérature, arguments, œuvres.</>
  },
  {
    icone: "content_paste",
    titre: "Colle seulement ton sujet",
    texte: <>Pas de question, pas de « fais-moi le plan » : juste la citation et la consigne, comme sur ta feuille.</>,
    exemples: true
  },
  {
    icone: "lightbulb",
    titre: "Il peut se tromper",
    texte: <>L'appli peut mal lire un sujet. Ce sont des pistes à vérifier avec ton cours et ton professeur. C'est toi qui réfléchis et qui rédiges.</>
  }
] as const;

/** Guide en trois écrans, montré à la première ouverture de « J'ai un devoir », puis sur demande (« Comment ça marche ? »). */
export function GuideDevoir({ ouvert, fermer }: { ouvert: boolean; fermer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [etape, setEtape] = useState(0);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) {
      setEtape(0);
      if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    } else if (!ouvert && d.open) {
      if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
    }
  }, [ouvert]);
  function compris() {
    if (guideDevoirAVoir()) noter({ t: "progres", ref: "devoir-guide-vu" });
    write(GUIDE_DEVOIR_VU, true);
    fermer();
  }
  const e = ECRANS[etape];
  const dernier = etape === ECRANS.length - 1;
  return (
    // Échap ou toucher à côté : le guide est fermé, mais il reviendra tant que l'élève n'a pas touché « J'ai compris ».
    <dialog ref={ref} class="sheet guide-devoir" aria-labelledby="guide-devoir-titre" onCancel={ev => { ev.preventDefault(); fermer(); }}
      onClick={ev => ev.target === ref.current && fermer()}>
      <div class="sheet-body">
        <span class="guide-devoir-icone"><Icon name={e.icone} size={28} /></span>
        <p class="guide-devoir-etape">{etape + 1} sur {ECRANS.length}</p>
        <h2 id="guide-devoir-titre" class="section-title">{e.titre}</h2>
        <p>{e.texte}</p>
        {"exemples" in e && (
          <div class="guide-devoir-exemples">
            <div class="guide-devoir-exemple guide-devoir-bon">
              <span class="guide-devoir-verdict"><Icon name="check" size={18} />À coller</span>
              <p>« La littérature doit être une arme au service du peuple. » Expliquez et discutez.</p>
            </div>
            <div class="guide-devoir-exemple guide-devoir-mauvais">
              <span class="guide-devoir-verdict"><Icon name="close" size={18} />À éviter</span>
              <p>Bonjour, aide-moi à faire le plan de ce sujet stp…</p>
            </div>
          </div>
        )}
        <div class="guide-devoir-points" aria-hidden="true">{ECRANS.map((_, i) => <i key={i} class={i === etape ? "actif" : ""} />)}</div>
      </div>
      <div class="sheet-foot">
        {etape > 0 ? <button type="button" class="btn btn-secondary" onClick={() => setEtape(etape - 1)}>Retour</button> : <span />}
        {dernier
          ? <button type="button" class="btn btn-primary" autoFocus onClick={compris}>J'ai compris</button>
          : <button type="button" class="btn btn-primary" autoFocus onClick={() => setEtape(etape + 1)}>Suivant</button>}
      </div>
    </dialog>
  );
}
