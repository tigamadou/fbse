import { expect, test } from 'vitest';
import type { Epreuve, FicheTournoi, ParticipantsTournoi } from './fiche-tournoi';

const complete = {
  slug: 'coupe-fictive',
  nom: 'Coupe fictive',
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-11',
  statut: 'a-venir',
  label: 'homologue',
  categorie: 'jeunes',
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 12,
  ouverture: '2026-10-01',
  heure: '10:00',
  jeux: [{ slug: 'jeu', nom: 'Jeu', code: 'JEU', participants: 'teams', titulaires: 5, places: 32, inscrits: 12 }],
  image: { adresse: '/a.webp', largeur: 1440, hauteur: 480, declinaisons: [], partage: '/a.jpg' },
  organisateur: { slug: 'communaute', nom: 'Communauté fictive' },
  lieu_accueil: {
    slug: 'salle',
    nom: 'Salle fictive',
    ville: 'Cotonou',
    adresse: 'Rue fictive',
    latitude: 6.36,
    longitude: 2.43,
  },
  presentation: 'Texte.',
  deroule: [{ titre: 'Accueil', phrase: 'Pointage.', horaire: '9 h' }],
  reglement: { points: ['Point'], document: { format: 'PDF', taille: 240_000, langue_fichier: 'fr', adresse: '/r' } },
  accueil: 'Dès 9 h.',
  materiel: 'Manette.',
  spectateurs: 'Entrée libre.',
  age_minimum: 13,
  participation: 2000,
  cloture: '2026-10-09T22:59:00Z',
  annulation: '',
  lien: { prefixe: 't', code: 'otk3' },
} satisfies FicheTournoi;

const vide = {
  ...complete,
  departement: null,
  ouverture: null,
  heure: null,
  jeux: [],
  image: null,
  organisateur: null,
  lieu_accueil: null,
  lieu: '',
  presentation: '',
  deroule: [],
  reglement: { points: [], document: null },
  accueil: '',
  materiel: '',
  spectateurs: '',
  participation: 0,
  cloture: null,
  lien: { prefixe: 't', code: '' },
} satisfies FicheTournoi;

const participants = {
  base: 4,
  total: 0,
  page: 1,
  par_page: 48,
  jeu: 'jeu',
  format: { participants: 'joueurs', titulaires: null },
  non_affiches: 4,
  joueurs: [],
  teams: [],
} satisfies ParticipantsTournoi;

test('une fiche complète, une fiche aux champs vides et des participants suivent le contrat', () => {
  const epreuve: Epreuve = complete.jeux[0]!;

  expect([complete.slug, vide.lien.code, participants.par_page, epreuve.code]).toEqual([
    'coupe-fictive',
    '',
    48,
    'JEU',
  ]);
});

test('le contrat refuse ce que le site ne montre pas', () => {
  // Vérifié par « make typecheck »
  const ouvertes: FicheTournoi = {
    ...complete,
    // @ts-expect-error « inscriptions ouvertes » n'est pas un statut public
    statut: 'inscriptions-ouvertes',
  };
  const places: FicheTournoi = {
    ...complete,
    // @ts-expect-error les places sont par jeu
    places: 32,
  };

  expect([ouvertes.slug, places.slug]).toEqual([complete.slug, complete.slug]);
});
