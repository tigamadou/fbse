import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Camp, EtatMatch, FicheMatch } from '@/api/matchs';
import { estNomme, estNul, nomCamp } from '@/api/matchs-camp';
import { Photo } from '@/composants/Photo/Photo';
import { type Statut, Status } from '@/composants/Status/Status';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import { formaterDate, formaterHeure } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './match-header.scss';

type Proprietes = {
  match: FicheMatch;
  /** Nom du tour, déjà dans la langue de la page. */
  tour: string;
  langue: Langue;
  /** Adresse déjà localisée d'un joueur ou d'une team ; jamais appelée pour un autre camp. */
  adresseCamp: (camp: Camp) => string | undefined;
};

/** Un bye n'est pas un match : aucun statut. */
const STATUTS: Record<EtatMatch, Statut | null> = {
  'a-venir': 'a-venir',
  'en-direct': 'en-direct',
  termine: 'termine',
  annule: 'annule',
  exempte: null,
};

const issue = (match: FicheMatch, cote: 'a' | 'b') =>
  match.vainqueur === null ? '' : match.vainqueur === cote ? ' is-winner' : ' is-loser';

/** Le face-à-face d'un match et ses informations. Le vainqueur se lit par la graisse et le mot, jamais la couleur. */
export function MatchHeader({ match, tour, langue, adresseCamp }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr, en });
  const statut = STATUTS[match.etat];
  const score = (match.etat === 'en-direct' || match.etat === 'termine') && match.forfait === '' ? match.score : null;
  const horaire = match.horaire === null ? null : new Date(match.horaire);
  const sousScore = estNul(match)
    ? textes.nul
    : match.forfait === 'double'
      ? textes.doubleForfait
      : match.etat === 'annule'
        ? textes.annule
        : null;

  const camp = (cote: 'a' | 'b') => {
    const c = match[cote];
    const nomme = estNomme(c) ? c : null;
    const adresse = nomme ? adresseCamp(nomme) : undefined;
    const ligne = nomme
      ? [
          nomme.genre === 'joueur' && (nomme.team ? `[${nomme.team.tag}] ${nomme.team.nom}` : textes.sansTeam),
          nomme.departement?.nom,
        ]
          .filter(Boolean)
          .join(' · ')
      : '';
    const marque =
      match.forfait === cote || match.forfait === 'double'
        ? textes.forfait
        : match.vainqueur === cote
          ? textes.vainqueur
          : null;
    const classes = `c-match-header__camp c-match-header__camp--${cote}${issue(match, cote)}`;
    const contenu = (
      <>
        {nomme?.image ? (
          <span className={`c-match-header__avatar c-match-header__avatar--${nomme.genre}`}>
            <Photo image={nomme.image} sizes="(min-width: 768px) 104px, 64px" prioritaire />
          </span>
        ) : (
          <span className="c-match-header__avatar" aria-hidden="true" />
        )}
        <span className="c-match-header__texte">
          <span className="c-match-header__nom">{nomCamp(c, langue)}</span>
          {ligne && <span className="c-match-header__ligne">{ligne}</span>}
          {marque && <span className="c-match-header__marque">{marque}</span>}
        </span>
      </>
    );

    return adresse ? (
      <Link className={classes} href={adresse} prefetch={false}>
        {contenu}
      </Link>
    ) : (
      <div className={classes}>{contenu}</div>
    );
  };

  const chiffre = (cote: 'a' | 'b', valeur: number) => (
    <span className={`c-match-header__chiffre${issue(match, cote)}`}>{valeur}</span>
  );

  return (
    <div className="c-match-header">
      <div className="c-match-header__entete">
        <p className="c-match-header__tour">{`${tour} · ${textes.bo(match.manches)}`}</p>
        {statut && <Status statut={statut} langue={langue} />}
      </div>
      <div className="c-match-header__face">
        {camp('a')}
        <div className="c-match-header__resultat">
          <p className="c-match-header__score">
            {score ? (
              <>
                {chiffre('a', score[0])}
                <span className="c-match-header__tiret">–</span>
                {chiffre('b', score[1])}
              </>
            ) : (
              <>
                <span className="c-match-header__tiret" aria-hidden="true">
                  –
                </span>
                <span className="u-sr-only">{textes.contre}</span>
              </>
            )}
          </p>
          {sousScore && <p className="c-match-header__mention">{sousScore}</p>}
        </div>
        {camp('b')}
      </div>
      <dl className="c-match-header__infos">
        <div>
          <dt>{textes.infos.tournoi}</dt>
          <dd lang={match.tournoi.langue === langue ? undefined : match.tournoi.langue}>{match.tournoi.nom}</dd>
        </div>
        <div>
          <dt>{textes.infos.phase}</dt>
          <dd>{tour}</dd>
        </div>
        {horaire && (
          <>
            <div>
              <dt>{textes.infos.date}</dt>
              <dd>
                <time dateTime={horaire.toISOString()}>{formaterDate(horaire, langue)}</time>
              </dd>
            </div>
            <div>
              <dt>{textes.infos.heure}</dt>
              <dd>
                <time dateTime={horaire.toISOString()}>{formaterHeure(horaire, langue)}</time>
                {textes.infos.heureDuBenin && <span> {textes.infos.heureDuBenin}</span>}
              </dd>
            </div>
          </>
        )}
        {match.poste && (
          <div>
            <dt>{textes.infos.poste}</dt>
            <dd>{match.poste}</dd>
          </div>
        )}
      </dl>
      {match.corrige_le && (
        <p className="c-match-header__corrige">{textes.corrige(formaterDate(new Date(match.corrige_le), langue))}</p>
      )}
    </div>
  );
}
