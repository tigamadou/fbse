import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { LigneJoueur } from '@/api/annuaires';
import { PlayerDirectory } from './PlayerDirectory';

const joueur = (partiel: Partial<LigneJoueur> = {}): LigneJoueur => ({
  slug: 'kpakpato',
  pseudo: 'Kpakpato',
  nom: null,
  image: null,
  departement: { cle: 'littoral', nom: 'Littoral' },
  teams: [{ slug: 'ctn', nom: 'Cotonou Titans', tag: 'CTN' }],
  jeux: [
    { slug: 'a', nom: 'Jeu A', code: 'JA' },
    { slug: 'b', nom: 'Jeu B', code: 'JB' },
  ],
  tournois: 0,
  ...partiel,
});
const vide = joueur({ slug: 'seul', pseudo: 'Seul', departement: null, teams: [], jeux: [] });

type Proprietes = Parameters<typeof PlayerDirectory>[0];

const rendre = (changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <PlayerDirectory
      langue="fr"
      chemin="/demo"
      parametres={{}}
      joueurs={[joueur()]}
      vue="tableau"
      tri={{ colonne: 'pseudo', sens: 'asc' }}
      adresse={(slug) => `/joueurs/${slug}`}
      {...changements}
    />,
  ).replaceAll('&amp;', '&');

const liste = (html: string) => /<ul role="list" class="c-player-directory__liste">.*?<\/ul>/.exec(html)![0];
const tableau = (html: string) => /<table.*<\/table>/.exec(html)![0];

test('sans joueur, rien : les états vides sont à la page', () => {
  expect(rendre({ joueurs: [] })).toBe('');
});

test('en vue cartes, la liste seule ; en vue tableau, la liste et le tableau', () => {
  const cartes = rendre({ vue: 'cartes' });
  const lignes = rendre();

  expect(cartes).toContain('<div class="c-player-directory c-player-directory--cartes">');
  expect(cartes).not.toContain('<table');
  expect(lignes).toContain('<div class="c-player-directory c-player-directory--tableau">');
  expect(lignes).toContain('<div class="c-player-directory__tableau">');
  expect(lignes).toContain('id="annuaire-joueurs-legende"');
  expect(lignes).toContain('Annuaire des joueurs');
  expect(liste(lignes)).toBe(liste(cartes));
});

test('la carte porte le département, les teams et les jeux', () => {
  const html = liste(rendre());

  expect(html).toContain('<h2 class="c-card__titre"><a class="c-card__lien" href="/joueurs/kpakpato">Kpakpato</a>');
  expect(html).toContain('>Littoral · [CTN] Cotonou Titans<');
  expect(html).toContain('>Jeu A · Jeu B<');
});

test('le tableau porte les mêmes données, le pseudo en en-tête de ligne', () => {
  const html = tableau(rendre());

  expect(html).toMatch(/<th scope="row" class="c-table__cellule c-table__cellule--fort">/);
  expect(html).toContain('<a class="c-player-directory__lien" href="/joueurs/kpakpato">Kpakpato</a>');
  expect(html).toContain('<span class="c-player-directory__avatar" aria-hidden="true">KP</span>');
  expect(html).toContain('>Littoral</td>');
  expect(html).toContain('<span class="c-player-directory__team">[CTN] Cotonou Titans</span>');
  expect(html).toContain('>Jeu A · Jeu B</td>');
});

test('la photo est décorative, différée, à sa taille', () => {
  const image = {
    adresse: '/a.jpg',
    largeur: 800,
    hauteur: 800,
    partage: '/p.jpg',
    declinaisons: [{ largeur: 96, adresse: '/a-96.webp' }],
  };
  const html = rendre({ joueurs: [joueur({ image })] });

  expect(tableau(html)).toContain(
    '<img class="c-player-directory__avatar" src="/a-96.webp" srcSet="/a-96.webp 96w" sizes="36px" alt="" width="36" height="36" loading="lazy" decoding="async"/>',
  );
  expect(liste(html)).toContain('sizes="52px"');
});

test('l’ordre reçu est gardé dans les deux présentations', () => {
  const html = rendre({ joueurs: [joueur({ slug: 'z', pseudo: 'Zed' }), joueur({ slug: 'a', pseudo: 'Ayaba' })] });

  for (const partie of [liste(html), tableau(html)]) {
    expect(partie.indexOf('>Zed<')).toBeLessThan(partie.indexOf('>Ayaba<'));
  }
});

test('sans adresse, aucun lien vers un profil', () => {
  const html = rendre({ adresse: () => undefined });

  expect(html).not.toContain('href="/joueurs/');
  expect(liste(html)).not.toContain('<a ');
  expect(tableau(html)).toContain('<span>Kpakpato</span>');
});

