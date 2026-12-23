import type { Traduction } from '../dictionnaire';
import type fr from './corps.fr';

const corps: Traduction<typeof fr> = {
  tableau: (numero) => `Table ${numero}`,
};

export default corps;
