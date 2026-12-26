// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import type { FicheJoueur } from '@/api/fiche-joueur';
import type { FicheTeam } from '@/api/fiche-team';
import type { Langue } from '@/i18n/langues';
import { HistoryTable } from './HistoryTable';

type PassageTeam = FicheTeam['passages'][number];

const passage = (pseudo: string, partiel: Partial<PassageTeam> = {}): PassageTeam => ({
  joueur: { slug: pseudo.toLowerCase(), pseudo, nom: null, image: null },
  role: 'joueur',
  capitaine: false,
  jeu: { slug: 'jeu', nom: 'Jeu fictif', code: 'JF' },
  entree: '2026-01',
  sortie: null,
  ...partiel,
});
const PASSAGE_JOUEUR: FicheJoueur['passages'][number] = {
  team: { slug: 'equipe', nom: 'Équipe fictive', tag: 'EQF' },
  role: 'manager',
  capitaine: false,
  jeu: null,
  entree: '2025-03',
  sortie: '2025-12',
};

const adresse = (slug: string) => `/x/${slug}`;
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const rendre = (
  passages: PassageTeam[],
  { langue = 'fr', absents }: { langue?: Langue; absents?: number } = {},
  versAdresse: (slug: string) => string | undefined = adresse,
) =>
  renderToStaticMarkup(
    <HistoryTable de="team" passages={passages} langue={langue} adresse={versAdresse} absents={absents} />,
  );
const rendreJoueur = (langue: Langue = 'fr') =>
  renderToStaticMarkup(<HistoryTable de="joueur" passages={[PASSAGE_JOUEUR]} langue={langue} adresse={adresse} />);
const textes = (html: string, selecteur: string) =>
  [...lire(html).querySelectorAll(selecteur)].map((e) => e.textContent);

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([undefined, 0])('ni passage ni absent (%s) : rien', (absents) => {
  expect(rendre([], { absents })).toBe('');
});

test('des absents seuls : la phrase, aucun tableau', () => {
  const page = lire(rendre([], { absents: 3 }));

  expect(page.querySelector('table')).toBeNull();
  expect(page.querySelector('.c-history-table__absents')?.textContent).toBe(
    '3\u00a0personnes ne figurent pas dans cet historique.',
  );
});

test('des passages et un absent : le tableau puis la phrase ; sans absent, pas de phrase', () => {
  expect(textes(rendre([passage('Alpha')], { absents: 1, langue: 'en' }), '.c-history-table__absents')).toEqual([
    '1\u00a0person is not listed in this history.',
  ]);
  expect(rendre([passage('Alpha')])).not.toContain('__absents');
});

test('l’ordre reçu est conservé, un départ puis un retour font deux lignes', () => {
  const passages = [
    passage('Zoulou'),
    passage('Alpha', { sortie: '2026-03' }),
    passage('Alpha', { sortie: '2026-03' }),
  ];

  expect(textes(rendre(passages), '.c-history-table__nom')).toEqual(['Zoulou', 'Alpha', 'Alpha']);
});

test.each<[Langue, string[], string]>([
  ['fr', ['Joueur', 'Rôle', 'Entrée', 'Sortie'], 'Historique des passages'],
  ['en', ['Player', 'Role', 'Joined', 'Left'], 'Player history'],
])('en-têtes et légende d’une team (%s)', (langue, colonnes, legende) => {
  const html = rendre([passage('Alpha')], { langue });

  expect(textes(html, 'thead th')).toEqual(colonnes);
  expect(textes(html, 'caption.u-sr-only')).toEqual([legende]);
});

test.each<[Langue, string[], string, string]>([
  ['fr', ['Team', 'Rôle', 'Entrée', 'Sortie'], 'Passages en team', 'Manager'],
  ['en', ['Team', 'Role', 'Joined', 'Left'], 'Team history', 'Manager'],
])('en-têtes d’un joueur : la team avec son tag (%s)', (langue, colonnes, legende, role) => {
  const html = rendreJoueur(langue);

  expect(textes(html, 'thead th')).toEqual(colonnes);
  expect(textes(html, 'caption')).toEqual([legende]);
  expect(textes(html, '.c-history-table__nom')).toEqual(['[EQF] Équipe fictive']);
  expect(textes(html, '.c-history-table__role')).toEqual([role]);
  expect(lire(html).querySelector('.c-history-table__nom a')?.getAttribute('href')).toBe('/x/equipe');
});

