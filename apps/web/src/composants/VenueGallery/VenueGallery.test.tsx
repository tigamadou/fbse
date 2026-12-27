// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { PhotoDeLieu } from '@/api/lieux';
import type { Langue } from '@/i18n/langues';
import { VenueGallery } from './VenueGallery';

const photo = (i: number, partiel: Partial<PhotoDeLieu> = {}): PhotoDeLieu => ({
  image: { adresse: `/p${i}.webp`, largeur: 1200, hauteur: 675, partage: `/p${i}.jpg`, declinaisons: [] },
  description: `Photo ${i}`,
  langue: 'fr',
  ...partiel,
});
const photos = (n: number) => Array.from({ length: n }, (_, i) => photo(i + 1));

const rendre = (liste: PhotoDeLieu[], langue: Langue = 'fr') =>
  renderToStaticMarkup(<VenueGallery photos={liste} langue={langue} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const images = (racine: ParentNode) => [...racine.querySelectorAll('img')];
const adresses = (racine: ParentNode) => images(racine).map((img) => img.getAttribute('src'));

test('sans photo, rien', () => {
  expect(rendre([])).toBe('');
});

test.each([1, 2, 3, 4])('%i photo(s) : toutes montrées, sans « + N photos »', (n) => {
  const page = lire(rendre(photos(n)));

  expect(page.querySelector('.c-venue-gallery')?.className).toBe(`c-venue-gallery c-venue-gallery--${n} l-container`);
  expect(images(page)).toHaveLength(n);
  expect(page.querySelector('details')).toBeNull();
});

test('cinq photos : « + 1 photo »', () => {
  const page = lire(rendre(photos(5)));

  expect(page.querySelector('.c-venue-gallery__plus')?.textContent).toBe('+\u00a01\u00a0photo');
  expect(page.querySelector('.c-venue-gallery__moins')?.textContent).toBe('Masquer ces photos');
});

test('douze photos : quatre montrées, huit repliées, dans l’ordre', () => {
  const page = lire(rendre(photos(12)));
  const repli = page.querySelector('details')!;

  expect(page.querySelector('.c-venue-gallery')?.classList).toContain('c-venue-gallery--5');
  expect(page.querySelector('.c-venue-gallery__plus')?.textContent).toBe('+\u00a08\u00a0photos');
  expect(repli.hasAttribute('open')).toBe(false);
  expect(adresses(repli)).toEqual(
    photos(12)
      .slice(4)
      .map((p) => p.image.adresse),
  );
  expect(adresses(page)).toEqual(photos(12).map((p) => p.image.adresse));
});

test('seule la première photo est prioritaire ; chacune porte sa description', () => {
  const page = lire(rendre(photos(12)));

  expect(images(page).map((img) => img.getAttribute('loading'))).toEqual(['eager', ...Array(11).fill('lazy')]);
  expect(images(page).map((img) => img.getAttribute('alt'))).toEqual(photos(12).map((p) => p.description));
});

test('une description non traduite porte sa langue, et elle seule', () => {
  const liste = [photo(1), photo(2, { langue: 'en' }), ...photos(6).slice(2)];
  const langues = (langue: Langue) =>
    images(lire(rendre(liste, langue))).map((img) => img.closest('li')!.getAttribute('lang'));

  expect(langues('en')).toEqual(['fr', null, 'fr', 'fr', 'fr', 'fr']);
  expect(langues('fr')).toEqual([null, 'en', null, null, null, null]);
});

test.each([
  ['fr', 'Photos du lieu', '+\u00a02\u00a0photos'],
  ['en', 'Venue photos', '+\u00a02\u00a0photos'],
] as const)('la rangée est focalisable et nommée, en %s', (langue, nom, plus) => {
  const page = lire(rendre(photos(6), langue));
  const rangee = page.querySelector('.c-venue-gallery__rangee')!;

  expect(rangee.getAttribute('tabindex')).toBe('0');
  expect(rangee.getAttribute('aria-label')).toBe(nom);
  expect(page.querySelector('.c-venue-gallery__plus')?.textContent).toBe(plus);
  expect(page.querySelector('.c-venue-gallery__moins')?.textContent).toBe(
    langue === 'en' ? 'Hide these photos' : 'Masquer ces photos',
  );
});

const G = '(min-width: 768px)';
const sizes = (n: number) =>
  images(lire(rendre(photos(n).map((p) => ({ ...p, image: { ...p.image, declinaisons: DECLINAISONS } }))))).map((img) =>
    img.getAttribute('sizes'),
  );
const DECLINAISONS = [{ largeur: 480, adresse: '/p-480.webp' }];
const [PLEINE, MOITIE, DEUX_TIERS, TIERS, QUART] = ['100vw', '50vw', '66vw', '33vw', '25vw'].map(
  (largeur) => `${G} ${largeur}, 300px`,
);

test.each([
  [1, [PLEINE]],
  [2, [MOITIE, MOITIE]],
  [3, [DEUX_TIERS, TIERS, TIERS]],
  [4, [MOITIE, QUART, QUART, MOITIE]],
])('%i photo(s) : « sizes » suit la place de chacune dans la grille', (n, attendus) => {
  expect(sizes(n)).toEqual(attendus);
});

// La quatrième prend deux colonnes quand la galerie est ouverte : son « sizes » couvre ce cas
test('au-delà de quatre photos, les repliées prennent un quart', () => {
  expect(sizes(12)).toEqual([MOITIE, QUART, QUART, MOITIE, ...Array(8).fill(QUART)]);
});
