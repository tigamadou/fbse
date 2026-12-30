import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const BASE = '/demo/composants/c-tournament-directory';
const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', '', 'Annuaire des tournois', 'Aucun tournoi'],
  ['en', '/en', 'Tournament directory', 'No tournament'],
])('montre tous les cas et l’annuaire vide, en %s', async (langue, prefixe, titre, vide) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<article/g)!.length).toBeGreaterThanOrEqual(8);
  for (const statut of ['a-venir', 'en-cours', 'termine', 'annule']) expect(html).toContain(`c-status--${statut}`);
  for (const label of ['c-label--officiel', 'c-label--communautaire']) expect(html).toContain(label);
  expect(html).toContain(prefixe ? 'FBSE-approved' : 'Homologué FBSE');
  expect(html).toContain(`href="${prefixe}${BASE}?tournoi=`);
  // Une ligne sans page : son nom n'est pas un lien
  expect(html).toMatch(/c-tournament-directory__nom"(?: lang="fr")?>[^<]/);
  expect(html).toContain(vide);
});

test('en anglais, un tournoi non traduit le dit', async () => {
  expect(renderToStaticMarkup(await Demo(proprietes('en')))).toContain('lang="fr"');
  expect(renderToStaticMarkup(await Demo(proprietes('fr')))).not.toContain('lang="en"');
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
