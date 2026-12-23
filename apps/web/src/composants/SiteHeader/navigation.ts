import { type ClePage, NAVIGATION, type Page, PIED, type Rubrique } from '@/config/navigation';

type Registre = Record<ClePage, Page>;

/** La page d'une adresse, seulement si elle est livrée. */
export function parChemin(pages: Registre, chemin: string): Page | undefined {
  return Object.values(pages).find((page) => page.chemin === chemin && page.disponible);
}

export function liensPrincipaux(pages: Registre): Page[] {
  return NAVIGATION.map((cle) => pages[cle]).filter((page) => page.disponible);
}

export function colonnesPied(pages: Registre): { rubrique: Rubrique; pages: Page[] }[] {
  return PIED.map((colonne) => ({
    rubrique: colonne.rubrique,
    pages: colonne.pages.map((cle) => pages[cle]).filter((page) => page.disponible),
  })).filter((colonne) => colonne.pages.length > 0);
}

/** Copie du registre où tout est livré : pour les démonstrations seulement. */
export function toutesDisponibles(pages: Registre): Registre {
  return Object.fromEntries(
    Object.entries(pages).map(([cle, page]) => [cle, { ...page, disponible: true }]),
  ) as Registre;
}

const contient = (page: Page, chemin: string) => chemin === page.chemin || chemin.startsWith(`${page.chemin}/`);

/** 'page' si l'adresse est la page courante, 'true' si elle est sa rubrique, sinon undefined. Chemins sans langue. */
export function courant(lien: Page, chemin: string, pages: Registre): 'page' | 'true' | undefined {
  if (chemin === lien.chemin) return 'page';
  if (contient(lien, chemin)) return 'true';

  const visitee = Object.values(pages).find((page) => contient(page, chemin));
  if (!visitee || visitee.rubrique !== lien.rubrique) return undefined;
  // Une rubrique à plusieurs entrées (la « base ») n'en désigne aucune
  const entrees = NAVIGATION.filter((cle) => pages[cle].rubrique === lien.rubrique);
  return entrees.length === 1 ? 'true' : undefined;
}
