import './tabs.scss';

/** `compteur` : déjà formaté par l'appelant (`formaterNombre`). */
export type OngletLien = { cle: string; libelle: string; adresse: string; compteur?: string };

/** Onglets qui sont des liens : chacun a son adresse. */
export function Tabs({ libelle, onglets, courant }: { libelle: string; onglets: OngletLien[]; courant: string }) {
  return (
    <nav className="c-tabs" aria-label={libelle}>
      {/* role explicite : Safari retire la sémantique d'une liste sans puces */}
      <ul className="c-tabs__liste" role="list">
        {onglets.map(({ cle, libelle: texte, adresse, compteur }) => {
          const actif = cle === courant;
          return (
            <li key={cle}>
              <a
                className={actif ? 'c-tabs__onglet is-actif' : 'c-tabs__onglet'}
                href={adresse}
                aria-current={actif ? 'page' : undefined}
              >
                {texte}
                {compteur !== undefined && <span className="c-tabs__compteur">{compteur}</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
