// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import type { TournoiJoue } from '@/api/tournois-joues';
import type { Langue } from '@/i18n/langues';
import { PlayedTournaments } from './PlayedTournaments';

const JEU = { slug: 'jeu-a', nom: 'Jeu A', code: 'JA' };
const TEAM = { slug: 'ctn', nom: 'Cotonou Titans', tag: 'CTN' };
const tournoi = (partiel: Partial<TournoiJoue> = {}): TournoiJoue => ({
  slug: 'coupe',
  nom: 'Coupe fictive',
  langue: 'fr',
  debut: '2026-11-14',
  fin: '2026-11-14',
  statut: 'termine',
  jeux: [JEU],
  team: null,
  ...partiel,
});

type Proprietes = Parameters<typeof PlayedTournaments>[0];

const rendre = (changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <PlayedTournaments tournois={[tournoi()]} langue="fr" adresse={(slug) => `/t/${slug}`} {...changements} />,
  );
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const textes = (html: string, selecteur: string) =>
  [...lire(html).querySelectorAll(selecteur)].map((e) => e.textContent);

afterEach(() => {
  vi.unstubAllEnvs();
});

test('liste vide : rien', () => {
  expect(rendre({ tournois: [] })).toBe('');
});

test('l’ordre reçu est gardé, sans aucun titre', () => {
  const html = rendre({ tournois: [tournoi({ slug: 'b', nom: 'Zèbre' }), tournoi({ slug: 'a', nom: 'Aigle' })] });

  expect(textes(html, 'ul.c-played-tournaments > li .c-played-tournaments__nom')).toEqual(['Zèbre', 'Aigle']);
  expect(lire(html).querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
});

test('un jour : un seul <time> ; plusieurs : deux', () => {
  expect(textes(rendre(), 'time')).toEqual(['sam. 14 nov. 2026']);
  const html = rendre({ tournois: [tournoi({ fin: '2026-11-15' })] });

  expect(textes(html, 'time')).toEqual(['sam. 14 nov. 2026', 'dim. 15 nov. 2026']);
  expect([...lire(html).querySelectorAll('time')].map((e) => e.getAttribute('datetime'))).toEqual([
    '2026-11-14',
    '2026-11-15',
  ]);
  expect(textes(html, '.c-played-tournaments__date')).toEqual(['sam. 14 nov. 2026 – dim. 15 nov. 2026']);
});

test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('le jour écrit ne dépend pas du fuseau (%s)', (fuseau) => {
  vi.stubEnv('TZ', fuseau);

  expect(textes(rendre(), 'time')).toEqual(['sam. 14 nov. 2026']);
});

test.each([
  ['fr', 'en-cours', 'En cours'],
  ['fr', 'termine', 'Terminé'],
  ['en', 'en-cours', 'In progress'],
  ['en', 'termine', 'Finished'],
] as const)('en %s, le statut %s en toutes lettres', (langue: Langue, statut, texte) => {
  expect(textes(rendre({ langue, tournois: [tournoi({ statut })] }), '.c-status')).toEqual([texte]);
});

test('plusieurs jeux sont joints ; sans jeu, aucune ligne', () => {
  const deux = [JEU, { slug: 'jeu-b', nom: 'Jeu B', code: 'JB' }];

  expect(textes(rendre({ tournois: [tournoi({ jeux: deux })] }), '.c-played-tournaments__jeux')).toEqual([
    'Jeu A · Jeu B',
  ]);
  expect(rendre({ tournois: [tournoi({ jeux: [] })] })).not.toContain('c-played-tournaments__jeux');
});

test('adresse rendant undefined : aucun lien ; sinon un lien sur le nom', () => {
  expect(rendre({ adresse: () => undefined })).not.toContain('<a');
  expect(textes(rendre({ adresse: () => undefined }), '.c-played-tournaments__nom')).toEqual(['Coupe fictive']);
  const liens = lire(rendre()).querySelectorAll('a');

  expect([...liens].map((a) => [a.getAttribute('href'), a.textContent])).toEqual([['/t/coupe', 'Coupe fictive']]);
});

test.each([
  ['fr', 'Avec [CTN] Cotonou Titans'],
  ['en', 'With [CTN] Cotonou Titans'],
] as const)('en %s, la team qui alignait est nommée', (langue, texte) => {
  const tournois = [tournoi({ team: TEAM })];

  expect(textes(rendre({ langue, tournois }), '.c-played-tournaments__team')).toEqual([texte]);
});

test('le lien de la team : seulement si « adresseTeam » rend une adresse, et jamais imbriqué', () => {
  const tournois = [tournoi({ team: TEAM })];
  const avec = rendre({ tournois, adresseTeam: (slug) => `/e/${slug}` });

  expect([...lire(avec).querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/t/coupe', '/e/ctn']);
  expect(lire(avec).querySelectorAll('a a')).toHaveLength(0);
  for (const adresseTeam of [undefined, () => undefined]) {
    const html = rendre({ tournois, adresseTeam });

    expect(lire(html).querySelectorAll('a')).toHaveLength(1);
    expect(textes(html, '.c-played-tournaments__team')).toEqual(['Avec [CTN] Cotonou Titans']);
  }
});

test('team absente : aucune ligne', () => {
  expect(rendre()).not.toContain('c-played-tournaments__team');
});

test('un nom resté en français est marqué sur la page anglaise, et là seulement', () => {
  const nom = '.c-played-tournaments__nom';

  expect(
    lire(rendre({ langue: 'en' }))
      .querySelector(nom)!
      .getAttribute('lang'),
  ).toBe('fr');
  expect(lire(rendre()).querySelector(nom)!.hasAttribute('lang')).toBe(false);
  const traduit = rendre({ langue: 'en', tournois: [tournoi({ langue: 'en' })] });

  expect(lire(traduit).querySelector(nom)!.hasAttribute('lang')).toBe(false);
});
