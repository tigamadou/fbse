import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { FicheCommunaute } from '@/api/communautes';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './community-header.scss';

type Proprietes = {
  communaute: FicheCommunaute;
  langue: Langue;
  adresseLieu: Adresse;
  /** Le bloc « Rejoindre » composé par la page : son titre et `JoinLinks` */
  rejoindre: ReactNode;
};

/** En-tête d'une communauté, pleine largeur : il porte son conteneur et le `h1`. Une donnée absente ne laisse rien. */
export function CommunityHeader({ communaute, langue, adresseLieu, rejoindre }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: communautesFr, en: communautesEn });
  const { nom, sigle, image, jeux, ville, departement, type, lieu, presentation } = communaute;
  const { membres, tournois, liens, creation } = communaute;
  const fiche = lieu && adresseLieu(lieu.slug);
  const nombre = (valeur: number) => (valeur > 0 ? formaterNombre(valeur, langue) : null);
  const chiffres = [
    { libelle: t.chiffres.membres, valeur: nombre(membres), mention: t.annonces },
    { libelle: t.chiffres.tournois, valeur: nombre(tournois.nombre) },
    { libelle: t.chiffres.plateformes, valeur: nombre(liens.length) },
    // Une année ne porte pas de séparateur de milliers
    { libelle: t.chiffres.creation, valeur: creation },
  ].filter(({ valeur }) => valeur);

  return (
    <header className="c-community-header">
      <div className="l-container c-community-header__contenu">
        <div className="c-community-header__identite">
          <div className="c-community-header__logo" aria-hidden="true">
            {image ? (
              <Photo image={image} prioritaire sizes="(min-width: 768px) 136px, 72px" />
            ) : (
              <span className="c-community-header__repli">{sigle}</span>
            )}
          </div>
          <div className="c-community-header__texte">
            <h1 className="c-community-header__titre">{nom}</h1>
            <ul role="list" className="c-community-header__infos">
              {jeux.length > 0 && <li>{jeux.map((jeu) => jeu.nom).join(' · ')}</li>}
              <li>{ville && departement ? `${ville}, ${departement.nom}` : t.nationale}</li>
              <li>{t.communauteDe[type]}</li>
            </ul>
            {lieu && (
              <p className="c-community-header__lieu">
                <span className="c-community-header__libelle">{t.lieuHabituel}</span>
                {fiche ? (
                  <a className="c-community-header__lien" href={fiche}>
                    {lieu.nom}
                  </a>
                ) : (
                  <span>{lieu.nom}</span>
                )}
              </p>
            )}
          </div>
        </div>
        {/* Juste après le nom dans le document : la grille seule le place à droite sur grand écran */}
        {rejoindre && <div className="c-community-header__rejoindre">{rejoindre}</div>}
        {(presentation || chiffres.length > 0) && (
          <div className="c-community-header__suite">
            {presentation && (
              <p
                className="c-community-header__presentation"
                lang={communaute.langue === langue ? undefined : communaute.langue}
              >
                {presentation}
              </p>
            )}
            {chiffres.length > 0 && (
              <dl className="c-community-header__chiffres">
                {chiffres.map(({ libelle, valeur, mention }) => (
                  <div key={libelle} className="c-community-header__chiffre">
                    <dt className="c-community-header__libelle">{libelle}</dt>
                    <dd className="c-community-header__valeur">
                      {valeur}
                      {mention && <span className="c-community-header__mention">{mention}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
