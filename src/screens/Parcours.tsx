import { useRef, useState } from "preact/hooks";
import { Page } from "../components/Page";
import { Icon } from "../components/Icon";
import { Texte } from "../components/Texte";
import { Segments } from "../components/SujetsOnglets";
import { CarteClasse, FeuilleClasse, useClasse } from "../components/Classe";
import { FeuilleDate, useOuvrirActivite } from "../components/Parcours";
import { classe, nomClasse, plusTard } from "../lib/classe";
import { METHODES } from "../lib/methodes";
import { compteur, ligneExamen, parcours, phases, progresMethodes, type Parcours, type SemaineVue } from "../lib/parcours";
import { plural } from "../lib/text";
import { MesProgres } from "./Progres";

/** Mon parcours : le compte à rebours, puis la semaine, le chemin jusqu'au bac et les progrès. */
export function ParcoursScreen({ params }: { params: URLSearchParams }) {
  useClasse();
  const [, redessiner] = useState(0);
  const feuilleClasse = useRef<HTMLDialogElement>(null), feuilleDate = useRef<HTMLDialogElement>(null);
  const c = classe();
  const p = parcours();
  // Sans classe, seuls les progrès ont un sens.
  const vue = !p ? "progres" : ["chemin", "progres"].includes(params.get("vue") ?? "") ? params.get("vue")! : "semaine";

  return (
    <Page title="Mon parcours" back="#/accueil" actions={
      <button type="button" class="parcours-classe" onClick={() => feuilleClasse.current?.showModal()} aria-label={`Ma classe : ${c ? nomClasse(c) || "Autre" : "à choisir"}. Changer`}>{c ? nomClasse(c) || "Autre" : "Ma classe"}</button>
    }>
      <h1 class="sr-only">Mon parcours</h1>
      {p ? <EnTete p={p} onDate={() => feuilleDate.current?.showModal()} /> : <CarteClasse />}
      {p && <Segments groupe="parcours" label="Mon parcours" items={[
        { label: "Ma semaine", href: "#/progres", actif: vue === "semaine" },
        { label: "Le chemin", href: "#/progres?vue=chemin", actif: vue === "chemin" },
        { label: "Mes progrès", href: "#/progres?vue=progres", actif: vue === "progres" }
      ]} />}
      {p && vue === "semaine" && <MaSemaine p={p} />}
      {p && vue === "chemin" && <LeChemin p={p} />}
      {vue === "progres" && <><Methodes /><MesProgres /></>}
      <FeuilleClasse dialogue={feuilleClasse} />
      {p?.cal.dateModifiable && <FeuilleDate key={`${c}${p.cal.examen}`} dialogue={feuilleDate} cal={p.cal} onChange={() => redessiner(n => n + 1)} />}
    </Page>
  );
}

function EnTete({ p, onDate }: { p: Parcours; onDate: () => void }) {
  const { cal, grille } = p;
  return (
    <section class="parcours-tete" aria-label="Où j'en suis">
      <div class="parcours-tete-haut">
        <div><p class="parcours-compte">{compteur(cal).grand}</p><p class="parcours-examen">{ligneExamen(cal)}</p></div>
        {cal.dateModifiable && <button type="button" class="parcours-modifier" onClick={onDate}>{cal.examen ? "Modifier" : "Ajouter"}</button>}
      </div>
      {/* Une colonne par semaine, un carré par activité faite. */}
      <div class="parcours-grille" aria-hidden="true">
        {grille.map((n, i) => (
          <span key={i} class={i === cal.rang ? "courante" : n < 0 ? "" : "passee"}>
            {[2, 1, 0].map(k => <i key={k} class={n > k ? "fait" : ""} />)}
          </span>
        ))}
      </div>
      <p class="parcours-tete-bas"><span>Semaine {cal.rang + 1} sur {cal.total}</span><span>{plural(p.totalFait, "activité faite", "activités faites")}</span></p>
    </section>
  );
}

