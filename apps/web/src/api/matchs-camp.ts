/** Le nom d'un camp et ce qu'on peut dire d'un match, pour la fiche et les listes. */
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import type { Langue } from '@/i18n/langues';
import type { Camp, MatchServi } from './matchs';

/** Un camp affichable : le seul qui ait un nom, une image et une adresse. */
export type CampNomme = Extract<Camp, { genre: 'joueur' | 'team' }>;

export const estNomme = (camp: Camp): camp is CampNomme => camp.genre === 'joueur' || camp.genre === 'team';

export function nomCamp(camp: Camp, langue: Langue): string {
  const textes = choisir(langue, { fr, en }).camp;
  switch (camp.genre) {
    case 'joueur':
    case 'team':
      return camp.nom;
    case 'masque':
      return textes.masque;
    case 'exempt':
      return textes.exempt;
    case 'attente':
      if (camp.issue === null || camp.match === null) return textes.aDeterminer;
      return camp.issue === 'vainqueur' ? textes.vainqueurDe(camp.match) : textes.perdantDe(camp.match);
  }
}

/** Match nul : terminé, sans vainqueur ni forfait. */
export const estNul = (m: Pick<MatchServi, 'etat' | 'vainqueur' | 'forfait'>): boolean =>
  m.etat === 'termine' && m.vainqueur === null && m.forfait === '';
