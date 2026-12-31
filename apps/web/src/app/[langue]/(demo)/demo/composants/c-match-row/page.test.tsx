import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoLigneDeMatch, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Ligne de match', 'En direct', 'Vainqueur : '],
  ['en', 'Match row', 'Live', 'Winner: '],
])('montre les états de la ligne en %s', async (langue, titre, exemple, vainqueur) => {
  const html = renderToStaticMarkup(await DemoLigneDeMatch({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(vainqueur);
  for (const marque of ['c-match-row__direct', '<time', 'is-loser', 'c-match-row__heure"></span>']) {
    expect(html).toContain(marque);
  }
});

test('montre les lignes en liste après le premier exemple', async () => {
  const html = renderToStaticMarkup(await DemoLigneDeMatch({ params: params('fr') }));
  const exemples = html.split('<section').slice(1);

  expect(exemples[1]).toContain('<ul role="list">');
  expect(exemples[1]?.match(/<li><div class="c-match-row">/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Ligne de match',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-match-row' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoLigneDeMatch({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', 'Contexte, lien et mention', 'Forfait : Ayaba', 'Double forfait'],
  ['en', 'Context, link and note', 'Forfeit: Ayaba', 'Double forfeit'],
])('montre le contexte, le lien et la mention en %s', async (langue, titre, forfait, double) => {
  const html = renderToStaticMarkup(await DemoLigneDeMatch({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h2>`);
  expect(html).toContain(`<div class="c-match-row__mention">${forfait}</div>`);
  expect(html).toContain(`<div class="c-match-row__mention">${double}</div>`);
  expect(html).toContain(`href="${langue === 'en' ? '/en' : ''}/demo/composants/c-match-row?match=28"`);
  expect(html.includes('<span lang="fr">')).toBe(langue === 'en');
});
