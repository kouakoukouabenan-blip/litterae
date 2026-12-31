import type { RefObject } from "preact";
import { useState } from "preact/hooks";
import { Icon } from "./Icon";
import { Texte } from "./Texte";
import { useMethode } from "../lib/methodes";
import { compteur, choisirDateExamen, dateAnnoncee, iconeActivite, jourLong, plusJours, type Activite, type Calendrier, type Parcours } from "../lib/parcours";
import { jourLocal } from "../lib/progres";

/** Lien vers une activité : elle fait passer l'élève dans sa méthode, comme « Ta prochaine action ». */
export function useOuvrirActivite() {
  const [active, choisir] = useMethode();
  return (a: Activite) => { if (a.m && a.m !== active.id) choisir(a.m); };
}

/** Accueil : le compte à rebours, qui mène à « Mon parcours ». Seul, ou en tête de la carte verte. */
export function BandeParcours({ p, seule }: { p: Parcours; seule?: boolean }) {
  const { grand, suite } = compteur(p.cal);
  return (
    <a class={`parcours-bande${seule ? " est-seule" : ""}`} href="#/progres" aria-label={`Mon parcours : ${grand} ${suite}`}>
      <span class="parcours-bande-texte"><strong>{grand}</strong><span>{suite}</span></span>
      <Icon name="chevron_right" size={22} />
    </a>
  );
}

/** Pied de la carte verte : une barre par activité de la semaine. */
export function JaugeSemaine({ p }: { p: Parcours }) {
  const { taches, faites } = p.semaine;
  return (
    <div class="parcours-jauge">
      <span class="parcours-jauge-barres" aria-hidden="true">{taches.map((t, i) => <span key={t.cle} class={i < faites ? "fait" : ""} />)}</span>
      <span>{faites} sur {taches.length} cette semaine</span>
    </div>
  );
}

/** Accueil : la prochaine activité de la semaine. */
export function ActionParcours({ a }: { a: Activite }) {
  const ouvrir = useOuvrirActivite();
  return (
    <a class="prochaine" href={a.lien} onClick={() => ouvrir(a)}>
      <span class="prochaine-icone" aria-hidden="true"><Icon name={iconeActivite(a)} size={22} /></span>
      <span class="prochaine-texte">
        <span class="prochaine-etiquette">Ta prochaine action</span>
        <span class="prochaine-titre"><Texte text={a.titre} /></span>
        <span class="prochaine-detail">{a.genre}</span>
      </span>
      <Icon name="arrow_forward" size={22} />
    </a>
  );
}

/** Feuille pour mettre la date de l'examen. */
export function FeuilleDate({ dialogue, cal, onChange }: { dialogue: RefObject<HTMLDialogElement>; cal: Calendrier; onChange: () => void }) {
  const annoncee = dateAnnoncee(cal.classe);
  const [date, setDate] = useState(cal.examen ?? "");
  const demain = plusJours(jourLocal(), 1), limite = plusJours(jourLocal(), 400);
  const valable = date >= demain && date <= limite;
  const fermer = () => dialogue.current?.close();
  const garder = (d: string) => { choisirDateExamen(d); onChange(); fermer(); };
  return (
    <dialog ref={dialogue} class="sheet" aria-labelledby="date-examen-titre" onClick={e => { if (e.target === dialogue.current) fermer(); }}>
      <div class="sheet-body">
        <h2 id="date-examen-titre" class="section-title">{cal.classe === "terminale" ? "La date de ton bac" : "La date de ton examen"}</h2>
        {annoncee && <p class="parcours-date-aide">En Côte d'Ivoire, les écrits du bac commencent le {jourLong(annoncee)} {annoncee.slice(0, 4)}. Dans un autre pays, mets ta date.</p>}
        <label class="parcours-date">
          <span>Premier jour des écrits</span>
          <input type="date" value={date} min={demain} max={limite} onInput={e => setDate((e.target as HTMLInputElement).value)} />
        </label>
        {date && !valable && <p class="parcours-date-erreur" role="alert">Choisis une date à venir, dans l'année.</p>}
        {annoncee && cal.examen !== annoncee && <button type="button" class="link-btn" onClick={() => { setDate(annoncee); garder(""); }}>Revenir au {jourLong(annoncee)}</button>}
      </div>
      <div class="sheet-foot">
        <button type="button" class="btn btn-secondary" onClick={fermer}>Annuler</button>
        <button type="button" class="btn btn-primary" disabled={!valable} onClick={() => garder(date === annoncee ? "" : date)}>C'est bon</button>
      </div>
    </dialog>
  );
}
