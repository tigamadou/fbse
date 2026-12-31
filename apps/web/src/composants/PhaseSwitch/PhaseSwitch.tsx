import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Bracket } from '@/api/bracket';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import './phase-switch.scss';

type Proprietes = {
  bracket: Bracket;
  langue: Langue;
  /** Phase 0 : la phase par défaut du jeu. */
  adresse: (jeu: string, phase: number) => string;
};

type Choix = { cle: string | number; libelle: string; adresse: string; actif: boolean };

const rangee = (nom: string, choix: Choix[]) => (
  <nav className="c-phase-switch__rangee" aria-label={nom}>
    {choix.map(({ cle, libelle, adresse, actif }) => (
      <Link
        key={cle}
        className={actif ? 'c-phase-switch__choix is-actif' : 'c-phase-switch__choix'}
        aria-current={actif ? 'true' : undefined}
        href={adresse}
        prefetch={false}
      >
        {libelle}
      </Link>
    ))}
  </nav>
);

/** Choix du jeu et de la phase d'un bracket ; rien s'il n'y a qu'un de chaque. */
export function PhaseSwitch({ bracket, langue, adresse }: Proprietes): ReactNode {
  const { phases: textes, formats } = choisir(langue, { fr, en });
  if (bracket.jeux.length < 2 && bracket.phases.length < 2) return null;

  const libelle = ({ ordre, format }: Bracket['phases'][number]) => {
    const memes = bracket.phases.filter((phase) => phase.format === format);
    if (memes.length < 2) return formats[format];
    return textes.numerotee(formats[format], memes.findIndex((phase) => phase.ordre === ordre) + 1);
  };

  return (
    <div className="c-phase-switch">
      {bracket.jeux.length > 1 &&
        rangee(
          textes.jeux,
          bracket.jeux.map(({ slug, nom }) => ({
            cle: slug,
            libelle: nom,
            adresse: adresse(slug, 0),
            actif: slug === bracket.jeu,
          })),
        )}
      {bracket.phases.length > 1 &&
        rangee(
          textes.phases,
          bracket.phases.map((phase) => ({
            cle: phase.ordre,
            libelle: libelle(phase),
            adresse: adresse(bracket.jeu, phase.ordre),
            actif: phase.ordre === bracket.phase,
          })),
        )}
    </div>
  );
}
