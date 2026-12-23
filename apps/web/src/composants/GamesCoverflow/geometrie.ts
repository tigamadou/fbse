/** Place signée de l'élément par rapport à l'actif, au plus court ; à égalité (n pair, n/2), à droite. */
export function decalage(index: number, courant: number, nombre: number): number {
  const ecart = (((index - courant) % nombre) + nombre) % nombre;
  return ecart > nombre / 2 ? ecart - nombre : ecart;
}

/** Vrai si l'élément passe d'un bord à l'autre : il doit changer de place sans transition. */
export function saute(index: number, precedent: number, courant: number, nombre: number): boolean {
  return (
    decalage(index, courant, nombre) - decalage(index, precedent, nombre) !== -decalage(courant, precedent, nombre)
  );
}
