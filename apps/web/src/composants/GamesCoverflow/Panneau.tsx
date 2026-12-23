import type { ReactNode } from 'react';
import type { Accueil } from '@/api/contenus';
import { Photo } from '@/composants/Photo/Photo';

/** Une seule valeur pour toutes les images du composant : une seule déclinaison est téléchargée. */
export const TAILLES = '(min-width: 1440px) 760px, (min-width: 1024px) 600px, (min-width: 768px) 440px, 231px';

export type JeuPret = Accueil['jeux'][number] & {
  adresse?: string;
  afficher: string;
  voirPage: string;
  position: string;
};

export function Panneau({ jeu }: { jeu: JeuPret }): ReactNode {
  return (
    <li className={jeu.image ? 'c-games-coverflow__panneau' : 'c-games-coverflow__panneau is-sans-image'}>
      <span className="c-games-coverflow__visuel" aria-hidden="true">
        {jeu.image && <Photo image={jeu.image} sizes={TAILLES} />}
      </span>
      <span className="c-games-coverflow__voile" aria-hidden="true" />
      <span className="c-games-coverflow__code">{jeu.code}</span>
      <h3 className="c-games-coverflow__nom">{jeu.nom}</h3>
      {jeu.adresse && <a className="c-games-coverflow__lien" href={jeu.adresse} aria-label={jeu.voirPage} />}
    </li>
  );
}
