/** Pour les tests : jsdom n'a pas `matchMedia`. Toute requête répond selon le mouvement réduit demandé. */
export function installerSubstitutMatchMedia(reduit = false): { changer(reduit: boolean): void; retirer(): void } {
  const initial = window.matchMedia;
  const ecouteurs = new Set<() => void>();
  let actuel = reduit;
  const requete = {
    get matches() {
      return actuel;
    },
    addEventListener: (_type: string, ecouteur: () => void) => void ecouteurs.add(ecouteur),
    removeEventListener: (_type: string, ecouteur: () => void) => void ecouteurs.delete(ecouteur),
  };
  window.matchMedia = () => requete as unknown as MediaQueryList;

  return {
    changer(valeur) {
      actuel = valeur;
      ecouteurs.forEach((ecouteur) => ecouteur());
    },
    retirer() {
      window.matchMedia = initial;
    },
  };
}
