import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string, recherche: Record<string, string> = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(recherche),
});

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Choix du jeu et de la phase'],
  ['en', 'Game and stage switch'],
])('montre les cas, en %s', async (langue, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  for (const cas of ['complet', 'seul']) expect(html).toContain(`data-cas="${cas}"`);
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-phase-switch' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});

test('le premier exemple suit les liens du composant', async () => {
  const html = renderToStaticMarkup(await Demo(proprietes('fr', { jeu: 'fc-26', phase: '3' })));

  expect(html).toContain('aria-current="true" href="/demo/composants/c-phase-switch?jeu=fc-26&amp;phase=0">FC 26</a>');
  expect(html).toContain('>Élimination double</a>');
  expect(html).toMatch(/aria-current="true" href="[^"]*phase=3">/);
});
