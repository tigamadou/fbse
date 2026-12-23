import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { IMAGE, jeux } from './fabrique';
import { GamesCoverflow } from './GamesCoverflow';

const rendre = (p: Partial<Parameters<typeof GamesCoverflow>[0]> = {}) =>
  renderToStaticMarkup(<GamesCoverflow jeux={jeux(6)} langue="fr" adresses={[]} {...p} />);

const compter = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;

describe('GamesCoverflow, rendu serveur', () => {
  test('sans jeu, ne rend rien', () => {
    expect(rendre({ jeux: [] })).toBe('');
  });

  test.each([
    ['fr', 'Jeux officiels FBSE', 'Les jeux officiels'],
    ['en', 'Official FBSE games', 'The official games'],
  ] as const)('la section porte son titre et ses textes en %s', (langue, surtitre, titre) => {
    const html = rendre({ langue });
    const id = html.match(/<section [^>]*aria-labelledby="([^"]+)"/)?.[1];

    expect(html).toMatch(/^<section class="l-section c-games-coverflow /);
    expect(html).toContain(`id="${id}">${titre}</h2>`);
    expect(html).toContain(`>${surtitre}</p>`);
  });

  test.each([1, 2])('avec %i jeu(x), les panneaux sont côte à côte', (nombre) => {
    const html = rendre({ jeux: jeux(nombre) });

    expect(html).toContain('c-games-coverflow is-cote');
    expect(compter(html, /<li class="c-games-coverflow__panneau/g)).toBe(nombre);
    expect(html).not.toMatch(/<button|aria-live|aria-roledescription/);
  });

  test('au rendu serveur, six jeux forment une rangée', () => {
    const html = rendre();

    expect(html).toContain('c-games-coverflow is-rangee');
    expect(compter(html, /<h3 [^>]*>Jeu /g)).toBe(6);
    expect(html).toMatch(
      /<div class="c-games-coverflow__scene" role="region" aria-label="Jeux officiels" tabindex="0"/,
    );
    expect(html).not.toContain('<button');
    expect(html).toContain('<p class="u-sr-only" aria-live="polite"></p>');
  });

  test("un jeu avec adresse est un lien, un jeu sans adresse ne l'est pas", () => {
    const html = rendre({ adresses: ['/x', undefined] });

    expect(compter(html, /<a /g)).toBe(1);
    expect(html).toMatch(/<a [^>]*href="\/x" aria-label="Voir la page Jeu Alpha">/);
  });

  test('sans image, le code tient lieu de visuel', () => {
    const html = rendre();

    expect(html).not.toContain('<img');
    expect(compter(html, /c-games-coverflow__panneau is-sans-image/g)).toBe(6);
    expect(html).toContain('>ALP</span>');
  });

  test('avec image, elle est décorative et différée', () => {
    const img = rendre({ jeux: jeux(1, IMAGE) }).match(/<img [^>]*>/)?.[0];

    expect(img).toContain('alt=""');
    expect(img).toContain('loading="lazy"');
    expect(img).toMatch(/srcset="\/a-480\.webp 480w"/i);
  });

  test.each([1, 2])('côte à côte (%i), la taille demandée suit la hauteur à couvrir', (nombre) => {
    const html = rendre({ jeux: jeux(nombre, IMAGE) });

    expect(html).toContain('sizes="(min-width: 1024px) 960px, (min-width: 768px) 818px, 675px"');
  });

  test('en rangée, une seule taille pour les panneaux et les fonds', () => {
    expect(rendre({ jeux: jeux(3, IMAGE) })).toContain('sizes="(min-width: 1440px) 760px,');
  });
});
