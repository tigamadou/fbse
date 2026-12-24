import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { envoyerLimite, envoyerPanne, envoyerSucces } from './actions';
import DemoContact, { generateMetadata } from './page';

const recues: unknown[] = [];
// La page ne fait que choisir une action et des textes : le composant a son propre test
vi.mock('@/composants/ContactForm/ContactForm', () => ({
  ContactForm: (proprietes: unknown) => {
    recues.push(proprietes);
    return null;
  },
}));

beforeEach(() => {
  recues.length = 0;
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const proprietes = (langue: string, cas?: string | string[]) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(cas === undefined ? {} : { cas }),
});

test.each([
  [undefined, envoyerSucces],
  ['succes', envoyerSucces],
  ['panne', envoyerPanne],
  ['limite', envoyerLimite],
  ['constructor', envoyerSucces],
])('le cas « %s » choisit son action', async (cas, action) => {
  const html = renderToStaticMarkup(await DemoContact(proprietes('fr', cas)));

  expect(html).toContain('c-contact-form</h1>');
  expect(recues).toEqual([
    expect.objectContaining({ action, langue: 'fr', objetInitial: 'general', courrielSecours: 'contact@fbse.bj' }),
  ]);
});

test('non indexée, titrée dans la langue', async () => {
  expect(await generateMetadata(proprietes('en'))).toMatchObject({
    title: 'c-contact-form',
    alternates: { canonical: 'https://fbse.bj/en/demo/composants/c-contact-form' },
    robots: { index: false },
  });
});

test('une langue inconnue mène à la page 404', async () => {
  await expect(DemoContact(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes('de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
