// @vitest-environment jsdom
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Bureau } from '@/api/bureau';
import { PAGES } from '@/config/navigation';
import PageBureau, { dynamic, generateMetadata } from './page';

type Membre = Bureau['membres'][number];
type Commission = Bureau['commissions'][number];
type Ligue = Bureau['ligues'][number];

let serveur: Server;
let demandes: URL[];
let reponse: RequestListener;
const DISPONIBLE = PAGES.federation.disponible;

const membre = (autres: Partial<Membre> = {}): Membre => ({
  nom: 'Prénom Nom',
  fonction: 'Président',
  presentation: 'Chargé des ligues.',
  langue: 'fr',
  image: null,
  ...autres,
});
const commission = (autres: Partial<Commission> = {}): Commission => ({
  nom: 'Commission sportive',
  role: 'Calendrier',
  description: 'Établit le calendrier.',
  langue: 'fr',
  presidence: 'Prénom Nom',
  membres: 7,
  ...autres,
});
const ligue = (departement: string, autres: Partial<Ligue> = {}): Ligue => ({
  departement,
  etat: 'active',
  responsable: '',
  role: '',
  ...autres,
});

const DEPARTEMENTS = 'Alibori Atacora Atlantique Borgou Collines Couffo Donga Littoral Mono Ouémé Plateau Zou';
const COMPLET: Bureau = {
  mandat: { debut: 2025, fin: 2029 },
  membres: Array.from({ length: 6 }, (_, i) => membre({ nom: `Prénom Nom ${i + 1}` })),
  commissions: ['sportive', 'd’arbitrage', 'de discipline'].map((nom) => commission({ nom: `Commission ${nom}` })),
  ligues: DEPARTEMENTS.split(' ').map((departement) => ligue(departement)),
};
const VIDE: Bureau = { mandat: null, membres: [], commissions: [], ligues: [] };

const servir = (autres: Partial<Bureau> = {}) => {
  const corps: Bureau = { ...COMPLET, ...autres };
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};

