import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { TournoiLie } from './TournoiLie';

const TOURNOI = {
  slug: 'open',
  nom: 'Open National',
  code: 'TK8',
  debut: '2026-10-10T09:00:00Z',
  lieu: 'Palais des Sports',
  langue: 'fr',
} as const;

const rendre = (langue: 'fr' | 'en', href?: string) =>
  renderToStaticMarkup(<TournoiLie tournoi={TOURNOI} langue={langue} href={href} />);

test('sans adresse : ni lien ni « Voir »', () => {
  const html = rendre('fr');

  expect(html).toMatch(/^<div class="p-article__tournoi">/);
  expect(html).not.toContain('<a ');
  expect(html).not.toContain('Voir');
  for (const texte of ['TK8', 'Tournoi lié', 'Open National', 'sam. 10 oct. 2026', 'Palais des Sports']) {
    expect(html).toContain(texte);
  }
});

test('avec une adresse : un lien et « Voir », flèche décorative', () => {
  const html = rendre('fr', '/tournois/open');

  expect(html).toMatch(/^<a class="p-article__tournoi" href="\/tournois\/open">/);
  expect(html).toContain('Voir <span aria-hidden="true">→</span>');
});

test('nom servi en français sur une page anglaise : lang="fr" sur le nom et le lieu', () => {
  const html = rendre('en', '/en/tournois/open');

  expect(html).toContain('<span class="p-article__tournoi-nom" lang="fr">Open National</span>');
  expect(html).toContain('<span lang="fr">Palais des Sports</span>');
  expect(html).toContain('Related tournament');
  expect(html).toContain('Sat, 10 Oct 2026');
  expect(html).toContain('View <span');
});

test('langues concordantes : aucun attribut lang', () => {
  expect(rendre('fr')).not.toContain('lang=');
});