test('avec une adresse, un lien par présentation, tel quel', () => {
  expect(rendre({ langue: 'en', adresse: () => '/en/joueurs/kp' }).match(/href="\/en\/joueurs\/kp"/g)).toHaveLength(2);
});

test('deux teams : les deux, dans l’ordre reçu', () => {
  const teams = [
    { slug: 'z', nom: 'Zou', tag: 'ZOU' },
    { slug: 'a', nom: 'Akpakpa', tag: 'AKP' },
  ];
  const html = rendre({ joueurs: [joueur({ teams })] });

  expect(liste(html)).toContain('[ZOU] Zou, [AKP] Akpakpa');
  expect(tableau(html)).toContain(
    '<span class="c-player-directory__team">[ZOU] Zou</span><span class="c-player-directory__team">[AKP] Akpakpa</span>',
  );
});

test('sans département, team ni jeu : rien d’orphelin dans la carte, trois absences dites dans le tableau', () => {
  const html = rendre({ joueurs: [vide] });

  expect(liste(html)).not.toContain('<p');
  expect(liste(html)).not.toContain('·');
  expect(tableau(html).match(/<span aria-hidden="true">—<\/span>/g)).toHaveLength(3);
  for (const absent of ['Département inconnu', 'Aucune team', 'Aucun jeu']) {
    expect(tableau(html)).toContain(`<span class="u-sr-only">${absent}</span>`);
  }
});

test('l’en-tête du pseudo inverse le tri, garde le reste et retire la page', () => {
  const html = rendre({ parametres: { jeu: 'a', page: '2' } });

  expect(html).toContain('href="/demo?jeu=a&tri=pseudo&sens=desc"');
  expect(html).toContain('aria-sort="ascending"');
});

test('sous /en, en-têtes et textes anglais', () => {
  const html = rendre({ langue: 'en', joueurs: [vide] });

  for (const texte of ['Nickname', 'Department', 'Games', 'Unknown department', 'No team', 'No game']) {
    expect(html).toContain(texte);
  }
  expect(html).toContain('Player directory');
  expect(html).toContain('href="/en/demo?tri=pseudo&sens=desc"');
});

const nomme = joueur({ nom: 'Rodrigue Ahouansou' });
const AVEC_LIEN =
  '<span class="c-player-directory__qui"><a class="c-player-directory__lien" href="/joueurs/kpakpato">Kpakpato</a> <span class="c-player-directory__nom">Rodrigue Ahouansou</span></span>';

test('un joueur nommé porte son nom sous le pseudo, hors du lien, dans la carte et dans le tableau', () => {
  const html = rendre({ joueurs: [nomme] });

  expect(liste(html)).toContain('<p class="c-card__nom">Rodrigue Ahouansou</p>');
  expect(tableau(html)).toContain(AVEC_LIEN);
});

test('sans lien, le nom suit le pseudo de la même façon', () => {
  expect(tableau(rendre({ joueurs: [nomme], adresse: () => undefined }))).toContain(
    '<span class="c-player-directory__qui"><span>Kpakpato</span> <span class="c-player-directory__nom">Rodrigue Ahouansou</span></span>',
  );
});

test('sans nom, ni conteneur ni ligne', () => {
  const html = rendre();

  for (const classe of ['c-player-directory__qui', 'c-player-directory__nom', 'c-card__nom']) {
    expect(html).not.toContain(classe);
  }
});

test.each([
  ['fr', 'Tournois individuels', '1\u202f234'],
  ['en', 'Solo tournaments', '1,234'],
] as const)('en %s, la colonne des tournois joués, en dernier : nombre formaté, zéro écrit', (langue, titre, ecrit) => {
  const html = tableau(rendre({ langue, joueurs: [joueur({ tournois: 1234 }), { ...vide, tournois: 0 }] }));

  expect([...html.matchAll(/<th scope="col"[^>]*>(?:<a[^>]*>)?([^<]*)/g)].at(-1)![1]).toBe(titre);
  expect(html).toContain(`<td class="c-table__cellule c-table__cellule--numerique">${ecrit}</td></tr>`);
  expect(html).toContain('<td class="c-table__cellule c-table__cellule--numerique">0</td></tr>');
});

test('le premier clic sur « Tournois individuels » demande le plus grand nombre d’abord ; triée, la colonne seule le dit', () => {
  expect(rendre()).toContain('href="/demo?tri=tournois&sens=desc"');
  const triee = rendre({ tri: { colonne: 'tournois', sens: 'desc' } });

  expect(triee).toContain('href="/demo?tri=tournois&sens=asc"');
  expect(triee.match(/aria-sort/g)).toHaveLength(1);
  expect(triee).toMatch(/aria-sort="descending"><a [^>]*>Tournois individuels</);
});
