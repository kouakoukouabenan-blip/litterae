import { useState } from "preact/hooks";
import { Page } from "./Page";
import { PageHeader } from "./PageHeader";
import { Icon } from "./Icon";
import { SondeComposa } from "./TuileDevoirs";
import {
  codeLisible, lireCode, marquerNoteVue, moyenneSur20, noteLisible, quand,
  useCodesAffiches, useDevoirsComposa, useLimiteDevoirs, useNotesComposa,
} from "../lib/composa";

const dateCourte = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

/**
 * Écran « Devoirs » fait par Litterae : les devoirs à faire (avec leur code), un code à taper, puis les notes.
 * COMPOSA ne s'ouvre que pour composer ou lire une correction.
 */
export function DevoirsProf() {
  const rejoints = useDevoirsComposa();
  const affiches = useCodesAffiches();
  const notes = useNotesComposa();
  const { premium, restants, limite, peutOuvrir } = useLimiteDevoirs();
  const dejaLa = new Set(rejoints.map(d => d.id));
  const aRejoindre = affiches.filter(d => !dejaLa.has(d.id));
  const moyenne = moyenneSur20(notes);

  return (
    <Page title="Devoirs" back="#/accueil">
      <PageHeader title="Devoirs de ton professeur" compact>Compose ici et retrouve tes notes.</PageHeader>

      <h2 class="devoirs-section">À faire</h2>
      {rejoints.length + aRejoindre.length === 0 && <p class="small muted devoirs-vide">Aucun devoir ouvert pour l'instant. Ton professeur te donnera un code.</p>}
      {rejoints.map(d => {
        const ouvert = d.etat !== "a_venir";
        return (
          <a key={d.id} class={`devoir-carte${ouvert ? " devoir-carte-ouvert" : ""}`} href={`#/composa?salle=${d.id}`}>
            <span class="devoir-ligne-texte">
              <span class="devoir-ligne-sur">{d.etat === "a_terminer" ? "À terminer" : ouvert ? "En cours" : "Programmé"} · {quand(d)}</span>
              <span class="devoir-ligne-titre">{d.titre}</span>
            </span>
            <span class="devoir-ligne-action">{ouvert ? "Composer" : "Voir"}</span>
          </a>
        );
      })}
      {aRejoindre.map(d => {
        const ouvert = Date.parse(d.ouverture_at) <= Date.now();
        const libre = peutOuvrir(d.id);
        return (
          <a key={d.id} class={`devoir-carte${ouvert ? " devoir-carte-ouvert" : ""}`} href={`#/composa?code=${d.code}`}
            aria-label={`${d.titre}, code ${codeLisible(d.code)}, entrer dans le devoir`}>
            <span class="devoir-ligne-texte">
              <span class="devoir-ligne-sur">{ouvert ? "En cours" : "Programmé"} · {quand(d)}</span>
              <span class="devoir-ligne-titre">{d.titre}</span>
            </span>
            {libre
              ? <span class="devoir-ligne-code"><span class="devoir-ligne-code-mot">Code</span>{codeLisible(d.code)}</span>
              : <span class="devoir-ligne-action"><Icon name="lock" size={16} />Débloquer</span>}
          </a>
        );
      })}
      <EntrerCode />
      {!premium && limite > 0 && (
        <p class="small muted devoirs-reste">{restants > 0
          ? `Sans clé : encore ${restants} devoir${restants > 1 ? "s" : ""} gratuit${restants > 1 ? "s" : ""}.`
          : "Tes devoirs gratuits sont faits. Les devoirs déjà commencés restent ouverts."}</p>
      )}

      <h2 class="devoirs-section">Mes notes</h2>
      {notes.length === 0
        ? <p class="small muted devoirs-vide">Tes notes arriveront ici dès que ton professeur les publie.</p>
        : <>
          {moyenne !== null && (
            <p class="devoirs-moyenne"><strong>Moyenne : {moyenne.toLocaleString("fr-FR")}/20</strong><span class="muted"> · {notes.length} devoirs corrigés</span></p>
          )}
          {notes.map(n => (
            <a key={n.id} class="devoir-carte devoir-carte-note" href={`#/composa?salle=${n.id}&vue=resultat`} onClick={() => marquerNoteVue(n.id)}>
              <span class="devoir-ligne-texte">
                <span class="devoir-ligne-titre">{n.titre}</span>
                <span class="small muted">Corrigé le {dateCourte(n.publiee_at)} · voir la correction</span>
              </span>
              <span class={`devoir-note${n.sur > 0 && n.note / n.sur >= 0.5 ? " devoir-note-bonne" : ""}`}>{noteLisible(n)}</span>
            </a>
          ))}
        </>}

      <a class="devoirs-tout" href="#/composa?vue=tout">Tous mes devoirs<Icon name="chevron_right" size={18} /></a>
      <SondeComposa toujours />
    </Page>
  );
}

/** Code donné par le professeur, tapé à la main (« YDU-SMA » ou « ydusma »). */
function EntrerCode() {
  const [saisie, setSaisie] = useState("");
  const [erreur, setErreur] = useState(false);
  return (
    <form class="devoirs-code" onSubmit={e => {
      e.preventDefault();
      const code = lireCode(saisie);
      if (!code) { setErreur(true); return; }
      location.hash = `#/composa?code=${code}`;
    }}>
      <label class="devoirs-code-champ">
        <span class="sr-only">Code du devoir</span>
        <input value={saisie} placeholder="J'ai un code, ex. K7M-4QX" autocapitalize="characters" autocomplete="off" spellcheck={false} maxLength={9}
          aria-invalid={erreur} onInput={e => { setSaisie((e.target as HTMLInputElement).value); setErreur(false); }} />
      </label>
      <button type="submit" class="btn btn-primary">Entrer</button>
      {erreur && <p class="small devoirs-code-erreur" role="alert">Un code a 6 caractères, par exemple YDU-SMA.</p>}
    </form>
  );
}
