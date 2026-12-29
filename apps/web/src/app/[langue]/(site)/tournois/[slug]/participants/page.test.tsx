import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { FicheTournoi, ParticipantsTournoi } from '@/api/fiche-tournoi';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import { demarrer, type FausseApi, fiche, liens, participants, titres } from '../essai';
import PageParticipants, { generateMetadata } from './page';

let api: FausseApi;
let registre: { joueurs: boolean; teams: boolean };

beforeEach(async () => {
  api = await demarrer();
  registre = { joueurs: PAGES.joueurs.disponible, teams: PAGES.teams.disponible };
  PAGES.joueurs.disponible = true;
  PAGES.teams.disponible = true;
});

afterEach(() => {
  api.arreter();
  PAGES.joueurs.disponible = registre.joueurs;
  PAGES.teams.disponible = registre.teams;
});

const proprietes = (langue = 'fr', recherche: Parametres = {}) => ({
  params: Promise.resolve({ langue, slug: 'coupe-fictive' }),
  searchParams: Promise.resolve(recherche),
});
const rendre = async (langue = 'fr', recherche: Parametres = {}) =>
  renderToStaticMarkup(await PageParticipants(proprietes(langue, recherche))).replaceAll('&amp;', '&');
const servir = (autres: Partial<FicheTournoi>, liste: Partial<ParticipantsTournoi> = {}) => {
  api.fiche = { statut: 200, corps: fiche(autres) };
  api.participants = { statut: 200, corps: participants(liste) };
};

const epreuve = fiche().jeux[0]!;
const DEUX_JEUX = [
  { ...epreuve, inscrits: 20 },
  { ...epreuve, slug: 'jeu-deux', nom: 'Jeu Deux', code: 'J2', inscrits: 1200 },
];
const TEAMS: Partial<ParticipantsTournoi> = {
  format: { participants: 'teams', titulaires: 5 },
  joueurs: [],
  teams: [
    {
      slug: 'team-une',
      nom: 'Team Une',
      tag: 'UNE',
      logo: null,
      alignes: [{ slug: 'a', pseudo: 'Aligne', nom: null }],
    },
  ],
  base: 1,
  total: 1,
  non_affiches: 0,
};

test('demande la fiche, la page de participants voulue, puis le lien', async () => {
  await rendre('en', { jeu: 'jeu-un', page: '2' });

  expect(api.demandes).toEqual([
    '/api/v1/tournois/coupe-fictive?langue=en',
    '/api/v1/tournois/coupe-fictive/participants?jeu=jeu-un&page=2&langue=en',
    '/api/v1/liens/t/cpf?langue=en',
  ]);
});

test('sans inscrit : 404 sans demander les participants', async () => {
  servir({ inscrits: 0 });

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  expect(api.demandes.filter((chemin) => chemin.includes('/participants'))).toEqual([]);
});

