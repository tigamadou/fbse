import type { Traduction } from '../dictionnaire';
import type fr from './qr.fr';

const qr: Traduction<typeof fr> = {
  nom: 'QR code to {adresse}',
  titre: 'QR code',
  exemples: {
    minimum: '120 px',
    moyen: '200 px',
    grand: '240 px',
    sombre: 'On a dark background',
    long: '16-character code',
  },
};

export default qr;
