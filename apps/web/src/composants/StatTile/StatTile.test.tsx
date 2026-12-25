import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { formaterNombre } from '@/i18n/formats';
import { StatTile } from './StatTile';

test.each(['fr', 'en'] as const)('la valeur finale est dans le HTML serveur, lue une fois (%s)', (langue) => {
  const html = renderToStaticMarkup(<StatTile valeur={4812} libelle="joueurs" langue={langue} />);
  const finale = formaterNombre(4812, langue);

  expect(html).toBe(
    '<p class="c-stat-tile"><span class="c-stat-tile__valeur">' +
      `<span class="u-sr-only">${finale}</span><span aria-hidden="true">${finale}</span>` +
      '</span> <span class="c-stat-tile__libelle">joueurs</span></p>',
  );
});

test('« sombre » est le rendu par défaut', () => {
  const rendre = (ton?: 'sombre') =>
    renderToStaticMarkup(<StatTile valeur={38} libelle="tournois" langue="fr" ton={ton} />);

  expect(rendre('sombre')).toBe(rendre());
});

test('« clair » ajoute sa classe, valeur finale comprise', () => {
  const html = renderToStaticMarkup(<StatTile valeur={38} libelle="tournois" langue="fr" ton="clair" />);

  expect(html).toContain('<p class="c-stat-tile c-stat-tile--clair">');
  expect(html).toContain('<span class="u-sr-only">38</span><span aria-hidden="true">38</span>');
});
