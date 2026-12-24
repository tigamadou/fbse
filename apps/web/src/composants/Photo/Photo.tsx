import type { ReactNode } from 'react';
import type { ImageServie } from '@/api/images';
import './photo.scss';

type Proprietes = {
  image: ImageServie;
  /** Absente : l'image est décorative */
  description?: string;
  sizes: string;
  prioritaire?: boolean;
};

/** Image de l'API : ses dimensions réservent la place ; différée sauf si prioritaire. */
export function Photo({ image, description, sizes, prioritaire }: Proprietes): ReactNode {
  const srcSet = image.declinaisons.map(({ largeur, adresse }) => `${adresse} ${largeur}w`).join(', ');

  return (
    // eslint-disable-next-line @next/next/no-img-element -- adresses S3 et déclinaisons fournies par l'API
    <img
      className="c-photo"
      // Avant srcset et src : un navigateur lit les attributs dans l'ordre
      loading={prioritaire ? 'eager' : 'lazy'}
      fetchPriority={prioritaire ? 'high' : undefined}
      decoding="async"
      sizes={srcSet ? sizes : undefined}
      srcSet={srcSet || undefined}
      src={image.adresse}
      width={image.largeur}
      height={image.hauteur}
      alt={description ?? ''}
    />
  );
}
