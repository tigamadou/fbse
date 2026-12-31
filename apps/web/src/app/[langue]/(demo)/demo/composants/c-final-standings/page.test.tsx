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
  ['fr', 'Classement final', 'Joueur non affiché'],
  ['en', 'Final standings', 'Player not shown'],
])('montre les états du classement en %s', async (langue, titre, masque) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<ol class="c-final-standings"/g)).toHaveLength(6);
  expect(html.split(`>${masque}</span>`)).toHaveLength(5);
  expect(html).toContain('<div data-cas="vide"></div>');
  expect(html).toContain('href="#kpakpato"');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-final-standings' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
