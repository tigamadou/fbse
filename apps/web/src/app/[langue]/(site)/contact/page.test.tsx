import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Contact } from '@/api/contact';
import { PAGES } from '@/config/navigation';
import { SITE } from '@/config/site';
import PageContact, { generateMetadata } from './page';

let serveur: Server;
let reponse: RequestListener;

const coordonnees = (autres: Partial<NonNullable<Contact['coordonnees']>> = {}) => ({
  siege: 'Stade de l’Amitié, Cotonou',
  courriel: 'bureau@example.org',
  telephone: '+229 01 21 00 00 00',
  whatsapp: '+229 01 97 00 00 00',
  horaires: 'Lun.–ven. 9 h – 17 h',
  langue: 'fr' as const,
  latitude: 6.37,
  longitude: 2.39,
  ...autres,
});
const question = (autres: Partial<Contact['questions'][number]> = {}) => ({
  question: 'Combien ?',
  reponse: 'Rien.',
  langue: 'fr' as const,
  ...autres,
});

const servir = (contact: Partial<Contact> = {}) => {
  const corps: Contact = { coordonnees: coordonnees(), questions: [question()], ...contact };
  reponse = (_, sortie) => sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
};

const OUVERTES = {
  federation: PAGES.federation.disponible,
  confidentialite: PAGES.confidentialite.disponible,
};
const RESEAU = SITE.reseaux[0]!.adresse;
const ouvrir = (disponible: boolean) => {
  PAGES.federation.disponible = disponible;
  PAGES.confidentialite.disponible = disponible;
};

beforeEach(async () => {
  servir();
  ouvrir(false);
  serveur = createServer((requete, sortie) => reponse(requete, sortie));
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.federation.disponible = OUVERTES.federation;
  PAGES.confidentialite.disponible = OUVERTES.confidentialite;
  SITE.reseaux[0]!.adresse = RESEAU;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (parametres: Record<string, string | string[]> = {}, langue = 'fr') => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (parametres: Record<string, string | string[]> = {}, langue = 'fr') =>
  renderToStaticMarkup(await PageContact(proprietes(parametres, langue))).replaceAll('&amp;', '&');
const objetChoisi = (html: string) => /data-objet="([^"]*)"/.exec(html)?.[1];

test('préremplit l’objet depuis ?objet=partenariat', async () => {
  const html = await rendre({ objet: 'partenariat' });

  expect(objetChoisi(html)).toBe('partenariat');
  expect(html).toContain('<option value="partenariat" selected="">Partenariat</option>');
});

test('préremplit l’objet depuis ?objet=referencement', async () => {
  const html = await rendre({ objet: 'referencement' });

  expect(objetChoisi(html)).toBe('referencement');
  expect(html).toContain('<option value="referencement" selected="">Référencer une communauté ou un lieu</option>');
});

const champPage = (html: string) => /<input[^>]*name="page_concernee"[^>]*>/.exec(html)![0];

test.each(['fr', 'en'])('préremplit la page d’un signalement (%s)', async (langue) => {
  const html = await rendre({ objet: 'signalement', page: '/communautes/tekken-cotonou' }, langue);

  expect(champPage(html)).toContain('value="/communautes/tekken-cotonou"');
  // Aucun reflet ailleurs : ni lien, ni titre, ni métadonnée
  expect(html.split('/communautes/tekken-cotonou')).toHaveLength(2);
});

test.each([
  { page: '/marqueur' },
  { objet: 'presse', page: '/marqueur' },
  { objet: 'signalement', page: 'https://exemple.test/marqueur' },
  { objet: 'signalement', page: '//exemple.test/marqueur' },
  { objet: 'signalement', page: ['/marqueur', '/marqueur'] },
] as Record<string, string | string[]>[])(
  'ignore la page hors signalement ou hors du site (%j)',
  async (parametres) => {
    const html = await rendre(parametres);

    expect(champPage(html)).not.toContain('value=');
    expect(html).not.toContain('marqueur');
  },
);

test('la page reçue est échappée', async () => {
  const html = await rendre({ objet: 'signalement', page: '/a"><b>' });

  expect(champPage(html)).toContain('value="/a&quot;&gt;&lt;b&gt;"');
  expect(html).not.toContain('<b>');
});

