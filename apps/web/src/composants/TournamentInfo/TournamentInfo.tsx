import type { ReactNode } from 'react';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { formaterDate, formaterHeure, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { adresseItineraire } from '../VenueHeader/itineraire';
import './tournament-info.scss';

/** Les informations pratiques : les lignes remplies, puis le lieu et son itinéraire. */
export function TournamentInfo({ tournoi, langue }: { tournoi: FicheTournoi; langue: Langue }): ReactNode {
  const t = choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn });
  const { statut, cloture, participation, lieu_accueil: lieu } = tournoi;
  // Un texte saisi, avec sa langue quand ce n'est pas celle de la page
  const saisi = (texte: string) =>
    texte && <span lang={tournoi.langue === langue ? undefined : tournoi.langue}>{texte}</span>;
  // L'heure s'écrit « 23 h 59 » dans les deux langues, à l'heure du Bénin
  const limite = (date: Date) =>
    [`${formaterDate(date, langue)} · ${formaterHeure(date, 'fr')}`, t.heureDuBenin].filter(Boolean).join(' ');

  const lignes: { libelle: string; valeur: ReactNode }[] = [
    { libelle: t.infos.accueil, valeur: saisi(tournoi.accueil) },
    { libelle: t.infos.materiel, valeur: saisi(tournoi.materiel) },
    { libelle: t.infos.spectateurs, valeur: saisi(tournoi.spectateurs) },
    { libelle: t.infos.age, valeur: t.infos.ans(tournoi.age_minimum) },
    {
      libelle: t.infos.participation,
      valeur: participation ? t.infos.francs(formaterNombre(participation, langue)) : t.infos.gratuite,
    },
    { libelle: t.infos.cloture, valeur: statut === 'a-venir' && cloture ? limite(new Date(cloture)) : null },
  ];

  return (
    <div className="c-tournament-info">
      <dl className="c-tournament-info__lignes">
        {lignes
          .filter(({ valeur }) => valeur)
          .map(({ libelle, valeur }) => (
            <div key={libelle} className="c-tournament-info__ligne">
              <dt>{libelle}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
      </dl>
      {lieu && (
        <div className="c-tournament-info__lieu">
          <p className="c-tournament-info__nom">{lieu.nom}</p>
          <p className="c-tournament-info__adresse">{[lieu.adresse, lieu.ville].filter(Boolean).join(', ')}</p>
          <a
            className="c-tournament-info__itineraire"
            href={adresseItineraire(lieu)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.itineraire}
            <span className="u-sr-only">{` ${t.nouvelOnglet}`}</span>
          </a>
        </div>
      )}
    </div>
  );
}
