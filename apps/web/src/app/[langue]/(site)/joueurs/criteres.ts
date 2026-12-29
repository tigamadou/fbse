import type { AnnuaireJoueurs, CriteresJoueurs } from '@/api/annuaires';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import type { Vue } from '@/composants/ViewSwitch/ViewSwitch';

const ADRESSE = /^[A-Za-z0-9_-]{1,200}$/;

/** Critères de l'annuaire lus dans l'adresse. Une valeur mal formée est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresJoueurs {
  const lire = (nom: string, forme: RegExp) => {
    const valeur = premiere(parametres, nom) ?? '';
    return forme.test(valeur) ? valeur : undefined;
  };
  // Comptés en caractères entiers, comme l'API ; elle retire aussi le caractère nul
  const q = Array.from((premiere(parametres, 'q') ?? '').replaceAll('\u0000', '').trim())
    .slice(0, 100)
    .join('')
    .trimEnd();
  const numero = Number(lire('page', /^\d+$/) ?? 1);
  return {
    q: q || undefined,
    jeu: lire('jeu', ADRESSE),
    departement: lire('departement', ADRESSE),
    team: lire('team', ADRESSE),
    lettre: lire('lettre', /^[A-Z#]$/),
    tri: premiere(parametres, 'tri') === 'tournois' ? 'tournois' : undefined,
    sens: premiere(parametres, 'sens') === 'desc' ? 'desc' : undefined,
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}

export function lireVue(parametres: Parametres): Vue {
  return premiere(parametres, 'vue') === 'cartes' ? 'cartes' : 'tableau';
}

/** Ce que l'API a appliqué : elle ne dit pas ce qu'elle ignore, mais `filtres` porte toujours tous les choix. */
export function criteresAppliques(criteres: CriteresJoueurs, annuaire: AnnuaireJoueurs): CriteresJoueurs {
  const { jeux, departements, teams } = annuaire.filtres;

  return {
    ...criteres,
    jeu: jeux.find(({ slug }) => slug === criteres.jeu)?.slug,
    departement: departements.find(({ cle }) => cle === criteres.departement)?.cle,
    team: teams.find(({ slug }) => slug === criteres.team)?.slug,
    page: annuaire.page > 1 ? annuaire.page : undefined,
  };
}

/** Les paramètres de l'adresse, dans leur ordre ; la vue par défaut ne s'écrit pas. */
export function parametresDe(criteres: CriteresJoueurs, vue: Vue): Record<string, string> {
  const { q, jeu, departement, team, lettre, tri, sens, page } = criteres;
  const ordonnes = { q, jeu, departement, team, lettre, tri, sens, vue: vue === 'tableau' ? undefined : vue, page };

  return Object.fromEntries(Object.entries(ordonnes).flatMap(([nom, v]) => (v ? [[nom, String(v)]] : [])));
}
