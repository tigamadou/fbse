import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { NAVIGATION, PAGES, PIED } from './navigation';

const SITE = path.join(import.meta.dirname, '../app/[langue]/(site)');
// Lue au lancement du test, sans import : la construction du site ne dépend pas de e2e/
const ADRESSES_E2E = path.join(import.meta.dirname, '../../e2e/outils/adresses.json');
/** Un dossier « (x) » groupe des routes sans paraître dans l'adresse. */
const aUnePage = (racine: string, chemin: string) =>
  [
    racine,
    ...readdirSync(racine)
      .filter((nom) => nom.startsWith('('))
      .map((nom) => path.join(racine, nom)),
  ].some((dossier) => existsSync(path.join(dossier, chemin, 'page.tsx')));

test('le registre suit les adresses du § 4', () => {
  expect(Object.fromEntries(Object.entries(PAGES).map(([cle, page]) => [cle, [page.chemin, page.rubrique]]))).toEqual({
    tournois: ['/tournois', 'competitions'],
    calendrier: ['/calendrier', 'competitions'],
    circuits: ['/circuits', 'competitions'],
    resultats: ['/resultats', 'competitions'],
    classements: ['/classements', 'competitions'],
    jeux: ['/jeux', 'base'],
    joueurs: ['/joueurs', 'base'],
    teams: ['/teams', 'base'],
    lieux: ['/lieux', 'base'],
    communautes: ['/communautes', 'base'],
    associations: ['/associations', 'base'],
    federation: ['/federation', 'federation'],
    bureau: ['/federation/bureau', 'federation'],
    textes: ['/federation/textes', 'federation'],
    selections: ['/selections', 'federation'],
    partenaires: ['/partenaires', 'federation'],
    contact: ['/contact', 'federation'],
    actualites: ['/actualites', 'actualites'],
    'mentions-legales': ['/mentions-legales', 'legal'],
    cgu: ['/cgu', 'legal'],
    confidentialite: ['/confidentialite', 'legal'],
    'protection-des-mineurs': ['/protection-des-mineurs', 'legal'],
    connexion: ['/connexion', null],
    inscription: ['/inscription', null],
    compte: ['/compte', null],
    recherche: ['/recherche', null],
  });
});

test('chaque page porte sa propre clé', () => {
  for (const [cle, page] of Object.entries(PAGES)) expect(page.cle).toBe(cle);
});

test("l'en-tête et le pied de page suivent les maquettes", () => {
  expect(NAVIGATION).toEqual(['tournois', 'jeux', 'joueurs', 'teams', 'communautes', 'federation', 'actualites']);
  expect(PIED).toEqual([
    { rubrique: 'federation', pages: ['federation', 'bureau', 'textes', 'contact'] },
    { rubrique: 'competitions', pages: ['tournois', 'circuits', 'calendrier', 'classements'] },
    { rubrique: 'base', pages: ['joueurs', 'teams', 'lieux', 'communautes', 'jeux', 'associations'] },
    { rubrique: 'legal', pages: ['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'] },
  ]);
});

test.each([
  ['NAVIGATION', NAVIGATION],
  ['PIED', PIED.flatMap(({ pages }) => pages)],
])('chaque clé de %s existe, sans doublon', (_nom, cles) => {
  expect(cles.filter((cle) => !(cle in PAGES))).toEqual([]);
  expect(new Set(cles).size).toBe(cles.length);
});

describe('pages disponibles', () => {
  test('les tournois, le calendrier, la base, les actualités, la fédération et les pages légales sont livrés', () => {
    expect(Object.values(PAGES).flatMap(({ cle, disponible }) => (disponible ? [cle] : []))).toEqual([
      'tournois',
      'calendrier',
      'jeux',
      'joueurs',
      'teams',
      'lieux',
      'communautes',
      'associations',
      'federation',
      'bureau',
      'textes',
      'selections',
      'partenaires',
      'contact',
      'actualites',
      'mentions-legales',
      'cgu',
      'confidentialite',
      'protection-des-mineurs',
    ]);
  });

  test('la recherche d’une page distingue présence et absence', () => {
    const racine = mkdtempSync(path.join(tmpdir(), 'pages-'));
    mkdirSync(path.join(racine, 'presente'));
    writeFileSync(path.join(racine, 'presente/page.tsx'), '');

    expect(aUnePage(racine, '/presente')).toBe(true);
    expect(aUnePage(racine, '/absente')).toBe(false);
    mkdirSync(path.join(racine, '(groupe)/groupee'), { recursive: true });
    writeFileSync(path.join(racine, '(groupe)/groupee/page.tsx'), '');
    expect(aUnePage(racine, '/groupee')).toBe(true);
    rmSync(racine, { recursive: true });
  });

  test('la liste des tests navigateur reprend les pages disponibles', () => {
    const adresses: string[] = JSON.parse(readFileSync(ADRESSES_E2E, 'utf8'));
    const disponibles = Object.values(PAGES).filter(({ disponible }) => disponible);

    expect(
      [...adresses].sort(),
      'Compléter apps/web/e2e/outils/adresses.json : il doit lister le « chemin » de chaque page « disponible: true » ' +
        'de apps/web/src/config/navigation.ts, et aucun autre.',
    ).toEqual(disponibles.map(({ chemin }) => chemin).sort());
  });

  test('toute page disponible a un fichier page.tsx sous (site)', () => {
    const sansFichier = Object.values(PAGES).filter(({ disponible, chemin }) => disponible && !aUnePage(SITE, chemin));

    expect(sansFichier).toEqual([]);
  });
});

test('la page d’accueil est bien sous (site)', () => {
  expect(aUnePage(SITE, '/')).toBe(true);
});

test.each(['lieux', 'communautes', 'associations'] as const)('« %s » est ouverte', (cle) => {
  expect(PAGES[cle].disponible).toBe(true);
});

test('« tournois » et « calendrier » sont ouvertes, « circuits », « resultats » et « classements » fermées', () => {
  expect([PAGES.tournois.disponible, PAGES.calendrier.disponible]).toEqual([true, true]);
  expect(['circuits', 'resultats', 'classements'].filter((cle) => PAGES[cle as 'circuits'].disponible)).toEqual([]);
});
