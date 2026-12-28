// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import type { FicheTeam } from '@/api/fiche-team';
import type { Langue } from '@/i18n/langues';
import { Roster } from './Roster';

type Membre = FicheTeam['effectif'][number];
const JEU = { slug: 'jeu', nom: 'Jeu fictif', code: 'JF' };

const membre = (pseudo: string, partiel: Partial<Membre> = {}): Membre => ({
  joueur: { slug: pseudo.toLowerCase(), pseudo, nom: null, image: null },
  roles: [{ role: 'joueur', capitaine: false, jeu: JEU }],
  depuis: '2026-01',
  ...partiel,
});

const team = (partiel: Partial<FicheTeam> = {}): FicheTeam => ({
  slug: 'team',
  nom: 'Team fictive',
  tag: 'TF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [JEU],
  creation: null,
  club: null,
  membres: partiel.effectif?.length ?? 1,
  non_affiches: 0,
  effectif: [membre('Alpha')],
  passages: [],
  absents_historique: 0,
  tournois: { nombre: 0, derniers: [] },
  lien: { prefixe: 'e', code: 'tf' },
  ...partiel,
});

const rendre = (
  partiel: Partial<FicheTeam> = {},
  langue: Langue = 'fr',
  adresse: (slug: string) => string | undefined = (slug) => `/x/${slug}`,
) => renderToStaticMarkup(<Roster team={team(partiel)} langue={langue} adresse={adresse} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const textes = (html: string, selecteur: string) =>
  [...lire(html).querySelectorAll(selecteur)].map((e) => e.textContent);
const nombre = (html: string) => textes(html, '.c-roster__nombre')[0];

afterEach(() => {
  vi.unstubAllEnvs();
});

test('aucun membre : rien', () => {
  expect(rendre({ membres: 0, effectif: [] })).toBe('');
});

test.each<[number, number, Langue, string]>([
  [1, 0, 'fr', '1\u00a0membre'],
  [8, 2, 'fr', '8\u00a0membres, dont 2\u00a0non affichés'],
  [8, 2, 'en', '8\u00a0members, 2\u00a0not shown'],
  [1200, 0, 'en', '1,200\u00a0members'],
])('%s membres dont %s non affichés (%s)', (membres, non_affiches, langue, attendu) => {
  expect(nombre(rendre({ membres, non_affiches }, langue))).toBe(attendu);
});

test.each([
  [3, '3\u00a0membres, tous non affichés'],
  [1, '1\u00a0membre, non affiché'],
])('%s membres tous retenus : la phrase, aucune liste', (n, attendu) => {
  const html = rendre({ membres: n, non_affiches: n, effectif: [] });

  expect(nombre(html)).toBe(attendu);
  expect(lire(html).querySelector('ul')).toBeNull();
});

test('l’ordre reçu est conservé, sans titre', () => {
  const html = rendre({ effectif: [membre('Zoulou'), membre('Alpha')] });

  expect(textes(html, '.c-roster__pseudo')).toEqual(['Zoulou', 'Alpha']);
  expect(lire(html).querySelector('h2, h3, h4')).toBeNull();
});

test('photo décorative, ou initiales, toujours cachées des lecteurs d’écran', () => {
  const image = { adresse: '/p.webp', largeur: 100, hauteur: 100, partage: '/p.jpg', declinaisons: [] };
  const html = rendre({
    effectif: [membre('Alpha', { joueur: { slug: 'a', pseudo: 'Alpha', nom: null, image } }), membre('Nova_Test')],
  });
  const avatars = [...lire(html).querySelectorAll('.c-roster__avatar')];

  expect(avatars.map((a) => a.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
  expect(avatars[0]?.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(avatars[1]?.textContent).toBe('NT');
});

test('deux rôles : une seule carte, les deux cités dans l’ordre reçu', () => {
  const html = rendre({
    effectif: [
      membre('Alpha', {
        roles: [
          { role: 'manager', capitaine: false, jeu: null },
          { role: 'joueur', capitaine: true, jeu: JEU },
        ],
      }),
    ],
  });

  expect(lire(html).querySelectorAll('li')).toHaveLength(1);
  expect(textes(html, '.c-roster__role')).toEqual(['Manager', 'Jeu fictif · capitaine']);
});

test('manager avec jeu', () => {
  const html = rendre({ effectif: [membre('Alpha', { roles: [{ role: 'manager', capitaine: false, jeu: JEU }] })] });

  expect(textes(html, '.c-roster__role')).toEqual(['Manager · Jeu fictif']);
});

test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('ancienneté, sans glissement de mois (%s)', (fuseau) => {
  vi.stubEnv('TZ', fuseau);
  for (const [langue, phrase] of [
    ['fr', 'Depuis janv. 2026'],
    ['en', 'Since Jan 2026'],
  ] as const) {
    const html = rendre({}, langue);

    expect(textes(html, '.c-roster__depuis')).toEqual([phrase]);
    expect(lire(html).querySelector('.c-roster__depuis time')?.getAttribute('dateTime')).toBe('2026-01');
  }
});

test('lien à l’adresse reçue ; sans adresse, aucun lien', () => {
  expect(
    lire(rendre({}, 'fr', () => '/en/deja'))
      .querySelector('a')
      ?.getAttribute('href'),
  ).toBe('/en/deja');
  const sans = lire(rendre({}, 'fr', () => undefined));

  expect(sans.querySelector('a')).toBeNull();
  expect(sans.querySelector('.c-roster__pseudo')?.textContent).toBe('Alpha');
});

const nomme = (adresse?: () => string | undefined) =>
  lire(
    rendre(
      { effectif: [membre('Alpha', { joueur: { slug: 'a', pseudo: 'Alpha', nom: 'Afi Houessou', image: null } })] },
      'fr',
      adresse,
    ),
  );

test.each([
  ['avec lien', undefined],
  ['sans lien', () => undefined],
])('le nom suit le pseudo, hors du lien (%s)', (_cas, adresse) => {
  const page = nomme(adresse);
  const pseudo = page.querySelector('.c-roster__pseudo')!;

  expect(pseudo.textContent).toBe('Alpha');
  expect(pseudo.nextElementSibling?.className).toBe('c-roster__nom');
  expect(pseudo.nextElementSibling?.textContent).toBe('Afi Houessou');
  expect(page.querySelector('.c-roster__texte')?.textContent).toContain('Alpha Afi Houessou');
  expect(page.querySelector('a .c-roster__nom')).toBeNull();
});

test('sans nom, aucun élément ni espace ajoutée', () => {
  const page = lire(rendre());

  expect(page.querySelector('.c-roster__nom')).toBeNull();
  expect(page.querySelector('.c-roster__texte')?.textContent).not.toContain('Alpha ');
});
