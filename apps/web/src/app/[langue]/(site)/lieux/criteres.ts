import type { AnnuaireLieux, CriteresLieux } from '@/api/lieux';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';

const ADRESSE = /^[A-Za-z0-9_-]{1,200}$/;
const CAPACITES = [50, 100, 300, 1000] as const;

/** Critères de l'annuaire lus dans l'adresse. Une valeur mal formée est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresLieux {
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
    capacite: CAPACITES.find((seuil) => String(seuil) === premiere(parametres, 'capacite')),
    equipement: lire('equipement', ADRESSE),
    tri: premiere(parametres, 'tri') === 'nom' ? 'nom' : undefined,
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}

/** Ce que l'API a appliqué : elle ne dit pas ce qu'elle ignore, mais `filtres` porte toujours tous les choix. */
export function criteresAppliques(criteres: CriteresLieux, annuaire: AnnuaireLieux): CriteresLieux {
  const { departements, villes, equipements } = annuaire.filtres;

  return {
    ...criteres,
    departement: departements.find(({ cle }) => cle === criteres.departement)?.cle,
    ville: villes.find((ville) => ville === criteres.ville),
    equipement: equipements.find((cle) => cle === criteres.equipement),
    page: annuaire.page > 1 ? annuaire.page : undefined,
  };
}

/** Les paramètres de l'adresse, dans leur ordre. */
export function parametresDe(criteres: CriteresLieux): Record<string, string> {
  const { q, departement, ville, capacite, equipement, tri, page } = criteres;
  const ordonnes = { q, departement, ville, capacite, equipement, tri, page };

  return Object.fromEntries(Object.entries(ordonnes).flatMap(([nom, v]) => (v ? [[nom, String(v)]] : [])));
}
