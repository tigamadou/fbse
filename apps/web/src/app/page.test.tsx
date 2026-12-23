import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import Layout from './layout';
import Accueil from './page';

test("l'accueil s'affiche même si l'API est injoignable", async () => {
  process.env.API_URL = 'http://127.0.0.1:1';

  const html = renderToStaticMarkup(<Layout>{await Accueil()}</Layout>);

  expect(html).toContain('<html lang="fr">');
  expect(html).toContain('FBSE');
  expect(html).toContain('API indisponible');
});