function Activites({ s }: { s: SemaineVue }) {
  const ouvrir = useOuvrirActivite();
  return (
    <ul class="parcours-activites">
      {s.taches.map(t => (
        <li key={t.cle}>
          <a href={t.lien} class={t.faite ? "fait" : ""} onClick={() => ouvrir(t)}>
            <span class="parcours-rond" aria-hidden="true">{t.faite && <Icon name="check" size={18} />}</span>
            <span class="parcours-activite">
              <span class="meta">{t.genre}</span>
              <span class="parcours-activite-titre"><Texte text={t.titre} /></span>
              <span class="meta">{t.faite ? "Fait" : t.verrou ? "Avec la clé d'accès" : t.detail}</span>
            </span>
            <Icon name={t.verrou && !t.faite ? "lock" : "chevron_right"} size={20} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function MaSemaine({ p }: { p: Parcours }) {
  const { semaine, retard } = p;
  const finie = semaine.faites === semaine.taches.length;
  const reste = retard.reduce((n, s) => n + s.taches.length, 0);
  return (
    <>
      <h2 class="section-title parcours-titre">{finie ? "Semaine terminée" : p.theme}</h2>
      <p class="parcours-sous">{finie ? "Bravo. La suite arrive lundi." : `${plural(semaine.taches.length, "activité")}, quand tu veux avant dimanche soir.`}</p>
      <Activites s={semaine} />
      {reste > 0 && (
        <details class="parcours-retard">
          <summary>{reste > 1 ? `Il te reste ${reste} activités des semaines passées` : "Il te reste 1 activité d'une semaine passée"}</summary>
          {retard.map(s => <section key={s.lundi}><h3>Semaine {s.rang + 1}</h3><Activites s={s} /></section>)}
        </details>
      )}
    </>
  );
}

function LeChemin({ p }: { p: Parcours }) {
  const { cal } = p;
  const quoi = cal.classe === "terminale" ? "bac" : "examen";
  return (
    <>
      <h2 class="section-title parcours-titre">{cal.examen ? `Jusqu'à ton ${quoi}` : cal.fin}</h2>
      <p class="parcours-sous">{cal.classe === "autre" ? "Les trois méthodes, l'une après l'autre." : `Dans l'ordre où on travaille en ${nomClasse(cal.classe)}.`}</p>
      <ol class="parcours-chemin">
        {phases(cal).map(x => (
          <li key={x.du} class={x.ici ? "ici" : x.passee ? "passee" : ""} aria-current={x.ici ? "step" : undefined}>
            <span class="meta">Du {x.du} au {x.au}</span>
            <strong>{x.nom}</strong>
            <span class="parcours-chemin-texte">{x.texte}</span>
            {x.ici && <span class="parcours-ici">Tu es ici</span>}
          </li>
        ))}
        {cal.examen && <li class="arrivee"><strong>{ligneExamen(cal)}</strong></li>}
      </ol>
    </>
  );
}

/** Les étapes réussies dans chaque formation. */
function Methodes() {
  return (
    <section class="progres-section">
      <h2 class="section-title parcours-titre">Ce que tu sais faire</h2>
      <p class="parcours-sous">Les étapes réussies dans chaque formation.</p>
      <ul class="parcours-methodes">
        {progresMethodes().map(m => {
          const tard = !m.faites.length ? plusTard(METHODES.find(x => x.id === m.id)!) : null;
          return (
            <li key={m.id}>
              <span class="parcours-methode-haut"><strong>{m.nom}</strong><span class="meta">{m.faites.length} sur {m.etapes.length}</span></span>
              <span class="parcours-cases" aria-hidden="true">{m.etapes.map(e => <i key={e.id} class={m.faites.includes(e.id) ? "fait" : ""} />)}</span>
              {tard ? <span class="meta">{tard}</span> : m.suivante ? <a class="parcours-suivante" href={m.suivante.lien}>Prochaine étape : {m.suivante.titre}</a> : <span class="meta">Formation terminée</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
