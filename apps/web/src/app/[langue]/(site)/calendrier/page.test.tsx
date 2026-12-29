import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Calendrier, TournoiCalendrier } from '@/api/calendrier';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageCalendrier, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

const tournoi = (slug: string, autres: Partial<TournoiCalendrier> = {}): TournoiCalendrier => ({
  slug,
  nom: `Tournoi ${slug}`,
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
  format: null,
  en_ligne: true,
  lieu: 'En ligne',
  ...autres,
});

/** Les semaines entières qui couvrent le mois, avec les tournois des jours cités. */
const semaines = (mois: string, occupes: Record<string, string[]>) => {
  const [annee, rang] = mois.split('-').map(Number) as [number, number];
  const premier = new Date(Date.UTC(annee, rang - 1, 1));
  const debut = 1 - ((premier.getUTCDay() + 6) % 7);
  const longueur = new Date(Date.UTC(annee, rang, 0)).getUTCDate();
  const nombre = Math.ceil((longueur - debut + 1) / 7) * 7;
  return Array.from({ length: nombre }, (_, i) => {
    const jour = new Date(Date.UTC(annee, rang - 1, debut + i)).toISOString().slice(0, 10);
    return { jour, tournois: occupes[jour] ?? [] };
  });
};

const OCTOBRE = {
  '2026-09-28': ['voisin'],
  '2026-10-03': ['passe'],
  '2026-10-10': ['etape'],
  '2026-10-16': ['ligue'],
  '2026-10-17': ['ligue'],
  '2026-10-18': ['ligue'],
};

const calendrier = (autres: Partial<Calendrier> = {}, occupes: Record<string, string[]> = OCTOBRE): Calendrier => {
  const mois = autres.mois ?? '2026-10';
  const slugs = [...new Set(Object.values(occupes).flat())];
  return {
    mois,
    precedent: '2026-09',
    suivant: '2026-11',
    aujourdhui: '2026-10-06',
    jours: semaines(mois, occupes),
    tournois: Object.fromEntries(slugs.map((slug) => [slug, tournoi(slug)])),
    filtres: {
      jeux: [{ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }],
      departements: [{ cle: 'littoral', nom: 'Littoral' }],
    },
    ...autres,
  };
};

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const servir = (autres: Partial<Calendrier> = {}, occupes?: Record<string, string[]>) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(calendrier(autres, occupes)));
};
const panne = () => {
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

const REGISTRE = (['calendrier', 'tournois', 'contact'] as const).map((cle) => [cle, PAGES[cle].disponible] as const);

beforeEach(async () => {
  demandes = [];
  servir();
  PAGES.calendrier.disponible = false;
  PAGES.tournois.disponible = false;
  PAGES.contact.disponible = true;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  for (const [cle, disponible] of REGISTRE) PAGES[cle].disponible = disponible;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (parametres: Parametres = {}, langue = 'fr') => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (parametres: Parametres = {}, langue = 'fr') =>
  renderToStaticMarkup(await PageCalendrier(proprietes(parametres, langue))).replaceAll('&amp;', '&');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const texte = (html: string) => html.replace(/<[^>]+>/g, '');
const titreMois = (html: string) => /<h2 class="p-calendrier__titre-mois">(.*?)<\/h2>/.exec(html)?.[1];
const jourAffiche = (html: string) => /<h2 class="c-calendar-day__jour">(.*?)<\/h2>/.exec(html)?.[1];
const statut = (html: string) => /<p class="u-sr-only" role="status">(.*?)<\/p>/.exec(html)?.[1];
const nav = (html: string) => /<nav class="p-calendrier__mois"[^>]*>(.*?)<\/nav>/.exec(html)?.[1] ?? '';
const boutons = (html: string) =>
  [...nav(html).matchAll(/<a [^>]*>/g)].map(([balise]) => ({
    nom: /aria-label="([^"]*)"/.exec(balise)?.[1],
    href: / href="([^"]*)"/.exec(balise)?.[1],
    inactif: balise.includes('aria-disabled="true"'),
  }));
const agenda = (html: string) =>
  /<div class="p-calendrier__agenda">(.*?)<\/div><p class="p-calendrier__liens/.exec(html)?.[1];
const action = (html: string) => {
  const trouvee = /<a href="([^"]*)"[^>]*>([^<]*)<\/a>/.exec(agenda(html) ?? '');
  return trouvee && [trouvee[2], trouvee[1]];
};
const joursAgenda = (html: string) =>
  [...html.matchAll(/<h2 class="c-agenda__jour"><span>(.*?)<\/span>/g)].map(([, jour]) => jour);
