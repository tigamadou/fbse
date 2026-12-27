import type { ReactNode } from 'react';
import type { FicheLieu } from '@/api/lieux';
import type { Langue } from '@/i18n/langues';
import './venue-contact.scss';

type Proprietes = { responsable: NonNullable<FicheLieu['responsable']>; langue: Langue };

/**
 * Le responsable d'un lieu, pour sa fiche seule : l'API ne le rend qu'avec son accord daté. Sans titre de bloc ni
 * conteneur : ils sont à la page. `langue` fait partie du contrat ; aucun texte n'en dépend.
 */
export function VenueContact({ responsable: { nom, telephone, courriel } }: Proprietes): ReactNode {
  if (!nom && !telephone && !courriel) return null;

  return (
    <address className="c-venue-contact">
      {nom && <p className="c-venue-contact__nom">{nom}</p>}
      {telephone && <a href={`tel:${telephone.replace(/[^\d+]/g, '')}`}>{telephone}</a>}
      {courriel && <a href={`mailto:${courriel}`}>{courriel}</a>}
    </address>
  );
}
