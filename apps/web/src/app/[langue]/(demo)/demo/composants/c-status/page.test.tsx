import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoStatut, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Statut', 'Terminé'],
  ['en', 'Status', 'Finished'],
])('montre les six statuts teintés et sur photo en %s', async (langue, titre, libelle) => {
  const html = renderToStaticMarkup(await DemoStatut({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(libelle);
  expect(html.match(/c-status--sur-photo/g)).toHaveLength(6);
  expect(html).toContain('c-demo__exemple--sombre');
  expect(html).toContain('p-demo-status__etroit');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Statut',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-status' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoStatut({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
