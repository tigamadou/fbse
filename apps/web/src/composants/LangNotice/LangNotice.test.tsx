import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { LangNotice } from './LangNotice';

const rendre = (langue: 'fr' | 'en', langueServie: 'fr' | 'en') =>
  renderToStaticMarkup(
    <LangNotice langue={langue} langueServie={langueServie}>
      <p>Contenu</p>
    </LangNotice>,
  );

test('en anglais, un contenu français est annoncé et marqué lang="fr"', () => {
  expect(rendre('en', 'fr')).toBe(
    '<p class="c-lang-notice">Available in French only</p><div lang="fr"><p>Contenu</p></div>',
  );
});

test.each(['fr', 'en'] as const)('dans la bonne langue (%s), ni mention ni attribut lang', (langue) => {
  expect(rendre(langue, langue)).toBe('<p>Contenu</p>');
});
