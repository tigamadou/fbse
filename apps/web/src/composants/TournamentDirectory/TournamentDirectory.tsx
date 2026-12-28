import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { LigneTournoi } from '@/api/tournois';
import { choisir } from '@/i18n/dictionnaire';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Label } from '../Label/Label';
import { Status } from '../Status/Status';
import { anneeEnCours, jourCourt, morceaux } from './dates';
import './tournament-directory.scss';

type Proprietes = { langue: Langue; tournois: LigneTournoi[]; adresse: Adresse };

/** Annuaire des tournois. Il ne trie ni ne filtre ; sans tournoi, les états vides sont à la page. */
export function TournamentDirectory({ langue, tournois, adresse }: Proprietes): ReactNode {
  if (tournois.length === 0) return null;
  const textes = choisir(langue, { fr: tournoisFr, en: tournoisEn });
  const { ligne } = textes;
  const annee = anneeEnCours();

  const format = ({ format: epreuve, jeux }: LigneTournoi) => {
    if (!epreuve) return jeux.length > 1 ? ligne.formats : null;
    if (epreuve.participants === 'joueurs') return ligne.duel;
    return epreuve.titulaires === null ? ligne.teams : ligne.teamsDe(epreuve.titulaires);
  };

  const inscrits = (tournoi: LigneTournoi): ReactNode => {
    const nombre = formaterNombre(tournoi.inscrits, langue);
    // Les places valent par jeu : avec plusieurs jeux, aucun total
    const places = tournoi.jeux.length === 1 ? tournoi.places : null;
    const texte =
      places === null
        ? ligne.inscrits(nombre, tournoi.inscrits)
        : ligne.surPlaces(nombre, formaterNombre(places, langue));
    if (tournoi.statut !== 'a-venir' || !tournoi.ouverture) return texte;

    const ouverture = ligne.ouverture(jourCourt(tournoi.ouverture, langue));
    if (tournoi.inscrits === 0 && places === null) return ouverture.charAt(0).toUpperCase() + ouverture.slice(1);
    return (
      <>
        <span>{tournoi.inscrits === 0 ? ligne.places(formaterNombre(places!, langue), places!) : texte}</span>{' '}
        <span className="c-tournament-directory__ouverture">{ouverture}</span>
      </>
    );
  };

  const dates = ({ debut, fin }: LigneTournoi) => {
    const premier = morceaux(debut, langue);
    const dernier = morceaux(fin, langue);
    return (
      <p className="c-tournament-directory__date">
        <time dateTime={debut}>
          <span className="c-tournament-directory__numero">{premier.numero}</span>{' '}
          <span className="c-tournament-directory__semaine">{premier.semaine}</span>{' '}
          <span className="c-tournament-directory__mois">{premier.mois}</span>
          {premier.annee !== annee && (
            <>
              {' '}
              <span className="c-tournament-directory__annee">{premier.annee}</span>
            </>
          )}
        </time>
        {fin !== debut && (
          <>
            {' '}
            <span className="c-tournament-directory__fin">
              <time dateTime={fin}>{ligne.au(jourCourt(fin, langue))}</time>
              {dernier.annee !== annee && ` ${dernier.annee}`}
            </span>
          </>
        )}
      </p>
    );
  };

  return (
    <ul role="list" className="c-tournament-directory">
      {tournois.map((tournoi) => {
        const { slug, nom, statut, label, jeux, departement } = tournoi;
        const href = adresse(slug);
        // Les textes saisis dans une autre langue que la page le disent
        const lang = tournoi.langue === langue ? undefined : tournoi.langue;
        const texteFormat = format(tournoi);
        return (
          <li key={slug}>
            <article className="c-tournament-directory__ligne">
              <h2 className="c-tournament-directory__nom" lang={lang}>
                {href ? <a href={href}>{nom}</a> : nom}
              </h2>
              {dates(tournoi)}
              <span className="c-tournament-directory__code" aria-hidden="true">
                <span className="c-tournament-directory__sigle">{jeux[0]!.code}</span>
                {jeux.length > 1 && (
                  <span className="c-tournament-directory__autres">{ligne.autres(jeux.length - 1)}</span>
                )}
              </span>
              <p className="c-tournament-directory__origine">
                {label === 'homologue' ? (
                  // « c-label » ne connaît que deux origines
                  <span className="c-label c-label--dense">{textes.labels.homologue}</span>
                ) : (
                  <Label type={label} langue={langue} dense />
                )}{' '}
                <span className="c-tournament-directory__jeux">{jeux.map((jeu) => jeu.nom).join(', ')}</span>
              </p>
              <p className="c-tournament-directory__lieu">
                {tournoi.en_ligne ? (
                  <span className="c-tournament-directory__salle">{textes.enLigne}</span>
                ) : (
                  <>
                    <span className="c-tournament-directory__salle" lang={lang}>
                      {tournoi.lieu}
                    </span>
                    {departement && (
                      <>
                        {' '}
                        <span className="c-tournament-directory__departement">{departement.nom}</span>
                      </>
                    )}
                  </>
                )}
              </p>
              {texteFormat && <p className="c-tournament-directory__format">{texteFormat}</p>}
              <p className="c-tournament-directory__inscrits">{inscrits(tournoi)}</p>
              <p className="c-tournament-directory__statut">
                <Status statut={statut} langue={langue} />
              </p>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
