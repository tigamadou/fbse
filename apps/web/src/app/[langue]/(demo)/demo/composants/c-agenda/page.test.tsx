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

test.each([
  ['fr', 'Agenda du calendrier', 'sous 1024 px'],
  ['en', 'Calendar agenda', 'below 1024 px'],
])('montre les trois cas, en %s', async (langue, titre, mention) => {
  const html = renderToStaticMarkup(await Demo({ params: params(langue) }));
  const ensemble = html.split('data-cas="ensemble"')[1] ?? '';

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(mention);
  expect(html.match(/<ol role="list" class="c-agenda">/g)).toHaveLength(3);
  expect(ensemble).toContain('<table class="c-calendar">');
  expect(ensemble).toContain('<section class="c-calendar-day">');
  expect(ensemble).toContain('<ol role="list" class="c-agenda">');
  expect(html).not.toContain(' id="');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-agenda' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
