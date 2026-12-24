import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoBoutonPause, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Bouton pause', 'Sur fond sombre', 'Image 1 sur 3', 'Suivant'],
  ['en', 'Pause button', 'On a dark background', 'Image 1 of 3', 'Next'],
])('montre le défilement sur fond clair et sombre en %s', async (langue, titre, sombre, image, suivant) => {
  const html = renderToStaticMarkup(await DemoBoutonPause({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${sombre}</h2>`);
  expect(html).toContain('c-demo__exemple--sombre');
  expect(html.match(new RegExp(`>${image}</p>`, 'g'))).toHaveLength(2);
  expect(html).toContain(`>${suivant}</button>`);
  // Sans JavaScript, pas de bouton mort
  expect(html).not.toContain('c-bouton-pause');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Bouton pause',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-bouton-pause' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoBoutonPause({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
