import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheCommunaute } from '@/api/communautes';
import { CommunityHeader } from './CommunityHeader';

const jeu = (rang: number) => ({ slug: `j${rang}`, nom: `Jeu ${rang}`, code: `J${rang}` });
const lien = (service: string) => ({ service, nom: service, precision: '', controle: '2026-11-03' });

const fiche = (partiel: Partial<FicheCommunaute> = {}): FicheCommunaute => ({
  slug: 'alpha',
  nom: 'Alpha',
  sigle: 'TKC',
  jeux: [jeu(1)],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 1200,
  lien: { prefixe: 'k', code: 'tkc' },
  image: null,
  presentation: 'Présentation fictive.',
  langue: 'fr',
  creation: 2023,
  lieu: { slug: 'salle', nom: 'Salle fictive' },
  liens: [lien('wa'), lien('dc')],
  tournois: { nombre: 4, a_venir: [], passes: [] },
  similaires: [],
  ...partiel,
});

type Proprietes = Parameters<typeof CommunityHeader>[0];
const rendre = (partiel: Partial<FicheCommunaute> = {}, changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <CommunityHeader
      communaute={fiche(partiel)}
      langue="fr"
      adresseLieu={(slug) => `/lieux/${slug}`}
      rejoindre={<p>rejoindre</p>}
      {...changements}
    />,
  );
const infos = (html: string) =>
  [.../<ul role="list" class="c-community-header__infos">(.*?)<\/ul>/.exec(html)![1]!.matchAll(/<li>(.*?)<\/li>/g)].map(
    (li) => li[1],
  );
const chiffres = (html: string) =>
  [...html.matchAll(/<dt[^>]*>(.*?)<\/dt><dd[^>]*>(.*?)<\/dd>/g)].map(([, libelle, valeur]) => [libelle, valeur]);

test('un seul h1, puis « rejoindre », la présentation et les chiffres', () => {
  const html = rendre();
  const places = ['<h1', '<p>rejoindre</p>', 'Présentation fictive.', '<dl'].map((repere) => html.indexOf(repere));

  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(places).toEqual([...places].sort((a, b) => a - b));
  expect(places[0]).toBeGreaterThan(0);
});

test('tous les jeux sont nommés, le lieu et le type', () => {
  expect(infos(rendre({ jeux: [jeu(1), jeu(2), jeu(3)] }))).toEqual([
    'Jeu 1 · Jeu 2 · Jeu 3',
    'Cotonou, Littoral',
    'Communauté de joueurs',
  ]);
  expect(infos(rendre({ jeux: [] }))).toEqual(['Cotonou, Littoral', 'Communauté de joueurs']);
});

test('sans ville : « Nationale »', () => {
  expect(infos(rendre({ ville: null, departement: null }))[1]).toBe('Nationale');
  expect(infos(rendre({ ville: null, departement: null }, { langue: 'en' }))[1]).toBe('Nationwide');
});

test.each([
  ['joueurs', 'Communauté de joueurs', 'Players’ community'],
  ['feminine', 'Communauté féminine', 'Women’s community'],
  ['scolaire', 'Communauté scolaire et universitaire', 'School and university community'],
] as const)('dit le type %s en français et en anglais', (type, francais, anglais) => {
  expect(infos(rendre({ type }))).toContain(francais);
  expect(infos(rendre({ type }, { langue: 'en' }))).toContain(anglais);
});

test('l’image, décorative et prioritaire ; sinon le sigle', () => {
  const image = { adresse: '/l.png', largeur: 400, hauteur: 400, partage: '/p.jpg', declinaisons: [] };

  expect(rendre({ image })).toMatch(/__logo" aria-hidden="true"><img class="c-photo" loading="eager"[^>]*alt=""/);
  expect(rendre()).toContain('<span class="c-community-header__repli">TKC</span>');
});

test('lieu habituel : lié, sans lien, ou absent', () => {
  expect(rendre()).toContain('<a class="c-community-header__lien" href="/lieux/salle">Salle fictive</a>');
  const sansFiche = rendre({}, { adresseLieu: () => undefined });
  expect(sansFiche).toContain('Lieu habituel');
  expect(sansFiche).toContain('Salle fictive');
  expect(sansFiche).not.toContain('<a ');
  expect(rendre({ lieu: null })).not.toContain('Lieu habituel');
});

test('les quatre chiffres, les membres avec leur mention, l’année sans séparateur', () => {
  expect(chiffres(rendre())).toEqual([
    ['Membres déclarés', '1\u202f200<span class="c-community-header__mention">annoncés par la communauté</span>'],
    ['Tournois organisés', '4'],
    ['Plateformes actives', '2'],
    ['Année de création', '2023'],
  ]);
});

const AUCUN_TOURNOI = { nombre: 0, a_venir: [], passes: [] };

test.each([
  ['Membres déclarés', { membres: 0 }],
  ['Tournois organisés', { tournois: AUCUN_TOURNOI }],
  ['Plateformes actives', { liens: [] }],
  ['Année de création', { creation: null }],
] as const)('« %s » disparaît sans valeur', (libelle, partiel) => {
  const restants = chiffres(rendre(partiel as Partial<FicheCommunaute>)).map(([nom]) => nom);

  expect(restants).toHaveLength(3);
  expect(restants).not.toContain(libelle);
});

test('la mention ne suit que les membres', () => {
  expect(rendre({ membres: 0 })).not.toContain('annoncés par la communauté');
});

const SANS_CHIFFRE = { membres: 0, tournois: AUCUN_TOURNOI, liens: [], creation: null };

test('aucun chiffre : pas de liste', () => {
  expect(rendre(SANS_CHIFFRE)).not.toContain('<dl');
});

test('sans encadré, rien à sa place', () => {
  expect(rendre({}, { rejoindre: null })).not.toContain('__rejoindre');
});

test('présentation : dans sa langue ; vide, rien', () => {
  expect(rendre()).toContain('<p class="c-community-header__presentation">Présentation fictive.</p>');
  expect(rendre({}, { langue: 'en' })).toContain(
    '<p class="c-community-header__presentation" lang="fr">Présentation fictive.</p>',
  );
  expect(rendre({ presentation: '' })).not.toContain('__presentation');
  expect(rendre({ presentation: '', ...SANS_CHIFFRE })).not.toContain('__suite');
});

test('aucun responsable n’est nommé', () => {
  expect(rendre()).not.toMatch(/Responsable/i);
});
