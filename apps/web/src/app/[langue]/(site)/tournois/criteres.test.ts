import { expect, test } from 'vitest';
import type { AnnuaireTournois, CriteresTournois } from '@/api/tournois';
import { criteresAppliques, estFiltre, lireCriteres, parametresDe } from './criteres';

const vus = (criteres: CriteresTournois) => JSON.parse(JSON.stringify(criteres)) as object;

test.each<[string, Record<string, string | string[]>, CriteresTournois]>([
  ['rien', {}, {}],
  ['des listes envoyées vides', { statut: '', label: '', categorie: '', departement: '', periode: '', q: '' }, {}],
  ['q aux bords ôtés et sans caractère nul', { q: '  co\u0000upe ' }, { q: 'coupe' }],
  ['q de 101 émojis : 100 caractères entiers', { q: '🎮'.repeat(101) }, { q: '🎮'.repeat(100) }],
  ['la première valeur d’un paramètre répété', { statut: ['termine', 'annule'] }, { statut: 'termine' }],
  ['jeu répété, sans doublon ni vide', { jeu: ['', 'b', 'a', 'b'] }, { jeu: ['b', 'a'] }],
  ['jeu mal formé', { jeu: '..' }, {}],
  [
    'vingt jeux au plus',
    { jeu: Array.from({ length: 21 }, (_, i) => `j${i}`) },
    { jeu: Array.from({ length: 20 }, (_, i) => `j${i}`) },
  ],
  ['en ligne', { departement: 'en-ligne' }, { departement: 'en-ligne' }],
  ['des adresses mal formées', { departement: '..', lieu: 'a/b', communaute: "'" }, {}],
  ['des adresses bien formées', { lieu: 'salle', communaute: 'club' }, { lieu: 'salle', communaute: 'club' }],
  ['a-venir', { statut: 'a-venir' }, { statut: 'a-venir' }],
  ['en-cours', { statut: 'en-cours' }, { statut: 'en-cours' }],
  ['annule', { statut: 'annule' }, { statut: 'annule' }],
  ['« inscriptions ouvertes »', { statut: 'inscriptions-ouvertes' }, {}],
  ['brouillon', { statut: 'brouillon' }, {}],
  ['officiel', { label: 'officiel' }, { label: 'officiel' }],
  ['communautaire', { label: 'communautaire' }, { label: 'communautaire' }],
  ['homologue n’est pas un choix', { label: 'homologue' }, {}],
  ['une catégorie', { categorie: 'veterans' }, { categorie: 'veterans' }],
  ['une catégorie inconnue', { categorie: 'x' }, {}],
  ['une période', { periode: 'saison' }, { periode: 'saison' }],
  ['une période inconnue', { periode: '1' }, {}],
  ['tri par participants', { tri: 'participants' }, { tri: 'participants', sens: 'desc' }],
  ['tri par nom', { tri: 'nom' }, { tri: 'nom', sens: 'asc' }],
  ['tri par date : le défaut', { tri: 'date', sens: 'desc' }, {}],
  ['sens jamais lu', { tri: 'nom', sens: 'desc' }, { tri: 'nom', sens: 'asc' }],
  ['sens sans tri', { sens: 'zz' }, {}],
  ['page 2', { page: '2' }, { page: 2 }],
  ['page 1', { page: '1' }, {}],
  ['page en notation scientifique', { page: '1e3' }, {}],
  ['page démesurée', { page: '99999999999999999999' }, {}],
  ['page de texte', { page: 'abc' }, {}],
])('lit %s', (_, parametres, attendu) => {
  expect(vus(lireCriteres(parametres))).toEqual(attendu);
});

const annuaire: AnnuaireTournois = {
  base: 1,
  total: 1,
  page: 1,
  par_page: 20,
  tournois: [],
  filtres: {
    jeux: [
      { slug: 'a', nom: 'A', code: 'A' },
      { slug: 'b', nom: 'B', code: 'B' },
    ],
    departements: [{ cle: 'littoral', nom: 'Littoral' }],
    lieu: { slug: 'salle', nom: 'Salle' },
    communaute: { slug: 'club', nom: 'Club' },
  },
};

test('garde ce que l’API reconnaît', () => {
  const criteres: CriteresTournois = {
    q: 'x',
    jeu: ['b', 'a'],
    statut: 'annule',
    departement: 'littoral',
    lieu: 'salle',
    communaute: 'club',
    tri: 'nom',
    sens: 'asc',
    page: 2,
  };

  expect(criteresAppliques(criteres, { ...annuaire, page: 2 })).toEqual(criteres);
  expect(criteresAppliques({ departement: 'en-ligne' }, annuaire).departement).toBe('en-ligne');
});

test('écarte ce que l’API ignore, et reprend la page servie', () => {
  const inconnus = { jeu: ['zz'], departement: 'inconnu', lieu: 'autre', communaute: 'autre', page: 999 };

  expect(vus(criteresAppliques(inconnus, annuaire))).toEqual({});
  expect(criteresAppliques({ jeu: ['zz', 'a'], page: 999 }, { ...annuaire, page: 2 })).toMatchObject({
    jeu: ['a'],
    page: 2,
  });
});

test('un lieu ou une communauté que l’API n’a pas reconnus sont écartés', () => {
  const sans = { ...annuaire, filtres: { ...annuaire.filtres, lieu: null, communaute: null } };

  expect(vus(criteresAppliques({ lieu: 'salle', communaute: 'club' }, sans))).toEqual({});
});

test('les paramètres de l’adresse, dans leur ordre et sans le sens', () => {
  const criteres: CriteresTournois = {
    page: 3,
    sens: 'desc',
    tri: 'participants',
    communaute: 'club',
    lieu: 'salle',
    periode: '3-mois',
    departement: 'en-ligne',
    categorie: 'open',
    label: 'officiel',
    statut: 'termine',
    jeu: ['b', 'a'],
    q: 'x',
  };

  expect(Object.entries(parametresDe(criteres))).toEqual([
    ['q', 'x'],
    ['jeu', ['b', 'a']],
    ['statut', 'termine'],
    ['label', 'officiel'],
    ['categorie', 'open'],
    ['departement', 'en-ligne'],
    ['periode', '3-mois'],
    ['lieu', 'salle'],
    ['communaute', 'club'],
    ['tri', 'participants'],
    ['page', '3'],
  ]);
  expect(parametresDe({ jeu: [], q: undefined })).toEqual({});
});

test.each<[CriteresTournois]>([
  [{ q: 'x' }],
  [{ jeu: ['a'] }],
  [{ statut: 'a-venir' }],
  [{ label: 'officiel' }],
  [{ categorie: 'open' }],
  [{ departement: 'en-ligne' }],
  [{ periode: 'saison' }],
  [{ lieu: 'salle' }],
  [{ communaute: 'club' }],
])('%o filtre l’annuaire', (criteres) => {
  expect(estFiltre(criteres)).toBe(true);
});

test.each<[CriteresTournois]>([[{}], [{ jeu: [] }], [{ tri: 'nom', sens: 'asc' }], [{ page: 2 }]])(
  '%o ne filtre pas',
  (criteres) => {
    expect(estFiltre(criteres)).toBe(false);
  },
);
