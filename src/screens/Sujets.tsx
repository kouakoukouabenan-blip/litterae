import { Page } from "../components/Page";
import { PageHeader } from "../components/PageHeader";
import { Filtre } from "../components/Filtre";
import { Icon } from "../components/Icon";
import { EmptyState } from "../components/EmptyState";
import { SUJETS } from "../lib/data";
import { FREE_SUBJECTS, PRICE, useAccess } from "../lib/access";
import { href, replaceRoute } from "../lib/router";
import { plural } from "../lib/text";
import { fnClass } from "../lib/fonctions";
import { AchatLien } from "../components/Achat";
import { SujetsOnglets } from "../components/SujetsOnglets";

const ORIENTATIONS = ["Engagement", "Esthétique", "Évasion", "Lyrique", "Social"];

export function SujetsScreen({ params }: { params: URLSearchParams }) {
  const access = useAccess();
  const choix = params.get("orientation") ?? "";
  const liste = SUJETS.map((s, i) => ({ s, i })).filter(({ s }) => !choix || s.orientation.includes(choix));
  const gratuits = liste.filter(({ i }) => i < FREE_SUBJECTS).length;

  return (
    <Page>
      <SujetsOnglets actif="corriges" />
      <PageHeader title="Sujets corrigés" compact>
        {access.premium ? `${plural(liste.length, "sujet")} type bac, ${liste.length > 1 ? "tous corrigés" : "corrigé"}.` : <>{plural(gratuits, "gratuit")} sur {liste.length}. <AchatLien label="Tout débloquer" /></>}
      </PageHeader>

      <Filtre label="Filtrer par orientation" choix={choix} options={ORIENTATIONS.map(o => ({ valeur: o, nom: o }))}
        onChoix={o => replaceRoute(href(["sujets"], o ? { orientation: o } : undefined))} />

      {liste.length ? (
        <ol class="list" aria-label="Sujets">
          {liste.map(({ s, i }) => {
            const libre = access.canOpenSubject(i);
            return (
              <li key={s.num}>
                <a class="row row-top" href={`#/sujets/${s.num}`}>
                  <span class="sujet-num" aria-hidden="true">{s.num}</span>
                  <span class="row-body">
                    <span class="row-quote">« {s.citation} »</span>
                    <span class="meta">{s.auteur}</span>
                    <span class="tags">{s.orientation.split(" / ").map(o => <span key={o} class={`tag ${fnClass(o)}`}>{o}</span>)}</span>
                  </span>
                  {libre ? <Icon name="chevron_right" /> : <span class="row-lock" title={`Accès complet, ${PRICE}`}><Icon name="lock" size={18} /><span class="sr-only">Réservé à l'accès complet</span></span>}
                </a>
              </li>
            );
          })}
        </ol>
      ) : (
        <EmptyState title="Aucun sujet pour cette orientation.">
          <button type="button" class="btn btn-secondary" onClick={() => replaceRoute(href(["sujets"]))}>Voir tous les sujets</button>
        </EmptyState>
      )}
    </Page>
  );
}
