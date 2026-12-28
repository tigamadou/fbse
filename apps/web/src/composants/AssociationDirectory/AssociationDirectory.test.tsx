// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { LigneAssociation } from '@/api/associations';
import type { Langue } from '@/i18n/langues';
import { AssociationDirectory } from './AssociationDirectory';

const logo = { adresse: '/logo.webp', largeur: 100, hauteur: 100, partage: '/logo.jpg', declinaisons: [] };
const ligne = (slug: string, partiel: Partial<LigneAssociation> = {}): LigneAssociation => ({
  slug,
  nom: `Club ${slug}`,
  sigle: slug.toUpperCase(),
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  teams: 2,
  ...partiel,
});

const rendre = (
  associations: LigneAssociation[],
  langue: Langue = 'fr',
  adresse: (slug: string) => string | undefined = (slug) => `/associations/${slug}`,
) => renderToStaticMarkup(<AssociationDirectory langue={langue} associations={associations} adresse={adresse} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const cartes = (html: string) => [...lire(html).querySelectorAll('.c-association-directory article')];

test('sans association, rien', () => {
  expect(rendre([])).toBe('');
});

test('une carte par association, dans l’ordre reçu, au titre de niveau 2', () => {
  const html = rendre([ligne('zz'), ligne('aa')]);

  expect(cartes(html).map((carte) => carte.querySelector('h2')?.textContent)).toEqual(['Club zz', 'Club aa']);
});

test('un seul lien par carte, vers l’adresse de l’association', () => {
  const liens = cartes(rendre([ligne('aa'), ligne('bb')])).map((carte) =>
    [...carte.querySelectorAll('a')].map((a) => a.getAttribute('href')),
  );

  expect(liens).toEqual([['/associations/aa'], ['/associations/bb']]);
});

test('sans adresse, aucun lien, et le nom reste', () => {
  const html = rendre([ligne('aa')], 'fr', () => undefined);

  expect(lire(html).querySelector('a')).toBeNull();
  expect(lire(html).querySelector('h2')?.textContent).toBe('Club aa');
});

test('logo décoratif, sinon le sigle en repli, lui aussi décoratif : le lien porte le nom seul', () => {
  const [avec, sans] = cartes(rendre([ligne('aa', { logo }), ligne('bb', { sigle: 'BB' })]));

  expect(avec!.querySelector('.c-association-directory__logo')?.getAttribute('aria-hidden')).toBe('true');
  expect(avec!.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(sans!.querySelector('img')).toBeNull();
  expect(sans!.querySelector('.c-association-directory__sigle')?.textContent).toBe('BB');
  expect(sans!.querySelector('.c-association-directory__sigle')?.getAttribute('aria-hidden')).toBe('true');
  expect(sans!.querySelector('a')?.textContent).toBe('Club bb');
});

test.each([
  ['fr', 1, '1\u00a0team'],
  ['en', 2, '2\u00a0teams'],
  ['fr', 1234, '1\u202f234\u00a0teams'],
  ['en', 1234, '1,234\u00a0teams'],
] as const)('lieu et nombre de teams (%s, %i)', (langue, teams, attendu) => {
  const html = rendre([ligne('aa', { teams })], langue);

  expect(lire(html).querySelector('.c-association-directory__lieu')?.textContent).toBe('Cotonou · Littoral');
  expect(lire(html).querySelector('.c-association-directory__teams')?.textContent).toBe(attendu);
});

test('sans team, aucune ligne', () => {
  expect(rendre([ligne('aa', { teams: 0 })])).not.toContain('__teams');
});

test('aucune coordonnée', () => {
  expect(rendre([ligne('aa', { logo }), ligne('bb')])).not.toMatch(/tel:|mailto:/);
});
