import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { Langue } from '@/i18n/langues';
import { articles } from './fabrique';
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

  test.each([
    [
      'fr',
      'Fédération sportive nationale · République du Bénin',
      'L&#x27;instance officielle de l&#x27;esport au Bénin : compétitions, classements et archives de chaque joueur, sur les 12 départements.',
      'L&#x27;instance officielle de l&#x27;esport au Bénin, sur les 12 départements.',
    ],
    [
      'en',
      'National sports federation · Republic of Benin',
      'The official body for esports in Benin: competitions, rankings and every player’s record, across all 12 departments.',
      'The official body for esports in Benin, across all 12 departments.',
    ],
  ] as const)('rend le surtitre, le texte long et le texte court (%s)', (langue, surtitre, long, court) => {
    const html = rendre({ langue });

    expect(html).toContain(`<p class="c-hero-carousel__surtitre">${surtitre}</p>`);
    expect(html).toContain(`<p class="c-hero-carousel__texte c-hero-carousel__texte--long">${long}</p>`);
    expect(html).toContain(`<p class="c-hero-carousel__texte c-hero-carousel__texte--court">${court}</p>`);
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

test.each(titres)(
  'avec des articles, le seul h1 est le nom de la fédération, caché visuellement (%s)',
  (langue, titre) => {
    const html = rendre({ langue, articles: articles(2) });

    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain(`<h1 class="u-sr-only">${titre}</h1>`);
    expect(html.match(/<h2[ >]/g)).toHaveLength(2);
    expect(html).not.toContain('presentation-');
  },
);
