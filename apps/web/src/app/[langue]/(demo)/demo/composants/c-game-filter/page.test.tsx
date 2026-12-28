import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Parametres } from '@/composants/FilterChips/adresse';
import Demo, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

const BASE = '/demo/composants/c-game-filter';
const proprietes = (langue: string, parametres: Parametres = {}) => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (langue: string, parametres?: Parametres) =>
  renderToStaticMarkup(await Demo(proprietes(langue, parametres))).replaceAll('&amp;', '&');

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Filtre par jeu', 'Tous les départements', 'En ligne'],
  ['en', 'Game filter', 'All departments', 'Online'],
])('montre les puces dans les filtres d’annuaire, en %s', async (langue, titre, departements, enLigne) => {
  const html = await rendre(langue);

  expect(html).toContain(`>${titre}</h1>`);
  // Un emplacement par format : la même liste de sept jeux dans chacun
  for (const format of ['etroit', 'large']) {
    expect(html).toContain(`c-directory-filters__puces--${format}"><ul role="list" class="c-game-filter"`);
  }
  expect(html.match(/c-game-filter__lien"/g)).toHaveLength(14);
  expect(html).toContain(`>${departements}</option><option value="en-ligne">${enLigne}</option>`);
  expect(html).not.toContain('c-filter-chips');
});

test('les jeux et les filtres de l’adresse sont marqués et chacun a sa puce', async () => {
  const html = await rendre('fr', {
    q: 'open',
    jeu: ['duel-arena', 'course-neon', 'inconnu'],
    statut: 'termine',
    tri: 'participants',
    sens: 'desc',
  });

  expect(html.match(/c-game-filter__lien is-active/g)).toHaveLength(4);
  expect(html).toContain('<option value="termine" selected="">');
  expect(html).toContain('value="open"');
  expect(html.match(/c-filter-chips__puce/g)).toHaveLength(3);
  expect(html).toContain(`href="${BASE}?q=open&jeu=course-neon&jeu=inconnu&statut=termine&tri=participants&sens=desc"`);
  expect(html).toMatch(/aria-current="true">Participants</);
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
