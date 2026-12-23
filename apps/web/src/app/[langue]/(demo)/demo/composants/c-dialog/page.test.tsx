import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoDialogue, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue: string) => renderToStaticMarkup(await DemoDialogue({ params: params(langue) }));

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Dialogue', 'Lire le règlement', 'aria-label="Fermer"', '/demo/composants'],
  ['en', 'Dialog', 'Read the rules', 'aria-label="Close"', '/en/demo/composants'],
])('rend les trois exemples en %s', async (langue, titre, declencheur, fermer, adresse) => {
  const html = await rendre(langue);

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(declencheur);
  expect(html.match(/<dialog /g)).toHaveLength(3);
  expect(html.match(new RegExp(fermer, 'g'))).toHaveLength(3);
  expect(html).toContain(`href="${adresse}"`);
  expect(html).toContain('>30. ');
  // Sans sous-titre pour le dernier exemple
  expect(html.match(/c-dialog__sous-titre/g)).toHaveLength(2);
});

test('avant hydratation, les déclencheurs sont désactivés', async () => {
  expect((await rendre('fr')).match(/disabled=""/g)).toHaveLength(3);
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/c-dialog', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Dialogue',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-dialog' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
