// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheLieu } from '@/api/lieux';
import type { Langue } from '@/i18n/langues';
import { VenueHeader } from './VenueHeader';
import { adresseItineraire } from './itineraire';

const fiche = (partiel: Partial<FicheLieu> = {}): FicheLieu => ({
  slug: 'lieu',
  nom: 'Lieu fictif',
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: null,
  postes: null,
  adresse: 'Rue 1',
  latitude: 6.3604,
  longitude: 2.4632,
  homologue: true,
  detail_postes: '',
  equipements: [],
  precision_equipements: '',
  connexion: '',
  accessibilite: '',
  horaires: '',
  langue: 'fr',
  photos: [],
  responsable: null,
  accueille_tournois: true,
  tournois: { nombre: 0, a_venir: [], passes: [] },
  lien: { prefixe: 'l', code: 'fictif' },
  ...partiel,
});

const rendre = (partiel: Partial<FicheLieu> = {}, langue: Langue = 'fr', partage: React.ReactNode = null) =>
  renderToStaticMarkup(<VenueHeader lieu={fiche(partiel)} langue={langue} partage={partage} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');

test('un seul titre de niveau 1, l’adresse puis la ville et le département', () => {
  const page = lire(rendre());

  expect([...page.querySelectorAll('h1')].map((h) => h.textContent)).toEqual(['Lieu fictif']);
  expect(page.querySelector('.c-venue-header__adresse')?.textContent).toBe('Rue 1');
  expect(page.querySelector('.c-venue-header__lieu')?.textContent).toBe('Cotonou · Littoral');
  expect(page.querySelector('header > .l-container')).not.toBeNull();
});

test('homologation présente ou absente, sa pastille cachée aux lecteurs d’écran', () => {
  const mention = lire(rendre()).querySelector('.c-venue-header__homologue')!;

  expect(mention.textContent).toBe('Lieu homologué FBSE');
  expect(mention.querySelector('.c-venue-header__pastille')?.getAttribute('aria-hidden')).toBe('true');
  expect(lire(rendre({ homologue: false })).querySelector('.c-venue-header__homologue')).toBeNull();
});

test('sans adresse, pas de paragraphe', () => {
  expect(lire(rendre({ adresse: '' })).querySelector('.c-venue-header__adresse')).toBeNull();
});

test('les coordonnées ne sont jamais écrites', () => {
  expect(lire(rendre()).body.textContent).not.toMatch(/6[.,]3604|2[.,]4632/);
});

test('« Itinéraire » s’ouvre dans un nouvel onglet et l’annonce', () => {
  const lien = lire(rendre()).querySelector('a')!;

  expect(lien.getAttribute('href')).toBe(adresseItineraire(fiche()));
  expect(lien.getAttribute('target')).toBe('_blank');
  expect(lien.getAttribute('rel')).toBe('noopener noreferrer');
  expect(lien.textContent).toBe('Itinéraire (nouvel onglet)');
  expect(lien.querySelector('.u-sr-only')?.textContent).toBe(' (nouvel onglet)');
});

test('le bouton de partage reçu suit « Itinéraire » ; sans lui, « Itinéraire » seul', () => {
  const actions = (partage: React.ReactNode) =>
    [...lire(rendre({}, 'fr', partage)).querySelector('.c-venue-header__actions')!.children].map((e) => e.textContent);

  expect(actions(<button type="button">Partager</button>)).toEqual(['Itinéraire (nouvel onglet)', 'Partager']);
  expect(actions(null)).toEqual(['Itinéraire (nouvel onglet)']);
});

test('en anglais, les textes changent, pas la destination', () => {
  const page = lire(rendre({}, 'en'));

  expect(page.querySelector('a')?.textContent).toBe('Directions (opens in a new tab)');
  expect(page.querySelector('.c-venue-header__homologue')?.textContent).toBe('FBSE-approved venue');
  expect(page.querySelector('a')?.getAttribute('href')).toBe(lire(rendre()).querySelector('a')?.getAttribute('href'));
});
