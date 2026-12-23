import { type CSSProperties, type PointerEvent, type ReactNode, useState } from 'react';
import type { Accueil } from '@/api/contenus';
import { Photo } from '@/composants/Photo/Photo';
import { inclinaison } from './gestes';

/** En rangée et en perspective, une seule valeur pour les panneaux et les fonds : une seule déclinaison téléchargée. */
export const TAILLES = '(min-width: 1440px) 760px, (min-width: 1024px) 600px, (min-width: 768px) 440px, 231px';

/**
 * Côte à côte, sans fond à partager. L'image 16:9 couvre un panneau plus haut que large : c'est la hauteur de la scène
 * (380, 460 puis 540 px) qui fixe la largeur à demander.
 */
export const TAILLES_COTE = '(min-width: 1024px) 960px, (min-width: 768px) 818px, 675px';

export type JeuPret = Accueil['jeux'][number] & {
  adresse?: string;
  afficher: string;
  voirPage: string;
  position: string;
};

type Proprietes = {
  jeu: JeuPret;
  tailles: string;
  /** Absente hors perspective */
  perspective?: { place: number; saut: boolean; diapositive: string; onChoisir(): void };
};

export function Panneau({ jeu, tailles, perspective }: Proprietes): ReactNode {
  const actif = perspective?.place === 0;
  const lateral = perspective !== undefined && !actif;
  const [pente, setPente] = useState<ReturnType<typeof inclinaison>>();
  // Un panneau qui n'est plus au centre se redresse
  if (pente && !actif) setPente(undefined);

  const incliner = (e: PointerEvent) => {
    if (!actif || e.pointerType !== 'mouse') return;
    const cadre = e.currentTarget.getBoundingClientRect();
    setPente(inclinaison((e.clientX - cadre.left) / cadre.width, (e.clientY - cadre.top) / cadre.height));
  };
  const classes = [
    'c-games-coverflow__panneau',
    !jeu.image && 'is-sans-image',
    actif && 'is-actif',
    perspective?.saut && 'is-saut',
    pente && 'is-incline',
  ];

  return (
    <li
      className={classes.filter(Boolean).join(' ')}
      style={
        perspective &&
        ({ '--place': perspective.place, '--sens': Math.sign(perspective.place), ...pente } as CSSProperties)
      }
      onPointerMove={incliner}
      onPointerLeave={() => setPente(undefined)}
      {...(actif && { role: 'group', 'aria-roledescription': perspective.diapositive, 'aria-label': jeu.position })}
      aria-hidden={lateral || undefined}
    >
      <span className="c-games-coverflow__visuel" aria-hidden="true">
        {jeu.image && <Photo image={jeu.image} sizes={tailles} />}
      </span>
      <span className="c-games-coverflow__voile" aria-hidden="true" />
      {perspective && <span className="c-games-coverflow__reflet" aria-hidden="true" />}
      {perspective && (
        // Code en filigrane, dessiné par la feuille de style : un décor, pas un texte à lire
        <span className="c-games-coverflow__marque" aria-hidden="true" data-code={jeu.code} />
      )}
      <span className="c-games-coverflow__code">{jeu.code}</span>
      {perspective && (
        <span className="c-games-coverflow__vertical" aria-hidden="true">
          {jeu.nom}
        </span>
      )}
      <h3 className="c-games-coverflow__nom">{jeu.nom}</h3>
      {jeu.adresse && !lateral && (
        <a className="c-games-coverflow__lien" href={jeu.adresse} aria-label={jeu.voirPage} />
      )}
      {lateral && (
        <button
          type="button"
          className="c-games-coverflow__choisir"
          aria-hidden="true"
          aria-label={jeu.afficher}
          tabIndex={-1}
          onClick={perspective.onChoisir}
        />
      )}
    </li>
  );
}
