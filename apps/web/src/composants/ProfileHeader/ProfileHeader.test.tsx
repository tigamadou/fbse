// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { FicheJoueur } from '@/api/fiche-joueur';
import type { LienCourt } from '@/api/liens';
import type { Langue } from '@/i18n/langues';
import { ProfileHeader } from './ProfileHeader';

const image = { adresse: '/p.webp', largeur: 100, hauteur: 100, partage: '/p.jpg', declinaisons: [] };
const fiche = (partiel: Partial<FicheJoueur> = {}): FicheJoueur => ({
  slug: 'nova',
  pseudo: 'Nova_Test',
  nom: null,
  image: null,
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [
    { slug: 'b', nom: 'Jeu B', code: 'B' },
    { slug: 'a', nom: 'Jeu A', code: 'A' },
  ],
  depuis: '2025-03',
  teams: [
    { slug: 'zebres', nom: 'Zèbres', tag: 'ZEB' },
    { slug: 'aigles', nom: 'Aigles', tag: 'AIG' },
  ],
  gamertags: [],
  passages: [],
  lien: { prefixe: 'j', code: 'nova' },
  tournois: { nombre: 0, derniers: [] },
  ...partiel,
});

const LIEN: LienCourt = {
  prefixe: 'j',
  code: 'nova',
  adresse_courte: 'https://fbse.bj/j/nova',
  page: '/joueurs/nova',
  titre: 'Nova_Test',
  surtitre: '',
  langue: 'fr',
};

