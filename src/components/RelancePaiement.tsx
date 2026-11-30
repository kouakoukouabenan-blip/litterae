import { useEffect, useState } from "preact/hooks";
import { useRoute } from "../lib/router";
import { ACHAT_URL, WHATSAPP } from "../lib/site";
import { PAYE, PRICE } from "../lib/access";
import { noter } from "../lib/stats";
import { relanceDue, relanceVue, type EtapeRelance } from "../lib/relance";
import { occupe } from "./DecouverteMethodes";
import { ouvrirCommentPayer } from "./CommentPayer";

const AIDE = "Bonjour, j'ai voulu acheter l'accès complet à Litterae mais je n'ai pas pu terminer le paiement. Pouvez-vous m'aider ?";

/**
 * Petite bulle sur l'accueil, dans le style du repère des méthodes, pour l'élève qui a touché « Acheter »
 * sans aller au bout : le lendemain (aide pour payer), puis 3 jours après (rappel du prix). Rien n'est assombri.
 */
export function RelancePaiement() {
  const { path } = useRoute();
  const section = path[0] ?? "accueil";
  const [etape, setEtape] = useState<EtapeRelance | null>(null);

  // Attend un écran libre sur l'accueil (jusqu'à 40 secondes), comme le repère des méthodes.
  useEffect(() => {
    if (section !== "accueil" || etape || !ACHAT_URL || !relanceDue()) return;
    let essais = 0;
    const t = setInterval(() => {
      if (++essais > 50) return clearInterval(t);
      if (occupe() || document.visibilityState !== "visible") return;
      const e = relanceDue();
      clearInterval(t);
      if (!e) return;
      relanceVue(e);
      noter({ t: "progres", ref: `relance-vue:${e}` });
      setEtape(e);
    }, 800);
    return () => clearInterval(t);
  }, [section]);

  // Quitter l'accueil range la bulle.
  useEffect(() => { if (etape && section !== "accueil") setEtape(null); }, [section]);

  if (!etape) return null;
  const fermer = (choix: string) => { noter({ t: "progres", ref: `relance-${choix}:${etape}` }); setEtape(null); };
  return (
    <div class="relance-paiement" role="dialog" aria-labelledby="relance-titre">
      {etape === 1 ? <>
        <p><strong id="relance-titre">Ton paiement n'est pas allé au bout ?</strong>Ça arrive. Regarde comment payer en 1 minute, ou écris-nous : on t'aide.</p>
        <div class="relance-actions">
          <button type="button" class="relance-principal" onClick={() => { fermer("aide"); ouvrirCommentPayer(); }}>Voir comment payer</button>
          {WHATSAPP && <a class="relance-lien" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(AIDE)}`} target="_blank" rel="noopener" onClick={() => fermer("whatsapp")}>Écrire sur WhatsApp</a>}
          <button type="button" class="relance-lien" onClick={() => fermer("plustard")}>Plus tard</button>
        </div>
      </> : <>
        <p><strong id="relance-titre">Tout Litterae t'attend</strong>L'accès complet : {PRICE}, {PAYE}, avec Wave ou Mobile Money. Tu peux aussi demander à tes parents.</p>
        <div class="relance-actions">
          <a class="relance-principal" href={ACHAT_URL} target="_blank" rel="noopener" onClick={() => fermer("continuer")}>Continuer, {PRICE}</a>
          <button type="button" class="relance-lien" onClick={() => fermer("plustard")}>Plus tard</button>
        </div>
      </>}
    </div>
  );
}
