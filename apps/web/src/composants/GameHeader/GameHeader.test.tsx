// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { FicheJeu, TournoiAnnonce } from '@/api/fiche-jeu';
import type { LienCourt } from '@/api/liens';
import type { Langue } from '@/i18n/langues';
import { GameHeader } from './GameHeader';

const image = (nom: string) => ({
  adresse: `/${nom}.webp`,
  largeur: 1200,
  hauteur: 675,
  partage: `/${nom}.jpg`,
  declinaisons: [],
});

const tournoi = (langue: Langue): TournoiAnnonce => ({
  slug: 'open',
  nom: 'Open',
  langue,
  debut: '2026-10-10',
  fin: '2026-10-10',
  lieu: '',
  statut: 'a-venir',
});

const fiche = (partiel: Partial<FicheJeu> = {}): FicheJeu => ({
  slug: 'jeu',
  nom: 'Jeu fictif',
  code: 'JF',
  actif: true,
  editeur: 'Studio',
  genre: 'Combat',
  presentation: 'Présentation.',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PS5', 'PC'],
  pegi: 12,
  logo: image('logo'),
  banniere: image('banniere'),
  image: null,
  reglement: { format: 'PDF', taille: 1_200_000, langue_fichier: 'fr', adresse: '/reglement.pdf' },
  lien: { prefixe: 'g', code: 'jf' },
  chiffres: { tournois: 0, joueurs: 0, teams: 0, communautes: 0 },
  a_venir: [],
  passes: [],
  communautes: [],
  teams: [],
  ...partiel,
});

const LIEN: LienCourt = {
  prefixe: 'g',
  code: 'jf',
  adresse_courte: 'https://fbse.bj/g/jf',
  page: '/jeux/jeu',
  titre: 'Jeu fictif',
  surtitre: '',
  langue: 'fr',
};

