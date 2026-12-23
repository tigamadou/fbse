import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoQr, { generateMetadata } from './page';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });
const rendre = async (langue: string) => renderToStaticMarkup(await DemoQr(proprietes(langue)));

test('cinq QR, chacun avec son nom et le lien en clair', async () => {
  const html = await rendre('fr');

  expect(html.match(/class="c-qr"/g)).toHaveLength(5);
  expect(html).toContain('aria-label="QR code vers fbse.bj/d/otk3"');
  expect(html).toContain('aria-label="QR code vers fbse.bj/d/abcdefghij-12345"');
  expect(html).toContain('>fbse.bj/d/otk3</p>');
  expect(html).toContain('>fbse.bj/d/abcdefghij-12345</p>');
});

test('le nom est traduit', async () => {
  expect(await rendre('en')).toContain('aria-label="QR code to fbse.bj/d/otk3"');
});

test('non indexée, titrée dans la langue', async () => {
  expect(await generateMetadata(proprietes('en'))).toMatchObject({
    title: 'QR code',
    alternates: { canonical: 'https://fbse.bj/en/demo/composants/c-qr' },
    robots: { index: false },
  });
});

test('une langue inconnue mène à la page 404', async () => {
  await expect(DemoQr(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
