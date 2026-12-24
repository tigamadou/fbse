import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Echeance } from '@/api/selections';
import { Echeances } from './Echeances';

const echeance = (autres: Partial<Echeance> = {}): Echeance => ({
  nom: 'Championnats d’Afrique',
  lieu: 'Cotonou',
  langue: 'fr',
  debut: '2027-02-01',
  precision: 'mois',
  type: 'competition',
  selections: [
    { slug: 'tekken-8-open', jeu: 'Tekken 8', categorie: 'open' },
    { slug: 'clash-royale-feminin', jeu: 'Clash Royale', categorie: 'feminin' },
  ],
  ...autres,
});

const rendre = (echeances: Echeance[], langue: 'fr' | 'en' = 'fr', avecSelection?: boolean) =>
  renderToStaticMarkup(<Echeances echeances={echeances} langue={langue} avecSelection={avecSelection} />);
const detail = (html: string) => /<span class="c-echeances__detail"[^>]*>(.*?)<\/span><\/li>/.exec(html)?.[1];
const texte = (html = '') => html.replace(/<[^>]*>/g, '');

test('sans échéance, rien n’est rendu', () => {
  expect(rendre([])).toBe('');
});

test('garde l’ordre reçu', () => {
  const html = rendre(['Zoulou', 'Alpha'].map((nom) => echeance({ nom })));

  expect(html.indexOf('Zoulou')).toBeLessThan(html.indexOf('Alpha'));
});

test('date au mois près sans jour, date au jour près avec', () => {
  expect(rendre([echeance()])).toContain('<time class="c-echeances__date" dateTime="2027-02">févr. 2027</time>');
  expect(rendre([echeance({ debut: '2026-11-15', precision: 'jour' })])).toContain(
    '<time class="c-echeances__date" dateTime="2026-11-15">dim. 15 nov. 2026</time>',
  );
});

test('les sélections ne sont nommées qu’avec avecSelection', () => {
  const avec = rendre([echeance()], 'fr', true);
  const sans = rendre([echeance()]);

  expect(texte(detail(avec))).toBe('Cotonou · Tekken 8 Open, Clash Royale Féminin');
  expect(texte(detail(sans))).toBe('Cotonou');
  expect(avec).toContain('c-echeances--selections');
  expect(sans).not.toContain('c-echeances--selections');
  expect(texte(detail(rendre([echeance()], 'en', true)))).toBe('Cotonou · Tekken 8 Open, Clash Royale Women');
});

test('lieu vide : pas de « · » orphelin', () => {
  expect(texte(detail(rendre([echeance({ lieu: '' })], 'fr', true)))).toBe('Tekken 8 Open, Clash Royale Féminin');
  expect(texte(detail(rendre([echeance({ selections: [] })], 'fr', true)))).toBe('Cotonou');
});

test('lieu vide sans sélection nommée : pas de sous-ligne', () => {
  expect(rendre([echeance({ lieu: '' })])).not.toContain('c-echeances__detail');
  expect(rendre([echeance({ lieu: '', selections: [] })], 'fr', true)).not.toContain('c-echeances__detail');
});

test('lang="fr" sur une échéance non traduite, sur le nom et le lieu seuls', () => {
  const html = rendre([echeance()], 'en', true);

  expect(html).toContain('<span class="c-echeances__nom" lang="fr">Championnats d’Afrique</span>');
  expect(html).toContain('<span lang="fr">Cotonou</span>');
  expect(html.match(/lang="fr"/g)).toHaveLength(2);
  expect(rendre([echeance({ langue: 'en' })], 'en', true)).not.toContain('lang=');
  expect(rendre([echeance()])).not.toContain('lang=');
});
