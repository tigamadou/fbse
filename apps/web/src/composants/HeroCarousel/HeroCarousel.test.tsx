import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { Langue } from '@/i18n/langues';
import { HeroCarousel } from './HeroCarousel';

type Proprietes = Parameters<typeof HeroCarousel>[0];

const rendre = (p: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(<HeroCarousel articles={[]} langue="fr" adresses={{ articles: [] }} presentation={{}} {...p} />);

const titres: [Langue, string][] = [
  ['fr', 'Fédération Béninoise des Sports Électroniques'],
  ['en', 'Benin Esports Federation'],
];

describe('sans article', () => {
  test.each(titres)('rend la présentation avec un h1 visible (%s)', (langue, titre) => {
    const html = rendre({ langue });

    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain(`<h1 class="c-hero-carousel__titre">${titre}</h1>`);
    expect(html).not.toContain('u-sr-only');
    expect(html).toContain('/accueil/presentation-1920.webp');
    expect(html).toContain('alt=""');
  });

  test('sans adresse, aucun lien', () => {
    expect(rendre()).not.toContain('<a ');
  });

  test.each([
    [{ voirCompetitions: '/tournois' }, '/tournois', 'Voir les compétitions', 'Explorer la base'],
    [{ explorerBase: '/joueurs' }, '/joueurs', 'Explorer la base', 'Voir les compétitions'],
  ])('chaque adresse fournie donne son bouton, et lui seul (%o)', (presentation, adresse, present, absent) => {
    const html = rendre({ presentation });

    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain(`href="${adresse}"`);
    expect(html).toContain(`>${present}</a>`);
    expect(html).not.toContain(absent);
  });

  test("la présentation n'a aucun bouton de carrousel", () => {
    expect(rendre({ presentation: { voirCompetitions: '/tournois', explorerBase: '/joueurs' } })).not.toContain(
      '<button',
    );
  });
});
