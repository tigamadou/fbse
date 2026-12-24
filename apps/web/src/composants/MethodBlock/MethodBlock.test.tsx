import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Selection } from '@/api/selections';
import { MethodBlock } from './MethodBlock';

const METHODE: NonNullable<Selection['methode']> = {
  accroche: 'Une sélection fondée sur le classement.',
  etapes: [
    { titre: 'Classement national', texte: 'Les quatre premiers.' },
    { titre: 'Validation', texte: 'La commission valide.' },
  ],
  langue: 'fr',
};
const rendre = (autres: Partial<Parameters<typeof MethodBlock>[0]> = {}) =>
  renderToStaticMarkup(<MethodBlock methode={METHODE} langue="fr" {...autres} />);

test('titre, accroche et étapes numérotées dans l’ordre', () => {
  const html = rendre();

  expect(html).toMatch(/<h2 class="c-method-block__titre" id="[^"]+">Méthode de sélection<\/h2>/);
  expect(html).toContain('<p class="c-method-block__accroche">Une sélection fondée sur le classement.</p>');
  expect(html).toContain('<ol class="c-method-block__etapes" role="list">');
  expect([...html.matchAll(/__numero" aria-hidden="true">(\d)<\/span>/g)].map((m) => m[1])).toEqual(['1', '2']);
  expect(html).toContain(
    '<div><h3 class="c-method-block__nom">Classement national</h3>' +
      '<p class="c-method-block__texte">Les quatre premiers.</p></div>',
  );
  expect(html.indexOf('Classement national')).toBeLessThan(html.indexOf('Validation'));
});

test('la région est nommée par son titre', () => {
  const html = rendre();
  const [, id] = /<section class="c-method-block" aria-labelledby="([^"]+)">/.exec(html)!;

  expect(html).toContain(`id="${id}">Méthode de sélection</h2>`);
});

test('texte français sur page anglaise : lang="fr" sur l’accroche et la liste, pas sur le titre', () => {
  const html = rendre({ langue: 'en' });

  expect(html).toContain('<p class="c-method-block__accroche" lang="fr">');
  expect(html).toContain('<ol class="c-method-block__etapes" role="list" lang="fr">');
  expect(html).toMatch(/<h2 class="c-method-block__titre" id="[^"]+">Selection method<\/h2>/);
  expect(html.match(/lang="/g)).toHaveLength(2);
  expect(rendre()).not.toContain('lang="');
});

test('niveau 3 : titres en h3 et h4', () => {
  const html = rendre({ niveau: 3 });

  expect(html).toMatch(/<h3 class="c-method-block__titre"/);
  expect(html).toContain('<h4 class="c-method-block__nom">');
  expect(html).not.toContain('<h2');
});
