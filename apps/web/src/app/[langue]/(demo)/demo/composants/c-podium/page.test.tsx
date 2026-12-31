import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import DemoPodium, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Podium', 'Trois rangs', 'ex æquo'],
  ['en', 'Podium', 'Three ranks', 'tied'],
])('montre les états du podium en %s', async (langue, titre, exemple, exAequo) => {
  const html = renderToStaticMarkup(await DemoPodium({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(`>${exemple}</h2>`);
  expect(html).toContain(`>${exAequo}<`);
  expect(html.match(/<ol class="c-podium"/g)).toHaveLength(10);
  expect(html).toContain('<img');
});

test('ses métadonnées sont non indexées et canoniques', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Podium',
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-podium' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoPodium({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', '3e\u20134e', 'Joueur non affiché', 'Sans vainqueur'],
  ['en', '3rd\u20134th', 'Player not shown', 'No winner'],
])('montre les places partagées et les camps masqués en %s', async (langue, partagee, masque, sansVainqueur) => {
  const html = renderToStaticMarkup(await DemoPodium({ params: params(langue) }));

  expect(html).toContain(`>${partagee}</span>`);
  expect(html).toContain(`>${sansVainqueur}</h2>`);
  expect(html.split(masque).length - 1).toBe(4);
});
