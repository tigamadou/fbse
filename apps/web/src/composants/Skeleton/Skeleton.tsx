import type { ReactNode } from 'react';
import './skeleton.scss';

type Proprietes = {
  forme: 'ligne' | 'avatar' | 'carte' | 'ligne-tableau';
  nombre?: number;
  /** En propriété : le composant sert aussi dans un composant client */
  libelle: string;
};

const bloc = (nom: string) => <span className={`c-skeleton__bloc c-skeleton__bloc--${nom}`} />;

const barres = (
  <span className="c-skeleton__texte">
    {bloc('titre')}
    {bloc('detail')}
  </span>
);

const CONTENUS = {
  ligne: bloc('ligne'),
  avatar: bloc('avatar'),
  carte: (
    <>
      {bloc('portrait')}
      {barres}
    </>
  ),
  'ligne-tableau': (
    <>
      {bloc('avatar')}
      {barres}
      {bloc('valeur')}
    </>
  ),
};

/** Blocs de la forme du contenu attendu, à la place d'une roue de chargement. */
export function Skeleton({ forme, nombre = 1, libelle }: Proprietes): ReactNode {
  return (
    <div className={`c-skeleton c-skeleton--${forme}`} aria-busy="true">
      <span className="u-sr-only">{libelle}</span>
      {Array.from({ length: nombre }, (_, rang) => (
        <div key={rang} className="c-skeleton__element" aria-hidden="true">
          {CONTENUS[forme]}
        </div>
      ))}
    </div>
  );
}
