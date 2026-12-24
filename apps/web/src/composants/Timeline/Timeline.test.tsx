import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { type DateCle, Timeline } from './Timeline';

const date = (mois: string, titre: string, langue: 'fr' | 'en' = 'fr'): DateCle => ({
  mois,
  titre,
  texte: `Texte ${titre}`,
  langue,
});
const DATES = [date('2024-05', 'Fondation'), date('2025-03', 'Assemblée'), date('2026-09', 'Règlement')];

const rendre = (dates: DateCle[], langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<Timeline dates={dates} langue={langue} />);

test('ne rend rien sans date', () => {
  expect(rendre([])).toBe('');
});

test.each([
  ['fr', 'mai 2024'],
  ['en', 'May 2024'],
] as const)('écrit le mois dans la langue (%s)', (langue, ecrit) => {
  expect(rendre(DATES, langue)).toContain(`<time class="c-timeline__date" dateTime="2024-05">${ecrit}</time>`);
});

test('garde l’ordre reçu et marque la seule dernière', () => {
  const html = rendre([DATES[2]!, DATES[0]!, DATES[1]!]);

  expect(html).toContain('<ol role="list" class="c-timeline">');
  expect([...html.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map(([, titre]) => titre)).toEqual([
    'Règlement',
    'Fondation',
    'Assemblée',
  ]);
  const etapes = [...html.matchAll(/<li class="([^"]*)"/g)].map(([, classes]) => classes);
  expect(etapes).toEqual(['c-timeline__etape', 'c-timeline__etape', 'c-timeline__etape c-timeline__etape--derniere']);
});

test('la pastille et le trait sont décoratifs', () => {
  expect(rendre(DATES).match(/<span class="c-timeline__repere" aria-hidden="true">/g)).toHaveLength(3);
});

test('marque le seul texte non traduit', () => {
  const html = rendre([date('2024-05', 'Fondation'), date('2025-03', 'Assembly', 'en')], 'en');

  expect(html).toContain('<h3 class="c-timeline__titre" lang="fr">Fondation</h3>');
  expect(html).toContain('<p class="c-timeline__texte" lang="fr">Texte Fondation</p>');
  expect(html.match(/lang="/g)).toHaveLength(2);
});
