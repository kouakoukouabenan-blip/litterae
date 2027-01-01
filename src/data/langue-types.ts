import type { BlocCC } from "./cc-types";
import type { QuestionQuiz } from "./types";

// Cours de langue (connecteurs, énonciation, versification…), communs à toutes les méthodes et toutes les classes.
// Le texte des leçons et les quiz sont du contenu payant (servi avec la clé) ; 10 leçons au choix sont gratuites.
export interface PartieLangue { id: string; titre: string }
export interface LeconLangue { id: string; partie: string; titre: string; duree: string; blocs: BlocCC[]; quiz?: number }
export interface DonneesLangue { parties: PartieLangue[]; lecons: LeconLangue[]; quiz: Record<string, QuestionQuiz[]> }
