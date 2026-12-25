import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', '', 'Carte d’un jeu'],
  ['en', '/en', 'Game card'],
])('montre les variantes en %s', async (langue, prefixe, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<article /g)).toHaveLength(11);
  expect(html.match(/<img /g)).toHaveLength(2);
  expect(html.match(/class="c-game-card__lien"/g)).toHaveLength(8);
  expect(html).toContain('Mobile Legends: Bang Bang');
  expect(html).toContain(`href="${prefixe}/demo/composants/c-game-card"`);
});

test('le genre non traduit est marqué sur la page anglaise seulement', async () => {
  expect(renderToStaticMarkup(await Demo(proprietes('en')))).toContain('<span lang="fr">Combat</span>');
  expect(renderToStaticMarkup(await Demo(proprietes('fr')))).not.toContain('<span lang=');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-game-card' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
