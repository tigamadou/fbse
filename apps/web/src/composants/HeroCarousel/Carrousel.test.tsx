// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { article, articles } from './fabrique';
import { HeroCarousel } from './HeroCarousel';

type Proprietes = Parameters<typeof HeroCarousel>[0];

const proprietes = (p: Partial<Proprietes> = {}): Proprietes => ({
  articles: articles(5),
  langue: 'fr',
  adresses: { articles: [1, 2, 3, 4, 5].map((n) => `/actualites/article-${n}`), toutes: '/actualites' },
  presentation: {},
  ...p,
});

describe('au rendu serveur', () => {
  const rendre = (p: Partial<Proprietes> = {}) => {
    const racine = document.createElement('div');
    racine.innerHTML = renderToStaticMarkup(<HeroCarousel {...proprietes(p)} />);
    return racine;
  };
  const diapos = (racine: HTMLElement) => [...racine.querySelectorAll('.c-hero-carousel__diapo')];

  test('la section est nommée et chaque article y a son groupe', () => {
    const racine = rendre();
    const section = racine.querySelector('section')!;

    expect(section.getAttribute('aria-label')).toBe('Temps forts de la fédération');
    expect(section.getAttribute('aria-roledescription')).toBe('carrousel');
    expect(diapos(racine).map((d) => d.getAttribute('role'))).toEqual(Array(5).fill('group'));
    expect(diapos(racine).map((d) => d.getAttribute('aria-roledescription'))).toEqual(Array(5).fill('article'));
    expect(diapos(racine).map((d) => d.getAttribute('aria-label'))).toEqual(
      [1, 2, 3, 4, 5].map((n) => `${n} sur 5`),
    );
    expect([...racine.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(
      [1, 2, 3, 4, 5].map((n) => `Titre ${n}`),
    );
  });

  test('seul le premier article est actif ; les autres sont inertes', () => {
    const toutes = diapos(rendre());

    expect(toutes.map((d) => d.classList.contains('is-active'))).toEqual([true, false, false, false, false]);
    expect(toutes.map((d) => d.hasAttribute('inert'))).toEqual([false, true, true, true, true]);
  });

  test('une seule image est dans la page au départ', () => {
    const images = rendre().querySelectorAll('img');

    expect(images).toHaveLength(1);
    expect(images[0]!.getAttribute('src')).toBe('/photo-1.webp');
    expect(images[0]!.getAttribute('loading')).toBe('eager');
    expect(images[0]!.getAttribute('alt')).toBe('');
  });

  test('sans photo, aucune image', () => {
    expect(rendre({ articles: [article(1, { image: null }), article(2)] }).querySelector('img')).toBeNull();
  });

  test('sans JavaScript, aucun bouton', () => {
    expect(rendre().querySelector('button')).toBeNull();
  });

  test('chaque bouton suit son adresse', () => {
    expect(rendre({ adresses: { articles: [] } }).querySelector('a')).toBeNull();

    const [premiere, seconde] = diapos(rendre({ adresses: { articles: ['/actualites/article-1'] } }));
    expect([...premiere!.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Lire l’article', '/actualites/article-1'],
    ]);
    expect(seconde!.querySelector('a')).toBeNull();

    const liens = diapos(rendre())[1]!.querySelectorAll('a');
    expect([...liens].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Lire l’article', '/actualites/article-2'],
      ['Toutes les actualités', '/actualites'],
    ]);
  });

  test('un article non traduit porte lang="fr" sous /en', () => {
    const racine = rendre({ langue: 'en', articles: [article(1)] });

    expect([...racine.querySelectorAll('[lang="fr"]')].map((e) => e.textContent)).toEqual(['Titre 1', 'Chapô 1']);
  });

  test("pas d'attribut lang quand les langues concordent", () => {
    expect(rendre().querySelector('[lang]')).toBeNull();
    expect(rendre({ langue: 'en', articles: [article(1, { langue: 'en' })] }).querySelector('[lang]')).toBeNull();
  });

  test.each([
    ['fr', 'Compétition · sam. 10 oct. 2026'],
    ['en', 'Competition · Sat, 10 Oct 2026'],
  ] as const)('la date et la catégorie sont dans la langue de la page (%s)', (langue, attendu) => {
    expect(rendre({ langue }).querySelector('.c-hero-carousel__surtitre')!.textContent).toBe(attendu);
  });
});
