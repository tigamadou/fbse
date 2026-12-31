import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Confrontations, FicheMatch } from '@/api/matchs';
import { estNomme, nomCamp } from '@/api/matchs-camp';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import type { Langue } from '@/i18n/langues';
import './head-to-head.scss';

type Confrontation = Confrontations['derniers'][number];

type Proprietes = {
  match: FicheMatch;
  langue: Langue;
  /** Nom du tour d'une confrontation, dans la langue de la page. */
  tour: (ligne: Confrontation) => string;
  /** Adresse déjà localisée de la fiche d'un match, ou `undefined`. */
  adresseMatch: (slug: string, numero: number) => string | undefined;
};

/** « AAAA-MM-JJ » → « JJ.MM.AAAA », sans passer par une date : aucun fuseau ne la fait glisser. */
const jour = (texte: string) => texte.split('-').reverse().join('.');

/** Le bilan et les derniers matchs entre les deux camps ; rien dès qu'un camp n'est pas nommé. */
export function HeadToHead({ match, langue, tour, adresseMatch }: Proprietes): ReactNode {
  const { confrontations, a, b } = match;
  if (!confrontations || !estNomme(a) || !estNomme(b)) return null;
  const textes = choisir(langue, { fr, en }).confrontations;
  const [gagnesA, gagnesB] = confrontations.gagnes;
  const nuls = confrontations.total - gagnesA - gagnesB;

  const issue = (siens: number, autres: number) =>
    siens === autres ? '' : siens > autres ? ' is-winner' : ' is-loser';
  const parts = [
    ['a', gagnesA],
    ['nul', nuls],
    ['b', gagnesB],
  ] as const;

  return (
    <div className="c-head-to-head">
      <p className="c-head-to-head__total">
        <span>{textes.total(confrontations.total, confrontations.depuis)}</span>
        {nuls > 0 && <span>{textes.nuls(nuls)}</span>}
      </p>
      <p className="c-head-to-head__bilan">
        <span className={`c-head-to-head__camp c-head-to-head__camp--a${issue(gagnesA, gagnesB)}`}>
          <span className="c-head-to-head__nom">{nomCamp(a, langue)}</span>{' '}
          <strong className="c-head-to-head__victoires">{gagnesA}</strong>
        </span>
        {' '}
        <span className="c-head-to-head__barre" aria-hidden="true">
          {parts.map(
            ([cote, nombre]) =>
              nombre > 0 && (
                <span
                  key={cote}
                  className={`c-head-to-head__part c-head-to-head__part--${cote}`}
                  style={{ flexGrow: nombre }}
                />
              ),
          )}
        </span>
        {' '}
        <span className={`c-head-to-head__camp c-head-to-head__camp--b${issue(gagnesB, gagnesA)}`}>
          <strong className="c-head-to-head__victoires">{gagnesB}</strong>{' '}
          <span className="c-head-to-head__nom">{nomCamp(b, langue)}</span>
        </span>
      </p>
      <ul className="c-head-to-head__liste" role="list" aria-label={textes.liste}>
        {confrontations.derniers.map((ligne) => {
          const { slug, nom, langue: langueNom } = ligne.tournoi;
          const adresse = adresseMatch(slug, ligne.numero);
          const contenu = (
            <>
              <span className="c-head-to-head__date">{jour(ligne.jour)}</span>{' '}
              <span className="c-head-to-head__libelle">
                <span lang={langueNom === langue ? undefined : langueNom}>{nom}</span>
                {` — ${tour(ligne)}`}
              </span>{' '}
              <span className="c-head-to-head__score">{`${ligne.score[0]} – ${ligne.score[1]}`}</span>
              {adresse && (
                <span className="c-head-to-head__fleche" aria-hidden="true">
                  →
                </span>
              )}
            </>
          );
          return (
            <li key={`${slug}-${ligne.numero}`}>
              {adresse ? (
                <Link className="c-head-to-head__ligne" href={adresse} prefetch={false}>
                  {contenu}
                </Link>
              ) : (
                <div className="c-head-to-head__ligne">{contenu}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