test.each(['fiche', 'participants'] as const)('%s introuvable : 404', async (lecture) => {
  api[lecture].statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test('une langue inconnue donne 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each(['fr', 'en'])('l’en-tête, l’onglet courant, le titre et la liste (%s)', async (langue) => {
  const prefixe = langue === 'en' ? '/en' : '';
  const html = await rendre(langue);

  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain(
    `<a class="c-tabs__onglet is-actif" href="${prefixe}/tournois/coupe-fictive/participants" aria-current="page">`,
  );
  expect(titres(html)).toEqual(['Participants']);
  expect(liens(html)).toContain(`${prefixe}/joueurs/joueur-un`);
});

test('teams : liens vers la team et ses alignés, sans aucun nombre d’alignés', async () => {
  servir({}, TEAMS);

  const html = await rendre();

  expect(liens(html)).toEqual(expect.arrayContaining(['/teams/team-une', '/joueurs/a']));
  expect(html).toContain('1–1 sur 1 team<');
});

test.each([{}, TEAMS])('registres fermés : des noms sans lien', async (liste) => {
  PAGES.joueurs.disponible = false;
  PAGES.teams.disponible = false;
  servir({}, liste);

  const html = await rendre();

  expect(html).toContain('c-participant-list__nom');
  expect(liens(html).filter((href) => /\/(joueurs|teams)\//.test(href))).toEqual([]);
});

test('un seul jeu : aucun filtre', async () => {
  expect(await rendre()).not.toContain('p-tournoi__jeux');
});

const filtre = (html: string) =>
  [...html.match(/<nav class="p-tournoi__jeux"[\s\S]*?<\/nav>/)![0].matchAll(/<a ([^>]*)>(.*?)<\/a>/g)].map(
    ([, attributs, texte]) => ({
      adresse: /href="([^"]*)"/.exec(attributs!)![1],
      courant: attributs!.includes('aria-current="true"'),
      texte: texte!.replace(/<[^>]*>/g, ''),
    }),
  );

test.each([
  ['fr', {}, 'jeu-un', 0, '', 'Jeu', '1\u202f200'],
  ['en', { jeu: 'jeu-deux', page: '2' }, 'jeu-deux', 1, '/en', 'Game', '1,200'],
  ['fr', { jeu: 'inconnu' }, 'jeu-un', 0, '', 'Jeu', '1\u202f200'],
] as const)(
  'deux jeux (%s, %j) : liens exacts, le jeu servi marqué',
  async (langue, recherche, jeu, rang, prefixe, nom, nombre) => {
    servir({ jeux: DEUX_JEUX }, { jeu });

    const html = await rendre(langue, recherche);

    expect(html).toContain(`<nav class="p-tournoi__jeux" aria-label="${nom}">`);
    const chemin = `${prefixe}/tournois/coupe-fictive/participants`;
    expect(filtre(html)).toEqual([
      { adresse: chemin, courant: rang === 0, texte: 'Jeu Un 20' },
      { adresse: `${chemin}?jeu=jeu-deux`, courant: rang === 1, texte: `Jeu Deux ${nombre}` },
    ]);
  },
);

test.each([
  ['fr', 3, '112\u00a0inscrits, dont 3\u00a0non affichés'],
  ['en', 3, 'not shown'],
])('non affichés (%s) : la phrase', async (langue, non_affiches, phrase) => {
  servir({}, { non_affiches });

  expect(await rendre(langue)).toContain(phrase);
});

test('aucun non affiché : aucune phrase', async () => {
  servir({}, { base: 109, non_affiches: 0 });

  expect(await rendre()).not.toMatch(/non affiché/);
});

test('tournoi Jeunes : les inscrits comptés, personne nommé, ni liste ni pagination', async () => {
  servir({ categorie: 'jeunes', inscrits: 9 }, { base: 9, total: 0, non_affiches: 9, joueurs: [] });

  const html = await rendre();

  expect(html).toContain('9\u00a0inscrits, tous non affichés');
  expect(html).not.toMatch(/c-participant-list__(liste|nom)|c-pagination|\/joueurs\/|\/teams\//);
});

test.each([
  ['fr', 'Aucun inscrit dans ce jeu pour le moment.'],
  ['en', 'No one has registered for this game yet.'],
])('jeu sans inscrit (%s)', async (langue, phrase) => {
  servir({ jeux: DEUX_JEUX }, { jeu: 'jeu-deux', base: 0, total: 0, non_affiches: 0, joueurs: [] });

  const html = await rendre(langue, { jeu: 'jeu-deux' });

  expect(html).toContain(phrase);
  expect(html).not.toMatch(/c-participant-list|c-pagination/);
});

test('la page 2 d’un second jeu : les liens gardent le jeu', async () => {
  servir({ jeux: DEUX_JEUX }, { jeu: 'jeu-deux', base: 112, total: 112, page: 2, non_affiches: 0 });

  const html = await rendre('fr', { jeu: 'jeu-deux', page: '2' });

  expect(html).toContain('49–96 sur 112 participants');
  expect(liens(html)).toEqual(
    expect.arrayContaining([
      '/tournois/coupe-fictive/participants?jeu=jeu-deux',
      '/tournois/coupe-fictive/participants?jeu=jeu-deux&page=3',
    ]),
  );
});

test('page 999 ramenée par l’API à 3 : la pagination et la canonique suivent', async () => {
  servir({}, { total: 109, page: 3 });

  const html = await rendre('en', { page: '999' });
  const meta = await generateMetadata(proprietes('en', { page: '999' }));

  expect(html).toContain('97–109 of 109 participants');
  expect(meta.alternates?.canonical).toBe('https://fbse.bj/en/tournois/coupe-fictive/participants?page=3');
});

test.each(['fr', 'en'])(
  'panne des participants : en-tête et onglets, « Réessayer », rien à indexer (%s)',
  async (l) => {
    api.participants.statut = 500;
    const prefixe = l === 'en' ? '/en' : '';

    const html = await rendre(l, { page: '2' });

    expect(html).toContain('c-tournament-header');
    expect(html).toContain('c-tabs');
    expect(html).toContain('<meta name="robots" content="noindex"/>');
    expect(html).toContain('c-error-state');
    expect(html).toContain(`href="${prefixe}/tournois/coupe-fictive/participants?page=2"`);
    expect(html).not.toContain('c-participant-list');
    expect(await generateMetadata(proprietes(l))).toEqual({ title: expect.stringContaining('Coupe fictive') });
  },
);

test('panne de la fiche : la page indisponible, sans demander les participants', async () => {
  api.fiche.statut = 500;

  const html = await rendre();

  expect(html).toContain('p-tournoi--panne');
  expect(html).toContain('href="/tournois/coupe-fictive/participants"');
  expect(api.demandes).toHaveLength(1);
  expect(await generateMetadata(proprietes())).toEqual({ title: 'Page du tournoi indisponible' });
});

test.each(['fr', 'en'])('aucun script ld+json (%s)', async (langue) => {
  expect(await rendre(langue)).not.toContain('ld+json');
});

test.each([
  [
    'fr',
    'Participants — Coupe fictive — Tournois',
    'Les participants du tournoi Coupe fictive.',
    '/tournois/coupe-fictive/participants',
  ],
  [
    'en',
    'Participants — Coupe fictive — Tournaments',
    'Participants of the Coupe fictive tournament.',
    '/en/tournois/coupe-fictive/participants',
  ],
])('métadonnées en %s : aucun pseudo', async (langue, titre, description, adresse) => {
  const meta = await generateMetadata(proprietes(langue));

  expect(meta.title).toBe(titre);
  expect(meta.description).toBe(description);
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${adresse}`);
  expect(meta.robots).toBeUndefined();
  expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: 'https://images.test/coupe.jpg' })]);
  expect(JSON.stringify(meta)).not.toContain('Joueur_Un');
});

test.each([
  [{ jeu: 'jeu-un' }, 'jeu-un', ''],
  [{ jeu: 'jeu-deux' }, 'jeu-deux', '?jeu=jeu-deux'],
])('la canonique ne nomme pas le premier jeu (%j)', async (recherche, jeu, requete) => {
  servir({ jeux: DEUX_JEUX, image: null }, { jeu });

  const meta = await generateMetadata(proprietes('fr', recherche));

  expect(meta.alternates?.canonical).toBe(`https://fbse.bj/tournois/coupe-fictive/participants${requete}`);
});

test.each([404, 500])('lien court en échec (%i) : la liste, sans « Partager »', async (statut) => {
  api.lien = statut;

  const html = await rendre();

  expect(html).toContain('c-participant-list');
  expect(html).not.toContain('c-share');
});

test.each([
  ['fr', ''],
  ['en', '/en'],
])('panne de la fiche (%s) : « Réessayer » garde le jeu et la page', async (langue, prefixe) => {
  api.fiche.statut = 500;

  const html = await rendre(langue, { jeu: 'jeu-deux', page: '2' });

  expect(liens(html)).toEqual([`${prefixe}/tournois/coupe-fictive/participants?jeu=jeu-deux&page=2`]);
});

test('panne de la fiche : des paramètres hostiles restent encodés dans l’adresse', async () => {
  api.fiche.statut = 500;

  const html = await rendre('fr', { jeu: '"><script>alert(1)</script>', '//evil.test': ['a&b', '#c'] });

  expect(html).not.toContain('<script');
  expect(liens(html)).toEqual([
    '/tournois/coupe-fictive/participants?jeu=%22%3E%3Cscript%3Ealert%281%29%3C%2Fscript%3E&%2F%2Fevil.test=a%26b&%2F%2Fevil.test=%23c',
  ]);
});

test('fiche introuvable avec des critères : toujours 404', async () => {
  api.fiche.statut = 404;

  await expect(rendre('fr', { jeu: 'jeu-deux', page: '2' })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
