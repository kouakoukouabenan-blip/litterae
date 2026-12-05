import { licence } from "./licence";
import { jourLocal } from "./progres";
import { read, write } from "./storage";
import { PAYE, PRICE } from "./access";

/**
 * Relance discrète de l'élève qui a touché « Acheter » sans aller au bout.
 * Tout reste sur le téléphone : le jour du premier toucher et le nombre de relances déjà vues.
 * Deux relances au plus : le lendemain, puis 3 jours après (petite fenêtre dans l'appli et, si l'élève
 * a activé les notifications, la notification du jour). Plus rien dès qu'une clé est entrée.
 */
const TOUCHE = "achat-touche";
const VUES = "relance-vues";
const VUE_LE = "relance-vue-le";
const DERNIER_TOUCHER = "achat-dernier-toucher";
/** L'élève revient sans doute de Chariow : départ vers le paiement il y a moins de 3 heures, ou page précédente chez Chariow. */
export const retourDePaiement = () =>
  /chariow/i.test(document.referrer) || Date.now() - read<number>(DERNIER_TOUCHER, 0) < 3 * 3600e3;
const JOUR = 864e5;
/** Jours après le toucher où part chaque relance. */
export const JOURS_RELANCE = [1, 3] as const;
/** Un nouveau toucher longtemps après la fin des relances recommence le cycle. */
const RECOMMENCER = 21;

export type EtapeRelance = 1 | 2;

const jourDe = (t: number) => Date.parse(`${jourLocal(t)}T12:00:00`);
const ecart = (de: number, a: number) => Math.round((jourDe(a) - jourDe(de)) / JOUR);

/** À chaque toucher d'un lien d'achat. */
export function noterToucherAchat(maintenant = Date.now()) {
  // Dernier départ vers Chariow : au retour sur la page de la clé, on rappelle que la clé arrive par e-mail.
  write(DERNIER_TOUCHER, maintenant);
  if (licence()) return;
  const touche = read<number>(TOUCHE, 0);
  const vues = read<number>(VUES, 0);
  if (touche && !(vues >= JOURS_RELANCE.length && ecart(touche, maintenant) >= RECOMMENCER)) return;
  write(TOUCHE, maintenant);
  write(VUES, 0);
}

/** Relance à montrer maintenant dans l'appli, s'il y en a une. */
export function relanceDue(maintenant = Date.now()): EtapeRelance | null {
  if (licence()) return null;
  const touche = read<number>(TOUCHE, 0);
  const vues = read<number>(VUES, 0);
  if (!touche || vues >= JOURS_RELANCE.length) return null;
  if (ecart(touche, maintenant) < JOURS_RELANCE[vues]) return null;
  // La 2e jamais le même jour que la 1re : au moins 2 jours entre les deux.
  if (vues === 1 && ecart(read<number>(VUE_LE, 0), maintenant) < JOURS_RELANCE[1] - JOURS_RELANCE[0]) return null;
  return (vues + 1) as EtapeRelance;
}

export function relanceVue(etape: EtapeRelance) {
  write(VUES, Math.max(read<number>(VUES, 0), etape));
  write(VUE_LE, Date.now());
}

/** Texte de la notification prévue au moment `t`, si une relance tombe ce jour-là. */
export function notifRelance(t: number): { titre: string; texte: string; lien: string; type: string } | null {
  if (licence()) return null;
  const touche = read<number>(TOUCHE, 0);
  const vues = read<number>(VUES, 0);
  if (!touche) return null;
  const n = ecart(touche, t);
  if (n === JOURS_RELANCE[0] && vues < 1)
    return { titre: "Ton paiement n'est pas allé au bout ?", texte: "Si quelque chose a bloqué, on t'explique comment payer en 1 minute.", lien: "#/accueil", type: "relance" };
  if (n === JOURS_RELANCE[1] && vues < 2)
    return { titre: "Tout Litterae t'attend", texte: `L'accès complet : ${PRICE}, ${PAYE}, avec Wave ou Mobile Money.`, lien: "#/accueil", type: "relance" };
  return null;
}
