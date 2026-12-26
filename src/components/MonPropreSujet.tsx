import { Icon } from "./Icon";

/** En tête de M'entraîner : l'élève traite le sujet de sa propre feuille, pris en photo. */
export function MonPropreSujet({ type }: { type: "dissertation" | "cc" | "rs" }) {
  return (
    <a class="ms-carte" href={`#/mon-sujet/${type}`}>
      <span class="ms-carte-icone"><Icon name="photo_camera" size={24} /></span>
      <span class="ms-carte-texte"><strong>Traiter mon propre sujet</strong><span>Prends ta feuille en photo</span></span>
      <Icon name="chevron_right" />
    </a>
  );
}
