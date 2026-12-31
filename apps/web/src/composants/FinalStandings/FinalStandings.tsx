import type { ReactNode } from 'react';
import type { Camp, PlaceFinale } from '@/api/resultats';
import { libellePlace, nomCamp } from '@/api/resultats-places';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/resultats.en';
import fr from '@/i18n/dictionnaires/resultats.fr';
import type { Langue } from '@/i18n/langues';
import './final-standings.scss';

type Proprietes = {
  /** Une entrée par camp, dans l'ordre du classement */
  places: PlaceFinale[];
  langue: Langue;
  adresseCamp: (camp: Camp) => string | undefined;
};

const METAUX: Record<number, string> = { 1: 'or', 2: 'argent', 3: 'bronze' };

/** Ce qu'un camp connu montre en plus de son nom ; d'un camp masqué, rien n'est lu. */
function connu(camp: Camp, adresseCamp: Proprietes['adresseCamp']) {
  if (camp.genre !== 'joueur' && camp.genre !== 'team') return { adresse: undefined, details: [] };
  // La team d'une team, c'est elle-même : son nom ne se répète pas
  const team = camp.genre === 'joueur' ? camp.team?.nom : undefined;
  return { adresse: adresseCamp(camp), details: [team, camp.departement?.nom].filter(Boolean) };
}

/** Classement final, sans titre ; rien sans place affichable. */
export function FinalStandings({ places, langue, adresseCamp }: Proprietes): ReactNode {
  const lignes = places.flatMap((place) => {
    const nom = nomCamp(place.camp, langue);
    return nom === null ? [] : [{ ...place, nom }];
  });
  if (lignes.length === 0) return null;
  const textes = choisir(langue, { fr, en });

  return (
    <>
      {lignes.some(({ de, a }) => de === 1 && a > 1) && (
        <p className="c-final-standings__sans-vainqueur">{textes.sansVainqueur}</p>
      )}
      <ol className="c-final-standings" role="list" aria-label={textes.classement}>
        {lignes.map(({ de, a, camp, nom }, position) => {
          const { court, long } = libellePlace(de, a, langue);
          const { adresse, details } = connu(camp, adresseCamp);
          const classeNom =
            camp.genre === 'masque'
              ? 'c-final-standings__nom c-final-standings__nom--masque'
              : 'c-final-standings__nom';

          return (
            // La position : aucun identifiant de camp dans le rendu, et la liste n'est jamais réordonnée
            <li
              key={position}
              className={
                de === 1 && a === 1
                  ? 'c-final-standings__ligne c-final-standings__ligne--vainqueur'
                  : 'c-final-standings__ligne'
              }
            >
              <span className="c-final-standings__place">
                {METAUX[de] && (
                  <span
                    className={`c-final-standings__medaille c-final-standings__medaille--${METAUX[de]}`}
                    aria-hidden="true"
                  />
                )}
                <span aria-hidden="true">{court}</span>
                <span className="u-sr-only">{long}</span>
              </span>
              {adresse ? (
                <a className={classeNom} href={adresse}>
                  {nom}
                </a>
              ) : (
                <span className={classeNom}>{nom}</span>
              )}
              {details.length > 0 && (
                <span className="c-final-standings__detail">
                  {details.flatMap((detail, rang) => [rang > 0 && ' ', <span key={rang}>{detail}</span>])}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
