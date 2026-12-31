import { expect, test, vi } from 'vitest';
import bracketEn from '@/i18n/dictionnaires/bracket.en';
import bracketFr from '@/i18n/dictionnaires/bracket.fr';
import type { Camp, PlaceFinale } from './resultats';
import { libellePlace, nomCamp, placesPodium } from './resultats-places';

const connu = {
  slug: 'kpakpato',
  nom: 'Kpakpato',
  nom_civil: 'Nom Civil',
  tag: '',
  image: null,
  tete: null,
  departement: null,
  team: null,
};
const joueur: Camp = { genre: 'joueur', ...connu };
const team: Camp = { genre: 'team', ...connu, slug: 'lions', nom: 'Atlantique Lions' };

test.each([
  [1, 1, '1er', '1re place'],
  [2, 2, '2e', '2e place'],
  [3, 4, '3e\u20134e', '3e à 4e place, partagée'],
  [1, 2, '1er\u20132e', '1re à 2e place, partagée'],
  [129, 192, '129e\u2013192e', '129e à 192e place, partagée'],
])('en français, la place (%i, %i) s’écrit « %s » et se lit « %s »', (de, a, court, long) => {
  expect(libellePlace(de, a, 'fr')).toEqual({ court, long });
});

test.each([
  [1, '1st'],
  [2, '2nd'],
  [3, '3rd'],
  [4, '4th'],
  [11, '11th'],
  [12, '12th'],
  [13, '13th'],
  [21, '21st'],
  [22, '22nd'],
])('en anglais, la place %i s’écrit « %s »', (rang, court) => {
  expect(libellePlace(rang, rang, 'en')).toEqual({ court, long: `${court} place` });
});

test('en anglais, une place partagée', () => {
  expect(libellePlace(3, 4, 'en')).toEqual({ court: '3rd\u20134th', long: '3rd to 4th place, shared' });
});

test('le nom d’un joueur ou d’une team', () => {
  expect(nomCamp(joueur, 'fr')).toBe('Kpakpato');
  expect(nomCamp(team, 'en')).toBe('Atlantique Lions');
});

test('un camp non affichable s’écrit comme dans le bracket', () => {
  expect(nomCamp({ genre: 'masque' }, 'fr')).toBe('Joueur non affiché');
  expect(nomCamp({ genre: 'masque' }, 'en')).toBe('Player not shown');
  expect(nomCamp({ genre: 'masque' }, 'fr')).toBe(bracketFr.camp.masque);
  expect(nomCamp({ genre: 'masque' }, 'en')).toBe(bracketEn.camp.masque);
});

test('un camp non affichable ne rend jamais un nom reçu à tort', () => {
  expect(nomCamp({ genre: 'masque', nom: 'Secret' } as Camp, 'fr')).toBe('Joueur non affiché');
});

test.each<Camp>([{ genre: 'exempt' }, { genre: 'attente', issue: null, match: null }])(
  'un camp $genre n’a pas de nom',
  (camp) => {
    expect(nomCamp(camp, 'fr')).toBeNull();
  },
);

const image = {
  adresse: '/a.webp',
  largeur: 960,
  hauteur: 960,
  partage: '/a.jpg',
  declinaisons: [
    { largeur: 64, adresse: '/a-64.webp' },
    { largeur: 128, adresse: '/a-128.webp' },
  ],
};
const departement = { cle: 'littoral', nom: 'Littoral' };
const adresseCamp = (camp: Camp) => ('slug' in camp ? `/joueurs/${camp.slug}` : undefined);

test('le podium garde les places de tête, avec leur borne quand elles sont partagées', () => {
  const places: PlaceFinale[] = [
    { de: 1, a: 1, camp: { genre: 'joueur', ...connu, departement, image } },
    { de: 2, a: 2, camp: { ...team, departement } as Camp },
    { de: 3, a: 4, camp: joueur },
    { de: 5, a: 8, camp: joueur },
  ];

  expect(placesPodium(places, 'fr', adresseCamp)).toStrictEqual([
    {
      rang: 1,
      nom: 'Kpakpato',
      href: '/joueurs/kpakpato',
      detail: 'Littoral',
      image: { src: '/a.webp', srcSet: '/a-64.webp 64w, /a-128.webp 128w', sizes: '64px' },
    },
    { rang: 2, nom: 'Atlantique Lions', href: '/joueurs/lions', detail: 'Littoral', image: undefined },
    { rang: 3, a: 4, nom: 'Kpakpato', href: '/joueurs/kpakpato', detail: undefined, image: undefined },
  ]);
});

test('une image sans déclinaison n’a pas de srcSet', () => {
  const camp: Camp = { genre: 'joueur', ...connu, image: { ...image, declinaisons: [] } };

  expect(placesPodium([{ de: 1, a: 1, camp }], 'fr', () => undefined)[0]).toMatchObject({
    href: undefined,
    image: { src: '/a.webp', srcSet: undefined, sizes: '64px' },
  });
});

test('d’un camp masqué, rien ne passe, et son adresse n’est jamais demandée', () => {
  const adresse = vi.fn(adresseCamp);
  const camp = { genre: 'masque', ...connu, departement, image } as Camp;

  const places = placesPodium(
    [
      { de: 1, a: 2, camp },
      { de: 3, a: 3, camp },
    ],
    'fr',
    adresse,
  );

  expect(places).toStrictEqual([
    { rang: 1, a: 2, masque: true },
    { rang: 3, masque: true },
  ]);
  expect(adresse).not.toHaveBeenCalled();
});

test('les camps exemptés ou en attente sont écartés du podium', () => {
  const places: PlaceFinale[] = [
    { de: 1, a: 1, camp: { genre: 'exempt' } },
    { de: 2, a: 2, camp: { genre: 'attente', issue: null, match: null } },
  ];

  expect(placesPodium(places, 'fr', adresseCamp)).toEqual([]);
});

test('le podium garde la 3e place, pas la 4e, seule en double élimination', () => {
  const places: PlaceFinale[] = [
    { de: 3, a: 3, camp: joueur },
    { de: 4, a: 4, camp: team },
  ];

  expect(placesPodium(places, 'fr', () => undefined).map(({ rang }) => rang)).toEqual([3]);
});
