import { type ReactNode, useId } from 'react';
import type { FicheAssociation } from '@/api/associations';
import { choisir } from '@/i18n/dictionnaire';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './association-header.scss';

type Proprietes = { association: FicheAssociation; langue: Langue };

/**
 * En-tête d'une association, pleine largeur : il porte son propre conteneur et le `h1`. Une donnée absente ne laisse
 * rien. Les contacts sont ceux de l'association, jamais d'une personne.
 */
export function AssociationHeader({ association, langue }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: associationsFr, en: associationsEn }).fiche;
  const nomContact = useId();
  const { nom, sigle, logo, ville, departement, presentation, telephone, courriel, site } = association;
  // Seule une adresse web devient un lien, quoi que serve l'API
  const adresseSite = /^https?:\/\//i.test(site) ? site : null;

  const contacts = [
    telephone && {
      libelle: t.telephone,
      lien: (
        <a className="c-association-header__lien" href={`tel:${telephone.replace(/\s/g, '')}`}>
          {telephone}
        </a>
      ),
    },
    courriel && {
      libelle: t.courriel,
      lien: (
        <a className="c-association-header__lien" href={`mailto:${courriel}`}>
          {courriel}
        </a>
      ),
    },
    adresseSite && {
      libelle: t.site,
      lien: (
        <a className="c-association-header__lien" href={adresseSite} target="_blank" rel="noopener noreferrer">
          {adresseSite.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
          <span className="u-sr-only">{` ${t.nouvelOnglet}`}</span>
        </a>
      ),
    },
  ].filter((contact) => !!contact);

  return (
    <header className="c-association-header">
      <div className="l-container c-association-header__contenu">
        <div className="c-association-header__logo" aria-hidden="true">
          {logo ? (
            <Photo image={logo} prioritaire sizes="(min-width: 768px) 136px, 72px" />
          ) : (
            <span className="c-association-header__repli">{sigle}</span>
          )}
        </div>
        <div className="c-association-header__nom">
          <h1 className="c-association-header__titre">{nom}</h1>
          <p className="c-association-header__sigle">{sigle}</p>
        </div>
        <div className="c-association-header__corps">
          <p className="c-association-header__lieu">{`${ville}, ${departement.nom}`}</p>
          {presentation && (
            <p
              className="c-association-header__presentation"
              lang={association.langue === langue ? undefined : association.langue}
            >
              {presentation}
            </p>
          )}
          {contacts.length > 0 && (
            <>
              <p className="u-sr-only" id={nomContact}>
                {t.contact}
              </p>
              <dl className="c-association-header__contact" aria-labelledby={nomContact}>
                {contacts.map(({ libelle, lien }) => (
                  <div key={libelle} className="c-association-header__ligne">
                    <dt>{libelle}</dt>
                    <dd>{lien}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