const rendre = (
  partiel: Partial<FicheJoueur> = {},
  langue: Langue = 'fr',
  lien: LienCourt | null = LIEN,
  adresseTeam: (slug: string) => string | undefined = (slug) => `/x/${slug}`,
) =>
  renderToStaticMarkup(<ProfileHeader joueur={fiche(partiel)} langue={langue} lien={lien} adresseTeam={adresseTeam} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const textes = (html: string, selecteur: string) =>
  [...lire(html).querySelectorAll(selecteur)].map((e) => e.textContent);

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('un seul titre de niveau 1 : le pseudo', () => {
  expect(textes(rendre(), 'h1')).toEqual(['Nova_Test']);
});

test('photo décorative, ou initiales cachées des lecteurs d’écran', () => {
  const avec = lire(rendre({ image })).querySelector('.c-profile-header__avatar')!;
  const sans = lire(rendre()).querySelector('.c-profile-header__avatar')!;

  expect(avec.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(avec.hasAttribute('aria-hidden')).toBe(false);
  expect(sans.getAttribute('aria-hidden')).toBe('true');
  expect(sans.textContent).toBe('NT');
});

describe('données absentes', () => {
  test.each<[string, Partial<FicheJoueur>, string]>([
    ['département', { departement: null }, '.c-profile-header__departement'],
    ['teams', { teams: [] }, '.c-profile-header__teams'],
    ['jeux', { jeux: [] }, '.c-profile-header__jeux'],
  ])('%s : aucun élément', (_cas, partiel, selecteur) => {
    expect(lire(rendre()).querySelector(selecteur)).not.toBeNull();
    expect(lire(rendre(partiel)).querySelector(selecteur)).toBeNull();
  });

  test('tout absent : le pseudo et l’ancienneté, aucun séparateur', () => {
    const html = rendre({ departement: null, teams: [], jeux: [] }, 'fr', null);

    expect(textes(html, '.c-profile-header__texte > *')).toEqual(['Nova_Test', 'Dans la base depuis mars 2025']);
    expect(lire(html).body.textContent).not.toMatch(/[·|—–]/);
  });
});

test('les teams et les jeux, nommés, dans l’ordre reçu', () => {
  const page = lire(rendre());

  expect(page.querySelector('.c-profile-header__teams')?.getAttribute('aria-label')).toBe('Teams actuelles');
  expect(page.querySelector('.c-profile-header__jeux')?.getAttribute('aria-label')).toBe('Jeux');
  expect(textes(rendre(), '.c-profile-header__jeux li')).toEqual(['Jeu B', 'Jeu A']);
  expect([...page.querySelectorAll('.c-profile-header__teams a')].map((a) => a.getAttribute('href'))).toEqual([
    '/x/zebres',
    '/x/aigles',
  ]);
  expect(textes(rendre(), '.c-profile-header__tag')).toEqual(['ZEB', 'AIG']);
  expect(page.querySelector('.c-profile-header__tag')?.getAttribute('aria-hidden')).toBe('true');
});

test('team sans page ouverte : aucun lien', () => {
  const page = lire(rendre({}, 'fr', null, () => undefined));

  expect(page.querySelector('.c-profile-header__teams a')).toBeNull();
  expect(page.querySelectorAll('.c-profile-header__teams li')).toHaveLength(2);
});

test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('« Dans la base depuis » (%s)', (fuseau) => {
  vi.stubEnv('TZ', fuseau);
  for (const [langue, phrase] of [
    ['fr', 'Dans la base depuis mars 2025'],
    ['en', 'In the database since Mar 2025'],
  ] as const) {
    const html = rendre({}, langue);

    expect(textes(html, '.c-profile-header__depuis')).toEqual([phrase]);
    expect(lire(html).querySelector('.c-profile-header__depuis time')?.getAttribute('dateTime')).toBe('2025-03');
  }
});

test('partage : le bouton et le panneau du profil', () => {
  const page = lire(rendre());

  expect(page.querySelector('.c-share-panel__declencheur')?.textContent).toBe('Partager');
  expect(page.querySelector('dialog')?.textContent).toContain('Partager ce profil');
});

test('sans lien court : aucune action', () => {
  const html = rendre({}, 'fr', null);

  expect(html).not.toContain('__actions');
  expect(html).not.toContain('c-share-panel');
});

test('ni profil non réclamé, ni résultat, ni onglet', () => {
  const page = lire(rendre({}, 'fr', null));

  expect(page.body.textContent).not.toMatch(/réclam|tournoi|podium|match|victoire/i);
  expect(page.querySelector('[role="tab"], [role="tablist"]')).toBeNull();
});

test('le nom suit le pseudo, hors du titre', () => {
  const page = lire(rendre({ nom: 'Afi Houessou' }));
  const titre = page.querySelector('h1')!;

  expect(titre.textContent).toBe('Nova_Test');
  expect(titre.nextElementSibling?.className).toBe('c-profile-header__nom');
  expect(titre.nextElementSibling?.textContent).toBe('Afi Houessou');
  expect(titre.nextElementSibling?.nextElementSibling?.className).toBe('c-profile-header__details');
});

test('sans nom, aucun élément', () => {
  expect(lire(rendre()).querySelector('.c-profile-header__nom')).toBeNull();
});

test('les initiales restent celles du pseudo, nom ou pas', () => {
  const avatar = lire(rendre({ nom: 'Afi Houessou' })).querySelector('.c-profile-header__avatar')!;

  expect(avatar.textContent).toBe('NT');
});

const joues = (nombre: number) => ({ tournois: { nombre, derniers: [] } });

test.each([
  ['fr', 1, '1\u00a0tournoi en individuel'],
  ['fr', 1234, '1\u202f234\u00a0tournois en individuel'],
  ['en', 1, '1\u00a0solo tournament'],
  ['en', 1234, '1,234\u00a0solo tournaments'],
] as const)('en %s, %i tournois en individuel : avant « Dans la base depuis »', (langue, nombre, phrase) => {
  const html = rendre(joues(nombre), langue);

  expect(textes(html, '.c-profile-header__tournois')).toEqual([phrase]);
  expect(lire(html).querySelector('.c-profile-header__tournois')!.nextElementSibling?.className).toBe(
    'c-profile-header__depuis',
  );
});

test('aucun tournoi joué : aucune mention', () => {
  const html = rendre(joues(0));

  expect(html).not.toContain('tournoi');
  expect(lire(html).querySelector('.c-profile-header__tournois')).toBeNull();
});
