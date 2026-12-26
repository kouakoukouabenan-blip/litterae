// Outil de lecture des photos (« Mon propre sujet ») : copié dans public/lecture/ avant chaque construction.
// Il n'est jamais installé d'avance sur le téléphone : l'appli le télécharge (environ 2 Mo) quand l'élève prend sa première photo.
import { copyFileSync, mkdirSync } from "node:fs";
const racine = new URL("../", import.meta.url), cible = new URL("public/lecture/", racine);
mkdirSync(cible, { recursive: true });
const copier = (de, nom) => copyFileSync(new URL(`node_modules/${de}`, racine), new URL(nom, cible));
copier("tesseract.js/dist/worker.min.js", "worker.min.js");
// Trois versions selon l'âge du téléphone ; une seule est téléchargée.
for (const v of ["", "-simd", "-relaxedsimd"]) copier(`tesseract.js-core/tesseract-core${v}-lstm.wasm.js`, `tesseract-core${v}-lstm.wasm.js`);
copier("@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz", "fra.traineddata.gz");
