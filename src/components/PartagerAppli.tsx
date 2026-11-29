import { useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";
import { copyText } from "./Toast";
import { NB_DETAILLEES } from "../lib/data";
import { noter } from "../lib/stats";
import { METHODES } from "../lib/methodes";

/** L'adresse donnée à l'ami : toujours celle du vrai site, même depuis le site d'essai ou l'ancienne adresse. */
const ADRESSE = "https://litterae.app";

type Appareil = "android" | "iphone" | "ordinateur" | "inconnu";

const APPAREILS: { id: Appareil; nom: string; detail: string; icone: "smartphone" | "computer" | "info" }[] = [
  { id: "android", nom: "Android", detail: "Samsung, Tecno, Itel, Infinix, Xiaomi…", icone: "smartphone" },
  { id: "iphone", nom: "iPhone", detail: "Installation par Safari", icone: "smartphone" },
  { id: "ordinateur", nom: "Ordinateur", detail: "Rien à installer", icone: "computer" },
  { id: "inconnu", nom: "Je ne sais pas", detail: "Le message explique pour chaque appareil", icone: "info" }
];

/** « la dissertation littéraire, le commentaire composé et le résumé de texte » : les méthodes ouvertes dans l'appli. */
function methodesEnClair() {
  const noms = METHODES.filter(m => m.prete).map(m => (m.id === "resume" ? "le résumé de texte" : `la ${m.nom.toLowerCase()}`).replace(/^la commentaire/, "le commentaire"));
  return noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}` : noms[0];
}

/** Le message, écrit comme un élève l'écrirait à un camarade : ce qu'est Litterae, puis comment l'avoir sur son appareil. */
export function messageAmi(appareil: Appareil) {
  const debut = [
    `Je te passe mon arme secrète en français : Litterae. Elle explique pas à pas ${methodesEnClair()}, avec des sujets corrigés et des exercices pour chacun.`,
    `Il y a aussi les résumés de ${NB_DETAILLEES} œuvres, pratiques pour trouver ses exemples. Une partie est gratuite.`
  ].join(" ");
  if (appareil === "inconnu") return [
    debut,
    `Pour l'avoir, ouvre ce lien : ${ADRESSE}`,
    "Sur Android : ouvre-le dans Chrome et touche « Installer l'application ».",
    "Sur iPhone : ouvre-le dans Safari, touche le bouton Partager (le carré avec une flèche vers le haut, parfois caché derrière « ••• »), puis « Sur l'écran d'accueil ».",
    "Sur ordinateur : rien à installer, garde simplement la page dans tes favoris."
  ].join("\n\n");
  if (appareil === "android") return [
    debut,
    "Pour l'avoir sur ton téléphone, une minute suffit (pas besoin du Play Store) :",
    `1. Ouvre ce lien dans Chrome : ${ADRESSE}\n2. Touche « Installer l'application » et accepte.\n3. Litterae arrive avec tes autres applis.`,
    "Si le lien s'ouvre dans WhatsApp, touche les 3 petits points en haut, puis « Ouvrir dans Chrome »."
  ].join("\n\n");
  if (appareil === "iphone") return [
    debut,
    "Sur iPhone, elle ne passe pas par l'App Store, mais par Safari :",
    `1. Ouvre ce lien dans Safari : ${ADRESSE}\n2. Touche le bouton Partager (le carré avec une flèche vers le haut). Sur les iPhone récents, il est caché derrière « ••• ».\n3. Choisis « Sur l'écran d'accueil », puis « Ajouter ».`,
    "L'icône apparaît sur ton écran, souvent sur la dernière page."
  ].join("\n\n");
  return [
    debut,
    `Sur ordinateur, rien à installer : ouvre ${ADRESSE} dans ton navigateur et garde la page dans tes favoris.`,
    "Et pour l'avoir aussi sur ton téléphone, c'est la même adresse : la page te propose de l'installer."
  ].join("\n\n");
}

/** Ligne « Partager l'application à un ami » de Mon espace : on choisit l'appareil de l'ami, puis on envoie le message. */
export function PartagerAppli() {
  const ref = useRef<HTMLDialogElement>(null);
  const [appareil, setAppareil] = useState<Appareil | null>(null);
  const ouvrir = () => {
    setAppareil(null);
    const d = ref.current;
    if (d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }
  };
  const fermer = () => { const d = ref.current; if (d) { if (typeof d.close === "function") d.close(); else d.removeAttribute("open"); } };
  const texte = appareil ? messageAmi(appareil) : "";
  const envoyer = async () => {
    if (!appareil) return;
    noter({ t: "partage", ref: `appli:${appareil}` });
    if (navigator.share) {
      try { await navigator.share({ text: texte }); fermer(); } catch { /* partage annulé */ }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank", "noopener");
    fermer();
  };
  const nom = APPAREILS.find(a => a.id === appareil)?.nom;

  return (
    <>
      <button type="button" class="row access-row" onClick={ouvrir}>
        <Icon name="share" size={20} />
        <span class="row-body">
          <span class="row-title">Partager l'application à un ami</span>
          <span class="meta">Un message qui lui explique comment l'installer</span>
        </span>
        <Icon name="chevron_right" />
      </button>
      <dialog ref={ref} class="sheet partage-appli" aria-labelledby="partage-appli-titre" onClick={e => e.target === ref.current && fermer()}>
        {!appareil ? (
          <>
            <div class="sheet-body">
              <h2 id="partage-appli-titre" class="section-title">Ton ami utilise quoi ?</h2>
              <p class="small muted">Le message lui expliquera comment installer Litterae.</p>
              <div class="partage-appli-choix" role="group" aria-label="Appareil de ton ami">
                {APPAREILS.map(a => (
                  <button key={a.id} type="button" class="row partage-appli-appareil" onClick={() => setAppareil(a.id)}>
                    <Icon name={a.icone} size={22} />
                    <span class="row-body">
                      <span class="row-title">{a.nom}</span>
                      <span class="meta">{a.detail}</span>
                    </span>
                    <Icon name="chevron_right" />
                  </button>
                ))}
              </div>
            </div>
            <div class="sheet-foot sheet-foot-single">
              <button type="button" class="btn btn-secondary" onClick={fermer}>Fermer</button>
            </div>
          </>
        ) : (
          <>
            <div class="sheet-body">
              <h2 id="partage-appli-titre" class="section-title">{appareil === "inconnu" ? "Pour un ami, tous appareils" : `Pour un ami sur ${nom === "Ordinateur" ? "ordinateur" : nom}`}</h2>
              <p class="small muted">Voici ce que ton ami va recevoir. <button type="button" class="link-btn" onClick={() => copyText(texte, "Message copié : colle-le où tu veux.")}>Copier le texte</button></p>
              <blockquote class="partage-appli-message">{texte}</blockquote>
            </div>
            <div class="sheet-foot">
              <button type="button" class="btn btn-secondary" onClick={() => setAppareil(null)}><Icon name="arrow_back" size={18} />Appareil</button>
              <button type="button" class="btn btn-primary" onClick={envoyer} autoFocus><Icon name="share" size={18} />Envoyer le message</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
