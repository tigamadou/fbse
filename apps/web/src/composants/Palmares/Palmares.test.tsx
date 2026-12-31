import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Resultat } from '@/api/selections';
import { Palmares, type ResultatAffiche } from './Palmares';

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

const rendreAffiche = (resultats: ResultatAffiche[], langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<Palmares resultats={resultats} langue={langue} />);

test.each([
  ['fr', 3, 4, '3e\u20134e', '3e à 4e place, partagée'],
  ['en', 3, 4, '3rd\u20134th', '3rd to 4th place, shared'],
] as const)('en %s, la place partagée (%i, %i) a sa pastille au liseré du rang', (langue, rang, a, court, long) => {
  const html = rendreAffiche([{ ...resultat({ rang }), a }], langue);

  expect(html).toContain(
    `<span class="c-palmares__rang c-palmares__rang--partage c-palmares__rang--bronze" aria-hidden="true">${court}</span>`,
  );
  expect(html).toContain(`<span class="u-sr-only">${long}</span>`);
  expect(html).toContain('<ul role="list" class="c-palmares c-palmares--partage">');
});

test('une place partagée au-delà du 3e n’a pas de liseré', () => {
  const html = rendreAffiche([{ ...resultat({ rang: 5 }), a: 6 }]);

  expect(html).toContain(
    '<span class="c-palmares__rang c-palmares__rang--partage" aria-hidden="true">5e\u20136e</span>',
  );
});

test('une première place partagée ne se lit pas « 1re place » seule', () => {
  const html = rendreAffiche([{ ...resultat({ rang: 1 }), a: 2 }]);

  expect(html).toContain('>1re à 2e place, partagée<');
  expect(html).not.toContain('>1re place<');
});

test('une borne égale au rang rend comme sans borne, et aucune liste n’est élargie', () => {
  const html = rendreAffiche([{ ...resultat({ rang: 3 }), a: 3 }]);

  expect(html).toBe(rendre([resultat({ rang: 3 })]));
  expect(html).not.toContain('--partage');
});

test('la compétition est un lien seulement avec href, et garde sa langue', () => {
  const html = rendreAffiche([{ ...resultat(), href: '/tournois/open' }, resultat()], 'en');

  expect(html).toContain('<a class="c-palmares__competition" href="/tournois/open" lang="fr">');
  expect(html.match(/<a /g)).toHaveLength(1);
});

test('avec la sélection aussi : place partagée et lien', () => {
  const html = renderToStaticMarkup(
    <Palmares resultats={[{ ...resultat({ rang: 3 }), a: 4, href: '/t' }]} langue="fr" avecSelection />,
  );

  expect(html).toContain('<ul role="list" class="c-palmares c-palmares--selection c-palmares--partage">');
  expect(html).toContain('href="/t"');
});

test('sans la sélection, une ligne se passe de jeu et de catégorie', () => {
  const html = rendreAffiche([
    { rang: 9, a: 12, competition: 'Open', langue: 'fr', mois: '2026-02', joueur: 'Kpakpato' },
  ]);

  expect(texte(html)).toContain('9e\u201312e');
  expect(texte(html)).toContain('Kpakpato · févr. 2026');
});
