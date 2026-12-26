import type { Traduction } from '../dictionnaire';
import type fr from './partage.fr';

const partage: Traduction<typeof fr> = {
  general: { titre: 'Share', invitation: 'Scan to open the page' },
  prefixes: {
    i: { titre: 'Share the registration link', invitation: 'Scan to register' },
    a: { titre: 'Share the article', invitation: 'Scan to read the article' },
    s: { titre: 'Share the national team', invitation: 'Scan to view the national team' },
    g: { titre: 'Share the game', invitation: 'Scan to view the game' },
    j: { titre: 'Share this profile', invitation: 'Scan to view this profile' },
    e: { titre: 'Share the team', invitation: 'Scan to view the team' },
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
  autresOptions: 'More sharing options and QR code',
  nomQr: (adresse) => `QR code to ${adresse}`,
  indisponible: 'This link is temporarily unavailable.',
  reessayer: 'Try again',
  demo: {
    titre: 'Share panel',
    cas: {
      defaut: 'Tournament link',
      inscription: 'Registration link',
      long: 'Long name and code',
      sansSurtitre: 'No kicker',
      compact: 'Compact trigger for an article',
    },
    inscriptionSansPage: 'This link is fictitious: its full screen page and downloads answer 404.',
    surtitre: 'Tournament · Tekken 8',
    nom: 'Open National Tekken 8 — Stage 3',
    nomLong: 'Abomey-Calavi National Inter-Club Championship of Tekken 8 and Virtual Football — Grand Final',
  },
};

export default partage;
