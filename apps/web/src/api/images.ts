/** Image servie par l'API : `partage` est un JPEG de 1200 × 630. */
export type Image = {
  adresse: string;
  largeur: number;
  hauteur: number;
  partage: string;
  declinaisons: { largeur: number; adresse: string }[];
};
export type ImageServie = Image;
