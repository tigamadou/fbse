import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Resultat } from '@/api/selections';
import { Palmares } from './Palmares';

const resultat = (autres: Partial<Resultat> = {}): Resultat => ({
  rang: 2,
  competition: 'Championnats d’Afrique',
  langue: 'fr',
  mois: '2026-02',
  jeu: 'EA FC 27',
  categorie: 'open',
  joueur: 'Zangbéto',
  ...autres,
});

const rendre = (resultats: Resultat[], langue: 'fr' | 'en' = 'fr', avecSelection?: boolean) =>
  renderToStaticMarkup(<Palmares resultats={resultats} langue={langue} avecSelection={avecSelection} />);
const lignes = (html: string) => html.split('<li').slice(1);
/** Texte lu à l'écran, balises retirées. */
const texte = (html: string) => html.replace(/<[^>]*>/g, '');

test('sans résultat, rien n’est rendu', () => {
  expect(rendre([])).toBe('');
});

test('garde l’ordre reçu', () => {
  const html = rendre(['Zoulou', 'Alpha'].map((competition) => resultat({ competition })));

  expect(html.indexOf('Zoulou')).toBeLessThan(html.indexOf('Alpha'));
});

test('les rangs 1 à 3 ont leur liseré et leur chiffre, le 5e n’a pas de liseré et s’écrit « 5e »', () => {
  const resultats = [1, 2, 3, 5].map((rang) => resultat({ rang }));
  const [or, argent, bronze, cinq] = lignes(rendre(resultats));

  expect(or).toContain('c-palmares__rang c-palmares__rang--or" aria-hidden="true">1<');
  expect(argent).toContain('c-palmares__rang c-palmares__rang--argent" aria-hidden="true">2<');
  expect(bronze).toContain('c-palmares__rang c-palmares__rang--bronze" aria-hidden="true">3<');
  expect(cinq).toContain('class="c-palmares__rang" aria-hidden="true">5e<');
  expect(or).toContain('<span class="u-sr-only">1re place</span>');
  expect(cinq).toContain('<span class="u-sr-only">5e place</span>');
});

test.each([
  [1, '1st'],
  [2, '2nd'],
  [3, '3rd'],
  [5, '5th'],
  [11, '11th'],
  [21, '21st'],
  [22, '22nd'],
  [23, '23rd'],
])('en anglais, le rang %i se lit « %s place »', (rang, ordinal) => {
  const html = rendre([resultat({ rang })], 'en');

  expect(html).toContain(`>${ordinal} place<`);
  expect(html).toContain(rang <= 3 ? `aria-hidden="true">${rang}<` : `aria-hidden="true">${ordinal}<`);
});

test('avec la sélection : le joueur, sinon « Sélection EA FC 27 Open », et la date à part', () => {
  const [avec, sans] = lignes(rendre([resultat(), resultat({ joueur: null })], 'fr', true));

  expect(texte(avec!)).toContain('Zangbéto');
  expect(texte(avec!)).not.toContain('Sélection');
  expect(texte(sans!)).toContain('Sélection EA FC 27 Open');
  expect(avec).toContain('<time class="c-palmares__date" dateTime="2026-02">févr. 2026</time>');
  expect(rendre([resultat({ joueur: null, categorie: 'jeunes' })], 'en', true)).toContain('EA FC 27 Youth team');
});

test('sans la sélection : joueur et date, aucun nom de sélection', () => {
  const html = rendre([resultat(), resultat({ joueur: null })]);
  const [avec, sans] = lignes(html);

  expect(texte(avec!)).toContain('Zangbéto · févr. 2026');
  expect(texte(sans!)).toContain('févr. 2026');
  expect(sans).not.toContain('·');
  expect(html).not.toContain('Sélection');
  expect(html).not.toContain('c-palmares__date');
  expect(html).not.toContain('c-palmares--selection');
});

test('lang="fr" sur la compétition non traduite, absent sinon', () => {
  expect(rendre([resultat()], 'en')).toContain('<span class="c-palmares__competition" lang="fr">');
  expect(rendre([resultat({ langue: 'en' })], 'en')).not.toContain('lang=');
  expect(rendre([resultat()], 'fr')).not.toContain('lang=');
});