test('le rôle : le jeu seul sur une team, « Joueur » en plus sur un profil', () => {
  expect(textes(rendre([passage('Alpha', { capitaine: true })]), '.c-history-table__role')).toEqual([
    'Jeu fictif · capitaine',
  ]);
  const profil = renderToStaticMarkup(
    <HistoryTable
      de="joueur"
      passages={[{ ...PASSAGE_JOUEUR, role: 'joueur', jeu: { slug: 'jeu', nom: 'Jeu fictif', code: 'JF' } }]}
      langue="fr"
      adresse={adresse}
    />,
  );

  expect(textes(profil, '.c-history-table__role')).toEqual(['Joueur · Jeu fictif']);
});

test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('les mois ne glissent pas (%s)', (fuseau) => {
  vi.stubEnv('TZ', fuseau);
  for (const [langue, mois] of [
    ['fr', 'janv. 2026'],
    ['en', 'Jan 2026'],
  ] as const) {
    const date = lire(rendre([passage('Alpha')], { langue })).querySelector('.c-history-table__entree time');

    expect(date?.getAttribute('dateTime')).toBe('2026-01');
    expect(date?.textContent).toBe(mois);
  }
});

test.each<[Langue, string]>([
  ['fr', 'Actuel'],
  ['en', 'Current'],
])('sans sortie : « %s », aucune seconde date', (langue, actuel) => {
  const page = lire(rendre([passage('Alpha')], { langue }));

  expect(page.querySelector('.c-history-table__actuel')?.textContent).toBe(actuel);
  expect(page.querySelectorAll('time')).toHaveLength(1);
  expect(page.querySelector('.c-history-table__fleche')?.getAttribute('aria-hidden')).toBe('true');
});

test('avec sortie : une seconde date, pas d’« Actuel »', () => {
  const page = lire(rendre([passage('Alpha', { sortie: '2026-03' })]));

  expect(page.querySelector('.c-history-table__actuel')).toBeNull();
  expect(page.querySelector('.c-history-table__sortie time')?.getAttribute('dateTime')).toBe('2026-03');
});

test('l’adresse rendue fait le lien, telle quelle ; sans elle, aucun lien', () => {
  const lien = lire(rendre([passage('Alpha')], {}, () => '/en/deja/localisee')).querySelector('a');

  expect(lien?.getAttribute('href')).toBe('/en/deja/localisee');
  expect(lire(rendre([passage('Alpha')], {}, () => undefined)).querySelector('a')).toBeNull();
});

test('aucun contenu doublé : chaque pseudo apparaît une seule fois', () => {
  const html = rendre([passage('Alpha'), passage('Bravo')], {}, () => undefined);

  expect(html.match(/Alpha/g)).toHaveLength(1);
  expect(html.match(/Bravo/g)).toHaveLength(1);
});

test('la sémantique est explicite, pour survivre au changement d’affichage', () => {
  const page = lire(rendre([passage('Alpha')]));
  const roles = (selecteur: string) => [...page.querySelectorAll(selecteur)].map((e) => e.getAttribute('role'));

  expect(roles('table')).toEqual(['table']);
  expect(roles('thead, tbody')).toEqual(['rowgroup', 'rowgroup']);
  expect(roles('tr')).toEqual(['row', 'row']);
  expect(new Set(roles('thead th'))).toEqual(new Set(['columnheader']));
  expect(roles('tbody th')).toEqual(['rowheader']);
  expect(roles('td')).toEqual(['cell', 'cell', 'cell']);
  expect(page.querySelector('tbody th')?.getAttribute('scope')).toBe('row');
  expect(page.querySelector('thead th')?.getAttribute('scope')).toBe('col');
});

const nomme = passage('Alpha', { joueur: { slug: 'alpha', pseudo: 'Alpha', nom: 'Afi Houessou', image: null } });

test.each([
  ['avec lien', adresse, '<a href="/x/alpha">Alpha</a>'],
  ['sans lien', () => undefined, '<span>Alpha</span>'],
])('le nom du joueur suit son pseudo dans l’en-tête de ligne, hors du lien (%s)', (_cas, versAdresse, pseudo) => {
  expect(rendre([nomme], {}, versAdresse)).toContain(
    `scope="row">${pseudo} <span class="c-history-table__nom-joueur">Afi Houessou</span></th>`,
  );
});

test('sans nom, aucun élément ; deux passages du même joueur portent chacun son nom', () => {
  expect(rendre([passage('Alpha')])).not.toContain('nom-joueur');
  expect(textes(rendre([nomme, nomme]), '.c-history-table__nom-joueur')).toEqual(['Afi Houessou', 'Afi Houessou']);
});

test('sur un profil, la team garde son seul tag et nom : aucun nom de personne', () => {
  const html = rendreJoueur();

  expect(textes(html, '.c-history-table__nom')).toEqual(['[EQF] Équipe fictive']);
  expect(html).not.toContain('nom-joueur');
});
