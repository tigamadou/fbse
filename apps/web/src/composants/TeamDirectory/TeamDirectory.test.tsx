import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { LigneTeam } from '@/api/annuaires';
import { TeamDirectory } from './TeamDirectory';

const team = (partiel: Partial<LigneTeam> = {}): LigneTeam => ({
  slug: 'ctn',
  nom: 'Cotonou Titans',
  tag: 'CTN',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [
    { slug: 'a', nom: 'Jeu A', code: 'JA' },
    { slug: 'b', nom: 'Jeu B', code: 'JB' },
  ],
  membres: 8,
  creation: '2025-02',
  tournois: 0,
  ...partiel,
});

type Proprietes = Parameters<typeof TeamDirectory>[0];

const rendre = (changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <TeamDirectory
      langue="fr"
      chemin="/demo"
      parametres={{}}
      teams={[team()]}
      vue="tableau"
      tri={{ colonne: 'nom', sens: 'asc' }}
      adresse={(slug) => `/teams/${slug}`}
      {...changements}
    />,
  ).replaceAll('&amp;', '&');

const liste = (html: string) => /<ul role="list" class="c-team-directory__liste">.*?<\/ul>/.exec(html)![0];
const tableau = (html: string) => /<table.*<\/table>/.exec(html)![0];

test('sans team, rien : les états vides sont à la page', () => {
  expect(rendre({ teams: [] })).toBe('');
});

test('en vue cartes, la liste seule ; en vue tableau, la liste et le tableau', () => {
  const cartes = rendre({ vue: 'cartes' });
  const lignes = rendre();

  expect(cartes).toContain('<div class="c-team-directory c-team-directory--cartes">');
  expect(cartes).not.toContain('<table');
  expect(lignes).toContain('<div class="c-team-directory__tableau">');
  expect(lignes).toContain('id="annuaire-teams-legende"');
  expect(lignes).toContain('Annuaire des teams');
  expect(liste(lignes)).toBe(liste(cartes));
});

test('la carte porte le tag, les jeux, la ville et les membres', () => {
  const html = liste(rendre());

  expect(html).toContain('<h2 class="c-card__titre"><a class="c-card__lien" href="/teams/ctn">Cotonou Titans</a>');
  expect(html).toContain('<span class="c-card__tag">[CTN]</span>');
  expect(html).toContain('>Jeu A · Jeu B · Cotonou<');
  expect(html).toContain('>8\u00a0membres<');
});

test('le tableau porte le tag, le nom en en-tête de ligne, les jeux, la ville, les membres et la création', () => {
  const html = tableau(rendre({ teams: [team({ membres: 1200 })] }));

  expect(html).toContain('<span class="c-team-directory__tag">CTN</span></td>');
  expect(html).toMatch(/<th scope="row" class="c-table__cellule c-table__cellule--fort">/);
  expect(html).toContain('<a class="c-team-directory__lien" href="/teams/ctn">Cotonou Titans</a>');
  expect(html).toContain('>Jeu A · Jeu B</td>');
  expect(html).toContain('>Cotonou</td>');
  expect(html).toContain('<td class="c-table__cellule c-table__cellule--numerique">1\u202f200</td>');
  expect(html).toContain('<time dateTime="2025-02">févr. 2025</time>');
});

test('membres et date de création suivent la langue', () => {
  expect(liste(rendre({ teams: [team({ membres: 1 })] }))).toContain('>1\u00a0membre<');
  const anglais = rendre({ langue: 'en' });
  expect(liste(anglais)).toContain('>8\u00a0members<');
  expect(tableau(anglais)).toContain('>Feb 2025</time>');
  for (const texte of ['Name', 'Games', 'City', 'Members', 'Founded', 'Team directory']) {
    expect(anglais).toContain(texte);
  }
  expect(anglais).toContain('href="/en/demo?tri=nom&sens=desc"');
});

test('sans jeu ni date : la ville seule, et les absences dites dans le tableau', () => {
  const html = rendre({ teams: [team({ jeux: [], creation: null })] });

  expect(liste(html)).toContain('>Cotonou<');
  expect(liste(html)).not.toContain('·');
  expect(tableau(html).match(/<span aria-hidden="true">—<\/span>/g)).toHaveLength(2);
  expect(tableau(html)).toContain('<span class="u-sr-only">Aucun jeu</span>');
  expect(tableau(html)).toContain('<span class="u-sr-only">Date inconnue</span>');
});

test('les en-têtes « Nom » et « Création » trient, gardent le reste et retirent la page', () => {
  const html = rendre({ parametres: { jeu: 'a', page: '2' }, tri: { colonne: 'anciennete', sens: 'asc' } });

  expect(html).toContain('href="/demo?jeu=a&tri=nom&sens=asc"');
  expect(html).toContain('href="/demo?jeu=a&tri=anciennete&sens=desc"');
  expect(html).toMatch(/aria-sort="ascending"><a [^>]*tri=anciennete[^>]*>Création/);
  expect(html.match(/aria-sort/g)).toHaveLength(1);
});

test('le logo est décoratif, et remplace le tag dans la vignette', () => {
  const logo = { adresse: '/l.png', largeur: 400, hauteur: 400, partage: '/p.jpg', declinaisons: [] };
  const html = liste(rendre({ teams: [team({ logo })] }));

  expect(html).toContain('<img class="c-card__vignette" src="/l.png" sizes="52px" alt=""');
});

test('sans adresse, aucun lien vers une page de team', () => {
  const html = rendre({ adresse: () => undefined });

  expect(html).not.toContain('href="/teams/');
  expect(tableau(html)).toContain('<span>Cotonou Titans</span>');
});

test('l’ordre reçu est gardé', () => {
  const html = rendre({ teams: [team({ slug: 'z', nom: 'Zou' }), team({ slug: 'a', nom: 'Akpakpa' })] });

  for (const partie of [liste(html), tableau(html)]) {
    expect(partie.indexOf('>Zou<')).toBeLessThan(partie.indexOf('>Akpakpa<'));
  }
});

test.each([
  ['fr', 'Tournois', '1\u202f234'],
  ['en', 'Tournaments', '1,234'],
] as const)('en %s, la colonne des tournois joués, en dernier : nombre formaté, zéro écrit', (langue, titre, ecrit) => {
  const html = tableau(rendre({ langue, teams: [team({ tournois: 1234 }), team({ slug: 'b', tournois: 0 })] }));

  expect([...html.matchAll(/<th scope="col"[^>]*>(?:<a[^>]*>)?([^<]*)/g)].at(-1)![1]).toBe(titre);
  expect(html).toContain(`<td class="c-table__cellule c-table__cellule--numerique">${ecrit}</td></tr>`);
  expect(html).toContain('<td class="c-table__cellule c-table__cellule--numerique">0</td></tr>');
});

test('le premier clic sur « Tournois » demande le plus grand nombre d’abord ; triée, la colonne seule le dit', () => {
  expect(rendre()).toContain('href="/demo?tri=tournois&sens=desc"');
  const triee = rendre({ tri: { colonne: 'tournois', sens: 'desc' } });

  expect(triee).toContain('href="/demo?tri=tournois&sens=asc"');
  expect(triee.match(/aria-sort/g)).toHaveLength(1);
  expect(triee).toMatch(/aria-sort="descending"><a [^>]*>Tournois/);
});
