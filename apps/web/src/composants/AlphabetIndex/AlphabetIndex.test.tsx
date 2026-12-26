import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { AlphabetIndex } from './AlphabetIndex';

const rendre = renderToStaticMarkup;
const proprietes = {
  langue: 'fr',
  chemin: '/demo',
  parametres: { jeu: 'a', page: '3' },
  lettres: ['A', '#'],
  courante: '',
} as const;

const entrees = (html: string) =>
  [...html.matchAll(/<li([^>]*)><(a|span) ([^>]*)>([^<]*)<\/\2><\/li>/g)].map(
    ([, element, balise, attributs, texte]) => ({
      balise,
      texte,
      href: /href="([^"]*)"/.exec(attributs!)?.[1]?.replaceAll('&amp;', '&'),
      nom: /aria-label="([^"]*)"/.exec(attributs!)?.[1],
      courant: attributs!.includes('aria-current="true"'),
      masque: element!.includes('aria-hidden="true"'),
      inactif: attributs!.includes('c-alphabet-index__lettre is-disabled'),
    }),
  );

const rendreLettres = (changements: Partial<Parameters<typeof AlphabetIndex>[0]> = {}) =>
  entrees(rendre(<AlphabetIndex {...proprietes} lettres={['A', '#']} {...changements} />));

test('montre A à Z puis « # », et ne lie que les lettres disponibles', () => {
  const html = rendre(<AlphabetIndex {...proprietes} lettres={['A', '#']} />);
  const liste = entrees(html);

  expect(html).toContain('<nav class="c-alphabet-index" aria-label="Index alphabétique"><ul role="list">');
  expect(liste.map(({ texte }) => texte).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ#');
  expect(liste.filter(({ balise }) => balise === 'a').map(({ texte }) => texte)).toEqual(['A', '#']);
  const inactives = liste.filter(({ balise }) => balise === 'span');
  expect(inactives).toHaveLength(25);
  expect(inactives.every(({ masque, inactif }) => masque && inactif)).toBe(true);
});

test('le lien d’une lettre garde les autres paramètres et retire la page', () => {
  const [a, ...reste] = rendreLettres();

  expect(a).toMatchObject({ href: '/demo?jeu=a&lettre=A', courant: false, nom: undefined });
  expect(reste.at(-1)).toMatchObject({ href: '/demo?jeu=a&lettre=%23', nom: 'Autres caractères' });
});

test('la lettre courante la retire', () => {
  const [a] = rendreLettres({ parametres: { jeu: 'a', lettre: 'A', page: '2' }, courante: 'A' });

  expect(a).toMatchObject({ href: '/demo?jeu=a', courant: true, nom: 'Retirer la lettre A' });
});

test('la lettre courante reste liée même sans résultat', () => {
  const liste = rendreLettres({ courante: 'B' });

  expect(liste[1]).toMatchObject({ balise: 'a', courant: true, nom: 'Retirer la lettre B' });
});

test('une lettre courante inconnue ne marque rien', () => {
  expect(rendreLettres({ courante: '?' }).some(({ courant }) => courant)).toBe(false);
});

test('sans lettre disponible ni courante, rien', () => {
  expect(rendre(<AlphabetIndex {...proprietes} lettres={[]} />)).toBe('');
});

test('sous /en', () => {
  const html = rendre(<AlphabetIndex {...proprietes} lettres={['A', '#']} langue="en" courante="A" />);
  const liste = entrees(html);

  expect(html).toContain('aria-label="Alphabetical index"');
  expect(liste[0]).toMatchObject({ href: '/en/demo?jeu=a', nom: 'Remove letter A' });
  expect(liste.at(-1)).toMatchObject({ href: '/en/demo?jeu=a&lettre=%23', nom: 'Other characters' });
});
