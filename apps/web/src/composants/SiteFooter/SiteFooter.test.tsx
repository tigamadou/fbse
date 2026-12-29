import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { PAGES } from '@/config/navigation';
import { toutesDisponibles } from '@/composants/SiteHeader/navigation';
import { SiteFooter } from './SiteFooter';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  vi.useRealTimers();
});

const reseaux = [
  { cle: 'facebook', nom: 'Facebook', sigle: 'FB', adresse: 'https://example.com/facebook' },
  { cle: 'x', nom: 'X', sigle: 'X', adresse: 'https://example.com/x' },
  { cle: 'tiktok', nom: 'TikTok', sigle: 'TT', adresse: null },
];

test('registre réel : les colonnes Fédération, Compétitions, Base et Légal, avec sigle, présentation, tutelle, année et FR / EN', () => {
  vi.setSystemTime(new Date('2026-06-01T12:00:00Z'));
  const html = renderToStaticMarkup(<SiteFooter langue="fr" />);

  // Les colonnes se repèrent par leur titre, jamais par leur rang
  const parTitre = (titre: string) =>
    html
      .split('<nav')
      .find((nav) => nav.includes(`>${titre}</h2>`))!
      .split('</nav>')[0]!;
  const colonne = parTitre('Fédération');

  expect(html.match(/<nav/g)).toHaveLength(4);
  expect(Array.from(parTitre('Compétitions').matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
    '/tournois',
    '/calendrier',
  ]);
  expect(colonne).toContain('>Fédération</h2>');
  expect(Array.from(colonne.matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
    '/federation',
    '/federation/bureau',
    '/federation/textes',
    '/contact',
  ]);
  const base = parTitre('Base');
  expect(Array.from(base.matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
    '/joueurs',
    '/teams',
    '/lieux',
    '/communautes',
    '/jeux',
    '/associations',
  ]);
  const legal = html.slice(html.lastIndexOf('<nav'), html.lastIndexOf('</nav>'));
  expect(legal).toContain('>Légal</h2>');
  expect(Array.from(legal.matchAll(/href="([^"]+)"/g), (m) => m[1])).toEqual([
    '/mentions-legales',
    '/cgu',
    '/confidentialite',
    '/protection-des-mineurs',
  ]);
  expect(html).not.toContain('c-site-footer__reseaux');
  expect(html).toContain('>FBSE</p>');
  expect(html).toContain('Instance nationale');
  expect(html).toContain('Sous la tutelle');
  expect(html).toContain('© 2026 FBSE');
  expect(html).toContain('c-lang-switch--sombre');
});

test('quatre colonnes avec leurs liens préfixés /en, chacune nommée par son titre', () => {
  const html = renderToStaticMarkup(<SiteFooter langue="en" pages={toutesDisponibles(PAGES)} />);
  const colonnes = Array.from(html.matchAll(/<nav[^>]*aria-labelledby="([^"]+)"[^>]*><h2[^>]*id="([^"]+)"/g));

  expect(colonnes).toHaveLength(4);
  for (const [, vise, titre] of colonnes) expect(vise).toBe(titre);
  expect(html).toContain('>Directory</h2>');
  expect(html).toContain('href="/en/federation/bureau">Board</a>');
  expect(html).toContain('href="/en/protection-des-mineurs"');
});

test('un réseau sans adresse est masqué, les autres sont nommés', () => {
  const html = renderToStaticMarkup(<SiteFooter langue="fr" reseaux={reseaux} />);

  expect(html).toContain(
    'href="https://example.com/facebook" rel="noopener noreferrer" aria-label="FB – Facebook">FB</a>',
  );
  // Sigle et nom identiques : inutile de le dire deux fois
  expect(html).toContain('rel="noopener noreferrer" aria-label="X">X</a>');
  expect(html).not.toContain('TikTok');
});

test('le 31 décembre à 23 h 30 UTC, affiche l’année suivante', () => {
  vi.setSystemTime(new Date('2026-12-31T23:30:00Z'));

  expect(renderToStaticMarkup(<SiteFooter langue="fr" />)).toContain('© 2027 FBSE');
});
