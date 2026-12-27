import type { ReactNode } from 'react';
import type { FicheLieu } from '@/api/lieux';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import type { Langue } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { adresseItineraire } from './itineraire';
import './venue-header.scss';

type Proprietes = { lieu: FicheLieu; langue: Langue; partage: ReactNode };

/** En-tête d'un lieu, pleine largeur : il porte son propre conteneur et le `h1`. Le bouton de partage vient de la page. */
export function VenueHeader({ lieu, langue, partage }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: lieuxFr, en: lieuxEn });
  const { nom, adresse, ville, departement, homologue } = lieu;

  return (
    <header className="c-venue-header">
      <div className="l-container c-venue-header__contenu">
        <div className="c-venue-header__texte">
          {homologue && (
            <p className="c-venue-header__homologue">
              <span className="c-venue-header__pastille" aria-hidden="true" />
              {t.homologue}
            </p>
          )}
          <h1 className="c-venue-header__titre">{nom}</h1>
          {adresse && <p className="c-venue-header__adresse">{adresse}</p>}
          <p className="c-venue-header__lieu">{`${ville} · ${departement.nom}`}</p>
        </div>
        <div className="c-venue-header__actions">
          <Button variante="tertiaire" href={adresseItineraire(lieu)} target="_blank" rel="noopener noreferrer">
            {t.itineraire}
            <span className="u-sr-only">{` ${t.nouvelOnglet}`}</span>
          </Button>
          {partage}
        </div>
      </div>
    </header>
  );
}
