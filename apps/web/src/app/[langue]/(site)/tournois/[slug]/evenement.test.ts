import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { evenementStructure, jsonDansPage } from './evenement';

const tournoi: FicheTournoi = {
  slug: 'coupe-fictive',
  nom: 'Coupe fictive',
  langue: 'fr',
  debut: '2027-01-10',
  fin: '2027-01-11',
  statut: 'a-venir',
  label: 'officiel',
  categorie: 'open',
  en_ligne: false,
  lieu: 'Place fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 112,
  ouverture: null,
  heure: null,
  jeux: [],
  image: null,
  organisateur: null,
  lieu_accueil: null,
  presentation: 'Texte de présentation.',
  deroule: [],
  reglement: { points: [], document: null },
  accueil: '',
  materiel: '',
  spectateurs: '',
  age_minimum: 13,
  participation: 0,
  cloture: null,
  annulation: '',
  lien: { prefixe: 't', code: 'cpf' },
};
const SALLE = {
  slug: 'salle',
  nom: 'Salle fictive',
  ville: 'Parakou',
  adresse: 'Rue fictive 1',
  latitude: null,
  longitude: null,
};
const PAGE = 'https://fbse.bj/tournois/coupe-fictive';
const adresses = { page: PAGE, site: 'https://fbse.bj' };
const de = (autres: Partial<FicheTournoi> = {}) => evenementStructure({ ...tournoi, ...autres }, adresses);

test('sans heure, des dates seules', () => {
  expect(de()).toMatchObject({ startDate: '2027-01-10', endDate: '2027-01-11' });
});

test('avec heure, le début porte +01:00', () => {
  expect(de({ heure: '09:30' })).toMatchObject({ startDate: '2027-01-10T09:30:00+01:00', endDate: '2027-01-11' });
});

test.each([
  ['a-venir', 'EventScheduled'],
  ['en-cours', 'EventScheduled'],
  ['termine', 'EventScheduled'],
  ['annule', 'EventCancelled'],
] as const)('%s : %s', (statut, attendu) => {
  expect(de({ statut }).eventStatus).toBe(`https://schema.org/${attendu}`);
});

test.each(['a-venir', 'annule'] as const)('en ligne (%s) : VirtualLocation, aucune adresse postale', (statut) => {
  const evenement = de({ statut, en_ligne: true, lieu: 'En ligne' });

  expect(evenement.eventAttendanceMode).toBe('https://schema.org/OnlineEventAttendanceMode');
  expect(evenement.location).toEqual({ '@type': 'VirtualLocation', url: PAGE });
});

test('avec lieu d’accueil : son nom et son adresse', () => {
  const evenement = de({ lieu_accueil: SALLE });

  expect(evenement.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode');
  expect(evenement.location).toEqual({
    '@type': 'Place',
    name: 'Salle fictive',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rue fictive 1',
      addressLocality: 'Parakou',
      addressCountry: 'BJ',
    },
  });
});

test.each([
  [{ cle: 'littoral', nom: 'Littoral' }, { addressRegion: 'Littoral' }],
  [null, {}],
])('texte libre, département %j', (departement, region) => {
  expect(de({ departement }).location).toEqual({
    '@type': 'Place',
    name: 'Place fictive, Cotonou',
    address: { '@type': 'PostalAddress', ...region, addressCountry: 'BJ' },
  });
});

test('la FBSE organise : son nom et l’adresse du site', () => {
  expect(de().organizer).toEqual({ '@type': 'Organization', name: 'FBSE', url: 'https://fbse.bj' });
});

test('une communauté, avec et sans adresse', () => {
  const organisateur = { slug: 'communaute', nom: 'Communauté fictive' };
  const liee = evenementStructure(
    { ...tournoi, organisateur },
    { ...adresses, organisateur: 'https://fbse.bj/communautes/communaute' },
  );

  expect(liee.organizer).toEqual({
    '@type': 'Organization',
    name: 'Communauté fictive',
    url: 'https://fbse.bj/communautes/communaute',
  });
  expect(de({ organisateur }).organizer).toEqual({ '@type': 'Organization', name: 'Communauté fictive' });
});

test('une communauté non publiée : ni organisateur ni attribution à la FBSE', () => {
  expect(de({ organisateur: { slug: '', nom: '' } })).not.toHaveProperty('organizer');
});

test('les clés sont exactement celles de la liste, sans nombre d’inscrits ni participant', () => {
  const complet = evenementStructure(tournoi, { ...adresses, image: 'https://images.test/coupe.jpg' });

  expect(Object.keys(complet)).toEqual([
    '@context',
    '@type',
    'name',
    'url',
    'inLanguage',
    'startDate',
    'endDate',
    'eventStatus',
    'eventAttendanceMode',
    'location',
    'organizer',
    'description',
    'image',
  ]);
  expect(complet).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Coupe fictive',
    url: PAGE,
    inLanguage: 'fr',
    description: 'Texte de présentation.',
    image: ['https://images.test/coupe.jpg'],
  });
  expect(JSON.stringify(complet)).not.toMatch(/112|performer|competitor|attendee|offers/);
});

test('présentation et image vides : clés absentes', () => {
  const evenement = de({ presentation: '' });

  expect(evenement).not.toHaveProperty('description');
  expect(evenement).not.toHaveProperty('image');
});

test('jsonDansPage neutralise « </script><!-- » et U+2028', () => {
  const valeur = { nom: '</script><!-- a & b \u2028\u2029 > fin' };

  const ecrit = jsonDansPage(valeur);

  expect(ecrit).not.toMatch(/[<>&\u2028\u2029]/);
  expect(JSON.parse(ecrit)).toEqual(valeur);
});
