import { useRef, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { PageHeader } from "../components/PageHeader";
import { Icon } from "../components/Icon";
import { accesTermine, activer, licence, retirer, telephonePlein } from "../lib/licence";
import { marquerAchat } from "../lib/chemins";
import { retourDePaiement } from "../lib/relance";
import { platform } from "../lib/install";
import { PAYE, PRICE, PRIX_AVANT, dateFin, joursAvant, DUREE } from "../lib/access";
import { ACHAT_URL, lienAide, WHATSAPP } from "../lib/site";
import { AchatLien } from "../components/Achat";
import { CommentPayerBouton } from "../components/CommentPayer";
import { BIENVENUE } from "../components/Bienvenue";
import { write } from "../lib/storage";
import { MesAppareils } from "../components/MesAppareils";
import { cleRecue, oublierCleRecue, recevoir, surAncienneAdresse } from "../lib/passage";

/** Code de passage (ancienne adresse, iPhone) collé dans la case de la clé : bien plus long qu'une clé. */
const estCodePassage = (t: string) => t.trim().length > 80 && /^[A-Za-z0-9_-]+$/.test(t.trim().replace(/^.*#passage=/, ""));

/** Saisie de la clé reçue par e-mail après l'achat, ou état de l'accès complet. */
export function AccesScreen({ params }: { params: URLSearchParams }) {
  const actuelle = licence();
  const termine = accesTermine();
  const fin = actuelle?.fin ?? null;
  const reste = fin ? joursAvant(fin) : null;
  // Lien reçu par e-mail (…#/acces?cle=ABCD-1234) : la clé est déjà remplie, il ne reste qu'à valider.
  const [cle, setCle] = useState(() => (params.get("cle") ?? "").trim().toUpperCase());
  const peutColler = typeof navigator.clipboard?.readText === "function";
  const coller = async () => {
    try {
      const t = (await navigator.clipboard.readText()).trim();
      if (t) { setCle(estCodePassage(t) ? t : t.toUpperCase()); setErreur(""); }
    } catch { /* l'élève peut toujours coller à la main */ }
  };
  const [etat, setEtat] = useState<"saisie" | "envoi" | "ok" | "progression">("saisie");
  const [erreur, setErreur] = useState("");
  // Clé déjà sur 2 appareils : l'élève peut en déconnecter un depuis ce téléphone.
  const [pleine, setPleine] = useState("");
  const [voirAppareils, setVoirAppareils] = useState(false);

  // Connexion lente : au bout de 30 secondes, l'élève peut relancer (même téléphone : aucune place de plus).
  const [lent, setLent] = useState(false);
  const envoi = useRef<{ ctrl?: AbortController; minuteur?: number }>({});
  const reessayer = () => { envoi.current.ctrl?.abort(); void valider(undefined, true); };

  async function valider(e?: Event, relance = false) {
    e?.preventDefault();
    if ((etat === "envoi" && !relance) || !cle.trim()) return;
    setEtat("envoi");
    setErreur("");
    setLent(false);
    clearTimeout(envoi.current.minuteur);
    const ctrl = typeof AbortController === "function" ? new AbortController() : undefined;
    envoi.current = { ctrl, minuteur: window.setTimeout(() => setLent(true), 30000) };
    // Code de passage : la progression est rangée ici, puis la clé qu'il contient est validée (même appareil).
    let aValider = cle;
    if (estCodePassage(cle)) {
      if (!recevoir(cle)) { setErreur("Ce code de passage est incomplet. Recopie-le en entier depuis l'ancienne appli."); setEtat("saisie"); return; }
      const recue = cleRecue();
      if (!recue) { setEtat("progression"); setTimeout(() => { location.hash = "#/accueil"; location.reload(); }, 3500); return; }
      aValider = recue;
    }
    // Clé arrivée au bout de son année : la réactiver est un renouvellement, pas un premier achat.
    const renouvellement = !!accesTermine();
    const err = await activer(aValider, ctrl?.signal);
    // Relancée par « Réessayer » : c'est le nouvel envoi qui répondra.
    if (err?.code === "annule" || envoi.current.ctrl !== ctrl) return;
    clearTimeout(envoi.current.minuteur);
    setLent(false);
    if (!err) oublierCleRecue();
    if (err) {
      setPleine(err.code === "limite" ? aValider : "");
      setErreur(err.code === "limite" ? "Ta clé est déjà utilisée sur 2 appareils, le maximum." : err.message);
      setEtat("saisie");
    } else {
      setEtat("ok");
      // Première activation sur cet appareil : un message résume tout ce qui vient de s'ouvrir.
      if (!actuelle) { write(BIENVENUE, true); marquerAchat(renouvellement); }
      // iPhone dans Safari : l'écran d'installation revient tout de suite (Safari peut effacer la clé, l'appli installée non).
      if (!actuelle && platform() === "ios") try { sessionStorage.removeItem("litterae.navigateur"); } catch { /* rien */ }
      // Recharge pour intégrer le contenu payant partout dans l'application.
      setTimeout(() => { location.hash = "#/accueil"; location.reload(); }, 1200);
    }
  }

  if (actuelle && etat !== "ok" && !params.get("nouvelle"))
    return (
      <Page title="Accès complet" back="#/accueil">
        <div class="reading">
          <PageHeader eyebrow="Accès complet" title="Ton accès est actif">
            Tout est ouvert sur cet appareil, même hors connexion.
          </PageHeader>
          <dl class="def">
            {actuelle.titulaire && <><dt>Au nom de</dt><dd>{actuelle.titulaire.nom}</dd></>}
            <dt>Clé</dt><dd class="mono">{actuelle.cle.replace(/.(?=.{4})/g, "•")}</dd>
            {fin ? <><dt>Valable jusqu'au</dt><dd>{dateFin(fin)}</dd></> : DUREE && <><dt>Durée</dt><dd>Sans limite</dd></>}
          </dl>
          {telephonePlein() && <NoticePlein />}
          {reste !== null && reste <= 30 && ACHAT_URL && (
            <section class="acces-renouveler">
              <p>{reste <= 1 ? "Ton accès se termine aujourd'hui." : `Ton accès se termine dans ${reste} jours.`} Renouvelle maintenant : les jours qui te restent s'ajoutent à ta nouvelle clé.</p>
              <AchatLien class="btn btn-primary align-start" label={`Renouveler, ${PRICE}`} />
              <p class="small muted">Ensuite, colle la nouvelle clé ici, sur ce téléphone.</p>
              <a class="btn btn-secondary align-start" href="#/acces?nouvelle=1">J'ai ma nouvelle clé</a>
            </section>
          )}
          <details class="repli acces-note" onToggle={e => setVoirAppareils((e.target as HTMLDetailsElement).open)}>
            <summary>Mes appareils</summary>
            <p>Ta clé marche sur 2 appareils. Garde l'e-mail qui la contient pour la saisir sur un nouveau téléphone. Attention : effacer les données du navigateur compte comme un nouvel appareil.</p>
            {voirAppareils && <MesAppareils cle={actuelle.cle} />}
          </details>
          <button type="button" class="btn btn-secondary" onClick={() => { if (confirm("Retirer l'accès complet de cet appareil ? Tu pourras le réactiver avec ta clé.")) { retirer(); location.reload(); } }}>
            Retirer de cet appareil
          </button>
        </div>
      </Page>
    );

  return (
    <Page title="Clé d'accès" back="#/accueil">
      <div class="reading">
        {termine && etat !== "ok" ? (
          <PageHeader eyebrow="Accès complet" title="Ton accès est terminé">
            Ton accès complet a pris fin le {dateFin(termine.fin)}. Tes travaux restent sur ton téléphone ; une nouvelle clé rouvre tout.
            {ACHAT_URL && <> <AchatLien label={`Renouveler, ${PRICE}`} /></>}
          </PageHeader>
        ) : (
          <PageHeader eyebrow="Accès complet" title={actuelle ? "Saisir ma nouvelle clé" : "Saisir ma clé d'accès"}>
            La clé reçue par e-mail après l'achat.
            {ACHAT_URL && !actuelle && <> Pas de clé ? <AchatLien label="Acheter une clé" /></>}
          </PageHeader>
        )}

        {retourDePaiement() && !actuelle && etat === "saisie" && !cle && (
          <div class="acces-retour-paiement" role="status">
            <p><strong>Tu viens de payer ?</strong> Ta clé arrive par e-mail dans quelques minutes, à l'adresse donnée sur Chariow. Regarde aussi dans <strong>Spam</strong> et <strong>Promotions</strong>, puis colle-la ci-dessous.</p>
            <a class="link-strong" href={lienAide("j'ai payé Litterae mais je n'ai pas reçu ma clé")} target="_blank" rel="noopener">Pas reçue au bout de 15 minutes ? {WHATSAPP ? "Écris-nous sur WhatsApp" : "Écris-nous"}</a>
          </div>
        )}

        {etat === "ok" ? (
          <p class="notice notice-success" role="status"><Icon name="check" size={20} />Clé validée. Ouverture de l'accès complet…</p>
        ) : etat === "progression" ? (
          // Code de passage d'une ancienne appli sans accès complet : seule la progression arrive, pas de clé.
          <p class="notice notice-success" role="status"><Icon name="check" size={20} />Ta progression est bien arrivée. L'ancienne appli n'avait pas de clé active : si tu as payé, saisis ta clé reçue par e-mail.</p>
        ) : (
          <form class="key-form" onSubmit={valider} noValidate>
            <label class="field-label" for="cle">Clé d'accès</label>
            <input id="cle" class="input mono" value={cle} autocomplete="off" autocapitalize="characters" spellcheck={false}
              placeholder="ABCD-1234-EFGH-5678" aria-invalid={!!erreur} aria-describedby={erreur ? "cle-erreur" : undefined}
              onInput={e => { setCle((e.target as HTMLInputElement).value); setErreur(""); setPleine(""); }} />
            {peutColler && !cle && <button type="button" class="btn btn-secondary align-start" onClick={coller}><Icon name="content_paste" size={20} />Coller ma clé</button>}
            {erreur && <p id="cle-erreur" class="field-error" role="alert"><Icon name="error" size={18} />{erreur}</p>}
            {pleine && <MesAppareils cle={pleine} nouvelAppareil onPlace={() => setTimeout(() => valider(), 800)} />}
            {erreur && !pleine && ACHAT_URL && <p class="small">Tu n'as pas de clé valide ? <AchatLien label={`Acheter une clé, ${PRICE}`} /></p>}
            {erreur && !pleine && <p class="small">Tu as payé et ta clé est refusée ? <a href={lienAide("ma clé Litterae est refusée")} target="_blank" rel="noopener">Écris-nous{WHATSAPP ? " sur WhatsApp" : ""}</a>, on règle ça.</p>}
            <button type="submit" class="btn btn-primary btn-block" disabled={!cle.trim() || etat === "envoi"}>
              {etat === "envoi" ? "Vérification…" : "Valider ma clé"}
            </button>
            {etat === "envoi" && (
              <div class="acces-attente" role="status" aria-live="polite">
                <div class="acces-attente-barre"><span /></div>
                <p class="small">{lent
                  ? "Ta connexion est lente. Tu peux attendre encore, ou réessayer : ça ne prend pas de place sur ta clé."
                  : "On prépare toutes tes fiches pour qu'elles marchent sans connexion. Ne ferme pas cette page."}</p>
                {lent && <button type="button" class="btn btn-secondary align-start" onClick={reessayer}>Réessayer</button>}
              </div>
            )}
          </form>
        )}

        {!surAncienneAdresse() && !actuelle && (
          <details class="repli acces-aide">
            <summary>J'ai un code de passage</summary>
            <p>Tu avais Litterae sur l'ancienne adresse (iPhone) ? Colle le code copié dans la case ci-dessus et valide : ta clé et ta progression reviennent, sans prendre de place sur ta clé.</p>
          </details>
        )}

        <details class="repli acces-aide">
          <summary>Je n'ai pas reçu ma clé</summary>
          <p>Elle arrive par e-mail quelques minutes après le paiement, à l'adresse donnée sur Chariow. Regarde aussi dans les dossiers <strong>Spam</strong> et <strong>Promotions</strong>.</p>
          <a class="btn btn-secondary align-start" href={lienAide("je n'ai pas reçu ma clé Litterae")} target="_blank" rel="noopener">
            {WHATSAPP ? "Nous écrire sur WhatsApp" : "Nous écrire par e-mail"}
          </a>
          <p>Pour toute autre question : page <a href="#/contact">Contact</a>.</p>
        </details>

        <section class="acces-achat">
          <h2 class="section-title">{termine || actuelle ? "Pas encore ta nouvelle clé ?" : "Pas encore de clé ?"}</h2>
          <p>{PRIX_AVANT && <><s class="prix-avant">{PRIX_AVANT}</s> </>}<strong>{PRICE}</strong>, {PAYE} par Mobile Money.</p>
          {ACHAT_URL ? (
            <>
              <AchatLien class="btn btn-primary align-start" label={termine || actuelle ? `Renouveler, ${PRICE}` : `Acheter une clé, ${PRICE}`} />
              <CommentPayerBouton />
            </>
          ) : (
            <p class="small muted">Le paiement ouvre très bientôt.</p>
          )}
        </section>
      </div>
    </Page>
  );
}

/** Téléphone presque plein : le contenu payant ne peut pas être gardé, il serait re-téléchargé à chaque ouverture. */
function NoticePlein() {
  return (
    <p class="notice notice-attention" role="status"><Icon name="error" size={20} />Ton téléphone est presque plein. Libère un peu de place (photos, vidéos WhatsApp) pour garder tes fiches sans connexion, sinon elles se re-téléchargent à chaque ouverture.</p>
  );
}