beforeEach(async () => {
  demandes = [];
  servir();
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.federation.disponible = DISPONIBLE;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr') => ({ params: Promise.resolve({ langue }) });

async function rendre(langue = 'fr'): Promise<HTMLElement> {
  document.body.innerHTML = renderToStaticMarkup(await PageBureau(proprietes(langue)));
  return document.body;
}

const textes = (racine: ParentNode, selecteur: string) =>
  [...racine.querySelectorAll(selecteur)].map((e) => e.textContent);

test('demande le bureau dans la langue de la page', async () => {
  await rendre('en');

  expect(demandes.map((d) => d.pathname + d.search)).toEqual(['/api/v1/federation/bureau?langue=en']);
});

test('montre les quatre blocs dans l’ordre du document', async () => {
  const page = await rendre();

  expect(page.querySelectorAll('main')).toHaveLength(1);
  expect(page.querySelector('main')!.className).toBe('p-bureau');
  expect(textes(page, 'h1')).toEqual(['Bureau et organisation']);
  expect(textes(page, 'h2')).toEqual(['Organigramme', 'Bureau exécutif', 'Commissions', 'Ligues départementales']);
  expect(page.querySelector('h2')!.className).toBe('u-sr-only');
  expect(page.querySelectorAll('.p-bureau__membres .c-member-card')).toHaveLength(6);
  expect(textes(page, '.c-member-card__nom')[0]).toBe('Prénom Nom 1');
  expect(textes(page, '.p-bureau__commissions h3')).toEqual([
    'Commission sportive',
    'Commission d’arbitrage',
    'Commission de discipline',
  ]);
  expect(textes(page, '.p-bureau__departement')).toEqual(DEPARTEMENTS.split(' '));
  expect(page.querySelector('.c-lang-notice')).toBeNull();
  expect(page.querySelector('[lang]')).toBeNull();
});

test('l’organigramme compte les membres reçus et les ligues', async () => {
  const organigramme = (await rendre()).querySelector('.c-org-chart')!;

  expect(organigramme.textContent).toContain('6 membres élus · mandat 2025–2029');
  expect(organigramme.textContent).toContain('12 départements');
});

test('le pied d’une commission donne sa présidence et ses membres', async () => {
  const page = await rendre();

  expect(textes(page, '.p-bureau__pied')[0]).toBe('Président·e : Prénom Nom · 7 membres');
  expect(page.querySelector('.p-bureau__pied strong')!.textContent).toBe('Prénom Nom');
});

test.each([
  ['sans présidence', { presidence: '' }, '7 membres'],
  ['sans membres', { membres: 0 }, 'Président·e : Prénom Nom'],
])('commission %s : un pied partiel', async (_nom, autres, attendu) => {
  servir({ commissions: [commission(autres)] });

  expect(textes(await rendre(), '.p-bureau__pied')).toEqual([attendu]);
});

test('commission sans présidence ni membres : pas de pied', async () => {
  servir({ commissions: [commission({ presidence: '', membres: 0 })] });
  const page = await rendre();

  expect(page.querySelector('.p-bureau__commissions h3')).not.toBeNull();
  expect(page.querySelector('.p-bureau__pied')).toBeNull();
});

test('commission sans description : pas de paragraphe vide', async () => {
  servir({ commissions: [commission({ description: '' })] });

  expect((await rendre()).querySelector('.p-bureau__description')).toBeNull();
});

test.each([
  ['membres', 'Bureau exécutif'],
  ['commissions', 'Commissions'],
  ['ligues', 'Ligues départementales'],
] as const)('la section sans %s est masquée', async (cle, titre) => {
  servir({ [cle]: [] });
  const page = await rendre();

  expect(textes(page, 'h2')).not.toContain(titre);
  expect(textes(page, 'h2')).toHaveLength(3);
  expect(page.querySelector(`.p-bureau__${cle}`)).toBeNull();
});

test('tout vide : titre et assemblée seule', async () => {
  servir(VIDE);
  const page = await rendre();

  expect(textes(page, 'h1')).toEqual(['Bureau et organisation']);
  expect(textes(page, 'h2')).toEqual(['Organigramme']);
  expect(page.querySelectorAll('.c-org-chart li')).toHaveLength(1);
  expect(page.querySelector('.p-bureau__corps')).toBeNull();
});

test.each([
  [{ etat: 'active', responsable: '', role: '' }, 'Ligue active', false],
  [{ etat: 'en-creation', responsable: '', role: '' }, 'Ligue en création', true],
  [{ etat: 'active', responsable: 'P. Nom', role: 'president' }, 'P. Nom', false],
  [{ etat: 'active', responsable: 'P. Nom', role: 'correspondant' }, 'Correspondant : P. Nom', false],
  [{ etat: 'en-creation', responsable: 'P. Nom', role: 'correspondant' }, 'En création · Correspondant : P. Nom', true],
  [{ etat: 'en-creation', responsable: 'P. Nom', role: 'president' }, 'En création · P. Nom', true],
] as const)('ligues : %o donne « %s »', async (autres, attendu, enCreation) => {
  servir({ ligues: [ligue('Zou', autres)] });
  const etat = (await rendre()).querySelector('.p-bureau__etat')!;

  expect(etat.textContent).toBe(attendu);
  expect(etat.classList.contains('p-bureau__etat--en-creation')).toBe(enCreation);
});

test('sous /en, une seule mention et lang="fr" sur chaque texte non traduit', async () => {
  servir({
    membres: [membre(), membre({ nom: 'Autre Nom' })],
    commissions: [commission(), commission({ nom: 'Arbitrage', langue: 'en' })],
  });
  const page = await rendre('en');

  expect(textes(page, '.c-lang-notice')).toEqual(['Available in French only']);
  expect(textes(page, '.p-bureau__commissions [lang="fr"]')).toEqual(['Commission sportive', 'Établit le calendrier.']);
  expect(page.querySelectorAll('.p-bureau__membres [lang="fr"]')).toHaveLength(4);
});

test('une commission seule non traduite suffit à la mention', async () => {
  servir({ membres: [membre({ langue: 'en' })], commissions: [commission()] });

  expect((await rendre('en')).querySelectorAll('.c-lang-notice')).toHaveLength(1);
});

test('tout traduit : aucune mention', async () => {
  servir({ membres: [membre({ langue: 'en' })], commissions: [commission({ langue: 'en' })] });
  const page = await rendre('en');

  expect(page.querySelector('.c-lang-notice')).toBeNull();
  expect(page.querySelector('[lang]')).toBeNull();
});

test.each([
  ['fr', 'La Fédération', '/federation'],
  ['en', 'The Federation', '/en/federation'],
])('« La Fédération » ne devient un lien que si la page est disponible (%s)', async (langue, libelle, href) => {
  PAGES.federation.disponible = false;
  const ferme = await rendre(langue);
  expect(textes(ferme, '.c-breadcrumb__texte')[0]).toBe(libelle);
  expect(ferme.querySelector('.c-breadcrumb a')).toBeNull();

  PAGES.federation.disponible = true;
  const ouvert = await rendre(langue);
  expect(ouvert.querySelector('.c-breadcrumb a')!.getAttribute('href')).toBe(href);
  expect(ouvert.querySelector('.c-breadcrumb a')!.textContent).toBe(libelle);
});

test.each([
  ['fr', 'Organisation indisponible', '/federation/bureau'],
  ['en', 'Organisation unavailable', '/en/federation/bureau'],
])('panne (%s) : c-error-state, noindex, « Réessayer » vers la page', async (langue, titre, href) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();
  const html = renderToStaticMarkup(await PageBureau(proprietes(langue)));

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  document.body.innerHTML = html;
  expect(document.querySelectorAll('h1')).toHaveLength(1);
  expect(textes(document, '.c-error-state__titre')).toEqual([titre]);
  expect(document.querySelector('.c-error-state a')!.getAttribute('href')).toBe(href);
  expect(document.querySelector('.c-org-chart')).toBeNull();
});

test.each(['fr', 'en'])('métadonnées (%s) : canonique et hreflang, indexable, sans appel à l’API', async (langue) => {
  const metadonnees = await generateMetadata(proprietes(langue));

  expect(metadonnees.title).toBe(langue === 'fr' ? 'Bureau et organisation' : 'Board and organisation');
  expect(metadonnees.alternates).toEqual({
    canonical: `https://fbse.bj${langue === 'en' ? '/en' : ''}/federation/bureau`,
    languages: {
      fr: 'https://fbse.bj/federation/bureau',
      en: 'https://fbse.bj/en/federation/bureau',
      'x-default': 'https://fbse.bj/federation/bureau',
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PageBureau(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
  expect(demandes).toEqual([]);
});

test('la page est rendue à chaque requête', () => {
  expect(dynamic).toBe('force-dynamic');
});

test('sous /en, l’état des ligues et le correspondant sont traduits', async () => {
  servir({
    ligues: [
      ligue('Atacora', { etat: 'en-creation' }),
      ligue('Donga', { etat: 'en-creation', responsable: 'P. Nom', role: 'correspondant' }),
      ligue('Zou'),
    ],
  });

  expect(textes(await rendre('en'), '.p-bureau__etat')).toEqual([
    'League being set up',
    'Being set up · Contact: P. Nom',
    'Active league',
  ]);
});

test('deux commissions de même nom : les deux, sans clés en double', async () => {
  const journal = vi.spyOn(console, 'error').mockImplementation(() => {});
  servir({ commissions: [commission(), commission()] });
  document.body.innerHTML = '';

  const { container } = render(await PageBureau(proprietes()));

  expect(container.querySelectorAll('.p-bureau__commission')).toHaveLength(2);
  expect(journal).not.toHaveBeenCalled();
  cleanup();
});
