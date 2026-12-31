'use client';

import type { PointerEvent, ReactNode } from 'react';
import type { MatchServi } from '@/api/bracket';
import { type Disposition, NOEUD } from './disposition';
import type { Point, Taille, Vue } from './vue';

type Proprietes = {
  disposition: Disposition;
  matchs: MatchServi[];
  selection: number | null;
  vue: Vue;
  cadre: Taille;
  /** Centre la vue sur ce point du tableau. */
  onCentrer: (point: Point) => void;
};

/** Vue d'ensemble, à la souris seulement : au clavier, les flèches et « Ajuster » font le même travail. */
export function MiniCarte({ disposition, matchs, selection, vue, cadre, onCentrer }: Proprietes): ReactNode {
  const { largeur, hauteur, noeuds } = disposition;
  const directs = new Set(matchs.filter((m) => m.etat === 'en-direct').map((m) => m.numero));
  // Le cadre de la vue, borné au dessin : un cadre plus grand que le tableau ne laisse pas de traits épars
  const borner = (valeur: number, max: number) => Math.min(max, Math.max(0, valeur));
  const gauche = borner(-vue.x / vue.z, largeur);
  const haut = borner(-vue.y / vue.z, hauteur);
  const droite = borner((cadre.largeur - vue.x) / vue.z, largeur);
  const bas = borner((cadre.hauteur - vue.y) / vue.z, hauteur);

  const viser = (evenement: PointerEvent<SVGSVGElement>) => {
    const boite = evenement.currentTarget.getBoundingClientRect();
    // Le dessin garde ses proportions, centré dans sa boîte
    const echelle = Math.min(boite.width / largeur, boite.height / hauteur);
    onCentrer({
      x: (evenement.clientX - boite.left - (boite.width - largeur * echelle) / 2) / echelle,
      y: (evenement.clientY - boite.top - (boite.height - hauteur * echelle) / 2) / echelle,
    });
  };

  return (
    <div className="c-bracket-canvas__mini" aria-hidden="true">
      <svg
        viewBox={`0 0 ${largeur} ${hauteur}`}
        focusable="false"
        onPointerDown={(evenement) => {
          evenement.currentTarget.setPointerCapture?.(evenement.pointerId);
          viser(evenement);
        }}
        onPointerMove={(evenement) => {
          if (evenement.buttons & 1) viser(evenement);
        }}
      >
        {noeuds.map(({ numero, x, y, exempt }) => {
          // Le direct se voit aussi à sa taille, en noir et blanc
          const direct = directs.has(numero);
          const classes = ['c-bracket-canvas__repere'];
          if (exempt) classes.push('is-exempt');
          if (direct) classes.push('is-direct');
          if (numero === selection) classes.push('is-choisi');
          const taille = NOEUD.hauteur * (direct ? 1.1 : 0.6);
          return (
            <rect
              key={numero}
              className={classes.join(' ')}
              x={x}
              y={y + (NOEUD.hauteur - taille) / 2}
              width={NOEUD.largeur}
              height={taille}
            />
          );
        })}
        <rect className="c-bracket-canvas__champ" x={gauche} y={haut} width={droite - gauche} height={bas - haut} />
      </svg>
    </div>
  );
}
