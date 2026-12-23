import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Label } from './Label';

const rendre = renderToStaticMarkup;

test.each([
  ['officiel', 'Officiel FBSE', 'FBSE official'],
  ['communautaire', 'Communautaire', 'Community'],
] as const)('écrit le label %s dans les deux langues', (type, fr, en) => {
  expect(rendre(<Label type={type} langue="fr" />)).toBe(`<span class="c-label c-label--${type}">${fr}</span>`);
  expect(rendre(<Label type={type} langue="en" />)).toContain(`>${en}</span>`);
});

test('la version dense officielle porte une pastille décorative', () => {
  expect(rendre(<Label type="officiel" langue="fr" dense />)).toBe(
    '<span class="c-label c-label--officiel c-label--dense"><span class="c-label__point" aria-hidden="true"></span>Officiel FBSE</span>',
  );
});

test("le label communautaire n'a jamais de pastille verte", () => {
  expect(rendre(<Label type="communautaire" langue="fr" dense />)).not.toContain('c-label__point');
});
