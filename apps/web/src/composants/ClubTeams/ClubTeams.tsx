import type { ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { FicheAssociation } from '@/api/associations';
import type { Langue } from '@/i18n/langues';
import { Card } from '../Card/Card';
import { vignette } from '../Card/vignette';
import './club-teams.scss';

type Proprietes = { teams: FicheAssociation['teams']; langue: Langue; adresse: Adresse };

/** Les teams d'un club. Sans titre : il est à la page ; sans team, rien. */
export function ClubTeams({ teams, langue, adresse }: Proprietes): ReactNode {
  if (teams.length === 0) return null;

  return (
    <ul role="list" className="c-club-teams">
      {teams.map(({ slug, nom, tag, logo, ville, membres, jeux }) => (
        <li key={slug}>
          <Card
            type="team"
            niveau={3}
            langue={langue}
            href={adresse(slug)}
            nom={nom}
            tag={tag}
            jeu={jeux.map((jeu) => jeu.nom).join(' · ')}
            ville={ville}
            // Spec 3c, § 17 : un effectif à zéro ne s’affiche pas ; la carte l’écrirait
            membres={membres || undefined}
            image={vignette(logo, '52px')}
          />
        </li>
      ))}
    </ul>
  );
}
