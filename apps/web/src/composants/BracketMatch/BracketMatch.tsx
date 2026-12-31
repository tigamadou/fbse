import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Camp, MatchServi } from '@/api/bracket';
import { nomCamp, phraseMatch } from '@/api/bracket-tours';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { formaterHeure } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './bracket-match.scss';

type Proprietes = {
  match: MatchServi;
  langue: Langue;
  /** Adresse déjà localisée de la fiche du match. */
  adresse?: string;
  dense?: boolean;
};

const classes = (...noms: (string | false)[]) => noms.filter(Boolean).join(' ');

/** La carte d'un match. Importable par un composant client. */
export function BracketMatch({ match, langue, adresse, dense = false }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr, en }).match;
  const direct = match.etat === 'en-direct';
  const exempte = match.etat === 'exempte';
  const quand = [match.horaire && formaterHeure(new Date(match.horaire), langue), match.poste].filter(
    (texte): texte is string => Boolean(texte),
  );
  const lu = [
    phraseMatch(match, langue),
    ...(direct || match.etat === 'a-venir' ? quand : []),
    ...(match.corrige ? [textes.corrige] : []),
  ].join(', ');
  const entete = [`M${match.numero}`, ...quand, ...(match.etat === 'annule' ? [textes.annule] : [])].join(' · ');

  const ligne = (cote: 'a' | 'b') => {
    const camp: Camp = match[cote];
    const forfait = match.forfait === cote || match.forfait === 'double';
    const score = (direct || match.etat === 'termine') && match.score?.[cote === 'a' ? 0 : 1];
    return (
      <span
        className={classes(
          'c-bracket-match__camp',
          match.vainqueur !== null && (match.vainqueur === cote ? 'is-winner' : 'is-loser'),
          camp.genre === 'exempt' && 'is-exempt',
          camp.genre === 'attente' && 'is-attente',
          camp.genre === 'masque' && 'is-masque',
        )}
      >
        <span className="c-bracket-match__serie">
          {camp.genre === 'joueur' || camp.genre === 'team' ? camp.tete : null}
        </span>
        <span className="c-bracket-match__nom">{nomCamp(camp, langue)}</span>
        <span className="c-bracket-match__score">{forfait ? textes.forfait : score === false ? null : score}</span>
      </span>
    );
  };

  const contenu = (
    <>
      <span className="u-sr-only">{lu}</span>
      <span className="c-bracket-match__corps" aria-hidden="true">
        <span className="c-bracket-match__entete">
          <span>{entete}</span>
          {direct && <span className="c-bracket-match__direct">{textes.enDirect}</span>}
        </span>
        <span className="c-bracket-match__cadre">
          {ligne('a')}
          {ligne('b')}
        </span>
      </span>
    </>
  );
  const nom = classes(
    'c-bracket-match',
    dense && 'c-bracket-match--dense',
    direct && 'is-direct',
    exempte && 'is-exempte',
  );

  // Un bye n'est pas un match : rien à consulter
  return adresse && !exempte ? (
    <Link className={nom} href={adresse} prefetch={false}>
      {contenu}
    </Link>
  ) : (
    <div className={nom}>{contenu}</div>
  );
}
