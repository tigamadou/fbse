import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { LigneCommunaute } from '@/api/communautes';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { formaterNombre } from '@/i18n/formats';
import { type Langue, localiser } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { adresseComplete, sansSchema } from '../SharePanel/adresses';
import { QrGroupe } from './QrGroupe';
import './community-directory.scss';

type Proprietes = {
  langue: Langue;
  communautes: LigneCommunaute[];
  adresse: Adresse;
  /** Niveau des titres de carte : 3 sous le titre d'un bloc. */
  niveau?: 2 | 3;
};

/** Cartes des communautés : annuaire et « Communautés similaires ». Sans communauté, les états vides sont à la page. */
export function CommunityDirectory({ langue, communautes, adresse, niveau = 2 }: Proprietes): ReactNode {
  if (communautes.length === 0) return null;
  const t = choisir(langue, { fr: communautesFr, en: communautesEn });
  const { plateformes: libellePlateformes } = choisir(langue, { fr: cartesFr, en: cartesEn });
  const Titre = `h${niveau}` as const;

  return (
    <ul role="list" className="c-community-directory">
      {communautes.map((communaute) => {
        const { slug, nom, sigle, jeux, ville, type, membres, plateformes, lien } = communaute;
        const fiche = adresse(slug);
        const premiere = plateformes.at(0);
        // Les boutons mènent au premier lien publié
        const jonction = premiere && {
          nom: premiere.nom,
          chemin: `/${lien.prefixe}/${lien.code}/${premiere.service}`,
          adresse: sansSchema(`${adresseComplete(lien)}/${premiere.service}`),
        };
        const infos = [
          jeux.length > 2 ? t.multiJeux : jeux.map((jeu) => jeu.nom).join(' · '),
          t.qualificatif[type],
          ville ?? t.nationale,
        ];

        return (
          <li key={slug}>
            <article className="c-community-directory__carte">
              <div className="c-community-directory__identite">
                <span className="c-community-directory__sigle" aria-hidden="true">
                  {sigle}
                </span>
                <div className="c-community-directory__nom">
                  <Titre className="c-community-directory__titre">
                    {fiche ? (
                      <a className="c-community-directory__lien" href={fiche}>
                        {nom}
                      </a>
                    ) : (
                      nom
                    )}
                  </Titre>
                  <p className="c-community-directory__infos">{infos.filter(Boolean).join(' · ')}</p>
                </div>
              </div>
              {(jonction || membres > 0) && (
                <div className="c-community-directory__ligne">
                  {jonction && (
                    <ul role="list" className="c-community-directory__plateformes" aria-label={libellePlateformes}>
                      {plateformes.map((plateforme) => (
                        <li key={plateforme.service}>{plateforme.nom}</li>
                      ))}
                    </ul>
                  )}
                  {membres > 0 && (
                    <p className="c-community-directory__membres">
                      {t.membres(formaterNombre(membres, langue), membres)}
                    </p>
                  )}
                </div>
              )}
              {jonction ? (
                <div className="c-community-directory__actions">
                  {/* Le lien court, jamais l'adresse du groupe ; il n'est pas localisé */}
                  <Button href={jonction.chemin} target="_blank" rel="nofollow noopener noreferrer">
                    {t.rejoindre(jonction.nom)}
                    <span className="u-sr-only">{`, ${nom} ${t.nouvelOnglet}`}</span>
                  </Button>
                  <QrGroupe
                    pleinEcran={localiser(langue, `/qr${jonction.chemin}`)}
                    image={`/qr${jonction.chemin}.svg`}
                    adresse={jonction.adresse}
                    titre={nom}
                    fiche={fiche}
                    libelles={{
                      ouvrir: t.qr.ouvrir(nom),
                      fermer: t.qr.fermer,
                      image: t.qr.image(jonction.adresse),
                      consigne: t.qr.consigne(jonction.nom),
                      fiche: t.voirFiche,
                    }}
                  />
                </div>
              ) : (
                fiche && (
                  <div className="c-community-directory__actions">
                    <Button variante="secondaire" href={fiche}>
                      {t.voirFiche}
                    </Button>
                  </div>
                )
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
