import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Layout, { dynamic } from '../layout';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const params = (langue: string) => Promise.resolve({ langue });
const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://127.0.0.1:1');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const rendre = async (langue: string) =>
  renderToStaticMarkup(await Layout({ params: params(langue), children: <main>Page</main> }));

test.each([
  ['fr', 'Aller au contenu'],
  ['en', 'Skip to content'],
])('le lien d’évitement précède tout et vise le contenu (%s)', async (langue, libelle) => {
  const html = await rendre(langue);

  expect(html).toMatch(new RegExp(`^<a class="c-skip-link" href="#contenu">${libelle}</a><header`));
  expect(html).toContain('<div id="contenu" tabindex="-1"><main>Page</main></div><footer');
});

test('l’habillage s’affiche sans appeler l’API', async () => {
  const appel = vi.spyOn(globalThis, 'fetch');

  await rendre('fr');

  expect(appel).not.toHaveBeenCalled();
});

test('il est rendu à chaque requête', () => {
  expect(dynamic).toBe('force-dynamic');
});

test('une langue inconnue donne 404', async () => {
  await expect(Layout({ params: params('de'), children: null })).rejects.toMatchObject(introuvable);
});
