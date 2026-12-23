import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Exemple, PageDemo } from './Demo';

test('le seul main de la page, le titre en h1 et un retour vers la liste', () => {
  const html = renderToStaticMarkup(
    <PageDemo titre="Bouton" langue="fr">
      contenu
    </PageDemo>,
  );

  expect(html).toMatch(/^<main [^>]*>/);
  expect(html).toContain('<h1 class="c-demo__titre">Bouton</h1>');
  expect(html).toContain('href="/demo/composants">Tous les composants</a>');
  expect(html).toContain('contenu');
});

test('le retour est localisé', () => {
  const html = renderToStaticMarkup(
    <PageDemo titre="Button" langue="en">
      contenu
    </PageDemo>,
  );

  expect(html).toContain('href="/en/demo/composants">All components</a>');
});

test('un exemple porte son titre en h2', () => {
  const html = renderToStaticMarkup(<Exemple titre="Repos">contenu</Exemple>);

  expect(html).toContain('<section class="c-demo__exemple">');
  expect(html).toContain('<h2 class="c-demo__sous-titre">Repos</h2>');
});

test('un exemple sombre est marqué', () => {
  const html = renderToStaticMarkup(
    <Exemple titre="Nuit" sombre>
      contenu
    </Exemple>,
  );

  expect(html).toContain('class="c-demo__exemple c-demo__exemple--sombre"');
});
