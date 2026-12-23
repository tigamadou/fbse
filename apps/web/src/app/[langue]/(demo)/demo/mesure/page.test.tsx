import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import PageMesure, { generateMetadata } from './page';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/demo/mesure',
  useSearchParams: () => new URLSearchParams(),
}));

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue: string) => renderToStaticMarkup(await PageMesure({ params: params(langue) }));

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test('réunit l’habillage, le formulaire et le partage', async () => {
  const html = await rendre('fr');

  expect(html).toContain('<header class="c-site-header">');
  expect(html).toContain('<footer class="c-site-footer">');
  expect(html).toContain('<form');
  expect(html).toContain('name="motDePasse"');
  // Repli sans JavaScript : la page plein écran du QR
  expect(html).toMatch(/href="\/qr\/d\/otk3"/);
  expect(html).toContain('value="fbse.bj/d/otk3"');
  expect(html.match(/<main/g)).toHaveLength(1);
  expect(html).toContain('>Mesure du poids</h1>');
});

test('n’appelle pas l’API', async () => {
  const appel = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('aucun appel attendu'));

  await rendre('fr');

  expect(appel).not.toHaveBeenCalled();
});

test('n’est pas indexée et suit la langue', async () => {
  expect(await generateMetadata({ params: params('en') })).toMatchObject({
    title: 'Page weight',
    alternates: { canonical: 'https://fbse.bj/en/demo/mesure' },
    robots: { index: false, follow: false },
  });
  const html = await rendre('en');
  expect(html).toContain('>Page weight</h1>');
  expect(html).toContain('href="/en/qr/d/otk3"');
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
