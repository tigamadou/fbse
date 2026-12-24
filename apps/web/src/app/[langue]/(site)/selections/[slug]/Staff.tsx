import type { ReactNode } from 'react';
import type { Selection } from '@/api/selections';
import { choisir } from '@/i18n/dictionnaire';
import ficheSelectionEn from '@/i18n/dictionnaires/fiche-selection.en';
import ficheSelectionFr from '@/i18n/dictionnaires/fiche-selection.fr';
import type { Langue } from '@/i18n/langues';
import './selection.scss';

type Proprietes = { staff: Selection['staff']; langue: Langue };

/** L'encadrement dans l'ordre reçu ; rien sans membre. */
export function Staff({ staff, langue }: Proprietes): ReactNode {
  if (staff.length === 0) return null;

  return (
    <section className="p-selection__staff">
      <h2 className="p-selection__intertitre">
        {choisir(langue, { fr: ficheSelectionFr, en: ficheSelectionEn }).staff}
      </h2>
      <ul role="list">
        {staff.map((membre, position) => (
          // Un nom n'est pas unique, et la liste n'est jamais réordonnée
          <li key={position} className="p-selection__membre">
            <span className="p-selection__rond" aria-hidden="true" />
            <p className="p-selection__identite">
              <strong className="p-selection__nom">{membre.nom}</strong>
              <span className="p-selection__fonction" lang={membre.langue === langue ? undefined : membre.langue}>
                {membre.role}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
