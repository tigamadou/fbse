import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-lang-notice' },
    robots: { index: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test('en anglais, annonce le contenu français ; en français, aucune mention', async () => {
  const anglais = renderToStaticMarkup(await Demo({ params: params('en') }));
  const francais = renderToStaticMarkup(await Demo({ params: params('fr') }));

  expect(anglais).toContain('Available in French only');
  expect(anglais).toContain('<div lang="fr">');
  expect(francais).not.toContain('c-lang-notice');
});
