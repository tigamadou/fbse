// @vitest-environment jsdom
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Partenaires } from '@/api/partenaires';
import { PAGES } from '@/config/navigation';
import PagePartenaires, { dynamic, generateMetadata } from './page';

type Partenaire = Partenaires['niveaux'][number]['partenaires'][number];

let serveur: Server;
let demandes: URL[];
let reponse: RequestListener;
const initial = { federation: PAGES.federation.disponible, contact: PAGES.contact.disponible };

const partenaire = (autres: Partial<Partenaire> = {}): Partenaire => ({
  nom: 'Mairie (démo)',
  description: 'Mise à disposition des lieux',
  langue: 'fr',
  lien: 'https://example.org/mairie',
  image: null,
  ...autres,
});

const COMPLET: Partenaires = {
  niveaux: [
    { cle: 'institutions', partenaires: [partenaire()] },
    { cle: 'officiels', partenaires: [partenaire({ nom: 'Banque (démo)', description: 'Dotations' })] },
  ],
};

const servir = (corps: Partenaires = COMPLET) => {
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};

beforeEach(async () => {
  demandes = [];
  servir();
  // Chaque test pose l'état du registre qu'il suppose
  PAGES.federation.disponible = false;
  PAGES.contact.disponible = false;
  serveur = createServer((requete, sortie) => {
    demandes.push(new URL(requete.url!, 'http://api'));
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.federation.disponible = initial.federation;
  PAGES.contact.disponible = initial.contact;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue = 'fr') => ({ params: Promise.resolve({ langue }) });

async function rendre(langue = 'fr'): Promise<HTMLElement> {
  document.body.innerHTML = renderToStaticMarkup(await PagePartenaires(proprietes(langue)));
  return document.body;
}

const textes = (racine: ParentNode, selecteur: string) =>
  [...racine.querySelectorAll(selecteur)].map((e) => e.textContent);
const appel = (page: HTMLElement) => page.querySelector('.p-partenaires__devenir');

test('la page est rendue à chaque demande', () => {
  expect(dynamic).toBe('force-dynamic');
});

test('titre, chapô et niveaux servis', async () => {
  const page = await rendre();

  expect(page.querySelectorAll('main')).toHaveLength(1);
  expect(page.querySelector('main')!.className).toBe('p-partenaires');
  expect(textes(page, 'h1')).toEqual(['Partenaires']);
  expect(textes(page, '.p-partenaires__chapo')).toEqual([
    'Ils rendent possibles des compétitions gratuites et ouvertes à tous, sur tout le territoire.',
  ]);
  expect(textes(page, '.c-partner-grid h2')).toEqual(['Tutelle et institutions', 'Partenaires officiels']);
  expect(textes(page, '.c-partner-grid h3')).toEqual(['Mairie (démo)', 'Banque (démo)']);
  expect(page.querySelector('meta[name="robots"]')).toBeNull();
});

test('demande à l’API la langue de la page', async () => {
  await rendre('en');

  expect(demandes.map((d) => d.pathname + d.search)).toEqual(['/api/v1/partenaires?langue=en']);
});

test('contact fermé : ni « Devenir partenaire » ni lien vers le contact', async () => {
  const page = await rendre();

  expect(appel(page)).toBeNull();
  expect(page.textContent).not.toContain('Devenir partenaire');
  expect(page.querySelector('a[href*="contact"]')).toBeNull();
});

test.each([
  ['fr', '/contact?objet=partenariat', 'Devenir partenaire', 'Nous contacter'],
  ['en', '/en/contact?objet=partenariat', 'Become a partner', 'Contact us'],
])('contact ouvert, en %s : le bouton mène à %s', async (langue, adresse, titre, action) => {
  PAGES.contact.disponible = true;

  const page = await rendre(langue);

  expect(textes(appel(page)!, 'h2')).toEqual([titre]);
  const bouton = appel(page)!.querySelector('a')!;
  expect(bouton.textContent).toBe(action);
  expect(bouton.getAttribute('href')).toBe(adresse);
  expect(bouton.className).toContain('c-button--48');
});

test('aucun partenaire : aucun niveau ni état vide, l’appel reste', async () => {
  PAGES.contact.disponible = true;
  servir({ niveaux: [] });

  const page = await rendre();

  expect(textes(page, 'h1')).toEqual(['Partenaires']);
  expect(page.querySelector('.c-partner-grid, .c-empty-state, .c-error-state')).toBeNull();
  expect(textes(page, 'h2')).toEqual(['Devenir partenaire']);
});

test.each([
  [false, []],
  [true, ['/federation']],
])('« La Fédération » n’est un lien que si la page est disponible (%s)', async (disponible, liens) => {
  PAGES.federation.disponible = disponible;

  const page = await rendre();

  expect([...page.querySelectorAll('.c-breadcrumb a')].map((a) => a.getAttribute('href'))).toEqual(liens);
  expect(page.querySelector('.c-breadcrumb')!.textContent).toBe('La Fédération/Partenaires');
});

test('sous /en, une seule mention pour deux descriptions en français', async () => {
  const page = await rendre('en');

  expect(textes(page, '.c-lang-notice')).toEqual(['Available in French only']);
  expect(page.querySelectorAll('[lang="fr"]')).toHaveLength(2);
  // La grille marque elle-même les textes : elle n'est pas enveloppée
  expect(page.querySelector('[lang="fr"] .c-partner-grid')).toBeNull();
});

test.each([
  ['en français', 'fr', {}],
  ['en anglais, tout traduit', 'en', { langue: 'en' }],
  ['en anglais, pour une description vide servie en français', 'en', { description: '' }],
] as const)('aucune mention %s', async (_, langue, autres) => {
  servir({ niveaux: [{ cle: 'locaux', partenaires: [partenaire(autres)] }] });

  const page = await rendre(langue);

  expect(page.querySelector('.c-lang-notice')).toBeNull();
  expect(page.querySelector('[lang]')).toBeNull();
});

test.each([
  ['fr', '/partenaires', 'Partenaires indisponibles'],
  ['en', '/en/partenaires', 'Partners unavailable'],
])('panne en %s : état d’erreur, Réessayer, noindex, pas d’appel', async (langue, adresse, titre) => {
  PAGES.contact.disponible = true;
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  const page = await rendre(langue);

  expect(textes(page, 'h1')).toHaveLength(1);
  expect(textes(page, '.c-error-state h2')).toEqual([titre]);
  expect(page.querySelector('.c-error-state a')!.getAttribute('href')).toBe(adresse);
  expect(page.querySelector('.c-breadcrumb')).not.toBeNull();
  // React place la balise dans l'en-tête ; rendue seule, elle précède le contenu
  expect(page.querySelector('meta[name="robots"]')!.getAttribute('content')).toBe('noindex');
  expect(appel(page)).toBeNull();
});

test('titre, description, canonique et hreflang', async () => {
  const metadonnees = await generateMetadata(proprietes('en'));

  expect(metadonnees).toMatchObject({
    title: 'Partners',
    description: 'They make free competitions possible, open to everyone, across the whole country.',
    alternates: {
      canonical: 'https://fbse.bj/en/partenaires',
      languages: { fr: 'https://fbse.bj/partenaires', en: 'https://fbse.bj/en/partenaires' },
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test('langue inconnue : 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(PagePartenaires(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
