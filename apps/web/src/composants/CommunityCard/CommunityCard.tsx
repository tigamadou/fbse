import type { ReactNode } from 'react';
import type { Accueil } from '@/api/contenus';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './community-card.scss';

type Proprietes = {
  communaute: Accueil['communautes'][number];
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
};

/** Carte d'une communauté : couverture, sigle, nom, jeux, ville, membres (s'il y en a) et plateformes. */
export function CommunityCard({ communaute, langue, href }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });
  const { nom, sigle, jeux, ville, membres, plateformes, image } = communaute;
  // À partir de trois jeux, la ligne n'en nomme aucun
  const cites = jeux.length > 2 ? textes.multiJeux : jeux.join(' · ');
  const mot = new Intl.PluralRules(langue).select(membres) === 'one' ? textes.membre : textes.membres;

  return (
    <article className="c-community-card">
      {/* Le titre vient en premier dans le document ; la feuille de style place le média */}
      <h3 className="c-community-card__titre">
        {href ? (
          <a className="c-community-card__lien" href={href}>
            {nom}
          </a>
        ) : (
          nom
        )}
      </h3>
      <p className="c-community-card__lieu">{`${cites} · ${ville ?? textes.nationale}`}</p>
      {/* Zéro membre déclaré n'est pas affiché ; sans plateforme non plus, aucun pied */}
      {(membres > 0 || plateformes.length > 0) && (
        <div className="c-community-card__pied">
          {membres > 0 && (
            <p className="c-community-card__membres">
              <b>{formaterNombre(membres, langue)}</b>
              {` ${mot}`}
            </p>
          )}
          {plateformes.length > 0 && (
            <ul className="c-community-card__plateformes" aria-label={textes.plateformes}>
              {plateformes.map((plateforme) => (
                <li key={plateforme}>{plateforme}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="c-community-card__media">
        <div className="c-community-card__couverture">
          {image && <Photo image={image} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 46vw, 260px" />}
        </div>
        <span className="c-community-card__sigle" aria-hidden="true">
          {sigle}
        </span>
      </div>
    </article>
  );
}
