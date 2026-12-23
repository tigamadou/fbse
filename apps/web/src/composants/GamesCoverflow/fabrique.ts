import type { Accueil } from '@/api/contenus';
import type { ImageServie } from '@/api/images';

const EXEMPLES = [
  ['Alpha', 'ALP'],
  ['Bravo', 'BRV'],
  ['Charlie', 'CHR'],
  ['Delta', 'DLT'],
  ['Echo', 'ECH'],
  ['Foxtrot', 'FXT'],
] as const;

export const IMAGE: ImageServie = {
  adresse: '/a-1200.webp',
  largeur: 1200,
  hauteur: 675,
  partage: '/a-partage.jpg',
  declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
};

/** Jeux d'exemple des tests. */
export function jeux(nombre: number, image: ImageServie | null = null): Accueil['jeux'] {
  return EXEMPLES.slice(0, nombre).map(([nom, code]) => ({
    slug: `jeu-${nom.toLowerCase()}`,
    nom: `Jeu ${nom}`,
    code,
    image,
  }));
}
