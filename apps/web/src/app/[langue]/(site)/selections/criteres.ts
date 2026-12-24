import type { Categorie, CriteresSelections } from '@/api/selections';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';

export const CATEGORIES: Categorie[] = ['open', 'feminin', 'jeunes'];

/** Les filtres de l'adresse ; une valeur qui n'en a pas la forme est ignorée, jamais une erreur. */
export function lireCriteres(parametres: Parametres): CriteresSelections {
  const jeu = premiere(parametres, 'jeu');
  const categorie = premiere(parametres, 'categorie');
  return {
    // Texte libre côté données : la longueur seule est bornée, en caractères (« u ») comme en base
    jeu: jeu !== undefined && /^.{1,8}$/su.test(jeu) ? jeu : undefined,
    categorie: CATEGORIES.find((valeur) => valeur === categorie),
  };
}
