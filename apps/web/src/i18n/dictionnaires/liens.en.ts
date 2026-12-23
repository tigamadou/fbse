import type { Traduction } from '../dictionnaire';
import type fr from './liens.fr';

const liens: Traduction<typeof fr> = {
  titre: 'This content no longer exists',
  explication: 'The link you followed led to content that has been removed.',
  retour: 'Back to home',
};

export default liens;
