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
};

export default planche;
