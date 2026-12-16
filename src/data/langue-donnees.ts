import type { DonneesLangue } from "./langue-types";
import apercu from "./langue-apercu.json";
import { licence } from "../lib/licence";

// Le texte des cours de langue arrive du serveur avec la clé (contenu payant), comme le résumé de texte.
// Sans clé, le site n'a que l'aperçu (titres), et l'élève ouvre 10 cours au choix, un à un.
export const LANGUE: DonneesLangue = licence()?.contenu.langue ?? (apercu as unknown as DonneesLangue);

/** Les cours de langue complets sont sur l'appareil (clé activée et contenu reçu). */
export const LANGUE_COMPLET = !!licence()?.contenu.langue;
