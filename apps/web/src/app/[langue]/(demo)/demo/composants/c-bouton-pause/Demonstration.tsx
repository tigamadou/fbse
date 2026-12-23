'use client';

import { BoutonPause } from '@/defilement/BoutonPause';
import { useDefilement } from '@/defilement/useDefilement';

type Proprietes = {
  libelles: { pause: string; reprendre: string; precedent: string; suivant: string };
  images: string[];
};

/** Un défilement de textes : la zone suspend au survol et au focus clavier. Les textes viennent de la page. */
export function Demonstration({ libelles, images }: Proprietes) {
  const { courant, precedent, suivant, enPause, basculerPause, parVisiteur, anime, zone } = useDefilement({
    nombre: images.length,
    duree: 6500,
  });

  return (
    // data-anime : les tests navigateur attendent que le défilement coure avant d'avancer l'horloge
    <div className="p-demo-bouton-pause" data-anime={anime} {...zone}>
      {/* L'avance automatique n'est pas annoncée : elle couperait la lecture */}
      <p className="p-demo-bouton-pause__image" aria-live={parVisiteur ? 'polite' : 'off'}>
        {images[courant]}
      </p>
      <div className="c-demo__rangee">
        <button type="button" className="p-demo-bouton-pause__fleche" onClick={precedent}>
          {libelles.precedent}
        </button>
        <button type="button" className="p-demo-bouton-pause__fleche" onClick={suivant}>
          {libelles.suivant}
        </button>
        <BoutonPause enPause={enPause} onBascule={basculerPause} libelles={libelles} />
      </div>
    </div>
  );
}
