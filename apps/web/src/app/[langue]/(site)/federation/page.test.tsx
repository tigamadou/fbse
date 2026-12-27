import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Presentation } from '@/api/presentation';
import { type ClePage, PAGES } from '@/config/navigation';
import Federation, { generateMetadata } from './page';

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const LIENS: ClePage[] = ['bureau', 'textes', 'selections', 'partenaires', 'contact'];
const AU_REGISTRE = LIENS.map((cle) => [cle, PAGES[cle].disponible] as const);
const ouvrir = (ouvertes: boolean) => LIENS.forEach((cle) => (PAGES[cle].disponible = ouvertes));

type Ligue = Presentation['ligues'][number];
const ligue = (departement: string, etat: Ligue['etat'] = 'active'): Ligue => ({
  departement,
  etat,
  responsable: '',
  role: '',
});
const DEPARTEMENTS = 'Alibori Atacora Atlantique Borgou Collines Couffo Donga Littoral Mono Ouémé Plateau Zou';
const douze = (actives: number) =>
  DEPARTEMENTS.split(' ').map((nom, rang) => ligue(nom, rang < actives ? 'active' : 'en-creation'));

const PRESENTATION: Presentation = {
  dates: [
    { mois: '2024-05', titre: 'Titre un', texte: 'Texte un', langue: 'fr' },
    { mois: '2025-03', titre: 'Titre deux', texte: 'Texte deux', langue: 'fr' },
  ],
  chiffres: [
    { cle: 'lieux', valeur: 57 },
    { cle: 'joueurs', valeur: 4812 },
    { cle: 'teams', valeur: 386 },
    { cle: 'tournois', valeur: 142 },
    { cle: 'departements', valeur: 9 },
  ],
  ligues: [ligue('Alibori'), ligue('Ouémé'), ligue('Zou', 'en-creation')],
};

const servir = (presentation: Partial<Presentation> = {}) => {
  const corps = { ...PRESENTATION, ...presentation };
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};

