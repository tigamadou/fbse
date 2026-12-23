import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import './empty-state.scss';

type Proprietes = {
  titre: string;
  explication: string;
  /** `href` : adresse finale, déjà localisée */
  action?: { libelle: string; href: string };
  niveau?: 2 | 3;
};

/** Rien à montrer : pourquoi, et comment en sortir. */
export function EmptyState({ titre, explication, action, niveau = 2 }: Proprietes): ReactNode {
  const Titre = `h${niveau}` as const;
  return (
    <div className="c-empty-state">
      <span className="c-empty-state__signe" aria-hidden="true" />
      <Titre className="c-empty-state__titre">{titre}</Titre>
      <p className="c-empty-state__explication">{explication}</p>
      {action && (
        <Button variante="secondaire" href={action.href}>
          {action.libelle}
        </Button>
      )}
    </div>
  );
}
