import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoChamp, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Champ de formulaire', '(obligatoire)', 'Interrupteur'],
  ['en', 'Form field', '(required)', 'Switch'],
])('la page rend en français et en anglais, sans identifiant en double (%s)', async (langue, titre, mention, cle) => {
  const html = renderToStaticMarkup(await DemoChamp({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(mention);
  expect(html).toContain(`>${cle}</h2>`);
  const identifiants = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  expect(identifiants.length).toBeGreaterThan(20);
  expect(identifiants).toEqual([...new Set(identifiants)]);
  for (const type of [
    'texte',
    'email',
    'telephone',
    'nombre',
    'date',
    'mot-de-passe',
    'zone-de-texte',
    'liste',
    'radios',
    'case',
    'interrupteur',
    'fichier',
  ]) {
    expect(html).toContain(`c-field--${type}`);
  }
  for (const etat of ['has-error', 'is-disabled', 'checked=""']) expect(html).toContain(etat);
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/c-field', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Champ de formulaire',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-field' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoChamp({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
