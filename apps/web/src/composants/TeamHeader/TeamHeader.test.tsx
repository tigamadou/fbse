// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { FicheTeam } from '@/api/fiche-team';
import type { LienCourt } from '@/api/liens';
import type { Langue } from '@/i18n/langues';
import { TeamHeader } from './TeamHeader';

const image = { adresse: '/logo.webp', largeur: 100, hauteur: 100, partage: '/logo.jpg', declinaisons: [] };
const fiche = (partiel: Partial<FicheTeam> = {}): FicheTeam => ({
  slug: 'team',
  nom: 'Team fictive',
  tag: 'TF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [
    { slug: 'b', nom: 'Jeu B', code: 'B' },
    { slug: 'a', nom: 'Jeu A', code: 'A' },
  ],
  creation: '2025-01',
  club: { slug: 'club-fictif', nom: 'Club fictif', sigle: 'CF' },
  membres: 0,
  non_affiches: 0,
  effectif: [],
  passages: [],
  absents_historique: 0,
  lien: { prefixe: 'e', code: 'tf' },
  tournois: { nombre: 0, derniers: [] },
  ...partiel,
});

const LIEN: LienCourt = {
  prefixe: 'e',
  code: 'tf',
  adresse_courte: 'https://fbse.bj/e/tf',
  page: '/teams/team',
  titre: 'Team fictive',
  surtitre: '',
  langue: 'fr',
};

const rendre = (partiel: Partial<FicheTeam> = {}, langue: Langue = 'fr', lien: LienCourt | null = LIEN) =>
  renderToStaticMarkup(<TeamHeader team={fiche(partiel)} langue={langue} lien={lien} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const infos = (html: string) =>
  [...lire(html).querySelectorAll('.c-team-header__infos li')].map((li) => li.textContent);

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('un seul titre de niveau 1 : le nom, le tag à côté', () => {
  const page = lire(rendre());

  expect([...page.querySelectorAll('h1')].map((h) => h.textContent)).toEqual(['Team fictive']);
  expect(page.querySelector('.c-team-header__tag')?.textContent).toBe('[TF]');
});

test('logo, ou tag en repli : décoratifs dans les deux cas', () => {
  const avec = lire(rendre({ logo: image })).querySelector('.c-team-header__logo')!;
  const sans = lire(rendre()).querySelector('.c-team-header__logo')!;

  expect(avec.getAttribute('aria-hidden')).toBe('true');
  expect(avec.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(sans.getAttribute('aria-hidden')).toBe('true');
  expect(sans.querySelector('.c-team-header__repli')?.textContent).toBe('TF');
});

test.each([
  ['fr', 1, '1\u00a0tournoi joué'],
  ['fr', 1234, '1\u202f234\u00a0tournois joués'],
  ['en', 1, '1\u00a0tournament played'],
  ['en', 1234, '1,234\u00a0tournaments played'],
] as const)('en %s, %i tournois joués : avant la date de création', (langue, nombre, phrase) => {
  expect(infos(rendre({ tournois: { nombre, derniers: [] } }, langue)).at(-2)).toBe(phrase);
});

test('aucun tournoi joué : aucune mention', () => {
  expect(rendre({ tournois: { nombre: 0, derniers: [] } })).not.toContain('tournoi');
});

test('les informations, dans l’ordre : jeux, lieu, club, création', () => {
  expect(infos(rendre())).toEqual([
    'Jeu B · Jeu A',
    'Cotonou, Littoral',
    'Club affilié\u00a0: Club fictif',
    'Créée en janv. 2025',
  ]);
  expect(lire(rendre()).querySelector('.c-team-header__infos a')).toBeNull();
});

test('les données absentes ne laissent ni ligne ni libellé ; le lieu reste', () => {
  const html = rendre({ jeux: [], club: null, creation: null });

  expect(infos(html)).toEqual(['Cotonou, Littoral']);
  expect(html).not.toMatch(/Club|Créée/);
});

test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('le mois de création ne glisse pas (%s)', (fuseau) => {
  vi.stubEnv('TZ', fuseau);
  for (const [langue, phrase] of [
    ['fr', 'Créée en janv. 2025'],
    ['en', 'Founded Jan 2025'],
  ] as const) {
    const html = rendre({}, langue);

    expect(infos(html).at(-1)).toBe(phrase);
    expect(lire(html).querySelector('.c-team-header__infos time')?.getAttribute('dateTime')).toBe('2025-01');
  }
});

test('partage : le bouton et le panneau de la team', () => {
  const page = lire(rendre());

  expect(page.querySelector('.c-share-panel__declencheur')?.textContent).toBe('Partager');
  expect(page.querySelector('dialog')?.textContent).toContain('Partager la team');
});

test('sans lien court : aucune action ; jamais d’affiche de recrutement', () => {
  const html = rendre({}, 'fr', null);

  expect(html).not.toContain('__actions');
  expect(rendre()).not.toContain('recrutement');
});

const avecClub = (
  adresseClub: (slug: string) => string | undefined,
  partiel: Partial<FicheTeam> = {},
  langue: Langue = 'fr',
) => renderToStaticMarkup(<TeamHeader team={fiche(partiel)} langue={langue} lien={LIEN} adresseClub={adresseClub} />);

test.each([
  ['fr', 'Club affilié\u00a0: Club fictif', '/associations/club-fictif'],
  ['en', 'Affiliated club: Club fictif', '/en/associations/club-fictif'],
] as const)('avec une adresse de club, le nom seul est un lien (%s)', (langue, phrase, href) => {
  const adresse = vi.fn((slug: string) => `${langue === 'en' ? '/en' : ''}/associations/${slug}`);
  const html = avecClub(adresse, {}, langue);
  const liens = [...lire(html).querySelectorAll('.c-team-header__infos a')];

  expect(liens.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Club fictif', href]]);
  expect(liens[0]!.className).toBe('c-team-header__club');
  expect(infos(html)).toContain(phrase);
  expect(adresse).toHaveBeenCalledWith('club-fictif');
});

test('adresse de club absente : aucun lien, et le même HTML qu’avant', () => {
  expect(avecClub(() => undefined)).toBe(rendre());
});

test('sans club, l’adresse n’est pas demandée', () => {
  const adresse = vi.fn(() => '/associations/x');

  expect(avecClub(adresse, { club: null })).toBe(rendre({ club: null }));
  expect(adresse).not.toHaveBeenCalled();
});
