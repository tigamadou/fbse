import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { CleLegale, VersionLegale } from '@/api/legal';
import { PAGES } from '@/config/navigation';
import legalEn from '@/i18n/dictionnaires/legal.en';
import legalFr from '@/i18n/dictionnaires/legal.fr';
import * as cgu from './cgu/page';
import * as confidentialite from './confidentialite/page';
import * as mentions from './mentions-legales/page';
import * as mineurs from './protection-des-mineurs/page';

const ROUTES: [CleLegale, typeof cgu][] = [
  ['mentions-legales', mentions],
  ['cgu', cgu],
  ['confidentialite', confidentialite],
  ['protection-des-mineurs', mineurs],
];
const DOCUMENTS = ROUTES.map(([document]) => document);
const CONTACT = PAGES.contact.disponible;

let serveur: Server;
let reponse: RequestListener;
let chemins: string[];

/** La version que sert la fausse API pour l'adresse demandée. */
const version = (adresse: string): VersionLegale => {
  const url = new URL(adresse, 'http://api');
  const document = url.pathname.split('/').pop() as CleLegale;
  return {
    document,
    numero: '0.1',
    mis_a_jour_le: '2026-12-24',
    provisoire: true,
    langue: url.searchParams.get('langue') as VersionLegale['langue'],
    introduction: 'Introduction.',
    articles: [{ cle: 'objet', titre: `Article de ${document}`, corps: [] }],
  };
};

const statut =
  (code: number): RequestListener =>
  (_, sortie) =>
    sortie.writeHead(code, { 'Content-Type': 'application/json' }).end('{}');

beforeEach(async () => {
  chemins = [];
  reponse = (requete, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(version(requete.url!)));
  serveur = createServer((requete, sortie) => {
    chemins.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.contact.disponible = CONTACT;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });
const rendre = async (page: typeof cgu, langue = 'fr') =>
  renderToStaticMarkup(await page.default(proprietes(langue))).replaceAll('&amp;', '&');

/** Les liens du sélecteur, dans l'ordre. */
const selecteur = (html: string) => {
  const nav = /<nav class="c-category-filter".*?<\/nav>/s.exec(html)![0];
  return [...nav.matchAll(/href="([^"]*)"/g)].map((lien) => lien[1]);
};

test.each(ROUTES)('%s : affiche la version de son document, dans un <main>', async (document, page) => {
  const html = await rendre(page);

  expect(chemins).toEqual([`/api/v1/legal/${document}?langue=fr`]);
  expect(html).toContain('<main');
  expect(html).toContain(`Article de ${document}`);
  expect(html).toContain(`https://fbse.bj/${document}<`);
});

test.each(ROUTES)('%s : en anglais, demande et adresses sous /en', async (document, page) => {
  const html = await rendre(page, 'en');

  expect(chemins).toEqual([`/api/v1/legal/${document}?langue=en`]);
  expect(html).toContain(`https://fbse.bj/en/${document}<`);
  expect(selecteur(html)).toEqual(DOCUMENTS.map((cle) => `/en/${cle}`));
});

test('le sélecteur suit l’ordre du pied de page', async () => {
  expect(selecteur(await rendre(cgu))).toEqual(DOCUMENTS.map((cle) => `/${cle}`));
});

test.each([
  ['fr', '/contact'],
  ['en', '/en/contact'],
])('%s : mène au formulaire de contact quand il est ouvert', async (langue, adresse) => {
  PAGES.contact.disponible = true;
  expect(await rendre(cgu, langue)).toContain(`href="${adresse}"`);

  PAGES.contact.disponible = false;
  expect(await rendre(cgu, langue)).not.toContain(`href="${adresse}"`);
});

test('sans version publiée : 404', async () => {
  reponse = statut(404);

  await expect(rendre(cgu)).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
});

test('langue inconnue : 404, page et métadonnées', async () => {
  const erreur = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre(cgu, 'de')).rejects.toMatchObject(erreur);
  await expect(cgu.generateMetadata(proprietes('de'))).rejects.toMatchObject(erreur);
  expect(chemins).toEqual([]);
});

test.each([
  ['fr', legalFr, '', 'Légal'],
  ['en', legalEn, '/en', 'Legal'],
] as const)('%s : API en panne, état d’erreur non indexé', async (langue, textes, prefixe, rubrique) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = statut(500);

  for (const [document, page] of ROUTES) {
    const html = await rendre(page, langue);

    expect(html).toContain('<meta name="robots" content="noindex"/>');
    expect(html.match(/<h1[^>]*>(.*?)<\/h1>/g)).toHaveLength(1);
    expect(html).toContain(`>${textes.titres[document].replaceAll("'", '&#x27;')}</h1>`);
    expect(html).toContain(`>${rubrique}</span>`);
    expect(html).toContain(`aria-label="${textes.page.fil}"`);
    expect(html).toContain('c-error-state');
    expect(html).toContain(textes.page.panne.titre);
    expect(html).toContain(textes.page.panne.explication);
    expect(html).toContain(`href="${prefixe}/${document}"`);
  }
});

test.each([
  ['fr', legalFr, ''],
  ['en', legalEn, '/en'],
] as const)('%s : titre, description, adresse canonique et hreflang', async (langue, textes, prefixe) => {
  for (const [document, page] of ROUTES) {
    const balises = await page.generateMetadata(proprietes(langue));

    expect(balises).toEqual({
      title: textes.titres[document],
      description: textes.page.descriptions[document],
      alternates: {
        canonical: `https://fbse.bj${prefixe}/${document}`,
        languages: {
          fr: `https://fbse.bj/${document}`,
          en: `https://fbse.bj/en/${document}`,
          'x-default': `https://fbse.bj/${document}`,
        },
      },
    });
  }
});
