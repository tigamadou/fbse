// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Adresse } from '@/api/annuaires';
import type { LigneLieu } from '@/api/lieux';
import type { Langue } from '@/i18n/langues';
import { VenueDirectory } from './VenueDirectory';

const image = { adresse: '/a.webp', largeur: 1200, hauteur: 675, partage: '/a.jpg', declinaisons: [] };
const lieu = (partiel: Partial<LigneLieu> = {}): LigneLieu => ({
  slug: 'lieu',
  nom: 'Lieu fictif',
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: 2000,
  postes: 24,
  tournois: 1,
  photo: { image, description: 'Salle', langue: 'fr' },
  ...partiel,
});

const rendre = (lieux: LigneLieu[], langue: Langue = 'fr', adresse: Adresse = (slug) => `/lieux/${slug}`) =>
  renderToStaticMarkup(<VenueDirectory langue={langue} lieux={lieux} adresse={adresse} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const infos = (html: string) =>
  [...lire(html).querySelectorAll('.c-venue-directory__info')].map((li) => li.textContent);

test('sans lieu, rien', () => {
  expect(rendre([])).toBe('');
});

test('une carte par lieu, le nom en titre de niveau 2, dans l’ordre reçu', () => {
  const page = lire(rendre([lieu({ slug: 'b', nom: 'Zeta' }), lieu({ slug: 'a', nom: 'Alpha' })]));

  expect([...page.querySelectorAll('article h2')].map((h) => h.textContent)).toEqual(['Zeta', 'Alpha']);
});

test('le nom est un lien vers l’adresse reçue, ou un simple texte', () => {
  expect(lire(rendre([lieu()])).querySelector('h2 a')?.getAttribute('href')).toBe('/lieux/lieu');
  expect(lire(rendre([lieu()], 'fr', () => undefined)).querySelector('a')).toBeNull();
});

test('les informations, dans l’ordre : ville, département, places, postes, tournois', () => {
  const html = rendre([lieu()]);

  expect(infos(html)).toEqual([
    'Cotonou',
    'Littoral',
    '2\u202f000\u00a0places',
    '24\u00a0postes',
    '1\u00a0tournoi',
  ]);
  expect([...lire(html).querySelectorAll('.c-venue-directory__info')].map((li) => li.classList[1])).toEqual(
    ['ville', 'departement', 'places', 'postes', 'tournois'].map((m) => `c-venue-directory__info--${m}`),
  );
  expect(infos(rendre([lieu()], 'en'))).toContain('2,000\u00a0seats');
});

test.each([0, null])('sans chiffre (%s), ni élément, ni liste, ni séparateur', (vide) => {
  const html = rendre([lieu({ capacite: vide, postes: vide, tournois: 0 })]);

  expect(infos(html)).toEqual(['Cotonou', 'Littoral']);
  expect(lire(html).querySelector('.c-venue-directory__chiffres')).toBeNull();
  expect(html).not.toContain('·');
});

test('la photo est décorative et différée', () => {
  const img = lire(rendre([lieu()])).querySelector('.c-venue-directory__image img')!;

  expect(img.getAttribute('alt')).toBe('');
  expect(img.getAttribute('loading')).toBe('lazy');
});

test('sans photo, le bloc image reste, vide et caché aux lecteurs d’écran', () => {
  const bloc = lire(rendre([lieu({ photo: null })])).querySelector('.c-venue-directory__image')!;

  expect(bloc.getAttribute('aria-hidden')).toBe('true');
  expect(bloc.innerHTML).toBe('');
});
