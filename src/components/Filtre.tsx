import { useEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./Icon";

interface Option { valeur: string; nom: string }

/**
 * Un seul bouton « Filtrer » figé en haut d'une liste : il ouvre la liste déroulante des filtres.
 * Le filtre choisi reste écrit sur le bouton ; « Tous » (valeur vide) l'enlève.
 */
export function Filtre({ label, options, choix, onChoix }: {
  label: string; options: Option[]; choix: string; onChoix: (valeur: string) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const toutes = [{ valeur: "", nom: "Tous" }, ...options];
  const actuel = options.find(o => o.valeur === choix);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: Event) => { if (!zone.current?.contains(e.target as Node)) setOuvert(false); };
    const echap = (e: KeyboardEvent) => { if (e.key === "Escape") { setOuvert(false); bouton.current?.focus(); } };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("focusin", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("focusin", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  const choisir = (valeur: string) => { setOuvert(false); bouton.current?.focus(); onChoix(valeur); };

  return (
    <div class="sticky-bar">
      <div class="filtre" ref={zone}>
        <button ref={bouton} type="button" class={`filtre-bouton${actuel ? " is-actif" : ""}`} aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
          <Icon name="tune" size={20} />
          <span>{actuel ? <><span class="sr-only">Filtrer : </span>{actuel.nom}</> : "Filtrer"}</span>
          <Icon name="expand_more" size={20} />
        </button>
        {ouvert && (
          <div class="filtre-liste" role="group" aria-label={label}>
            {toutes.map(o => (
              <button key={o.valeur} type="button" class="filtre-option" aria-pressed={o.valeur === (actuel?.valeur ?? "")} onClick={() => choisir(o.valeur)}>
                <span>{o.nom}</span>
                {o.valeur === (actuel?.valeur ?? "") && <Icon name="check" size={20} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
