import { afterEach, beforeEach, expect, test } from 'vitest';
import { type ClePage, PAGES } from '@/config/navigation';
import { raccourcis } from './raccourcis';

const LISTE: ClePage[] = ['tournois', 'joueurs', 'communautes', 'federation', 'actualites', 'selections', 'contact'];
const AUJOURDHUI: ClePage[] = ['federation', 'actualites', 'selections', 'contact'];
const initial = LISTE.map((cle) => PAGES[cle].disponible);
const ouvrir = (...cles: ClePage[]) => LISTE.forEach((cle) => (PAGES[cle].disponible = cles.includes(cle)));

beforeEach(() => ouvrir(...AUJOURDHUI));
afterEach(() => LISTE.forEach((cle, rang) => (PAGES[cle].disponible = initial[rang]!)));

test('les pages ouvertes de la liste, dans son ordre, avec leur adresse', () => {
  expect(raccourcis('fr')).toEqual([
    { cle: 'federation', href: '/federation' },
    { cle: 'actualites', href: '/actualites' },
    { cle: 'selections', href: '/selections' },
    { cle: 'contact', href: '/contact' },
  ]);
  expect(raccourcis('en').map(({ href }) => href)).toEqual([
    '/en/federation',
    '/en/actualites',
    '/en/selections',
    '/en/contact',
  ]);
});

test('ouvrir « Joueurs » le fait apparaître à sa place', () => {
  expect(raccourcis('fr').map(({ cle }) => cle)).not.toContain('joueurs');

  PAGES.joueurs.disponible = true;

  expect(raccourcis('fr').map(({ cle }) => cle)).toEqual(['joueurs', 'federation', 'actualites', 'selections']);
});

test('quatre au plus : les premières de la liste', () => {
  ouvrir(...LISTE);

  expect(raccourcis('fr').map(({ cle }) => cle)).toEqual(['tournois', 'joueurs', 'communautes', 'federation']);
});

test('moins de quatre pages ouvertes : celles-là seules', () => {
  ouvrir('contact');

  expect(raccourcis('fr')).toEqual([{ cle: 'contact', href: '/contact' }]);
});

test('registre réel : « Communautés » est le deuxième raccourci, « Équipes nationales » sort de la liste', () => {
  LISTE.forEach((cle, rang) => (PAGES[cle].disponible = initial[rang]!));

  expect(raccourcis('fr').map(({ cle }) => cle)).toEqual(['joueurs', 'communautes', 'federation', 'actualites']);
});
