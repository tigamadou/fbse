import type { ReactNode } from 'react';
import type { PhotoDeLieu } from '@/api/lieux';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './venue-gallery.scss';

type Proprietes = { photos: PhotoDeLieu[]; langue: Langue };

/** Photos montrées d'emblée : la grande et les trois petites. */
const MONTREES = 4;

/**
 * La case d'une photo suit la grille de la feuille de style à partir de 768 px, et fait 300 px en dessous. La quatrième
 * compte sur deux colonnes : c'est son cas à quatre photos, et dès que « + N photos » est ouvert.
 */
function largeurs(rang: number, nombre: number): string {
  let part = rang === 0 || rang === MONTREES - 1 ? '50vw' : '25vw';
  if (nombre === 1) part = '100vw';
  else if (nombre === 2) part = '50vw';
  else if (nombre === 3) part = rang === 0 ? '66vw' : '33vw';

  return `(min-width: 768px) ${part}, 300px`;
}

/**
 * Photos d'un lieu, pleine largeur : elle porte son propre conteneur. Au-delà de quatre, les autres attendent dans un
 * `<details>` : elles se montrent sans JavaScript, et ne sont pas demandées tant qu'il est fermé.
 */
export function VenueGallery({ photos, langue }: Proprietes): ReactNode {
  if (photos.length === 0) return null;
  const { galerie } = choisir(langue, { fr: lieuxFr, en: lieuxEn });
  const autres = photos.slice(MONTREES);
  const vignette = ({ image, description, langue: servie }: PhotoDeLieu, rang: number) => (
    <li key={rang} lang={servie === langue ? undefined : servie}>
      <Photo image={image} description={description} sizes={largeurs(rang, photos.length)} prioritaire={rang === 0} />
    </li>
  );

  return (
    <div className={`c-venue-gallery c-venue-gallery--${Math.min(photos.length, MONTREES + 1)} l-container`}>
      {/* Focalisable : sous md, la rangée défile au clavier */}
      <ul role="list" className="c-venue-gallery__rangee" tabIndex={0} aria-label={galerie.titre}>
        {photos.slice(0, MONTREES).map(vignette)}
        {autres.length > 0 && (
          <li className="c-venue-gallery__suite">
            <details>
              <summary>
                <span className="c-venue-gallery__plus">{galerie.plus(autres.length)}</span>
                <span className="c-venue-gallery__moins">{galerie.moins}</span>
              </summary>
              <ul role="list" className="c-venue-gallery__autres">
                {autres.map((photo, rang) => vignette(photo, MONTREES + rang))}
              </ul>
            </details>
          </li>
        )}
      </ul>
    </div>
  );
}
