import type { Locator } from '@playwright/test';

/**
 * Attend que React ait repris l'élément rendu par le serveur, puis « body ». La page ne pose aucun signe propre à
 * l'hydratation : on lit la clé « __reactProps… », détail interne de React, à revoir si une nouvelle version la renomme
 * (l'attente échouerait alors, sans laisser passer un test à tort).
 *
 * Ce que cela prouve : React pose la clé pendant le rendu, et Next hydrate par tranches. Sur un élément, elle dit que
 * lui et ses descendants sont traités ; sur « body », traité après tout ce qu'il contient, que la page l'est. Limites :
 * le contenu d'une frontière Suspense peut être hydraté après « body » (d'où l'attente de la cible), et la clé précède
 * de peu la validation du rendu.
 */
export async function attendreHydratation(cible: Locator): Promise<void> {
  const element = await cible.elementHandle();
  await cible
    .page()
    .waitForFunction(
      (e) => [e!, document.body].every((noeud) => Object.keys(noeud).some((cle) => cle.startsWith('__reactProps'))),
      element,
    );
}
