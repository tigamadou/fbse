import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import federationEn from '@/i18n/dictionnaires/federation.en';
import federationFr from '@/i18n/dictionnaires/federation.fr';
import type { Langue } from '@/i18n/langues';
import { CADRE, type CleDepartement, CONTOURS } from './contours';
import './departements.scss';

export type LigueDepartement = { departement: string; etat: 'active' | 'en-creation' };

/** Graphies employées par d'autres sources */
const AUTRES_GRAPHIES: [string, CleDepartement][] = [
  ['atakora', 'atacora'],
  ['kouffo', 'couffo'],
];
const CLES = new Map<string, CleDepartement>([...CONTOURS.map(({ cle }) => [cle, cle] as const), ...AUTRES_GRAPHIES]);

/** Le département désigné par son nom ou son code, accents et casse ignorés. */
export function cleDepartement(nom: string): CleDepartement | undefined {
  return CLES.get(nom.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
}

type Proprietes = {
  ligues: LigueDepartement[];
  langue: Langue;
  /** Titre et introduction, placés au-dessus de la liste : la carte démarre à leur hauteur */
  children?: ReactNode;
};

/** Les douze départements avec l'état de leur ligue : la liste, doublée d'une carte sur grand écran. */
export function Departements({ ligues, langue, children }: Proprietes) {
  if (ligues.length === 0) return null;

  const textes = choisir(langue, { fr: federationFr, en: federationEn }).departements;
  const etats = new Map(ligues.map((ligue) => [cleDepartement(ligue.departement), ligue.etat]));

  return (
    <div className="c-departements">
      <div className="c-departements__colonne">
        {children}
        <ul role="list" className="c-departements__liste">
          {CONTOURS.map(({ cle, nom }) => {
            const etat = etats.get(cle) ?? 'sans';
            return (
              <li key={cle} className={`c-departements__ligne c-departements__ligne--${etat}`}>
                <span className="c-departements__nom">{nom}</span>
                <span className="c-departements__etat">
                  <span className="c-departements__pastille" aria-hidden="true" />
                  {textes[etat]}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      {/* Décorative : la liste dit la même chose */}
      <svg
        className="c-departements__carte"
        viewBox={`0 0 ${CADRE.largeur} ${CADRE.hauteur}`}
        aria-hidden="true"
        focusable="false"
      >
        {CONTOURS.map(({ cle, trace }) => (
          <path
            key={cle}
            data-departement={cle}
            className={etats.get(cle) === 'active' ? 'is-active' : undefined}
            d={trace}
          />
        ))}
      </svg>
    </div>
  );
}
