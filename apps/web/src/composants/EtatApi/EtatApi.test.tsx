import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { EtatApi } from './EtatApi';

test('API disponible', () => {
  const html = renderToStaticMarkup(
    <EtatApi sante={{ statut: 'ok', services: { base: true, cache: true, stockage: true } }} />,
  );

  expect(html).toContain('API disponible');
});

test('API dégradée : nomme les services en panne, et eux seuls', () => {
  const html = renderToStaticMarkup(
    <EtatApi sante={{ statut: 'degrade', services: { base: true, cache: false, stockage: false } }} />,
  );

  expect(html).toContain('API dégradée');
  expect(html).toContain('cache, stockage');
  expect(html).not.toContain('base');
});

test('API indisponible', () => {
  expect(renderToStaticMarkup(<EtatApi sante={null} />)).toContain('API indisponible');
});
