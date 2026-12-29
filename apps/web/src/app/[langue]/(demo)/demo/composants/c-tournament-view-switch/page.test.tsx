import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PAGES } from '@/config/navigation';
import Demo, { generateMetadata } from './page';

const BASE = '/demo/composants/c-tournament-view-switch';
const REGISTRE = (['tournois', 'calendrier'] as const).map((cle) => [cle, PAGES[cle].disponible] as const);
const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  for (const [cle] of REGISTRE) PAGES[cle].disponible = true;
});

afterEach(() => {
  for (const [cle, disponible] of REGISTRE) PAGES[cle].disponible = disponible;
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Bascule liste et calendrier'],
  ['en', 'List and calendar switch'],
])('montre la bascule des deux vues, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/class="c-tournament-view-switch"/g)).toHaveLength(2);
  expect(html.match(/aria-current="true"/g)).toHaveLength(2);
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: `https://fbse.bj${BASE}` },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
