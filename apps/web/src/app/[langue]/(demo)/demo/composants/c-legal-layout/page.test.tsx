import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/demo/composants/c-legal-layout',
}));

const proprietes = (langue: string, etat?: string | string[]) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve({ etat }),
});
const rendre = async (langue: string, etat?: string | string[]) =>
  renderToStaticMarkup(await Demo(proprietes(langue, etat))).replaceAll('&#x27;', "'");
const BASE = '/demo/composants/c-legal-layout';
const articles = (html: string) => html.match(/class="c-legal-layout__article"/g)?.length;

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

// état, articles, bandeau, version
const ETATS = [
  ['provisoire', 5, true, '0.1'],
  ['validee', 5, false, '1.0'],
  ['non-traduite', 5, true, '0.1'],
  ['longue', 12, true, '0.1'],
  ['article-unique', 1, true, '0.1'],
] as const;

test.each(ETATS)('état %s, en FR et en EN', async (etat, nombre, provisoire, numero) => {
  for (const [langue, prefixe] of [
    ['fr', ''],
    ['en', '/en'],
  ] as const) {
    const html = await rendre(langue, etat);

    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html.match(/<main[ >]/g)).toHaveLength(1);
    expect(articles(html)).toBe(nombre);
    expect(html.includes('c-legal-layout__provisoire')).toBe(provisoire);
    expect(html).toContain(`version ${numero}`);
    expect(html).toContain(`aria-current="true" href="${prefixe}${BASE}?etat=${etat}"`);
    expect(html).toContain(`href="${prefixe}/confidentialite"`);
  }
});

test('la version non traduite reste en français sur la page anglaise', async () => {
  const html = await rendre('en', 'non-traduite');

  expect(html).toContain('class="c-lang-notice"');
  expect(html).toContain('<div class="c-legal-layout__texte" lang="fr">');
  expect(html).toContain('Âge minimum');
});

test('la version longue porte le document le plus long et des mots sans coupure', async () => {
  const html = await rendre('fr', 'longue');

  expect(html).toContain('<h1 class="c-legal-layout__titre">Conditions générales d\'utilisation</h1>');
  expect(html).toMatch(/[a-zé]{60}/);
  expect(html).toMatch(/https:\/\/exemple\.test\/\S{60}/);
});

test('l’adresse imprimée est celle du document ; l’article unique n’a pas d’encadré', async () => {
  expect(await rendre('en')).toContain('>https://fbse.bj/en/protection-des-mineurs</p>');
  expect(await rendre('fr', 'longue')).toContain('>https://fbse.bj/cgu</p>');
  expect(await rendre('fr')).toContain('c-legal-layout__contact');
  expect(await rendre('fr', 'article-unique')).not.toContain('c-legal-layout__contact');
});

test.each([undefined, 'inconnu', 'constructor'])('état %s : la version provisoire', async (etat) => {
  const html = await rendre('fr', etat);

  expect(articles(html)).toBe(5);
  expect(html).toContain(`aria-current="true" href="${BASE}?etat=provisoire"`);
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
