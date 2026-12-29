import type { AnnuaireTeams, CriteresTeams } from '@/api/annuaires';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import type { Vue } from '@/composants/ViewSwitch/ViewSwitch';

const ADRESSE = /^[A-Za-z0-9_-]{1,200}$/;

/** Critères de l'annuaire lus dans l'adresse. Une valeur mal formée est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresTeams {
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
  const club = premiere(parametres, 'club');
  const numero = Number(lire('page', /^\d+$/) ?? 1);

  return {
    q: q || undefined,
    jeu: lire('jeu', ADRESSE),
    ville: ville && Array.from(ville).length <= 60 ? ville : undefined,
    departement: lire('departement', ADRESSE),
    club: club === 'affilie' || club === 'non-affilie' ? club : undefined,
    tri: (['anciennete', 'tournois'] as const).find((tri) => tri === premiere(parametres, 'tri')),
    sens: premiere(parametres, 'sens') === 'desc' ? 'desc' : undefined,
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}

export function lireVue(parametres: Parametres): Vue {
  return premiere(parametres, 'vue') === 'tableau' ? 'tableau' : 'cartes';
}

/** Ce que l'API a appliqué : elle ne dit pas ce qu'elle ignore, mais `filtres` porte toujours tous les choix. */
export function criteresAppliques(criteres: CriteresTeams, annuaire: AnnuaireTeams): CriteresTeams {
  const { jeux, villes, departements } = annuaire.filtres;

  return {
    ...criteres,
    jeu: jeux.find(({ slug }) => slug === criteres.jeu)?.slug,
    ville: villes.find((ville) => ville === criteres.ville),
    departement: departements.find(({ cle }) => cle === criteres.departement)?.cle,
    page: annuaire.page > 1 ? annuaire.page : undefined,
  };
}

/** Les paramètres de l'adresse, dans leur ordre ; la vue par défaut ne s'écrit pas. */
export function parametresDe(criteres: CriteresTeams, vue: Vue): Record<string, string> {
  const { q, jeu, ville, departement, club, tri, sens, page } = criteres;
  const ordonnes = { q, jeu, ville, departement, club, tri, sens, vue: vue === 'cartes' ? undefined : vue, page };

  return Object.fromEntries(Object.entries(ordonnes).flatMap(([nom, v]) => (v ? [[nom, String(v)]] : [])));
}
