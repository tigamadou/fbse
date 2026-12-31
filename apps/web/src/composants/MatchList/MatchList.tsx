import { Fragment, type ReactNode } from 'react';
import type { MatchServi } from '@/api/matchs';
import { estNul, nomCamp } from '@/api/matchs-camp';
import { MatchRow } from '@/composants/MatchRow/MatchRow';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import type { Langue } from '@/i18n/langues';
import './match-list.scss';

type Ligne = {
  match: MatchServi;
  /** Nom du tour, déjà dans la langue de la page. */
  tour: string;
  tournoi?: string;
  /** Adresse déjà localisée de la fiche du match. */
  adresse?: string;
  /** AAAA-MM-JJ */
  jour?: string;
  /** Le camp dont c'est la liste : montré en premier, avec « Victoire » ou « Défaite ». */
  camp?: 'a' | 'b';
  /** Langue du nom du tournoi, si elle diffère de la page. */
  lang?: Langue;
};

function contexte({ match, tour, tournoi, jour, lang }: Ligne): ReactNode {
  const parties: ReactNode[] = [`M${match.numero}`, tour];
  if (tournoi) parties.push(lang ? <span lang={lang}>{tournoi}</span> : tournoi);
  if (jour) parties.push(jour.split('-').reverse().join('.'));
  if (parties.every((partie) => typeof partie === 'string')) return parties.join(' · ');
  return parties.map((partie, i) => (
    <Fragment key={i}>
      {i > 0 && ' · '}
      {partie}
    </Fragment>
  ));
}

function mention({ match, camp }: Ligne, langue: Langue): string | undefined {
  const textes = choisir(langue, { fr, en });
  if (match.etat === 'annule') return textes.annule;
  if (estNul(match)) return textes.nul;
  const forfait =
    match.forfait === 'double'
      ? textes.doubleForfait
      : match.forfait
        ? textes.forfaitDe(nomCamp(match[match.forfait], langue))
        : undefined;
  const perdu = match.forfait === 'double' || (match.vainqueur !== null && match.vainqueur !== camp);
  const resultat =
    camp === undefined ? undefined : match.vainqueur === camp ? textes.victoire : perdu ? textes.defaite : undefined;
  return [resultat, forfait].filter(Boolean).join(' · ') || undefined;
}

/** Des matchs en liste, dans l'ordre reçu ; rien quand il n'y en a pas. */
export function MatchList({ lignes, langue }: { lignes: Ligne[]; langue: Langue }): ReactNode {
  if (lignes.length === 0) return null;

  return (
    <ul className="c-match-list" role="list">
      {lignes.map((ligne, i) => {
        const { match, camp, jour } = ligne;
        const [premier, second] = camp === 'b' ? ([1, 0] as const) : ([0, 1] as const);
        const camps = [nomCamp(match.a, langue), nomCamp(match.b, langue)];
        const score =
          match.score && match.forfait === '' && match.etat !== 'annule' && match.etat !== 'a-venir'
            ? match.score
            : undefined;
        const heure =
          match.horaire && match.etat !== 'annule' && !(match.etat === 'termine' && jour)
            ? new Date(match.horaire)
            : undefined;

        return (
          <li key={i}>
            <MatchRow
              langue={langue}
              camps={[camps[premier]!, camps[second]!]}
              score={score && [score[premier], score[second]]}
              vainqueur={match.vainqueur === null ? undefined : (match.vainqueur === 'a') === (premier === 0) ? 0 : 1}
              direct={match.etat === 'en-direct'}
              heure={heure}
              contexte={contexte(ligne)}
              adresse={ligne.adresse}
              mention={mention(ligne, langue)}
            />
          </li>
        );
      })}
    </ul>
  );
}
