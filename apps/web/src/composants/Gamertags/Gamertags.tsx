import type { ReactNode } from 'react';
import type { FicheJoueur } from '@/api/fiche-joueur';
import type { Langue } from '@/i18n/langues';
import './gamertags.scss';

type Proprietes = { gamertags: FicheJoueur['gamertags']; langue: Langue };

/** Identifiants d'un joueur, textes libres dans l'ordre reçu : jamais des liens, jamais traduits. */
export function Gamertags({ gamertags }: Proprietes): ReactNode {
  if (gamertags.length === 0) return null;

  return (
    <dl className="c-gamertags">
      {gamertags.map(({ plateforme, identifiant }, rang) => (
        // Le rang : deux lignes peuvent être identiques
        <div key={rang} className="c-gamertags__ligne">
          <dt>{plateforme}</dt>
          <dd translate="no">{identifiant}</dd>
        </div>
      ))}
    </dl>
  );
}