beforeEach(async () => {
  demandes = [];
  servir();
  ouvrir(false);
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  AU_REGISTRE.forEach(([cle, disponible]) => (PAGES[cle].disponible = disponible));
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const params = (langue: string) => ({ params: Promise.resolve({ langue }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await Federation(params(langue))).replaceAll('&#x27;', '’');

/** Texte sans balises, espaces insécables comprises */
const texte = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const chiffres = (html: string) =>
  [...html.matchAll(/<dt[^>]*>(.*?)<\/dt><dd[^>]*>(.*?)<\/dd>/g)].map(([, libelle, valeur]) => [
    libelle,
    valeur!.replace(/\s/g, ' '),
  ]);
const liens = (html: string) =>
  [...html.matchAll(/<a class="p-federation__lien" href="([^"]*)"/g)].map(([, href]) => href);

test.each([
  ['fr', 'Fédération Béninoise des Sports Électroniques', 'Mission et objet', 'Histoire et dates clés', 'Implantation'],
  ['en', 'Beninese Esports Federation', 'Mission and purpose', 'History and key dates', 'Where we are'],
])('rend les textes et les sections en %s', async (langue, titre, mission, dates, implantation) => {
  const html = await rendre(langue);

  expect(demandes).toEqual([`/api/v1/federation?langue=${langue}`]);
  expect(html.match(/<h1[ >]/g)).toHaveLength(1);
  expect(html).toContain(`>${titre}</h1>`);
  // Le sigle est écrit une seule fois hors du titre
  expect(html.replace(/<h1.*?<\/h1>/, '').match(/>FBSE</g)).toHaveLength(1);
  for (const intertitre of [mission, dates, implantation]) expect(html).toContain(`>${intertitre}</h2>`);
  expect(html).toContain('<blockquote');
  expect(html).toContain('class="c-timeline"');
  expect(html).toContain('<dl ');
  expect(html).toContain('id="affiliation"');
  expect(html).toContain('class="c-departements"');
});

test('API injoignable : textes sans listes', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  reponse = (_, sortie) => sortie.writeHead(500).end();

  const html = await rendre();

  expect(html).toMatch(/<h1[ >]/);
  expect(html).toContain('>Mission et objet</h2>');
  expect(html).toContain('id="affiliation"');
  expect(liens(html)).toEqual(['#affiliation']);
  for (const absent of ['c-timeline', '<dl', 'c-departements', 'dates clés', 'Implantation', 'noindex']) {
    expect(html).not.toContain(absent);
  }
});

test.each([
  ['dates', 'c-timeline', 'Histoire et dates clés'],
  ['chiffres', '<dl', 'La fédération en chiffres'],
  ['ligues', 'c-departements', 'Implantation'],
] as const)('masque la section vide : %s', async (cle, marque, intertitre) => {
  servir({ [cle]: [] });

  const html = await rendre();

  expect(html).not.toContain(marque);
  expect(html).not.toContain(`>${intertitre}</h2>`);
});

test.each([
  ['fr', ['4 812', 'joueurs référencés'], ['9 / 12', 'départements']],
  ['en', ['4,812', 'listed players'], ['9 / 12', 'departments']],
])('écrit les chiffres dans l’ordre, départements sur douze (%s)', async (langue, joueurs, departements) => {
  const ecrits = chiffres(await rendre(langue));

  expect(ecrits).toHaveLength(5);
  expect(ecrits[0]).toEqual([joueurs[1], joueurs[0]]);
  expect(ecrits[3]).toEqual([departements[1], departements[0]]);
  expect(ecrits.map(([, valeur]) => valeur).slice(1)).toEqual(['386', '142', '9 / 12', '57']);
});

test.each([
  ['fr', 'lieux référencés'],
  ['en', 'listed venues'],
])('nomme les lieux (%s)', async (langue, libelle) => {
  expect(chiffres(await rendre(langue)).at(-1)).toEqual([libelle, '57']);
});

test('masque un chiffre nul ou absent', async () => {
  servir({
    chiffres: [
      { cle: 'joueurs', valeur: 12 },
      { cle: 'teams', valeur: 0 },
    ],
  });

  expect(chiffres(await rendre())).toEqual([['joueurs référencés', '12']]);
});

test.each([
  [douze(9), 'Présente dans les 12 départements, dont 9 dotés d’une ligue départementale active.'],
  [douze(12), 'Présente dans les 12 départements, dont 12 dotés d’une ligue départementale active.'],
  [
    [ligue('Zou'), ligue('Mono', 'en-creation'), ligue('Plateau', 'en-creation')],
    'Présente dans 3 départements sur 12, dont 1 doté d’une ligue départementale active.',
  ],
  [[ligue('Zou', 'en-creation')], 'Présente dans 1 département sur 12.'],
])('compte les ligues : %#', async (ligues, phrase) => {
  servir({ ligues });

  expect(texte(await rendre()).replaceAll("'", '’')).toContain(phrase);
});

test.each([
  [douze(9), 'Present in all 12 departments, 9 of which have an active departmental league.'],
  [
    [ligue('Zou'), ligue('Mono', 'en-creation')],
    'Present in 2 of the 12 departments, 1 of which has an active departmental league.',
  ],
  [[ligue('Zou', 'en-creation')], 'Present in 1 of the 12 departments.'],
])('compte les ligues en anglais : %#', async (ligues, phrase) => {
  servir({ ligues });

  expect(texte(await rendre('en'))).toContain(phrase);
});

test('une seule mention de non-traduction, sur la page anglaise', async () => {
  const anglaise = await rendre('en');

  expect(anglaise.match(/c-lang-notice/g)).toHaveLength(1);
  expect(anglaise).toContain('Available in French only');
  expect(anglaise.match(/lang="fr"/g)).toHaveLength(4);
  expect(await rendre('fr')).not.toContain('c-lang-notice');
});

test('aucune mention quand tout est traduit', async () => {
  servir({ dates: PRESENTATION.dates.map((date) => ({ ...date, langue: 'en' })) });

  expect(await rendre('en')).not.toContain('c-lang-notice');
});

test('ne lie que les pages disponibles', async () => {
  expect(liens(await rendre())).toEqual(['#affiliation']);

  ouvrir(true);

  expect(liens(await rendre('en'))).toEqual([
    '/en/federation/bureau',
    '/en/federation/textes',
    '#affiliation',
    '/en/selections',
    '/en/partenaires',
    '/en/contact',
  ]);
});

test('métadonnées : indexables, canoniques, sans appel à l’API', async () => {
  const metadonnees = await generateMetadata(params('fr'));

  expect(metadonnees).toMatchObject({
    title: 'La Fédération',
    alternates: {
      canonical: 'https://fbse.bj/federation',
      languages: { fr: 'https://fbse.bj/federation', en: 'https://fbse.bj/en/federation' },
    },
  });
  expect(metadonnees.robots).toBeUndefined();
  expect(demandes).toEqual([]);
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Federation(params('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(params('de'))).rejects.toMatchObject(introuvable);
});

test('l’intertitre et la phrase d’implantation partagent la colonne de la liste, dans l’ordre de lecture', async () => {
  const html = await rendre();

  expect(html).toMatch(
    /<div class="c-departements__colonne"><h2 [^>]*>Implantation<\/h2><p [^>]*>[^<]*<\/p><ul [^>]*c-departements__liste/,
  );
});
