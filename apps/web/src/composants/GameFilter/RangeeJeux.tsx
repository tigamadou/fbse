'use client';

import type { ReactNode } from 'react';

/**
 * La rangée des puces. Sous 768 px elle défile, et le navigateur ne déplace pas un lien déjà assez visible quand il
 * prend le focus : on l'amène à l'écran. Sans JavaScript, la liste et ses liens sont les mêmes.
 */
export function RangeeJeux({ titre, children }: { titre: string; children: ReactNode }): ReactNode {
  return (
    <ul
      role="list"
      className="c-game-filter"
      aria-label={titre}
      onFocus={({ target }) => target.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
    >
      {children}
    </ul>
  );
}
