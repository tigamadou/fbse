import type { ImageServie } from '@/api/images';

/** Image d'une petite vignette, d'après une image servie par l'API : le navigateur choisit la déclinaison. */
export function vignette(
  image: ImageServie | null,
  sizes: string,
): { src: string; srcSet?: string; sizes: string } | undefined {
  if (!image) return undefined;
  const { adresse, declinaisons } = image;
  return {
    src: declinaisons[0]?.adresse ?? adresse,
    ...(declinaisons.length > 0 && {
      srcSet: declinaisons.map((d) => `${d.adresse} ${d.largeur}w`).join(', '),
    }),
    sizes,
  };
}
