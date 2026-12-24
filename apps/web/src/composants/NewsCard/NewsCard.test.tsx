import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { ArticleResume } from '@/api/contenus';
import { formaterDate } from '@/i18n/formats';
import { NewsCard } from './NewsCard';

const rendre = renderToStaticMarkup;
const article: ArticleResume = {
  slug: 'coupe',
  categorie: 'competition',
  titre: 'La coupe revient',
  chapo: 'Les inscriptions ouvrent.',
  langue: 'fr',
  publie_le: '2026-10-24T09:00:00Z',
  minutes: 3,
  image: {
    adresse: '/a.webp',
    largeur: 1200,
    hauteur: 675,
    partage: '/a.jpg',
    declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
  },
};
const commun = { article, langue: 'fr', sizes: '100vw' } as const;
const VARIANTES = ['accueil', 'liste', 'ligne', 'liee'] as const;

describe.each(VARIANTES)('variante %s', (variante) => {
  test('avec href, un seul lien qui porte le titre', () => {
    const html = rendre(<NewsCard {...commun} variante={variante} href="/actualites/coupe" />);

    expect(html).toContain(`<article class="c-news-card c-news-card--${variante}">`);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain(
      '<h3 class="c-news-card__titre"><a class="c-news-card__lien" href="/actualites/coupe">La coupe revient</a></h3>',
    );
  });

  test('sans href, aucun lien et le titre reste lisible', () => {
    const html = rendre(<NewsCard {...commun} variante={variante} />);

    expect(html).not.toContain('<a ');
    expect(html).toContain('<h3 class="c-news-card__titre">La coupe revient</h3>');
  });
});

test.each([
  ['competition', 'Compétition', 'Competition'],
  ['institution', 'Institution', 'Institution'],
  ['selection', 'Sélection nationale', 'National team'],
  ['communaute', 'Communauté', 'Community'],
] as const)('écrit la catégorie %s dans la langue de la page', (categorie, fr, en) => {
  const rendu = (langue: 'fr' | 'en') =>
    rendre(<NewsCard {...commun} article={{ ...article, categorie }} langue={langue} />);

  expect(rendu('fr')).toContain(`<span class="c-news-card__categorie">${fr}</span>`);
  expect(rendu('en')).toContain(`<span class="c-news-card__categorie">${en}</span>`);
});

const date = `<time dateTime="${article.publie_le}">${formaterDate(new Date(article.publie_le), 'fr')}</time>`;

// Élément à part : la feuille de style le retire quand la ligne prend l'aspect de la liste
const separateur = '<span class="c-news-card__separateur">· </span>';

test("l'accueil est la variante par défaut et ne montre ni date ni chapô", () => {
  const html = rendre(<NewsCard {...commun} />);

  expect(html).toContain('c-news-card--accueil');
  expect(html).not.toContain('<time');
  expect(html).not.toContain('c-news-card__chapo');
});

test('la liste montre date et chapô, sans point médian', () => {
  const html = rendre(<NewsCard {...commun} variante="liste" />);

  expect(html).toContain(date);
  expect(html).toContain('<p class="c-news-card__chapo">Les inscriptions ouvrent.</p>');
  expect(html).not.toContain('·');
});

test('la ligne montre « catégorie · date » et le chapô', () => {
  const html = rendre(<NewsCard {...commun} variante="ligne" />);

  expect(html).toContain(`Compétition</span> <span class="c-news-card__date">${separateur}${date}</span>`);
  expect(html).toContain('c-news-card__chapo');
});

test("l'article lié montre la date sans chapô", () => {
  const html = rendre(<NewsCard {...commun} variante="liee" />);

  expect(html).toContain(`Compétition</span> <span class="c-news-card__date">${separateur}${date}</span>`);
  expect(html).not.toContain('c-news-card__chapo');
});

test('un article non traduit marque titre et chapô en français, sans mention', () => {
  const html = rendre(<NewsCard {...commun} langue="en" variante="liste" href="/en/actualites/coupe" />);

  expect(html.match(/lang="fr"/g)).toHaveLength(2);
  expect(html).toContain('<h3 class="c-news-card__titre" lang="fr">');
  expect(html).toContain('<p class="c-news-card__chapo" lang="fr">');
});

test("un article dans la langue de la page n'ajoute aucun lang", () => {
  expect(rendre(<NewsCard {...commun} variante="liste" />)).not.toContain('lang=');
});

test('sans image, réserve un fond décoratif et ne rend aucune balise img', () => {
  const html = rendre(<NewsCard {...commun} article={{ ...article, image: null }} />);

  expect(html).toContain('<span class="c-news-card__vide" aria-hidden="true"></span>');
  expect(html).not.toContain('<img');
});

test('transmet sizes à la photo, décorative et différée', () => {
  const html = rendre(<NewsCard {...commun} sizes="33vw" />);

  expect(html).toContain('sizes="33vw"');
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('alt=""');
});

test('à l’approche, la photo n’est d’abord rendue que pour les navigateurs sans JavaScript', () => {
  const html = rendre(<NewsCard {...commun} aLApproche />);

  expect(html).toContain('<div class="c-news-card__media"><noscript><img class="c-photo"');
  expect(html).toContain('</noscript><span class="c-photo__attente"></span></div>');
  expect(html.match(/<img /g)).toHaveLength(1);
});

test('par défaut, la photo est une image ordinaire', () => {
  const html = rendre(<NewsCard {...commun} />);

  expect(html).toContain('<div class="c-news-card__media"><img class="c-photo"');
  expect(html).not.toContain('<noscript');
});

test('le niveau du titre est choisi par la page', () => {
  expect(rendre(<NewsCard {...commun} niveau={2} />)).toContain('<h2 class="c-news-card__titre">');
});
