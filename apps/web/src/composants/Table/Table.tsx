import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { adresseAvec, type Parametres } from '../FilterChips/adresse';
import type { Sens, Tri } from './tri';
import './table.scss';

export type Colonne<L> = {
  cle: string;
  titre: string;
  rendu: (ligne: L) => ReactNode;
  numerique?: boolean;
  fort?: boolean;
  enTeteLigne?: boolean;
  triable?: boolean;
  /** Sens du premier clic ; `asc` à défaut */
  premierSens?: Sens;
};

type Proprietes<L> = {
  /** Unique dans la page : il nomme le cadre */
  id: string;
  langue: Langue;
  /** Sans préfixe de langue */
  chemin: string;
  parametres: Parametres;
  legende: string;
  colonnes: Colonne<L>[];
  lignes: L[];
  cleLigne: (ligne: L) => string;
  tri?: Tri;
};

const ARIA = { asc: 'ascending', desc: 'descending' } as const;

const classes = (base: string, { numerique, fort }: { numerique?: boolean; fort?: boolean }) =>
  [base, numerique && `${base}--numerique`, fort && `${base}--fort`].filter(Boolean).join(' ');

/** Tableau à tri par liens. Il ne trie pas : l'appelant donne les lignes dans l'ordre de `tri`. */
export function Table<L>({ id, langue, chemin, parametres, legende, colonnes, lignes, cleLigne, tri }: Proprietes<L>) {
  const { aideTri } = choisir(langue, { fr: listesFr, en: listesEn }).tableau;
  const idLegende = `${id}-legende`;

  const enTete = ({ cle, titre, numerique, triable, premierSens = 'asc' }: Colonne<L>) => {
    const sens = tri?.colonne === cle ? tri.sens : undefined;
    const suivant: Sens = sens ? (sens === 'asc' ? 'desc' : 'asc') : premierSens;
    return (
      <th key={cle} scope="col" className={classes('c-table__entete', { numerique })} aria-sort={sens && ARIA[sens]}>
        {triable ? (
          <a
            className="c-table__tri"
            href={localiser(langue, adresseAvec(chemin, parametres, { tri: cle, sens: suivant, page: null }))}
          >
            {titre}
            {sens && <span aria-hidden="true">{sens === 'asc' ? '↑' : '↓'}</span>}
          </a>
        ) : (
          titre
        )}
      </th>
    );
  };

  return (
    // Toujours focalisable : le serveur ignore si le tableau déborde
    <div className="c-table" role="region" aria-labelledby={idLegende} tabIndex={0}>
      <table className="c-table__tableau">
        <caption id={idLegende} className="u-sr-only">
          {colonnes.some(({ triable }) => triable) ? `${legende} ${aideTri}` : legende}
        </caption>
        <thead>
          <tr>{colonnes.map(enTete)}</tr>
        </thead>
        <tbody>
          {lignes.map((ligne) => (
            <tr key={cleLigne(ligne)} className="c-table__ligne">
              {colonnes.map((colonne) => {
                const Cellule = colonne.enTeteLigne ? 'th' : 'td';
                return (
                  <Cellule
                    key={colonne.cle}
                    scope={colonne.enTeteLigne ? 'row' : undefined}
                    className={classes('c-table__cellule', colonne)}
                  >
                    {colonne.rendu(ligne)}
                  </Cellule>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
