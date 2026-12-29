import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { type ClePage, PAGES } from '@/config/navigation';
import { SiteHeader } from './SiteHeader';
import { toutesDisponibles } from './navigation';

vi.mock('next/navigation', () => ({
  usePathname: () => '/jeux',
  useSearchParams: () => new URLSearchParams(),
}));

const toutes = toutesDisponibles(PAGES);
const sans = (...cles: ClePage[]) => ({
  ...toutes,
  ...Object.fromEntries(cles.map((cle) => [cle, { ...toutes[cle], disponible: false }])),
});
const adresses = (html: string) => Array.from(html.matchAll(/href="([^"]+)"/g), (m) => m[1]);

test('registre tout indisponible : ni nav, ni recherche, ni compte, seulement le sigle et la langue', () => {
  const html = renderToStaticMarkup(<SiteHeader langue="fr" pages={sans(...(Object.keys(toutes) as ClePage[]))} />);

  expect(html).not.toContain('<nav');
  expect(new Set(adresses(html))).toEqual(new Set(['/', '/jeux', '/en/jeux']));
  expect(html).toContain('aria-label="Accueil FBSE">FBSE</a>');
});

test('le registre réel montre Compétitions, Jeux, Joueurs, Teams, Communautés, La Fédération et Actualités, sans recherche ni compte', () => {
  const html = renderToStaticMarkup(<SiteHeader langue="fr" />);
  const barre = html.slice(html.indexOf('c-site-header__nav'), html.indexOf('c-site-header__actions'));

  expect(adresses(barre)).toEqual([
    '/tournois',
    '/jeux',
    '/joueurs',
    '/teams',
    '/communautes',
    '/federation',
    '/actualites',
  ]);
  expect(adresses(html)).not.toContain('/recherche');
  expect(adresses(html)).not.toContain('/connexion');
  expect(adresses(html)).not.toContain('/inscription');
});

test('registre complet : sept liens dans l’ordre, recherche et compte, préfixés /en en anglais', () => {
  const html = renderToStaticMarkup(<SiteHeader langue="en" pages={toutes} />);
  const barre = html.slice(html.indexOf('c-site-header__nav'), html.indexOf('c-site-header__actions'));

  expect(adresses(barre)).toEqual([
    '/en/tournois',
    '/en/jeux',
    '/en/joueurs',
    '/en/teams',
    '/en/communautes',
    '/en/federation',
    '/en/actualites',
  ]);
  for (const adresse of ['/en', '/en/recherche', '/en/connexion', '/en/inscription']) {
    expect(adresses(html)).toContain(adresse);
  }
  expect(html).toContain('aria-label="Search"');
  expect(html).toContain('>Create an account</a>');
});

test('la rubrique courante porte aria-current', () => {
  expect(renderToStaticMarkup(<SiteHeader langue="fr" pages={toutes} />)).toContain('href="/jeux" aria-current="page"');
});

test('une rubrique indisponible disparaît, les autres restent', () => {
  const html = renderToStaticMarkup(<SiteHeader langue="fr" pages={sans('teams', 'connexion')} />);

  expect(adresses(html)).not.toContain('/teams');
  expect(adresses(html)).toContain('/joueurs');
  expect(html).not.toContain('>Connexion</a>');
  expect(html).toContain('>Créer un compte</a>');
});

test('registre réel en anglais : les communautés dans l’en-tête, ni les lieux ni les associations', () => {
  const liens = adresses(renderToStaticMarkup(<SiteHeader langue="en" />));

  expect(liens).toContain('/en/communautes');
  expect(liens).not.toContain('/en/lieux');
  expect(liens).not.toContain('/en/associations');
});
