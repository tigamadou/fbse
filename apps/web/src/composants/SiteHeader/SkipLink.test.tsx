import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { SkipLink } from './SkipLink';

test('un lien vers le contenu', () => {
  expect(renderToStaticMarkup(<SkipLink libelle="Aller au contenu" />)).toBe(
    '<a class="c-skip-link" href="#contenu">Aller au contenu</a>',
  );
});
