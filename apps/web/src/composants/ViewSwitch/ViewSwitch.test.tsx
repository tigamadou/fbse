import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { ViewSwitch } from './ViewSwitch';

const rendre = renderToStaticMarkup;
const proprietes: Parameters<typeof ViewSwitch>[0] = {
  langue: 'fr',
  chemin: '/demo',
  parametres: { jeu: ['a', 'b'], page: '3', vue: 'cartes' },
  vue: 'cartes',
  defaut: 'tableau',
};

const liens = (html: string) =>
  [...html.matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map(([, attributs, texte]) => ({
    texte,
    href: /href="([^"]*)"/.exec(attributs!)![1]!.replaceAll('&amp;', '&'),
    courant: attributs!.includes('aria-current="true"'),
  }));

test('chaque choix est un lien qui garde les paramètres, retire la page, et « vue » pour le défaut', () => {
  const html = rendre(<ViewSwitch {...proprietes} />);

  expect(html).toContain('<nav class="c-view-switch" aria-label="Présentation"><ul role="list">');
  expect(liens(html)).toEqual([
    { texte: 'Tableau', href: '/demo?jeu=a&jeu=b', courant: false },
    { texte: 'Cartes', href: '/demo?jeu=a&jeu=b&vue=cartes', courant: true },
  ]);
});

test('le choix par défaut vient en premier', () => {
  const html = rendre(<ViewSwitch {...proprietes} parametres={{}} defaut="cartes" />);

  expect(liens(html)).toEqual([
    { texte: 'Cartes', href: '/demo', courant: true },
    { texte: 'Tableau', href: '/demo?vue=tableau', courant: false },
  ]);
});

test('sous /en, les adresses sont préfixées et les libellés anglais', () => {
  const html = rendre(<ViewSwitch {...proprietes} langue="en" />);

  expect(html).toContain('aria-label="Layout"');
  expect(liens(html).map(({ texte, href }) => [texte, href])).toEqual([
    ['Table', '/en/demo?jeu=a&jeu=b'],
    ['Cards', '/en/demo?jeu=a&jeu=b&vue=cartes'],
  ]);
});
