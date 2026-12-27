import type { AnnuaireAssociations, CriteresAssociations } from '@/api/associations';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';

const ADRESSE = /^[A-Za-z0-9_-]{1,200}$/;

/** Critères de l'annuaire lus dans l'adresse. Une valeur mal formée est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresAssociations {
  const lire = (nom: string, forme: RegExp) => {
    const valeur = premiere(parametres, nom) ?? '';
    return forme.test(valeur) ? valeur : undefined;
  };
  // Comptés en caractères entiers, comme l'API ; elle retire aussi le caractère nul
  const q = Array.from((premiere(parametres, 'q') ?? '').replaceAll('\u0000', '').trim())
    .slice(0, 100)
    .join('')
    .trimEnd();
  // Une ville est un texte libre : gardée telle quelle, l'API la compare à celles qu'elle propose
  const ville = premiere(parametres, 'ville') ?? '';
  const numero = Number(lire('page', /^\d+$/) ?? 1);

  return {
    q: q || undefined,
    departement: lire('departement', ADRESSE),
    ville: ville && Array.from(ville).length <= 60 ? ville : undefined,
    jeu: lire('jeu', ADRESSE),
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}

/** Ce que l'API a appliqué : elle ne dit pas ce qu'elle ignore, mais `filtres` porte toujours tous les choix. */
export function criteresAppliques(
  criteres: CriteresAssociations,
  annuaire: AnnuaireAssociations,
): CriteresAssociations {
  const { departements, villes, jeux } = annuaire.filtres;

  return {
    ...criteres,
    departement: departements.find(({ cle }) => cle === criteres.departement)?.cle,
    ville: villes.find((ville) => ville === criteres.ville),
    jeu: jeux.find(({ slug }) => slug === criteres.jeu)?.slug,
    page: annuaire.page > 1 ? annuaire.page : undefined,
  };
}

/** Les paramètres de l'adresse, dans leur ordre. */
export function parametresDe(criteres: CriteresAssociations): Record<string, string> {
  const { q, departement, ville, jeu, page } = criteres;
  const ordonnes = { q, departement, ville, jeu, page };

  return Object.fromEntries(Object.entries(ordonnes).flatMap(([nom, v]) => (v ? [[nom, String(v)]] : [])));
}
