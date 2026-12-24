import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Echeance, SelectionResume } from '@/api/selections';
import { SelectionCard } from './SelectionCard';

const PROCHAINE: Echeance = {
  nom: 'Championnats d’Afrique',
  lieu: 'Cotonou',
  langue: 'fr',
  debut: '2027-02-01',
  precision: 'mois',
  type: 'competition',
  selections: [],
};
const selection = (autres: Partial<SelectionResume> = {}): SelectionResume => ({
  slug: 'tekken-8-open',
  jeu: { nom: 'Tekken 8', code: 'TK8' },
  categorie: 'open',
  saison: '2026–2027',
  joueurs: 5,
  image: null,
  prochaine: PROCHAINE,
  ...autres,
});
const IMAGE = {
  adresse: '/a.webp',
  largeur: 1200,
  hauteur: 675,
  partage: '/a.jpg',
  declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
};

type Options = { langue?: 'fr' | 'en'; href?: string; niveau?: 2 | 3 };
const rendre = (autres: Partial<SelectionResume> = {}, { langue = 'fr', href, niveau }: Options = {}) =>
  renderToStaticMarkup(<SelectionCard selection={selection(autres)} langue={langue} href={href} niveau={niveau} />);

test('titre, catégorie et total de joueurs', () => {
  const html = rendre();

  expect(html).toContain('<h3 class="c-selection-card__titre">Tekken 8 — Open</h3>');
  expect(html).toContain('>Open · 5 joueurs</p>');
  expect(rendre({ joueurs: 1 })).toContain('>Open · 1 joueur</p>');
  expect(rendre({ categorie: 'feminin' }, { langue: 'en' })).toContain('>Women · 5 players</p>');
  expect(rendre({ categorie: 'feminin' }, { langue: 'en' })).toContain('Tekken 8 — Women</h3>');
  expect(rendre({ joueurs: 1 }, { langue: 'en' })).toContain('>Open · 1 player</p>');
  expect(rendre({}, { niveau: 2 })).toContain('<h2 class="c-selection-card__titre">');
});

test('la prochaine échéance avec sa date', () => {
  const html = rendre();

  expect(html).toContain('>Prochaine échéance</p>');
  expect(html).toContain('<span>Championnats d’Afrique</span> · <time dateTime="2027-02">févr. 2027</time>');
  expect(rendre({ prochaine: { ...PROCHAINE, debut: '2026-11-15', precision: 'jour' } })).toContain(
    '<time dateTime="2026-11-15">dim. 15 nov. 2026</time>',
  );
});

test('sans échéance, la ligne disparaît', () => {
  const html = rendre({ prochaine: null });

  expect(html).not.toContain('Prochaine échéance');
  expect(html).not.toContain('c-selection-card__prochaine');
});

test('un seul lien avec href, aucun sans', () => {
  const avec = rendre({}, { href: '/selections/tekken-8-open' });

  expect(avec.match(/<a /g)).toHaveLength(1);
  expect(avec).toContain('<a class="c-selection-card__lien" href="/selections/tekken-8-open">Tekken 8 — Open</a>');
  expect(rendre()).not.toContain('<a ');
});

test('sans photo, le code du jeu et aucune image', () => {
  const html = rendre();

  expect(html).not.toContain('<img');
  expect(html).toContain('<span class="c-selection-card__code" aria-hidden="true">TK8</span>');
});

test('avec photo, une image décorative et différée, sans le code', () => {
  const html = rendre({ image: IMAGE });

  expect(html).toContain('alt=""');
  expect(html).toContain('loading="lazy"');
  expect(html).not.toContain('c-selection-card__code');
});

test('le titre vient avant le média dans le document', () => {
  const html = rendre();

  expect(html.indexOf('c-selection-card__titre')).toBeLessThan(html.indexOf('c-selection-card__media'));
});

test('échéance non traduite : lang="fr" sur son nom seul', () => {
  const html = rendre({}, { langue: 'en' });

  expect(html).toContain('<span lang="fr">Championnats d’Afrique</span>');
  expect(html.match(/lang="fr"/g)).toHaveLength(1);
  expect(rendre()).not.toContain('lang=');
});
