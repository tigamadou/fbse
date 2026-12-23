import type { Traduction } from '../dictionnaire';
import type fr from './partage.fr';

const partage: Traduction<typeof fr> = {
  general: { titre: 'Share', invitation: 'Scan to open the page' },
  prefixes: {
    i: { titre: 'Share the registration link', invitation: 'Scan to register' },
  },
  bouton: 'Share',
  fermer: 'Close',
  copier: 'Copy',
  copie: 'Copied',
  annonceCopie: 'Link copied',
  annonceSelection: 'Copy failed: the link is selected',
  lien: 'Link to share',
  canaux: 'Send via',
  telecharger: 'Download the QR code',
  pleinEcran: 'Show full screen',
  nomQr: (adresse) => `QR code to ${adresse}`,
  indisponible: 'This link is temporarily unavailable.',
  reessayer: 'Try again',
};

export default partage;
