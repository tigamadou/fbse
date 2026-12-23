import { Fragment, type ReactNode } from 'react';
import type { Segment } from '@/api/contenus';
import type { Langue } from '@/i18n/langues';
import { adresseDeLien } from './lien';

function habiller({ texte, gras, italique }: Segment, cle: number): ReactNode {
  const penche = italique ? <em key={cle}>{texte}</em> : texte;
  return gras ? <strong key={cle}>{penche}</strong> : penche;
}

/** Les segments voisins de même lien : un lien partiellement en gras ne fait pas deux arrêts au clavier. */
function regrouper(segments: Segment[]): Segment[][] {
  const groupes: Segment[][] = [];
  for (const segment of segments) {
    const dernier = groupes.at(-1);
    if (segment.lien && dernier?.[0]?.lien === segment.lien) dernier.push(segment);
    else groupes.push([segment]);
  }
  return groupes;
}

/** Texte enrichi d'un article : gras, italique et lien, rien d'autre. */
export function TexteRiche({ segments, langue }: { segments: Segment[]; langue: Langue }): ReactNode {
  return regrouper(segments).map((groupe, rang) => {
    const contenu = groupe.map(habiller);
    const lien = groupe[0]!.lien;
    const adresse = lien ? adresseDeLien(lien, langue) : null;
    if (!adresse) return <Fragment key={rang}>{contenu}</Fragment>;

    return (
      <a
        key={rang}
        className="c-article-body__lien"
        href={adresse.href}
        // Même onglet, comme le pied de page
        rel={/^http/i.test(adresse.href) ? 'noopener noreferrer' : undefined}
      >
        {contenu}
      </a>
    );
  });
}