const demandees = () => Object.fromEntries(new URL(demandes[0]!, 'http://api').searchParams);

test.each([
  [{}, {}],
  [{ jour: '10' }, {}],
  [
    { mois: '2026-11', jour: '2', jeu: 'tekken-8', departement: 'littoral' },
    { mois: '2026-11', jeu: 'tekken-8', departement: 'littoral' },
  ],
  [{ mois: 'abc', jour: '99', jeu: '..' }, {}],
] as const)('avec %j, demande %j, sans le jour', async (parametres, attendu) => {
  await rendre(parametres);

  expect(demandes).toHaveLength(1);
  expect(demandees()).toEqual({ ...attendu, langue: 'fr' });
});

test('une langue inconnue donne 404', async () => {
  await expect(rendre({}, 'de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', 'Accueil', '/', 'Calendrier', 'Mois', 'Octobre 2026', 'Octobre 2026, 3\u00a0tournois'],
  ['en', 'Home', '/en', 'Calendar', 'Month', 'October 2026', 'October 2026, 3\u00a0tournaments'],
])('en %s : fil, un h1, le mois et son annonce', async (langue, accueil, racine, titre, mois, entier, annonce) => {
  const html = await rendre({}, langue);

  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain(`<h1 class="p-calendrier__titre">${titre}</h1>`);
  expect(html).toContain('<main class="p-calendrier">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<span class="c-breadcrumb__texte" aria-current="page">${titre}</span>`);
  expect(html).toContain(`<nav class="p-calendrier__mois" aria-label="${mois}">`);
  expect(titreMois(html)).toBe(entier);
  expect(statut(html)).toBe(annonce);
});

test('décembre mène à janvier de l’année suivante', async () => {
  servir({ mois: '2026-12', precedent: '2026-11', suivant: '2027-01', aujourdhui: '2026-12-28' }, {});

  expect(boutons(await rendre())[1]!.href).toBe('/calendrier?mois=2027-01');
  servir({ mois: '2027-01', aujourdhui: '2026-12-28' }, {});
  expect(titreMois(await rendre({ mois: '2027-01' }))).toBe('Janvier 2027');
});

test.each([
  [{}, {}, 'Mardi 6 octobre'],
  [{ jour: '10' }, {}, 'Samedi 10 octobre'],
  [{ mois: '2026-10', jour: '16' }, {}, 'Vendredi 16 octobre'],
  [{ mois: '2026-10' }, { aujourdhui: '2026-09-28' }, 'Samedi 3 octobre'],
] as const)('avec %j, le panneau montre le bon jour', async (parametres, autres, attendu) => {
  servir(autres);

  expect(jourAffiche(await rendre(parametres))).toBe(attendu);
});

test('les liens précédent, suivant et « Aujourd’hui »', async () => {
  expect(boutons(await rendre())).toEqual([
    { nom: 'Mois précédent', href: '/calendrier?mois=2026-09', inactif: false },
    { nom: 'Mois suivant', href: '/calendrier?mois=2026-11', inactif: false },
    { nom: undefined, href: '/calendrier', inactif: false },
  ]);
});

test('ils gardent les filtres, jamais le jour', async () => {
  const html = await rendre({ jour: '10', jeu: 'tekken-8', departement: 'en-ligne' }, 'en');
  const filtres = 'jeu=tekken-8&departement=en-ligne';

  expect(boutons(html).map(({ href }) => href)).toEqual([
    `/en/calendrier?mois=2026-09&${filtres}`,
    `/en/calendrier?mois=2026-11&${filtres}`,
    `/en/calendrier?${filtres}`,
  ]);
  expect(liens(html)).toContain(`/en/calendrier?mois=2026-10&jour=16&${filtres}`);
});

test('aux bornes, le bouton reste annoncé sans adresse', async () => {
  servir({ precedent: null, suivant: null });

  const html = await rendre();

  expect(boutons(html).slice(0, 2)).toEqual([
    { nom: 'Mois précédent', href: undefined, inactif: true },
    { nom: 'Mois suivant', href: undefined, inactif: true },
  ]);
});

test('l’agenda du mois en cours ne montre aucun jour passé, celui d’un autre mois commence au 1er', async () => {
  expect(joursAgenda(await rendre())).toEqual([
    'Samedi 10 octobre',
    'Vendredi 16 octobre',
    'Samedi 17 octobre',
    'Dimanche 18 octobre',
  ]);
  servir({ aujourdhui: '2026-09-15' });
  expect(joursAgenda(await rendre({ mois: '2026-10' }))[0]).toBe('Samedi 3 octobre');
});

describe('états vides', () => {
  const grilleEtPanneau = (html: string) => {
    expect(html).toContain('<table class="c-calendar">');
    expect(html).toContain('c-calendar-day');
  };

  test.each([
    ['fr', 'Aucun tournoi ce mois-ci', 'Mois suivant', '/calendrier?mois=2026-11'],
    ['en', 'No tournament this month', 'Next month', '/en/calendrier?mois=2026-11'],
  ])('mois vide en %s', async (langue, titre, libelle, href) => {
    servir({}, { '2026-09-28': ['voisin'] });

    const html = await rendre({}, langue);

    expect(agenda(html)).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
    expect(action(html)).toEqual([libelle, href]);
    expect(html).not.toContain('c-agenda');
    grilleEtPanneau(html);
  });

  test('sans mois suivant, aucune action', async () => {
    servir({ suivant: null }, {});

    const html = await rendre();

    expect(agenda(html)).toContain('c-empty-state');
    expect(agenda(html)).not.toContain('<a ');
  });

  test('plus de tournoi d’ici la fin du mois', async () => {
    servir({ aujourdhui: '2026-10-20' });

    const html = await rendre();

    expect(agenda(html)).toContain('<h2 class="c-empty-state__titre">Plus de tournoi ce mois-ci</h2>');
    expect(action(html)).toEqual(['Mois suivant', '/calendrier?mois=2026-11']);
    grilleEtPanneau(html);
  });

  test.each([
    ['fr', 'Plus de tournoi ce mois-ci', 'Les tournois de ce mois sont passés.', 'Mois suivant', '/calendrier'],
    ['en', 'No more tournaments this month', 'This month’s tournaments are over.', 'Next month', '/en/calendrier'],
  ])('filtre et tournois passés, en %s', async (langue, titre, explication, libelle, chemin) => {
    servir({ aujourdhui: '2026-10-20' });

    const html = await rendre({ jeu: 'tekken-8', departement: 'littoral' }, langue);

    expect(agenda(html)).toContain(`<h2 class="c-empty-state__titre">${titre}</h2>`);
    expect(agenda(html)).toContain(explication);
    expect(action(html)).toEqual([libelle, `${chemin}?mois=2026-11&jeu=tekken-8&departement=littoral`]);
    grilleEtPanneau(html);
  });

  test('filtre, tournois passés et aucun mois suivant : aucune action', async () => {
    servir({ aujourdhui: '2026-10-20', suivant: null });

    const html = await rendre({ jeu: 'tekken-8' });

    expect(agenda(html)).toContain('Plus de tournoi ce mois-ci');
    expect(agenda(html)).not.toContain('<a ');
  });

  test.each([
    [{ jeu: 'tekken-8' }, '/calendrier'],
    [{ mois: '2026-10', departement: 'littoral' }, '/calendrier'],
  ] as const)('avec %j, effacer les filtres garde le mois', async (parametres, href) => {
    servir({}, {});

    const html = await rendre(parametres);

    expect(agenda(html)).toContain('<h2 class="c-empty-state__titre">Aucun tournoi avec ces filtres</h2>');
    expect(action(html)).toEqual(['Effacer les filtres', href]);
    grilleEtPanneau(html);
  });

  test('effacer les filtres d’un autre mois que le mois en cours', async () => {
    servir({ mois: '2026-11' }, {});

    const html = await rendre({ mois: '2026-11', jeu: 'tekken-8' });

    expect(action(html)).toEqual(['Effacer les filtres', '/calendrier?mois=2026-11']);
  });
});

test.each([
  ['fr', '/tournois/etape'],
  ['en', '/en/tournois/etape'],
])('en %s, les tournois ne sont liés qu’une fois leur page ouverte', async (langue, fiche) => {
  expect(liens(await rendre({ jour: '10' }, langue)).filter((href) => href.includes('tournois'))).toEqual([]);
  PAGES.tournois.disponible = true;
  expect(liens(await rendre({ jour: '10' }, langue))).toContain(fiche);
});

test.each([
  ['fr', '/contact?objet=tournoi', 'Organiser un tournoi'],
  ['en', '/en/contact?objet=tournoi', 'Organise a tournament'],
])('en %s, « Organiser un tournoi » mène au contact, s’il est ouvert', async (langue, adresse, libelle) => {
  const html = await rendre({ jour: '10' }, langue);

  expect(html).toContain(`<p class="p-calendrier__liens"><a href="${adresse}">${libelle}</a></p>`);
  PAGES.contact.disponible = false;
  // Jour vide compris : le panneau non plus n'y mène pas
  const ferme = await rendre({}, langue);
  expect(liens(ferme).filter((href) => href.includes('contact'))).toEqual([]);
});

test('le panneau d’un jour vide porte déjà ce lien : celui de la page se retire à partir de 1024 px', async () => {
  expect(await rendre()).toContain('<p class="p-calendrier__liens p-calendrier__liens--etroit">');
});

test('rien sur les inscriptions', async () => {
  expect(texte(await rendre())).not.toMatch(/Inscriptions ouvertes|S’inscrire|S'inscrire/);
});

test.each([
  ['fr', '/calendrier', 'Calendrier indisponible'],
  ['en', '/en/calendrier', 'Calendar unavailable'],
])('panne en %s : un titre, « Réessayer » garde l’adresse, rien à indexer', async (langue, chemin, titre) => {
  panne();

  const html = await rendre({ mois: '2026-11', jour: '3', jeu: 'tekken-8', departement: 'littoral' }, langue);

  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain('c-error-state');
  expect(html).toContain(titre);
  expect(html).toContain(`href="${chemin}?mois=2026-11&jour=3&jeu=tekken-8&departement=littoral"`);
  expect(html).not.toContain('p-calendrier__mois');
  expect(html).not.toContain('<form');
  expect(statut(html)).toBe('');
});

test('la page ne lit pas l’horloge', async () => {
  const avant = await rendre();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime('2030-01-01T12:00:00Z');

  expect(await rendre()).toBe(avant);
});

describe('filtres', () => {
  const liste = (html: string, nom: string) =>
    new RegExp(`<select [^>]*name="${nom}"[^>]*>(.*?)</select>`).exec(html)?.[1] ?? '';
  const choix = (html: string, nom: string) =>
    [...liste(html, nom).matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(([, v, l]) => [v, l]);
  const choisie = (html: string, nom: string) => /<option value="([^"]*)" selected="">/.exec(liste(html, nom))?.[1];
  const cache = (html: string) => /<input type="hidden" name="mois" value="([^"]*)"\/>/.exec(html)?.[1];

  test.each([
    ['fr', '/calendrier', 'Tous les jeux', 'Tous les départements', 'En ligne', 'Appliquer'],
    ['en', '/en/calendrier', 'All games', 'All departments', 'Online', 'Apply'],
  ])('en %s : un envoi ordinaire, les choix servis et « En ligne »', async (langue, cible, jeux, dep, ligne, ok) => {
    const html = await rendre({}, langue);

    expect(html).toMatch(new RegExp(`<form [^>]*action="${cible}" method="get"`));
    expect(choix(html, 'jeu')).toEqual([
      ['', jeux],
      ['tekken-8', 'Tekken 8'],
    ]);
    expect(choix(html, 'departement')).toEqual([
      ['', dep],
      ['littoral', 'Littoral'],
      ['en-ligne', ligne],
    ]);
    expect(html).toMatch(new RegExp(`<button type="submit"[^>]*>${ok}</button>`));
  });

  test('les valeurs appliquées sont choisies', async () => {
    const html = await rendre({ jeu: 'tekken-8', departement: 'en-ligne' });

    expect([choisie(html, 'jeu'), choisie(html, 'departement')]).toEqual(['tekken-8', 'en-ligne']);
  });

  test('le mois n’est porté que s’il n’est pas le mois en cours ; jamais le jour', async () => {
    const courant = await rendre({ mois: '2026-10', jour: '10' });

    expect(cache(courant)).toBeUndefined();
    expect(courant).not.toContain('name="jour"');
    servir({ mois: '2026-11' });
    expect(cache(await rendre({ mois: '2026-11' }))).toBe('2026-11');
  });

  test('une valeur inconnue : « Tous » choisi, aucun lien ne la reprend', async () => {
    const parametres = { jeu: 'zz', departement: '..' };

    const html = await rendre(parametres);

    expect([choisie(html, 'jeu'), choisie(html, 'departement')]).toEqual(['', '']);
    expect(liens(html).filter((href) => href.includes('zz') || href.includes('..'))).toEqual([]);
    expect((await generateMetadata(proprietes(parametres))).robots).toBeUndefined();
  });
});

