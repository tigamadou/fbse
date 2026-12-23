import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Page, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/demo/fiche/otk3',
  useSearchParams: () => new URLSearchParams(),
}));

let serveur: Server;
let statut: number;
let demandes: (string | undefined)[];

beforeEach(async () => {
  statut = 200;
  demandes = [];
  serveur = createServer((requete, reponse) => {
    demandes.push(requete.url);
    const lien = { titre: 'Open National Tekken 8', surtitre: 'Tournoi · Tekken 8' };
    reponse.writeHead(statut, { 'Content-Type': 'application/json' }).end(JSON.stringify(lien));
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
});

afterEach(() => {
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const params = (langue: string, code = 'otk3') => Promise.resolve({ langue, code });
const INTROUVABLE = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

test.each([
  ['fr', 'Fiche de démonstration'],
  ['en', 'Demonstration record'],
])('affiche titre et sur-titre du lien, habillée (%s)', async (langue, titre) => {
  const html = renderToStaticMarkup(await Page({ params: params(langue) }));

  expect(html).toContain('<header class="c-site-header">');
  expect(html).toContain('<footer class="c-site-footer">');
  expect(html).toContain(`<h1 class="c-demo__titre">${titre}</h1>`);
  expect(html).toContain('Tournoi · Tekken 8');
  expect(html).toContain('Open National Tekken 8');
  expect(demandes).toEqual([`/api/v1/liens/d/otk3?langue=${langue}`]);
});

test.each([404, 410, 500])('lien non lu (%i) : notFound', async (code) => {
  statut = code;

  await expect(Page({ params: params('fr') })).rejects.toMatchObject(INTROUVABLE);
});

test('langue inconnue : 404', async () => {
  await expect(Page({ params: params('de') })).rejects.toMatchObject(INTROUVABLE);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(INTROUVABLE);
  expect(demandes).toEqual([]);
});

test.each([
  ['fr', 'Fiche de démonstration'],
  ['en', 'Demonstration record'],
])('titre et non-indexation (%s)', async (langue, titre) => {
  const metadonnees = await generateMetadata({ params: params(langue) });

  expect(metadonnees.title).toBe(titre);
  expect(metadonnees.robots).toEqual({ index: false, follow: false });
  expect(metadonnees.alternates?.canonical).toMatch(new RegExp(`${langue === 'en' ? '/en' : ''}/demo/fiche/otk3$`));
});
