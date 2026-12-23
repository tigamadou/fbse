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
  tableau: {
    titre: '07 · Filters, table, pagination',
    legende: 'National player ranking.',
    colonnes: {
      rang: 'Rank',
      joueur: 'Player',
      departement: 'Department',
      team: 'Team',
      tournois: 'Tournaments',
      points: 'Points',
    },
    joueurs: 'players',
  },
  etats: {
    titre: '08 · States: loading, empty, error',
    chargement: 'Loading · skeletons, never a centred spinner',
    vide: {
      titre: 'No matching tournament',
      explication: 'No Clash Royale tournament in Zou this month. Widen the period or the department.',
      action: 'Clear the filters',
    },
    erreur: {
      titre: 'The ranking could not be loaded',
      explication: 'The connection seems slow or interrupted. Your filters are kept.',
    },
  },
  qr: {
    titre: '09 · QR code drawing rules',
    pointilles: 'Dotted lines: 4-module quiet zone, included in the frame',
    regles: [
      {
        titre: 'Monochrome',
        texte: '#141414 on pure white. Never coloured, inverted, or placed on a photo, gradient or tint.',
      },
      { titre: 'Quiet zone', texte: '4 modules all around, included in the white frame.' },
      { titre: 'Monogram in the centre', texte: 'On a white patch, ≤ 20% of the surface, error correction level H.' },
      {
        titre: 'Always with the link',
        texte: 'The short link is printed with every QR code: it backs it up, never replaces it.',
      },
      { titre: 'Short links', texte: 'fbse.bj/t/…, /j/…, /i/…: fewer modules, reliable reading in low light.' },
      { titre: 'Frame', texte: 'Slightly rounded corners, no shadow, no coloured outline.' },
      { titre: 'Dark mode', texte: 'The QR code stays black on white in a white frame.' },
      { titre: 'Never on', texte: 'Filtered directories, search results, legal pages, 404.' },
    ],
    tailles: [
      { taille: '240 px', usage: 'Share panel · desktop' },
      { taille: '200 px', usage: 'Share sheet · mobile' },
      { taille: '60% h', usage: 'Full-screen QR · projection' },
      { taille: '≥ 120 px · 2 cm', usage: 'Screen minimum · print' },
    ],
  },
};

export default planche;
