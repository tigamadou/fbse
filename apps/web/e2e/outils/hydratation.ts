import type { Locator } from '@playwright/test';

/**
 * Attend que React ait repris l'élément rendu par le serveur. La page ne pose aucun signe propre à ce moment : on lit
 * la clé « __reactProps… », détail interne de React, à revoir si une nouvelle version la renomme (l'attente échouerait
 * alors, sans laisser passer un test à tort).
 */
export async function attendreHydratation(cible: Locator): Promise<void> {
  const element = await cible.elementHandle();
  await cible.page().waitForFunction((e) => Object.keys(e!).some((cle) => cle.startsWith('__reactProps')), element);
}
