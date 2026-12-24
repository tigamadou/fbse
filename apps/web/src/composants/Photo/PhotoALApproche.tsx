import type { ComponentProps, ReactNode } from 'react';
import { ALApproche } from './ALApproche';
import { Photo } from './Photo';

type Proprietes = Omit<ComponentProps<typeof Photo>, 'prioritaire'>;

/** `c-photo` demandée seulement à son entrée dans l'écran (voir `ALApproche`). */
export function PhotoALApproche(proprietes: Proprietes): ReactNode {
  return (
    <ALApproche>
      <Photo {...proprietes} />
    </ALApproche>
  );
}
