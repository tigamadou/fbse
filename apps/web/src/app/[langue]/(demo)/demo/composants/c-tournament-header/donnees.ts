import type { Epreuve, FicheTournoi, ParticipantsTournoi } from '@/api/fiche-tournoi';
import { imageDemo } from '../c-photo/images';
import { LITTORAL, NOM_LONG } from '../c-venue-directory/donnees';

// Données fictives : tournois, lieux et communautés inventés
export const epreuve = (partiel: Partial<Epreuve> = {}): Epreuve => ({
  slug: 'tekken-8',
  nom: 'Tekken 8',
  code: 'TK8',
  participants: 'joueurs',
  titulaires: null,
  places: 128,
  inscrits: 112,
  ...partiel,
});

/** La fiche d'un tournoi fictif, complète ; chaque démonstration en change ce qu'elle montre. */
export const tournoi = (partiel: Partial<FicheTournoi> = {}): FicheTournoi => ({
  slug: 'coupe-de-la-lagune',
  nom: 'Coupe de la Lagune — Étape 3',
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  label: 'officiel',
  categorie: 'open',
  en_ligne: false,
  lieu: 'Cyber Lagune, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 112,
  ouverture: '2026-09-20',
  heure: '10:00',
  jeux: [epreuve()],
  image: imageDemo(1),
  organisateur: { slug: 'club-fictif', nom: 'Club fictif de la Lagune' },
  lieu_accueil: {
    slug: 'cyber-lagune',
    nom: 'Cyber Lagune',
    ville: 'Cotonou',
    adresse: 'Rue fictive 12, quartier Exemple',
    latitude: 6.3604,
    longitude: 2.4632,
  },
  presentation: 'Troisième étape d’un circuit fictif.',
  deroule: [
    { titre: 'Poules', phrase: 'Seize poules de huit, les deux premiers se qualifient.', horaire: '10 h 00 – 13 h 30' },
    { titre: 'Élimination double', phrase: 'Tableau de 32, gagnants et perdants.', horaire: '14 h 00 – 18 h 00' },
    { titre: 'Grande finale', phrase: 'Cinq manches, remise à zéro du tableau possible.', horaire: '18 h 30' },
  ],
  reglement: {
    points: ['Version du jeu à jour.', 'Pointage obligatoire sur place.', 'Manettes personnelles autorisées.'],
    document: { format: 'PDF', taille: 240_000, langue_fichier: 'fr', adresse: '/partage/defaut.jpg' },
  },
  accueil: '9 h 00 – 9 h 45',
  materiel: '24 postes fournis',
  spectateurs: 'Entrée libre et gratuite',
  age_minimum: 13,
  participation: 0,
  cloture: '2026-10-09T22:59:00Z',
  annulation: '',
  lien: { prefixe: 't', code: 'otk3' },
  ...partiel,
});

const TROIS_JEUX: Epreuve[] = [
  epreuve({ places: 128, inscrits: 96 }),
  epreuve({
    slug: 'mobile-legends',
    nom: 'Mobile Legends',
    code: 'MLBB',
    participants: 'teams',
    titulaires: 5,
    places: 16,
    inscrits: 12,
  }),
  epreuve({ slug: 'ea-fc', nom: 'EA FC', code: 'FC', places: null, inscrits: 34 }),
];

export const CAS_ENTETE = {
  complet: tournoi(),
  multi: tournoi({
    nom: NOM_LONG,
    fin: '2026-10-31',
    label: 'homologue',
    categorie: 'jeunes',
    jeux: TROIS_JEUX,
    inscrits: 142,
    image: imageDemo(2),
  }),
  annule: tournoi({
    statut: 'annule',
    label: 'communautaire',
    annulation: 'La salle n’est plus disponible à cette date.',
    ouverture: null,
  }),
  sobre: tournoi({
    nom: 'Défi en ligne',
    image: null,
    heure: null,
    en_ligne: true,
    lieu: 'En ligne',
    departement: null,
    lieu_accueil: null,
    organisateur: null,
    ouverture: null,
    label: 'communautaire',
    jeux: [epreuve({ places: null, inscrits: 8 })],
    inscrits: 8,
  }),
  lieuSansFiche: tournoi({ lieu_accueil: null, organisateur: { slug: '', nom: '' }, statut: 'en-cours' }),
};

type Joueur = ParticipantsTournoi['joueurs'][number];
type Team = ParticipantsTournoi['teams'][number];

const numeros = (n: number) => Array.from({ length: n }, (_, rang) => rang + 1);

export const joueurs = (n: number): Joueur[] =>
  numeros(n).map((i) => ({
    slug: `joueur-${i}`,
    pseudo: `Pseudo${i}`,
    nom: `Personne Fictive ${i}`,
    image: i % 2 ? imageDemo(1) : null,
    departement: LITTORAL,
    teams: [{ slug: 'les-fictifs', nom: 'Les Fictifs', tag: 'FCT' }],
  }));

export const teams = (n: number): Team[] =>
  numeros(n).map((i) => ({
    slug: `team-${i}`,
    nom: `Team Fictive ${i}`,
    tag: `TF${i}`,
    logo: i % 2 ? imageDemo(2) : null,
    alignes: numeros(5).map((j) => ({ slug: `aligne-${i}-${j}`, pseudo: `Aligne${i}x${j}`, nom: null })),
  }));

export const participants = (partiel: Partial<ParticipantsTournoi> = {}): ParticipantsTournoi => ({
  base: 6,
  total: 6,
  page: 1,
  par_page: 48,
  jeu: 'tekken-8',
  format: { participants: 'joueurs', titulaires: null },
  non_affiches: 0,
  joueurs: joueurs(6),
  teams: [],
  ...partiel,
});