test.each([{}, { objet: 'autre' }, { objet: ['presse', 'presse'] }] as Record<string, string | string[]>[])(
  'ignore un objet inconnu, absent ou répété (%j)',
  async (parametres) => {
    expect(objetChoisi(await rendre(parametres))).toBe('general');
  },
);

test('montre les coordonnées, les boutons, la carte, les questions et le QR', async () => {
  SITE.reseaux[0]!.adresse = 'https://facebook.example/fbse';

  const html = await rendre();

  expect(html).toContain('<h1 class="p-contact__titre">Contact</h1>');
  expect(html).toContain('Stade de l’Amitié, Cotonou');
  expect(html).toContain('href="mailto:bureau@example.org"');
  expect(html.match(/href="tel:\+2290121000000"/g)).toHaveLength(2);
  expect(html.match(/href="https:\/\/wa\.me\/2290197000000"/g)).toHaveLength(2);
  expect(html).toContain('href="https://www.openstreetmap.org/?mlat=6.37&mlon=2.39#map=17/6.37/2.39"');
  expect(html).toContain('href="https://facebook.example/fbse"');
  expect(html).toContain('Questions fréquentes');
  expect(html).toContain('Combien ?');
  expect(html).toContain('aria-label="QR code vers fbse.bj/contact"');
  expect(html).toContain('href="/contact/qr.svg" download=""');
});

test('masque chaque ligne et bouton vide, WhatsApp compris', async () => {
  servir({
    coordonnees: coordonnees({
      siege: '',
      courriel: '',
      telephone: '',
      whatsapp: '',
      horaires: '',
      latitude: 6.37,
      longitude: null,
    }),
  });

  const html = await rendre();

  for (const absent of ['<dt', 'href="tel:+', 'wa.me', 'bureau@', 'openstreetmap', 'Appeler', '>WhatsApp<']) {
    expect(html).not.toContain(absent);
  }
  expect(html).not.toContain('p-contact__reseaux');
});

test('masque le cadre sans coordonnées et la section sans question', async () => {
  servir({ coordonnees: null, questions: [] });

  const html = await rendre();

  expect(html).not.toContain('p-contact__cadre');
  expect(html).not.toContain('p-contact__boutons');
  expect(html).not.toContain('Questions fréquentes');
  expect(html).toContain('<form');
  expect(html).toContain('c-qr');
});

test('API injoignable : le formulaire reste rendu', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await new Promise((ferme) => serveur.close(ferme));

  const html = await rendre({ objet: 'presse' });

  expect(objetChoisi(html)).toBe('presse');
  expect(html).toContain('name="message"');
  expect(html).toContain('c-qr');
  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).not.toContain('p-contact__cadre');
  expect(html).not.toContain('c-accordion');
});

test('une seule mention en anglais pour deux contenus non traduits, chacun marqué', async () => {
  servir({ questions: [question(), question({ question: 'How?', langue: 'en' })] });

  const html = await rendre({}, 'en');

  expect(html.match(/c-lang-notice/g)).toHaveLength(1);
  expect(html).toContain('<dd lang="fr">Stade de l’Amitié, Cotonou</dd>');
  expect(html).toContain('<dd lang="fr">Lun.–ven. 9 h – 17 h</dd>');
  expect(html.match(/<details[^>]* lang="fr"/g)).toHaveLength(1);
});

test('en anglais, un contenu traduit ne porte ni mention ni lang', async () => {
  servir({ coordonnees: coordonnees({ langue: 'en' }), questions: [question({ langue: 'en' })] });

  const html = await rendre({}, 'en');

  expect(html).not.toContain('c-lang-notice');
  expect(html).not.toContain('lang="fr"');
});

test('aucun lien vers une page indisponible', async () => {
  const html = await rendre();

  expect(html).not.toContain('href="/federation"');
  expect(html).not.toContain('href="/confidentialite"');
});

test('les pages disponibles sont liées', async () => {
  ouvrir(true);

  const html = await rendre({}, 'en');

  expect(html).toContain('href="/en/federation"');
  expect(html).toContain('href="/en/confidentialite"');
});

test('canonique sans ?objet', async () => {
  expect(await generateMetadata(proprietes({ objet: 'signalement', page: '/communautes/x' }, 'en'))).toMatchObject({
    title: 'Contact',
    alternates: { canonical: 'https://fbse.bj/en/contact' },
  });
});

test('une langue inconnue mène à la page 404', async () => {
  await expect(PageContact(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes({}, 'de'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
