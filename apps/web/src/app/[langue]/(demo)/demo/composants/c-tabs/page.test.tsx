import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoOnglets, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

const rendre = async (langue: string, recherche: { onglet?: string; long?: string } = {}) =>
  renderToStaticMarkup(await DemoOnglets({ params: params(langue), searchParams: Promise.resolve(recherche) }));

/** Adresses des onglets-liens courants, barre par barre. */
const courants = (html: string) => Array.from(html.matchAll(/href="([^"]+)" aria-current="page"/g), (m) => m[1]);

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("l'onglet de l'adresse est courant", async () => {
  const html = await rendre('fr', { onglet: 'participants', long: 'classement' });

  expect(courants(html)).toEqual([
    '/demo/composants/c-tabs?onglet=participants',
    '/demo/composants/c-tabs?long=classement',
  ]);
});

test('un onglet inconnu retombe sur le premier', async () => {
  const premiers = ['/demo/composants/c-tabs?onglet=presentation', '/demo/composants/c-tabs?long=reglement'];

  expect(courants(await rendre('fr', { onglet: 'zzz', long: 'zzz' }))).toEqual(premiers);
  expect(courants(await rendre('fr'))).toEqual(premiers);
});

test('les trois exemples sont rendus, dont un panneau vide', async () => {
  const html = await rendre('fr');

  expect(html).toContain('>Onglets</h1>');
  expect(html).toContain('<span class="c-tabs__compteur">112</span>');
  expect(html).toContain('>Résultats et classements</h3>');
  expect(html).toContain('Rien à afficher pour le moment.');
});

test('la version anglaise est en anglais', async () => {
  const html = await rendre('en');

  expect(html).toContain('>Tabs</h1>');
  expect(html).toContain('aria-label="Tournament sections"');
  expect(html).toContain('href="/en/demo/composants/c-tabs?onglet=participants"');
  expect(html).toContain('Nothing to show yet.');
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/c-tabs', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Onglets',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-tabs' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
