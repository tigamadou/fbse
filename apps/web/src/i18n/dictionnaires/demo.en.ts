import type { Traduction } from '../dictionnaire';
import type fr from './demo.fr';

const demo: Traduction<typeof fr> = {
  titreListe: 'Components',
  retourListe: 'All components',
  bouton: {
    titre: 'Button',
    exemples: {
      principal: 'Primary',
      secondaire: 'Secondary',
      tertiaire: 'Tertiary',
      pleineLargeur: 'Full width',
      icone: 'With icon',
      desactives: 'Disabled',
      enCours: 'Sending',
      enLien: 'As a link',
      libelleLong: 'Long label',
      sombre: 'On a dark background',
    },
    libelles: {
      inscrire: 'Register',
      partager: 'Share',
      calendrier: 'Calendar',
      envoyer: 'Send',
      tournois: 'See the tournaments',
      long: 'Register for the third stage of the Tekken 8 National Open held in Abomey-Calavi',
    },
  },
};

export default demo;
