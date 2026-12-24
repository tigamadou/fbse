import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { cleDepartement, Departements, type LigueDepartement } from './Departements';

const LIGUES: LigueDepartement[] = [
  { departement: 'Alibori', etat: 'active' },
  { departement: 'Atacora', etat: 'en-creation' },
  { departement: 'Ouémé', etat: 'active' },
];

const rendre = (ligues = LIGUES, langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<Departements ligues={ligues} langue={langue} />);

/** Nom et état écrits sur chaque ligne de la liste */
const lignes = (html: string) =>
  [...html.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map(([, ligne]) =>
    ligne!
      .replace(/<[^>]*>/g, ' ')
      .trim()
      .split(/\s{2,}/),
  );
const chemins = (html: string) => [...html.matchAll(/<path [^>]*>/g)].map(([chemin]) => chemin);

test('ne rend rien sans ligue', () => {
  expect(rendre([])).toBe('');
});

test.each([
  ['fr', 'Ligue active', 'En création', 'Sans ligue'],
  ['en', 'Active league', 'Being set up', 'No league'],
] as const)('liste les douze départements avec leur état (%s)', (langue, active, creation, sans) => {
  const toutes = lignes(rendre(LIGUES, langue));

  expect(toutes).toHaveLength(12);
  expect(toutes[0]).toEqual(['Alibori', active]);
  expect(toutes[1]).toEqual(['Atacora', creation]);
  expect(toutes[11]).toEqual(['Zou', sans]);
});

test('la pastille d’état est décorative', () => {
  expect(rendre().match(/<span class="c-departements__pastille" aria-hidden="true">/g)).toHaveLength(12);
});

test.each([
  ['Ouémé', 'oueme'],
  ['oueme', 'oueme'],
  ['OUEME', 'oueme'],
  ['Atakora', 'atacora'],
  ['Atacora', 'atacora'],
  ['kouffo', 'couffo'],
  ['Couffo', 'couffo'],
  ['Lagos', undefined],
  ['constructor', undefined],
])('reconnaît nom et code : %s', (nom, cle) => {
  expect(cleDepartement(nom)).toBe(cle);
});

test('ne noircit que les ligues actives', () => {
  const actifs = chemins(rendre())
    .filter((chemin) => chemin.includes('class="is-active"'))
    .map((chemin) => /data-departement="([^"]*)"/.exec(chemin)![1]);

  expect(chemins(rendre())).toHaveLength(12);
  expect(actifs).toEqual(['alibori', 'oueme']);
});

test('la carte est décorative', () => {
  const svg = /<svg [^>]*>.*<\/svg>/.exec(rendre())![0];

  expect(svg).toMatch(/^<svg [^>]*aria-hidden="true"/);
  expect(svg).toContain('focusable="false"');
  expect(svg).toMatch(/viewBox="0 0 \d+ 1000"/);
  expect(svg).not.toContain('<title');
  expect(svg.replace(/<[^>]*>/g, '')).toBe('');
});

test('place le contenu reçu avant la liste, dans sa colonne, et la carte à côté', () => {
  const html = renderToStaticMarkup(
    <Departements ligues={LIGUES} langue="fr">
      <h2>Implantation</h2>
    </Departements>,
  );

  expect(html).toContain('<div class="c-departements__colonne"><h2>Implantation</h2><ul ');
  expect(html).toContain('</ul></div><svg ');
});
