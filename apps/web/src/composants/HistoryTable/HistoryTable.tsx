import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Adresse, FicheJoueur, Mois } from '@/api/fiche-joueur';
import type { FicheTeam } from '@/api/fiche-team';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { formaterMois, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { libelleRole } from './roles';
import './history-table.scss';

type Proprietes = { langue: Langue; adresse: Adresse; absents?: number } & (
  { de: 'joueur'; passages: FicheJoueur['passages'] } | { de: 'team'; passages: FicheTeam['passages'] }
);

/**
 * Passages d'un joueur (`de="joueur"`) ou d'une team, dans l'ordre reçu. Sous 768 px, le même tableau est remis en
 * grille par la feuille de style : d'où les rôles ARIA explicites, que le changement de `display` ferait perdre.
 */
export function HistoryTable(proprietes: Proprietes): ReactNode {
  const { langue, adresse, absents = 0 } = proprietes;
  const joueur = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn });
  const team = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn });
  const lignes =
    proprietes.de === 'joueur'
      ? proprietes.passages.map(({ team, ...passage }) => ({
          ...passage,
          slug: team.slug,
          libelle: `[${team.tag}] ${team.nom}`,
          nomJoueur: null,
        }))
      : proprietes.passages.map(({ joueur, ...passage }) => ({
          ...passage,
          slug: joueur.slug,
          libelle: joueur.pseudo,
          nomJoueur: joueur.nom,
        }));
  if (lignes.length === 0 && absents === 0) return null;

  const { colonnes } = joueur;
  const entetes = [
    proprietes.de === 'joueur' ? colonnes.team : team.joueur,
    colonnes.role,
    colonnes.entree,
    colonnes.sortie,
  ];
  const date = (mois: Mois) => <time dateTime={mois}>{formaterMois(mois, langue)}</time>;

  return (
    <div className="c-history-table">
      {lignes.length > 0 && (
        <table className="c-history-table__tableau" role="table">
          <caption className="u-sr-only">{proprietes.de === 'joueur' ? joueur.legende : team.legende}</caption>
          <thead className="c-history-table__tete" role="rowgroup">
            <tr role="row">
              {entetes.map((entete) => (
                <th key={entete} role="columnheader" scope="col">
                  {entete}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {lignes.map((ligne, rang) => {
              const href = adresse(ligne.slug);
              return (
                // Le rang : deux passages peuvent avoir les mêmes champs
                <tr key={rang} className="c-history-table__ligne" role="row">
                  <th className="c-history-table__nom" role="rowheader" scope="row">
                    {href ? (
                      <Link href={href} prefetch={false}>
                        {ligne.libelle}
                      </Link>
                    ) : (
                      <span>{ligne.libelle}</span>
                    )}
                    {ligne.nomJoueur && (
                      <>
                        {' '}
                        <span className="c-history-table__nom-joueur">{ligne.nomJoueur}</span>
                      </>
                    )}
                  </th>
                  <td className="c-history-table__role" role="cell">
                    {libelleRole(ligne, langue, proprietes.de === 'joueur')}
                  </td>
                  <td className="c-history-table__entree" role="cell">
                    {date(ligne.entree)}
                  </td>
                  <td className="c-history-table__sortie" role="cell">
                    <span className="c-history-table__fleche" aria-hidden="true">
                      →
                    </span>{' '}
                    {ligne.sortie ? (
                      date(ligne.sortie)
                    ) : (
                      <span className="c-history-table__actuel">{joueur.actuel}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {absents > 0 && (
        <p className="c-history-table__absents">{team.absents(formaterNombre(absents, langue), absents)}</p>
      )}
    </div>
  );
}
