import type { ImageServie } from '@/api/images';

const adresse = (largeur: number) => `/accueil/presentation-${largeur}.webp`;

/** Photo de la présentation de la fédération : un fichier du site, produit à partir de la maquette. */
export const PHOTO_PRESENTATION: ImageServie = {
  adresse: adresse(1920),
  largeur: 1920,
  hauteur: 1405,
  partage: adresse(1200),
  declinaisons: [480, 768, 1200, 1920].map((largeur) => ({ largeur, adresse: adresse(largeur) })),
};
