import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoAccordeon, { generateMetadata } from './page';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

test.each([
  ['fr', 'Questions dépliables'],
  ['en', 'Collapsible questions'],
])('deux accordéons, chacun avec son nom (%s)', async (langue, titre) => {
  const html = renderToStaticMarkup(await DemoAccordeon(proprietes(langue)));

  expect(html).toContain(titre);
  expect(html.match(/name="demo-questions"/g)).toHaveLength(3);
  expect(html.match(/name="demo-long"/g)).toHaveLength(1);
});

test('non indexée, titrée dans la langue', async () => {
  expect(await generateMetadata(proprietes('en'))).toMatchObject({
    title: 'c-accordion',
    alternates: { canonical: 'https://fbse.bj/en/demo/composants/c-accordion' },
    robots: { index: false },
  });
});

test('une langue inconnue mène à la page 404', async () => {
  await expect(DemoAccordeon(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
