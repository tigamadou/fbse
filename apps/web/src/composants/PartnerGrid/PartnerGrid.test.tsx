// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Partenaires } from '@/api/partenaires';
import type { Langue } from '@/i18n/langues';
import { PartnerGrid } from './PartnerGrid';

type Niveaux = Partenaires['niveaux'];
type Partenaire = Niveaux[number]['partenaires'][number];

const IMAGE = { adresse: '/logo.png', largeur: 320, hauteur: 160, partage: '/logo.jpg', declinaisons: [] };

const partenaire = (autres: Partial<Partenaire> = {}): Partenaire => ({
  nom: 'Mairie (démo)',
  description: 'Mise à disposition des lieux',
  langue: 'fr',
  lien: '',
  image: null,
  ...autres,
});

function rendre(niveaux: Niveaux, langue: Langue = 'fr'): HTMLElement {
  document.body.innerHTML = renderToStaticMarkup(<PartnerGrid niveaux={niveaux} langue={langue} />);
  return document.body;
}

const un = (autres: Partial<Partenaire> = {}, langue: Langue = 'fr') =>
  rendre([{ cle: 'officiels', partenaires: [partenaire(autres)] }], langue);

const textes = (racine: ParentNode, selecteur: string) =>
  [...racine.querySelectorAll(selecteur)].map((e) => e.textContent);

// Ni l'ordre alphabétique ni celui de la spec : le site ne doit rien retrier
const NIVEAUX: Niveaux = [
  { cle: 'locaux', partenaires: [partenaire({ nom: 'Zèbre (démo)' }), partenaire({ nom: 'Abeille (démo)' })] },
  { cle: 'institutions', partenaires: [partenaire()] },
  { cle: 'officiels', partenaires: [partenaire({ nom: 'Banque (démo)' })] },
  { cle: 'federations', partenaires: [partenaire({ nom: 'Union (démo)' })] },
];

test.each([
  ['fr', ['Partenaires locaux', 'Tutelle et institutions', 'Partenaires officiels', 'Fédérations internationales']],
  [
    'en',
    ['Local partners', 'Supervisory authority and institutions', 'Official partners', 'International federations'],
  ],
] as const)('les niveaux sont titrés dans l’ordre reçu, les partenaires aussi (%s)', (langue, titres) => {
  const page = rendre(NIVEAUX, langue);

  expect(textes(page, '.c-partner-grid__niveau h2')).toEqual(titres);
  expect(textes(page, '.c-partner-grid__niveau--locaux h3')).toEqual(['Zèbre (démo)', 'Abeille (démo)']);
  expect(page.querySelectorAll('.c-partner-grid__niveau--locaux ul[role="list"] > li')).toHaveLength(2);
});

test('un niveau sans partenaire n’a pas de titre', () => {
  const page = rendre([{ cle: 'institutions', partenaires: [] }, NIVEAUX[0]!]);

  expect(textes(page, 'h2')).toEqual(['Partenaires locaux']);
  expect(page.querySelectorAll('section')).toHaveLength(1);
});

test.each([
  ['aucun niveau', []],
  ['des niveaux tous vides', [{ cle: 'locaux' as const, partenaires: [] }]],
])('%s : rien', (_, niveaux) => {
  expect(rendre(niveaux).innerHTML).toBe('');
});

test.each([
  ['fr', 'Site officiel'],
  ['en', 'Official website'],
] as const)('avec lien, la carte entière est un lien qui porte « Site officiel » (%s)', (langue, libelle) => {
  const page = un({ lien: 'https://example.org/mairie', langue }, langue);
  const carte = page.querySelector('.c-partner-grid__carte')!;

  expect(carte.tagName).toBe('A');
  expect(carte.getAttribute('href')).toBe('https://example.org/mairie');
  expect(carte.getAttribute('target')).toBeNull();
  expect(carte.querySelector('.c-partner-grid__site')!.textContent).toBe(`${libelle} ↗`);
  expect(carte.querySelector('[aria-hidden="true"]')!.textContent).toBe(' ↗');
  expect(carte.querySelector('h3')).not.toBeNull();
});

test('sans lien, ni <a> ni « Site officiel »', () => {
  const page = un();

  expect(page.querySelector('a')).toBeNull();
  expect(page.querySelector('.c-partner-grid__carte')!.tagName).toBe('DIV');
  expect(page.textContent).not.toContain('Site officiel');
});

test('sans logo, le nom tient lieu de logo, une seule fois', () => {
  const page = un();

  expect(page.querySelector('img')).toBeNull();
  expect(textes(page, 'h3')).toEqual(['Mairie (démo)']);
  expect(page.querySelector('h3')!.className).toBe('c-partner-grid__nom c-partner-grid__zone');
  expect(page.textContent!.split('Mairie (démo)')).toHaveLength(2);
});

test('avec logo, image décorative et nom écrit', () => {
  const page = un({ image: IMAGE });

  expect(page.querySelector('.c-partner-grid__zone > img')!.getAttribute('alt')).toBe('');
  expect(textes(page, 'h3')).toEqual(['Mairie (démo)']);
  expect(page.querySelector('h3')!.className).toBe('c-partner-grid__nom');
});

test('description vide : aucun paragraphe', () => {
  expect(un({ description: '' }).querySelector('p')).toBeNull();
});

test('description servie en français sous /en : lang="fr" sur elle seule', () => {
  const page = un({ lien: 'https://example.org/' }, 'en');

  expect(textes(page, '[lang]')).toEqual(['Mise à disposition des lieux']);
  expect(page.querySelector('[lang]')!.getAttribute('lang')).toBe('fr');
});

test('description dans la langue de la page : aucun attribut lang', () => {
  expect(un().querySelector('[lang]')).toBeNull();
});
