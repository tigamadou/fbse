import type { ReactNode } from 'react';
import type { Bureau } from '@/api/bureau';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './member-card.scss';

type Proprietes = {
  membre: Bureau['membres'][number];
  /** Celle de la page */
  langue: Langue;
  /** Niveau du titre qui porte le nom */
  niveau?: 2 | 3;
};

/** Un élu : portrait, fonction, nom et présentation. */
export function MemberCard({ membre, langue, niveau = 3 }: Proprietes): ReactNode {
  const Titre = `h${niveau}` as const;
  // Texte non traduit : marqué pour les lecteurs d'écran ; un nom propre ne l'est jamais
  const lang = membre.langue === langue ? undefined : membre.langue;

  return (
    <article className="c-member-card">
      <div className="c-member-card__media" aria-hidden={membre.image ? undefined : true}>
        {/* Décorative : le nom voisin identifie la personne */}
        {membre.image && <Photo image={membre.image} description="" sizes="(min-width: 768px) 120px, 64px" />}
      </div>
      <div className="c-member-card__texte">
        {membre.fonction && (
          <p className="c-member-card__fonction" lang={lang}>
            {membre.fonction}
          </p>
        )}
        <Titre className="c-member-card__nom">{membre.nom}</Titre>
        {membre.presentation && (
          <p className="c-member-card__presentation" lang={lang}>
            {membre.presentation}
          </p>
        )}
      </div>
    </article>
  );
}
