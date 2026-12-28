import type { CSSProperties, ReactNode } from 'react';
import type { Epreuve, FicheTournoi } from '@/api/fiche-tournoi';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { formaterDate, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { Label } from '../Label/Label';
import { Photo } from '../Photo/Photo';
import { Status } from '../Status/Status';
import { heureDuBenin, jourEtMois } from './dates';
import '../Label/label.scss';
import './tournament-header.scss';

type Proprietes = {
  tournoi: FicheTournoi;
  langue: Langue;
  partage: ReactNode;
  agenda?: string;
  adresseLieu?: string;
  adresseOrganisateur?: string;
};

type Textes = typeof ficheTournoiFr | typeof ficheTournoiEn;
type Fait = { libelle: string; valeur: ReactNode };

const format = ({ nom, participants, titulaires }: Epreuve, t: Textes) =>
  `${nom} · ${participants === 'joueurs' ? t.solo : t.teams(titulaires)}`;

/** « 96 / 128 » et sa jauge, ou « 12 inscrits » sans limite de places. */
function Occupation({ epreuve, langue, t }: { epreuve: Epreuve; langue: Langue; t: Textes }): ReactNode {
  const { inscrits, places } = epreuve;
  const nombre = formaterNombre(inscrits, langue);
  if (places === null) return <span>{t.inscrits(nombre, inscrits)}</span>;

  const part = { '--c-tournament-header-part': `${Math.min(100, (inscrits / places) * 100)}%` } as CSSProperties;
  return (
    <span className="c-tournament-header__occupation">
      <span>{`${nombre} / ${formaterNombre(places, langue)}`}</span>
      {/* Le nombre est écrit à côté : la jauge n'ajoute rien à lire */}
      <span className="c-tournament-header__jauge" style={part} aria-hidden="true" />
    </span>
  );
}

function faits({ tournoi, langue, adresseLieu, adresseOrganisateur }: Proprietes, t: Textes): Fait[] {
  const { jeux, debut, fin, heure, lieu, organisateur } = tournoi;
  const unique = jeux.length === 1 ? jeux[0] : undefined;
  // Un texte servi, avec sa langue quand ce n'est pas celle de la page
  const servi = (texte: string, adresse?: string) => {
    const lang = tournoi.langue === langue ? undefined : tournoi.langue;
    if (adresse)
      return (
        <a href={adresse} lang={lang}>
          {texte}
        </a>
      );
    return <span lang={lang}>{texte}</span>;
  };
  const jour = (date: string) => <time dateTime={date}>{formaterDate(new Date(`${date}T00:00:00Z`), langue)}</time>;

  const toutes: Fait[] = [
    {
      libelle: unique ? t.entete.jeu : t.entete.jeux,
      valeur: unique ? (
        format(unique, t)
      ) : jeux.length > 0 ? (
        <ul className="c-tournament-header__jeux" role="list">
          {jeux.map((epreuve) => (
            <li key={epreuve.slug}>
              <span>{format(epreuve, t)}</span>
              <Occupation epreuve={epreuve} langue={langue} t={t} />
            </li>
          ))}
        </ul>
      ) : null,
    },
    {
      libelle: t.entete.date,
      valeur: (
        <>
          {jour(debut)}
          {heure && ` · ${[heureDuBenin(heure), t.heureDuBenin].filter(Boolean).join(' ')}`}
          {fin !== debut && <> – {jour(fin)}</>}
        </>
      ),
    },
    { libelle: t.entete.lieu, valeur: lieu && servi(lieu, tournoi.lieu_accueil ? adresseLieu : undefined) },
    {
      libelle: t.entete.organisateur,
      // null : la FBSE ; nom vide : communauté non publiée, ni ligne ni attribution à la FBSE
      valeur: organisateur === null ? 'FBSE' : organisateur.nom && servi(organisateur.nom, adresseOrganisateur),
    },
    {
      libelle: t.entete.inscrits,
      valeur: unique ? <Occupation epreuve={unique} langue={langue} t={t} /> : formaterNombre(tournoi.inscrits, langue),
    },
  ];

  return toutes.filter(({ valeur }) => valeur);
}

/** En-tête d'un tournoi, pleine largeur : il porte son conteneur et le `h1`. Le bouton de partage vient de la page. */
export function TournamentHeader(proprietes: Proprietes): ReactNode {
  const { tournoi, langue, partage, agenda } = proprietes;
  const t = choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn });
  const { statut, label, categorie, image, annulation, ouverture } = tournoi;
  const lang = tournoi.langue === langue ? undefined : tournoi.langue;
  const lienAgenda = statut === 'termine' || statut === 'annule' ? undefined : agenda;
  const dateOuverture = statut === 'a-venir' ? ouverture : null;
  const actions = Boolean(partage || lienAgenda);

  return (
    <header className="c-tournament-header">
      <div className="c-tournament-header__bandeau" aria-hidden={image ? undefined : true}>
        {image && <Photo image={image} sizes="100vw" prioritaire />}
      </div>
      <div className="l-container c-tournament-header__contenu">
        <div className="c-tournament-header__corps">
          <p className="c-tournament-header__reperes">
            <Status statut={statut} langue={langue} />
            {label === 'homologue' ? (
              <span className="c-label c-label--homologue">{t.homologue}</span>
            ) : (
              <Label type={label} langue={langue} />
            )}
            {categorie !== 'open' && <span className="c-tournament-header__categorie">{t.categories[categorie]}</span>}
          </p>
          <h1 className="c-tournament-header__titre" lang={lang}>
            {tournoi.nom}
          </h1>
          {statut === 'annule' && annulation && (
            <p className="c-tournament-header__annulation" lang={lang}>
              {annulation}
            </p>
          )}
          <dl className="c-tournament-header__faits">
            {faits(proprietes, t).map(({ libelle, valeur }) => (
              <div key={libelle} className="c-tournament-header__fait">
                <dt>{libelle}</dt>
                <dd>{valeur}</dd>
              </div>
            ))}
          </dl>
        </div>
        {(dateOuverture || actions) && (
          <div className="c-tournament-header__cote">
            {dateOuverture && (
              <p className="c-tournament-header__ouverture">{t.ouverture(jourEtMois(dateOuverture, langue))}</p>
            )}
            {actions && (
              <div className="c-tournament-header__actions">
                {partage}
                {lienAgenda && (
                  <Button variante="secondaire" href={lienAgenda}>
                    {t.agenda}
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
