import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, test, vi } from 'vitest';
import { PAGES } from '@/config/navigation';
import habillage from '@/i18n/dictionnaires/habillage.fr';
import { NavLinks } from './NavLinks';
import { liensPrincipaux, toutesDisponibles } from './navigation';

const adresse = vi.hoisted(() => ({ chemin: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => adresse.chemin }));

beforeEach(() => {
  adresse.chemin = '/';
});

const pages = toutesDisponibles(PAGES);
const rendre = (liens = liensPrincipaux(pages), langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(
    <NavLinks
      libelle="Navigation principale"
      liens={liens}
      libelles={habillage.navigation}
      langue={langue}
      pages={pages}
      className="c-x__nav"
    />,
  );

test('sans lien, aucune zone de navigation', () => {
  expect(rendre([])).toBe('');
});

test('nomme la navigation et liste les liens dans l’ordre', () => {
  const html = rendre();

  expect(html).toContain('<nav class="c-x__nav" aria-label="Navigation principale">');
  expect(Array.from(html.matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
    '/tournois',
    '/jeux',
    '/joueurs',
    '/teams',
    '/communautes',
    '/federation',
    '/actualites',
  ]);
  expect(html).not.toContain('aria-current');
});

test.each(['/fr/teams', '/teams'])('la page courante porte aria-current sur %s', (chemin) => {
  adresse.chemin = chemin;

  expect(rendre()).toContain('href="/teams" aria-current="page">Teams</a>');
});

test('la rubrique courante porte aria-current, liens préfixés /en', () => {
  adresse.chemin = '/en/circuits';

  expect(rendre(undefined, 'en')).toContain('href="/en/tournois" aria-current="true">');
});
