import type { FicheTournoi } from '@/api/fiche-tournoi';
import type { OngletLien } from '@/composants/Tabs/Tabs';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { formaterNombre } from '@/i18n/formats';
import { type Langue, localiser } from '@/i18n/langues';

/** La seule liste des onglets : en ajouter un, c'est ajouter son entrée ici et son dossier de route. */
export type CleOnglet = 'presentation' | 'participants';

export function ongletsDe({ slug, inscrits }: FicheTournoi, langue: Langue): OngletLien[] {
  const t = choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn }).onglets;
  const racine = `/tournois/${slug}`;
  const onglets: OngletLien[] = [{ cle: 'presentation', libelle: t.presentation, adresse: localiser(langue, racine) }];
  // Sans inscrit, la page des participants répond 404 : aucun onglet n'y mène
  if (inscrits > 0)
    onglets.push({
      cle: 'participants',
      libelle: t.participants,
      adresse: localiser(langue, `${racine}/participants`),
      compteur: formaterNombre(inscrits, langue),
    });
  return onglets;
}
