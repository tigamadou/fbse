/** Comment s'écrivent une place et un camp dans les résultats. */
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/resultats.en';
import fr from '@/i18n/dictionnaires/resultats.fr';
import type { Langue } from '@/i18n/langues';
import type { Camp } from './resultats';

/** `court` se montre (« 3e–4e »), `long` se lit (« 3e à 4e place, partagée »). */
export function libellePlace(de: number, a: number, langue: Langue): { court: string; long: string } {
  const textes = choisir(langue, { fr, en });
  if (a <= de) return { court: textes.rang(de), long: textes.place(de) };
  return { court: `${textes.rang(de)}\u2013${textes.rang(a)}`, long: textes.partagee(de, a) };
}

/** `null` : un camp exempté ou en attente, qui n'a rien à écrire dans un résultat. */
export function nomCamp(camp: Camp, langue: Langue): string | null {
  switch (camp.genre) {
    case 'joueur':
    case 'team':
      return camp.nom;
    case 'masque':
      return choisir(langue, { fr, en }).masque;
    case 'exempt':
    case 'attente':
      return null;
  }
}
