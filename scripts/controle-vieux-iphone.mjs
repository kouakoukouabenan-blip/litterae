// Les iPhone d'avant iOS 16.4 (Safari 16.3 et plus vieux) refusent les regex « regard en arrière » (?<= et (?<! :
// une seule suffit à laisser l'appli entière blanche. Ce contrôle arrête la construction s'il en trouve une.
import { readdirSync, readFileSync } from "node:fs";
const dossier = new URL("../dist/assets/", import.meta.url);
const fautifs = readdirSync(dossier).filter(f => f.endsWith(".js")).flatMap(f => {
  const texte = readFileSync(new URL(f, dossier), "utf8");
  return [...texte.matchAll(/\(\?<[=!]/g)].map(m => `${f} : …${texte.slice(Math.max(0, m.index - 60), m.index + 40)}…`);
});
if (fautifs.length) {
  console.error("Regex refusées par les vieux iPhone (remplacer (?<= / (?<! par une autre écriture) :\n" + fautifs.join("\n"));
  process.exit(1);
}
console.log("Vieux iPhone : aucune regex « regard en arrière » dans l'appli.");
