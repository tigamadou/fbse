import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { EmptyState } from './EmptyState';

test('titre au niveau 2 par défaut, 3 sur demande, et explication', () => {
  const html = renderToStaticMarkup(<EmptyState titre="Aucun tournoi" explication="Élargissez la période." />);

  expect(html).toContain('<h2 class="c-empty-state__titre">Aucun tournoi</h2>');
  expect(html).toContain('<p class="c-empty-state__explication">Élargissez la période.</p>');
  expect(renderToStaticMarkup(<EmptyState titre="A" explication="B" niveau={3} />)).toContain('<h3 ');
});

test('action rendue en lien vers href', () => {
  const html = renderToStaticMarkup(
    <EmptyState titre="A" explication="B" action={{ libelle: 'Effacer les filtres', href: '/en/tournois' }} />,
  );

  expect(html).toMatch(/<a [^>]*href="\/en\/tournois"[^>]*>Effacer les filtres<\/a>/);
  expect(html).toContain('c-button--secondaire c-button--44');
});

test('sans action, ni lien ni bouton', () => {
  const html = renderToStaticMarkup(<EmptyState titre="A" explication="B" />);

  expect(html).not.toMatch(/<a |<button/);
});
