import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { type ClePage, PAGES } from '@/config/navigation';
import { Introuvable } from './Introuvable';

const LISTE: ClePage[] = ['tournois', 'joueurs', 'communautes', 'federation', 'actualites', 'selections', 'contact'];
const AUJOURDHUI: ClePage[] = ['federation', 'actualites', 'selections', 'contact'];
const initial = LISTE.map((cle) => PAGES[cle].disponible);
const ouvrir = (...cles: ClePage[]) => LISTE.forEach((cle) => (PAGES[cle].disponible = cles.includes(cle)));

beforeEach(() => ouvrir(...AUJOURDHUI));
afterEach(() => LISTE.forEach((cle, rang) => (PAGES[cle].disponible = initial[rang]!)));

const liens = (html: string) =>
  [...html.matchAll(/<a class="c-404__raccourci" href="([^"]+)">([^<]+)<span/g)].map(([, href, nom]) => [nom, href]);

test.each([
  [
    'fr' as const,
    {
      code: 'Erreur 404',
      titre: 'Cette page n’existe pas ou a été déplacée',
      message: 'Vérifiez l’adresse, ou repartez de l’une de ces pages.',
      navigation: 'Pages utiles',
      raccourcis: [
        ['La Fédération', '/federation'],
        ['Actualités', '/actualites'],
        ['Équipes nationales', '/selections'],
        ['Contact', '/contact'],
      ],
      joueurs: ['Joueurs', '/joueurs'],
    },
  ],
  [
    'en' as const,
    {
      code: 'Error 404',
      titre: 'This page does not exist or has been moved',
      message: 'Check the address, or start again from one of these pages.',
      navigation: 'Useful pages',
      raccourcis: [
        ['The Federation', '/en/federation'],
        ['News', '/en/actualites'],
        ['National teams', '/en/selections'],
        ['Contact', '/en/contact'],
      ],
      joueurs: ['Players', '/en/joueurs'],
    },
  ],
])('tout le contenu de la 404 en %s', (langue, attendu) => {
  const html = renderToStaticMarkup(<Introuvable langue={langue} />);

  expect(html).toMatch(/^<main class="c-404">.*<\/main>$/s);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<h1 class="c-404__titre">${attendu.titre}</h1>`);
  expect(html).toContain('<span class="c-404__sigle" aria-hidden="true"></span>');
  expect(html).toContain(`>${attendu.code}</p>`);
  expect(html).toContain(`>${attendu.message}</p>`);
  expect(html).toContain(`<nav class="c-404__navigation" aria-label="${attendu.navigation}">`);
  expect(liens(html)).toEqual(attendu.raccourcis);
  expect(html.match(/<span class="c-404__fleche" aria-hidden="true">→<\/span>/g)).toHaveLength(4);
  expect(html.match(/→/g)).toHaveLength(4);
  expect(html).not.toMatch(/<input|<form|Retour à l’accueil|Back to home/);

  PAGES.joueurs.disponible = true;

  expect(liens(renderToStaticMarkup(<Introuvable langue={langue} />))[0]).toEqual(attendu.joueurs);
});

test.each([
  ['fr' as const, ['Compétitions', '/tournois'], ['Communautés', '/communautes']],
  ['en' as const, ['Competitions', '/en/tournois'], ['Communities', '/en/communautes']],
])(
  'registre réel : la 404 en %s propose les compétitions en premier, les communautés en troisième',
  (langue, premier, troisieme) => {
    LISTE.forEach((cle, rang) => (PAGES[cle].disponible = initial[rang]!));

    const proposes = liens(renderToStaticMarkup(<Introuvable langue={langue} />));

    expect(proposes).toHaveLength(4);
    expect(proposes[0]).toEqual(premier);
    expect(proposes[2]).toEqual(troisieme);
  },
);