const rendre = (partiel: Partial<FicheJeu> = {}, langue: Langue = 'fr', lien: LienCourt | null = LIEN) =>
  renderToStaticMarkup(<GameHeader jeu={fiche(partiel)} langue={langue} lien={lien} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const infos = (html: string) =>
  [...lire(html).querySelectorAll('.c-game-header__infos li')].map((li) => li.textContent);
const telechargement = (html: string) => lire(html).querySelector<HTMLAnchorElement>('a[download][hreflang]');

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('un seul titre de niveau 1 : le nom', () => {
  const titres = lire(rendre()).querySelectorAll('h1');

  expect(titres).toHaveLength(1);
  expect(titres[0]?.textContent).toBe('Jeu fictif');
});

describe('images', () => {
  test('bannière et logo : décoratifs, la bannière chargée d’abord', () => {
    const images = [...lire(rendre()).querySelectorAll('img')];

    expect(images.map((img) => img.getAttribute('src'))).toEqual(['/banniere.webp', '/logo.webp']);
    expect(images.map((img) => img.getAttribute('alt'))).toEqual(['', '']);
    expect(images[0]?.getAttribute('loading')).toBe('eager');
  });

  test('sans bannière : le bandeau reste, sans image', () => {
    const page = lire(rendre({ banniere: null }));

    expect(page.querySelector('.c-game-header__banniere')).not.toBeNull();
    expect(page.querySelector('.c-game-header__banniere img')).toBeNull();
  });

  test('sans logo : le code dans une tuile décorative', () => {
    const logo = lire(rendre({ logo: null })).querySelector('.c-game-header__logo');

    expect(logo?.getAttribute('aria-hidden')).toBe('true');
    expect(logo?.textContent).toBe('JF');
    expect(lire(rendre()).querySelector('.c-game-header__logo')?.hasAttribute('aria-hidden')).toBe(false);
  });
});

describe('mentions', () => {
  test.each([
    ['fr', 'Titre officiel FBSE', 'Ce jeu ne fait plus partie des titres officiels.'],
    ['en', 'Official FBSE title', 'This game is no longer an official title.'],
  ] as const)('actif : la mention ; désactivé : la phrase (%s)', (langue, mention, phrase) => {
    const actif = rendre({}, langue);
    const retire = rendre({ actif: false }, langue);

    expect(actif).toContain(mention);
    expect(actif).not.toContain(phrase);
    expect(retire).toContain(phrase);
    expect(retire).not.toContain(mention);
  });

  test('âge PEGI', () => {
    expect(rendre()).toContain('>PEGI 12</span>');
    expect(rendre({ pegi: null })).not.toContain('PEGI');
  });
});

describe('informations', () => {
  test('dans l’ordre : éditeur, genre, format, plateformes', () => {
    expect(infos(rendre())).toEqual(['Studio', 'Combat', '1v1', 'PS5 · PC']);
  });

  test('les champs vides disparaissent, sans séparateur en trop', () => {
    expect(infos(rendre({ editeur: '', plateformes: [] }))).toEqual(['Combat', '1v1']);
    expect(infos(rendre({ genre: '', format: '' }))).toEqual(['Studio', 'PS5 · PC']);
  });

  test('tous vides : aucune liste', () => {
    const html = rendre({ editeur: '', genre: '', format: '', plateformes: [] });

    expect(html).not.toContain('__infos');
  });
});

describe('règlement', () => {
  test('un lien de téléchargement, avec format, langue et taille', () => {
    const lien = telechargement(rendre())!;

    expect(lien.getAttribute('href')).toBe('/reglement.pdf');
    expect(lien.getAttribute('hreflang')).toBe('fr');
    expect(lien.textContent).toBe('Règlement fédéral · PDF, 1,2\u00a0Mo');
    expect(lien.querySelector('.u-sr-only')?.textContent).toBe(', 1,2\u00a0Mo');
  });

  test('le format vient du fichier', () => {
    const reglement = { format: 'XLSX', taille: 74_000, langue_fichier: 'fr', adresse: '/r.xlsx' } as const;

    expect(telechargement(rendre({ reglement }))?.textContent).toContain('Règlement fédéral · XLSX');
  });

  test('sous /en, la langue du fichier est écrite', () => {
    expect(telechargement(rendre({}, 'en'))?.textContent).toBe('Federation rules · PDF · in French, 1.2\u00a0MB');
  });

  test('absent : aucun lien de téléchargement', () => {
    expect(telechargement(rendre({ reglement: null }))).toBeNull();
  });
});

describe('partage', () => {
  test('le déclencheur et le panneau du jeu', () => {
    const page = lire(rendre());

    expect(page.querySelector('.c-share-panel__declencheur')?.textContent).toBe('Partager');
    expect(page.querySelector('dialog')?.textContent).toContain('Partager le jeu');
  });

  test('sans lien court : aucun', () => {
    expect(rendre({}, 'fr', null)).not.toContain('c-share-panel');
  });

  test('ni règlement ni lien : aucun bloc d’actions', () => {
    expect(rendre({ reglement: null }, 'fr', null)).not.toContain('__actions');
  });
});

describe('mention de contenu non traduit', () => {
  const mentions = (html: string) => html.match(/class="c-lang-notice"/g)?.length ?? 0;

  test.each<[string, Partial<FicheJeu>]>([
    ['genre', { presentation: '' }],
    ['présentation seule', { genre: '' }],
    ['tournoi à venir', { langue: 'en', a_venir: [tournoi('fr')] }],
    ['tournoi passé', { langue: 'en', passes: [tournoi('fr')] }],
  ])('une seule : %s', (_cas, partiel) => {
    expect(mentions(rendre(partiel, 'en'))).toBe(1);
  });

  test('une seule quand tout est resté en français', () => {
    expect(mentions(rendre({ a_venir: [tournoi('fr')], passes: [tournoi('fr')] }, 'en'))).toBe(1);
  });

  test('aucune si tout est servi dans la langue', () => {
    expect(mentions(rendre({ a_venir: [tournoi('fr')] }))).toBe(0);
    expect(mentions(rendre({ langue: 'en', a_venir: [tournoi('en')] }, 'en'))).toBe(0);
  });

  test('aucune quand genre et présentation sont vides', () => {
    expect(mentions(rendre({ genre: '', presentation: '' }, 'en'))).toBe(0);
  });

  test('le genre resté en français porte sa langue', () => {
    expect(rendre({}, 'en')).toContain('lang="fr">Combat</li>');
    expect(rendre()).not.toContain('lang="fr">Combat');
  });
});
