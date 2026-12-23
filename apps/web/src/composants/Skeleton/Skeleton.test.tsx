import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Skeleton } from './Skeleton';

const FORMES = ['ligne', 'avatar', 'carte', 'ligne-tableau'] as const;
const elements = (html: string) => html.match(/<div class="c-skeleton__element" aria-hidden="true">/g);

test("le nombre d'éléments demandé, un par défaut, masqués aux lecteurs d'écran", () => {
  expect(elements(renderToStaticMarkup(<Skeleton forme="ligne" libelle="Chargement" />))).toHaveLength(1);
  expect(elements(renderToStaticMarkup(<Skeleton forme="ligne-tableau" nombre={4} libelle="A" />))).toHaveLength(4);
});

test('aria-busy et libellé présent une seule fois', () => {
  const html = renderToStaticMarkup(<Skeleton forme="carte" nombre={3} libelle="Chargement…" />);

  expect(html).toContain('aria-busy="true"');
  expect(html.match(/Chargement…/g)).toHaveLength(1);
  expect(html).toContain('<span class="u-sr-only">Chargement…</span>');
});

test.each(FORMES)('la forme « %s » porte son modificateur', (forme) => {
  const html = renderToStaticMarkup(<Skeleton forme={forme} libelle="A" />);

  expect(html).toContain(`class="c-skeleton c-skeleton--${forme}"`);
  expect(html).toContain('c-skeleton__bloc');
});
