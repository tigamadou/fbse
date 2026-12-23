'use client';

import { type KeyboardEvent, type ReactNode, useId, useState, useSyncExternalStore } from 'react';
import './tabs.scss';

export type OngletPanneau = { cle: string; libelle: string; compteur?: string; contenu: ReactNode };

type Proprietes = {
  libelle: string;
  onglets: OngletPanneau[];
  /** Clé du panneau montré d'abord ; sinon le premier. */
  initial?: string;
  /** Niveau des titres de panneau, rendus sans JavaScript seulement. */
  niveau?: 2 | 3;
};

const sansAbonnement = () => () => {};

/** Faux au rendu serveur et à l'hydratation, vrai ensuite. */
const useHydrate = () =>
  useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );

const Intitule = ({ libelle, compteur }: OngletPanneau) => (
  <>
    {libelle}
    {compteur !== undefined && <span className="c-tabs__compteur">{compteur}</span>}
  </>
);

/** Onglets qui montrent un panneau à la fois ; sans JavaScript, les panneaux se suivent. */
export function TabsPanneaux({ libelle, onglets, initial, niveau = 2 }: Proprietes) {
  const hydrate = useHydrate();
  const base = useId();
  const [choisi, setChoisi] = useState(initial);
  const courant = onglets.some(({ cle }) => cle === choisi) ? choisi : onglets[0]?.cle;
  const idOnglet = (cle: string) => `${base}-onglet-${cle}`;
  const idPanneau = (cle: string) => `${base}-panneau-${cle}`;
  const Titre = `h${niveau}` as const;

  function auClavier(evenement: KeyboardEvent<HTMLButtonElement>, rang: number) {
    // Avec un modificateur, la touche est un raccourci du navigateur (Alt+← : page précédente)
    if (evenement.altKey || evenement.ctrlKey || evenement.metaKey) return;
    const arrivee = {
      ArrowLeft: (rang - 1 + onglets.length) % onglets.length,
      ArrowRight: (rang + 1) % onglets.length,
      Home: 0,
      End: onglets.length - 1,
    }[evenement.key];
    if (arrivee === undefined) return;

    evenement.preventDefault();
    setChoisi(onglets[arrivee]?.cle);
    (evenement.currentTarget.parentElement?.children[arrivee] as HTMLElement).focus();
  }

  return (
    <div className="c-tabs">
      {hydrate ? (
        <div className="c-tabs__liste" role="tablist" aria-label={libelle}>
          {onglets.map((onglet, rang) => (
            <button
              key={onglet.cle}
              type="button"
              role="tab"
              id={idOnglet(onglet.cle)}
              className={onglet.cle === courant ? 'c-tabs__onglet is-actif' : 'c-tabs__onglet'}
              aria-selected={onglet.cle === courant}
              aria-controls={idPanneau(onglet.cle)}
              tabIndex={onglet.cle === courant ? 0 : -1}
              onClick={() => setChoisi(onglet.cle)}
              onKeyDown={(evenement) => auClavier(evenement, rang)}
            >
              <Intitule {...onglet} />
            </button>
          ))}
        </div>
      ) : (
        <nav aria-label={libelle}>
          <ul className="c-tabs__liste" role="list">
            {onglets.map((onglet) => (
              <li key={onglet.cle}>
                <a className="c-tabs__onglet" href={`#${idPanneau(onglet.cle)}`}>
                  <Intitule {...onglet} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {onglets.map(({ cle, libelle: titre, contenu }) => (
        <section
          key={cle}
          id={idPanneau(cle)}
          className="c-tabs__panneau"
          {...(hydrate && {
            role: 'tabpanel',
            'aria-labelledby': idOnglet(cle),
            tabIndex: 0,
            hidden: cle !== courant,
          })}
        >
          {!hydrate && <Titre className="c-tabs__titre">{titre}</Titre>}
          {contenu}
        </section>
      ))}
    </div>
  );
}
