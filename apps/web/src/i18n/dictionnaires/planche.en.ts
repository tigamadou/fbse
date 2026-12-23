import type { Traduction } from '../dictionnaire';
import type fr from './planche.fr';

const planche: Traduction<typeof fr> = {
  titre: 'Design system board',
  boutons: {
    titre: '05 · Buttons, chips, badges',
    etats: { repos: 'Default', survol: 'Hover', focus: 'Focus', desactive: 'Disabled' },
    variantes: {
      principal: { nom: 'Primary', libelle: 'Register' },
      secondaire: { nom: 'Secondary', libelle: 'Share' },
      tertiaire: { nom: 'Tertiary', libelle: 'Calendar' },
    },
    dense: '— compact variant, in lists',
    jeu: { valeur: 'tekken-8', libelle: 'Tekken 8' },
    departement: { valeur: 'littoral', libelle: 'Littoral' },
    puces: '← active filter chips',
  },
  cartes: {
    titre: '06 · Cards and rows',
    joueur: 'Player card',
    team: 'Team card',
    match: 'Match row',
    tournoi: 'Tournament card',
    podium: 'Podium block',
    jeuxDuJoueur: ['Tekken 8', 'Street Fighter 6'],
    jeuDeLaTeam: 'EA FC 27',
    codeDuJeu: 'FC27',
    coupe: 'Benin Cup EA FC 27',
  },
};

export default planche;
