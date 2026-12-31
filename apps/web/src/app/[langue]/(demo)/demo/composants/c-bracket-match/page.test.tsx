import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { bracket, joueur, match, tableauDouble } from './donnees';
import Demo, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Carte d’un match du bracket'],
  ['en', 'Bracket match card'],
])('montre chaque état, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['termine', 'direct', 'aVenir', 'attente', 'exempte', 'forfait', 'annule', 'corrige', 'masque'])
    expect(html).toContain(`data-cas="${cas}"`);
  expect(html).toContain('c-bracket-match--dense');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-bracket-match' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test('les fabriques prennent des partiels', () => {
  expect(joueur('Sèna', 5)).toMatchObject({ genre: 'joueur', slug: 'sena', nom: 'Sèna', tete: 5 });
  expect(match({ numero: 3 })).toMatchObject({ numero: 3, tableau: 'gagnants', detail: [] });
  expect(bracket({ phase: 2 })).toMatchObject({ phase: 2, jeu: 'tekken-8' });
});

test.each([
  [8, 15],
  [13, 31],
  [16, 31],
  [128, 255],
])('une double élimination à %i a tous ses matchs, numérotés une fois', (participants, total) => {
  const matchs = tableauDouble(participants);

  expect(matchs).toHaveLength(total);
  expect(matchs.map(({ numero }) => numero)).toEqual(matchs.map((_, i) => i + 1));
});

test('les exemptions vont aux mieux classés', () => {
  const exemptes = tableauDouble(13)
    .filter((m) => m.tableau === 'gagnants' && m.etat === 'exempte')
    .flatMap((m) => [m.a, m.b].flatMap((camp) => (camp.genre === 'joueur' ? [camp.tete] : [])));

  expect(exemptes.sort()).toEqual([1, 2, 3]);
});
