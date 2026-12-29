import type { ReactNode } from 'react';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import type { Langue } from '@/i18n/langues';
import { adresseAvec, type Parametres } from '../FilterChips/adresse';
import './tournament-view-switch.scss';

type Proprietes = { langue: Langue; vue: 'liste' | 'calendrier'; parametres: Parametres };

/** Bascule entre l'annuaire des tournois et le calendrier : deux liens, rien tant qu'une des deux pages est fermée. */
export function TournamentViewSwitch({ langue, vue, parametres }: Proprietes): ReactNode {
  const liste = adresseDisponible('tournois', langue);
  const calendrier = adresseDisponible('calendrier', langue);
  if (!liste || !calendrier) return null;

  const textes = choisir(langue, { fr: habillageFr, en: habillageEn }).vues;
  const { jeu, departement } = parametres;
  const jeux = [jeu ?? []].flat();
  // Le calendrier ne filtre que sur un jeu : à plusieurs, aucun ne passe
  const gardes = { ...(jeux.length === 1 && { jeu: jeux[0] }), departement };
  const choix = [
    { cle: 'liste', adresse: liste, libelle: textes.liste },
    { cle: 'calendrier', adresse: calendrier, libelle: vue === 'calendrier' ? textes.mois : textes.calendrier },
  ];

  return (
    <nav className="c-tournament-view-switch" aria-label={textes.titre}>
      <ul role="list">
        {choix.map(({ cle, adresse, libelle }) => (
          <li key={cle}>
            <a
              className="c-tournament-view-switch__choix"
              href={adresseAvec(adresse, gardes)}
              aria-current={cle === vue ? 'true' : undefined}
            >
              {libelle}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
