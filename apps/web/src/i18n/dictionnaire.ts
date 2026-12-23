import type { Langue } from './langues';

/** Mêmes clés que le français, à toute profondeur : une clé absente est une erreur de type. */
export type Traduction<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Traduction<R>
    : T extends object
      ? { [K in keyof T]: Traduction<T[K]> }
      : T;

export function choisir<T>(langue: Langue, textes: { fr: T; en: Traduction<T> }): Traduction<T> {
  return langue === 'en' ? textes.en : (textes.fr as Traduction<T>);
}
