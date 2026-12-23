import type { ImageServie } from '@/api/images';

const LARGEURS = [480, 768, 1200] as const;
const MOTIFS = 3;

/** Image de démonstration, formes abstraites de `public/demo/` : 4 et 5 reprennent les motifs 1 et 2. */
export function imageDemo(numero: 1 | 2 | 3 | 4 | 5): ImageServie {
  const motif = ((numero - 1) % MOTIFS) + 1;
  const adresse = (largeur: number) => `/demo/photo-${motif}-${largeur}.svg`;

  return {
    adresse: adresse(1200),
    largeur: 1200,
    hauteur: 675,
    partage: adresse(1200),
    declinaisons: LARGEURS.map((largeur) => ({ largeur, adresse: adresse(largeur) })),
  };
}
