import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { LigneLieu } from '@/api/lieux';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './venue-directory.scss';

type Proprietes = { langue: Langue; lieux: LigneLieu[]; adresse: Adresse };

const SIZES = '(min-width: 1440px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 72px';

/** Annuaire des lieux : une liste sous 768 px, des cartes au-delà. Il ne trie ni ne filtre ; vide, les états sont à la page. */
export function VenueDirectory({ langue, lieux, adresse }: Proprietes): ReactNode {
  if (lieux.length === 0) return null;
  const textes = choisir(langue, { fr: lieuxFr, en: lieuxEn });
  const info = (modificateur: string, texte: string) => (
    <li className={`c-venue-directory__info c-venue-directory__info--${modificateur}`}>{texte}</li>
  );
  // Un nombre absent ou nul ne s'affiche pas
  const chiffre = (modificateur: 'places' | 'postes' | 'tournois', nombre: number | null) =>
    nombre ? info(modificateur, textes[modificateur](formaterNombre(nombre, langue), nombre)) : null;

  return (
    <ul role="list" className="c-venue-directory">
      {lieux.map(({ slug, nom, ville, departement, capacite, postes, tournois, photo }) => {
        const href = adresse(slug);

        return (
          <li key={slug}>
            <article className="c-venue-directory__carte">
              <div className="c-venue-directory__image" aria-hidden={photo ? undefined : true}>
                {photo && <Photo image={photo.image} sizes={SIZES} />}
              </div>
              <h2 className="c-venue-directory__nom">
                {href ? (
                  <a className="c-venue-directory__lien" href={href}>
                    {nom}
                  </a>
                ) : (
                  nom
                )}
              </h2>
              <ul role="list" className="c-venue-directory__lieu">
                {info('ville', ville)}
                {info('departement', departement.nom)}
              </ul>
              {(capacite || postes || tournois > 0) && (
                <ul role="list" className="c-venue-directory__chiffres">
                  {chiffre('places', capacite)}
                  {chiffre('postes', postes)}
                  {chiffre('tournois', tournois)}
                </ul>
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
