import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { PAGES } from '@/config/navigation';
import type { Parametres } from '../FilterChips/adresse';
import { TournamentViewSwitch } from './TournamentViewSwitch';

const REGISTRE = (['tournois', 'calendrier'] as const).map((cle) => [cle, PAGES[cle].disponible] as const);

beforeEach(() => {
  for (const [cle] of REGISTRE) PAGES[cle].disponible = true;
});

afterEach(() => {
  for (const [cle, disponible] of REGISTRE) PAGES[cle].disponible = disponible;
});

const rendre = (parametres: Parametres = {}, vue: 'liste' | 'calendrier' = 'liste', langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<TournamentViewSwitch langue={langue} vue={vue} parametres={parametres} />);

const liens = (html: string) =>
  [...html.matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map(([, attributs, texte]) => ({
    texte,
    href: /href="([^"]*)"/.exec(attributs!)![1]!.replaceAll('&amp;', '&'),
    courant: attributs!.includes('aria-current="true"'),
  }));

test.each([
  ['fr', 'liste', 'Vue', ['Liste', '/tournois'], ['Calendrier', '/calendrier']],
  ['en', 'liste', 'View', ['List', '/en/tournois'], ['Calendar', '/en/calendrier']],
  ['fr', 'calendrier', 'Vue', ['Liste', '/tournois'], ['Mois', '/calendrier']],
  ['en', 'calendrier', 'View', ['List', '/en/tournois'], ['Month', '/en/calendrier']],
] as const)('en %s, vue %s : deux liens, la vue affichée courante', (langue, vue, titre, liste, calendrier) => {
  const html = rendre({}, vue, langue);

  expect(html).toContain(`<nav class="c-tournament-view-switch" aria-label="${titre}"><ul role="list">`);
  expect(liens(html)).toEqual([
    { texte: liste[0], href: liste[1], courant: vue === 'liste' },
    { texte: calendrier[0], href: calendrier[1], courant: vue === 'calendrier' },
  ]);
});

test('garde le jeu et le département, retire la page, le tri, le mois, le jour et le reste', () => {
  const html = rendre({
    q: 'open',
    jeu: ['jeu-a'],
    departement: 'littoral',
    statut: 'termine',
    page: '2',
    tri: 'nom',
    mois: '2026-10',
    jour: '3',
  });

  expect(liens(html).map(({ href }) => href)).toEqual([
    '/tournois?jeu=jeu-a&departement=littoral',
    '/calendrier?jeu=jeu-a&departement=littoral',
  ]);
});

test('plusieurs jeux : aucun ne passe, le calendrier n’en applique qu’un', () => {
  const html = rendre({ jeu: ['jeu-a', 'jeu-b'], departement: 'en-ligne' });

  expect(liens(html).map(({ href }) => href)).toEqual([
    '/tournois?departement=en-ligne',
    '/calendrier?departement=en-ligne',
  ]);
});

test.each(['tournois', 'calendrier'] as const)('la page « %s » fermée : rien', (cle) => {
  PAGES[cle].disponible = false;

  expect(rendre()).toBe('');
});
