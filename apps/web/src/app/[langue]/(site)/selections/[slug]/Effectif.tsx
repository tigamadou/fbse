import type { ReactNode } from 'react';
import type { Selection } from '@/api/selections';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import ficheSelectionEn from '@/i18n/dictionnaires/fiche-selection.en';
import ficheSelectionFr from '@/i18n/dictionnaires/fiche-selection.fr';
import type { Langue } from '@/i18n/langues';
import './selection.scss';

type Proprietes = { effectif: Selection['effectif']; langue: Langue };
type Joueur = Selection['effectif'][number];

const textesDe = (langue: Langue) => choisir(langue, { fr: ficheSelectionFr, en: ficheSelectionEn });

/** « 4 joueurs · 1 remplaçant » ; une part à zéro est omise. */
export function composition(effectif: Selection['effectif'], langue: Langue): string {
  const t = textesDe(langue);
  const remplacants = effectif.filter(({ statut }) => statut === 'remplacant').length;
  const titulaires = effectif.length - remplacants;

  return [titulaires > 0 && t.titulaires(titulaires), remplacants > 0 && t.remplacants(remplacants)]
    .filter(Boolean)
    .join(' · ');
}

/** Une information absente, ou retenue par l'API, ne laisse ni texte, ni marque, ni emplacement. */
function LigneJoueur({ joueur, langue }: { joueur: Joueur; langue: Langue }): ReactNode {
  const t = textesDe(langue);
  const { pseudo, statut, capitaine, selections, rang, image } = joueur;
  const role = [t[statut], capitaine && t.capitaine].filter(Boolean).join(' · ');
  const stats = [selections !== null && t.nbSelections(selections), rang !== null && t.rang(rang)]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="p-selection__joueur">
      {/* La même boîte avec ou sans portrait */}
      <span className="p-selection__avatar" aria-hidden="true">
        {image && <Photo image={image} sizes="(min-width: 1024px) 250px, (min-width: 768px) 30vw, 44px" />}
      </span>
      <p className="p-selection__identite">
        <span className="p-selection__pseudo">{pseudo}</span>
        <span className="p-selection__role">{role}</span>
        {stats && <span className="p-selection__stats">{stats}</span>}
      </p>
    </li>
  );
}

/** Les joueurs dans l'ordre reçu, sans lien : leurs fiches n'existent pas encore. Rien sans joueur. */
export function Effectif({ effectif, langue }: Proprietes): ReactNode {
  if (effectif.length === 0) return null;

  return (
    <section className="p-selection__effectif">
      <h2 className="p-selection__intertitre">{textesDe(langue).effectif}</h2>
      <ul className="p-selection__joueurs" role="list">
        {effectif.map((joueur, position) => (
          // Un pseudo n'est pas unique, et la liste n'est jamais réordonnée
          <LigneJoueur key={position} joueur={joueur} langue={langue} />
        ))}
      </ul>
    </section>
  );
}