describe('métadonnées', () => {
  const lues = async (parametres: Parametres, langue = 'fr') => {
    const meta = await generateMetadata(proprietes(parametres, langue));
    return { titre: meta.title, canonique: meta.alternates?.canonical, robots: meta.robots };
  };
  const HORS_INDEX = { index: false, follow: false };

  test.each([
    ['fr', 'https://fbse.bj/calendrier', 'Calendrier', 'Les tournois d’esport au Bénin, mois par mois.'],
    ['en', 'https://fbse.bj/en/calendrier', 'Calendar', 'Esports tournaments in Benin, month by month.'],
  ])('page nue en %s : rien n’est demandé', async (langue, canonique, titre, description) => {
    const meta = await generateMetadata(proprietes({}, langue));

    expect(demandes).toEqual([]);
    expect(meta.title).toBe(titre);
    expect(meta.description).toBe(description);
    expect(meta.alternates).toEqual({
      canonical: canonique,
      languages: {
        fr: 'https://fbse.bj/calendrier',
        en: 'https://fbse.bj/en/calendrier',
        'x-default': 'https://fbse.bj/calendrier',
      },
    });
    expect(meta.robots).toBeUndefined();
  });

  test.each([{ jour: '10' }, { mois: 'abc' }, { jeu: '..' }])(
    'avec %j : la page nue, sans demande',
    async (parametres) => {
      expect(await lues(parametres)).toEqual({
        titre: 'Calendrier',
        canonique: 'https://fbse.bj/calendrier',
        robots: undefined,
      });
      expect(demandes).toEqual([]);
    },
  );

  test('le mois en cours demandé : canonique sans mois, sans jour', async () => {
    expect(await lues({ mois: '2026-10', jour: '10' })).toEqual({
      titre: 'Calendrier',
      canonique: 'https://fbse.bj/calendrier',
      robots: undefined,
    });
  });

  test.each([
    ['fr', 'Calendrier — Novembre 2026', 'https://fbse.bj/calendrier?mois=2026-11'],
    ['en', 'Calendar — November 2026', 'https://fbse.bj/en/calendrier?mois=2026-11'],
  ])('un autre mois rempli en %s : indexé, à son adresse', async (langue, titre, canonique) => {
    servir({ mois: '2026-11' }, { '2026-11-07': ['coupe'] });

    expect(await lues({ mois: '2026-11', jour: '7' }, langue)).toEqual({ titre, canonique, robots: undefined });
  });

  test('un mois vide n’est pas indexé', async () => {
    servir({ mois: '2030-01' }, { '2029-12-31': ['voisin'] });

    expect(await lues({ mois: '2030-01' })).toEqual({
      titre: 'Calendrier — Janvier 2030',
      canonique: 'https://fbse.bj/calendrier?mois=2030-01',
      robots: HORS_INDEX,
    });
  });

  test('le mois en cours vide reste indexé', async () => {
    servir({}, {});

    expect((await lues({ mois: '2026-10' })).robots).toBeUndefined();
  });

  test.each([
    [{ jeu: 'tekken-8' }, {}, 'https://fbse.bj/calendrier?jeu=tekken-8'],
    [
      { mois: '2026-11', departement: 'en-ligne' },
      { mois: '2026-11' },
      'https://fbse.bj/calendrier?mois=2026-11&departement=en-ligne',
    ],
  ] as const)('filtré %j : hors index, à son adresse filtrée', async (parametres, autres, canonique) => {
    servir(autres);

    expect(await lues(parametres)).toMatchObject({ canonique, robots: HORS_INDEX });
  });

  test('en panne : le titre et l’adresse nus', async () => {
    panne();

    expect(await lues({ mois: '2026-11' })).toEqual({
      titre: 'Calendrier',
      canonique: 'https://fbse.bj/calendrier',
      robots: undefined,
    });
  });

  test('une langue inconnue donne 404', async () => {
    await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });
});

test.each([
  ['fr', '/tournois', '/calendrier'],
  ['en', '/en/tournois', '/en/calendrier'],
])('en %s, la bascule suit les filtres et garde le jeu et le département appliqués', async (langue, liste, vue) => {
  PAGES.calendrier.disponible = true;
  PAGES.tournois.disponible = true;
  const bascule = (html: string) =>
    liens(/<\/div><nav class="c-tournament-view-switch".*?<\/nav>/.exec(html)?.[0] ?? '');

  expect(bascule(await rendre({}, langue))).toEqual([liste, vue]);
  const filtree = await rendre({ jeu: 'tekken-8', departement: 'littoral', mois: '2026-10', jour: '3' }, langue);
  expect(bascule(filtree)).toEqual([liste, vue].map((a) => `${a}?jeu=tekken-8&departement=littoral`));
  expect(bascule(await rendre({ jeu: 'inconnu' }, langue))).toEqual([liste, vue]);
});
