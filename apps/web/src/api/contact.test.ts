import { createServer, type IncomingHttpHeaders, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';
import { type Contact, type Envoi, envoyerMessage, lireContact } from './contact';

type Demande = { methode: string; chemin: string; entetes: IncomingHttpHeaders; corps: string };

let serveur: Server | undefined;

/** Lance une fausse API et rend ce qu'on lui demande, corps compris. */
async function api(reponse: RequestListener): Promise<Demande[]> {
  const demandes: Demande[] = [];
  serveur = createServer((requete, sortie) => {
    let corps = '';
    requete.setEncoding('utf8').on('data', (morceau) => (corps += morceau));
    requete.on('end', () => {
      demandes.push({ methode: requete.method!, chemin: requete.url!, entetes: requete.headers, corps });
      reponse(requete, sortie);
    });
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  return demandes;
}

const json =
  (code: number, corps: unknown): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));

const brut =
  (code: number, corps = ''): RequestListener =>
  (_, reponse) =>
    reponse.writeHead(code, { 'Content-Type': 'application/json' }).end(corps);

/** Une API qui n'écoute plus : son port, libéré, refuse la connexion. */
async function refuserLesConnexions(): Promise<void> {
  await api(brut(500));
  serveur!.closeAllConnections();
  await new Promise((ferme) => serveur!.close(ferme));
}

/** Lignes écrites côté serveur, sans les laisser dans la sortie des tests. */
let journal: MockInstance<typeof console.error>;

beforeEach(() => {
  journal = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  journal.mockRestore();
  vi.unstubAllEnvs();
  serveur?.closeAllConnections();
  serveur?.close();
  serveur = undefined;
});

const CONTACT: Contact = {
  coordonnees: {
    siege: 'Cotonou',
    courriel: 'contact@fbse.bj',
    telephone: '+229 01 21 00 00 00',
    whatsapp: '',
    horaires: 'Mon–Fri',
    langue: 'en',
    latitude: 6.37,
    longitude: 2.39,
  },
  questions: [{ question: 'How?', reponse: 'So.', langue: 'en' }],
};
const ENVOI: Envoi = {
  objet: 'general',
  nom: 'Afi Zinsou',
  courriel: 'afi@example.org',
  message: 'Un message confidentiel et assez long.',
  accord: true,
  langue: 'fr',
};
const REFERENCE = 'FBSE-2612-K7M3PQ';
const INDISPONIBLE = { etat: 'indisponible' };

test('lit les coordonnées dans la langue demandée', async () => {
  const demandes = await api(json(200, CONTACT));

  expect(await lireContact('en')).toEqual({ etat: 'ok', contact: CONTACT });
  expect(demandes.map(({ methode, chemin }) => `${methode} ${chemin}`)).toEqual(['GET /api/v1/contact?langue=en']);
});

test('rend indisponible sur 500 puis API injoignable', async () => {
  await api(brut(500));
  expect(await lireContact('fr')).toEqual(INDISPONIBLE);

  serveur!.closeAllConnections();
  serveur!.close();
  expect(await lireContact('fr')).toEqual(INDISPONIBLE);
  expect(journal.mock.calls.join('\n')).toContain('/api/v1/contact');
});

test('envoie le corps du contrat et rend la référence', async () => {
  const demandes = await api(json(201, { reference: REFERENCE }));

  expect(await envoyerMessage(ENVOI, null)).toEqual({ etat: 'envoye', reference: REFERENCE });
  const [demande] = demandes;
  expect(`${demande!.methode} ${demande!.chemin}`).toBe('POST /api/v1/contact/messages');
  expect(demande!.entetes['content-type']).toBe('application/json');
  expect(JSON.parse(demande!.corps)).toEqual(ENVOI);
});

test('recopie X-Forwarded-For tel que reçu', async () => {
  const demandes = await api(json(201, { reference: REFERENCE }));

  await envoyerMessage(ENVOI, '198.51.100.1, 203.0.113.7');

  expect(demandes[0]!.entetes['x-forwarded-for']).toBe('198.51.100.1, 203.0.113.7');
});

test('sans adresse de visiteur, n’envoie pas l’en-tête', async () => {
  const demandes = await api(json(201, { reference: REFERENCE }));

  await envoyerMessage(ENVOI, null);

  expect(demandes[0]!.entetes).not.toHaveProperty('x-forwarded-for');
});

test('rend les codes par champ sur 400', async () => {
  const champs = { nom: ['obligatoire'], message: ['trop_court'] };
  await api(json(400, champs));

  expect(await envoyerMessage(ENVOI, null)).toEqual({ etat: 'refuse', champs });
});

test('rend limite sur 429', async () => {
  await api(brut(429));

  expect(await envoyerMessage(ENVOI, null)).toEqual({ etat: 'limite' });
});

test.each([
  ['500', brut(500)],
  ['503', brut(503, '<h1>Bad Gateway</h1>')],
  ['200 inattendu', json(200, { reference: REFERENCE })],
  ['201 illisible', brut(201, '<h1>')],
  ['201 sans référence', json(201, {})],
  ['400 illisible', brut(400, 'refusé')],
  ['400 sans objet', json(400, null)],
])('rend indisponible sur %s, jamais envoye', async (_, reponse) => {
  await api(reponse);

  expect(await envoyerMessage(ENVOI, null)).toEqual(INDISPONIBLE);
});

test('rend indisponible sur connexion refusée', async () => {
  await refuserLesConnexions();

  expect(await envoyerMessage(ENVOI, null)).toEqual(INDISPONIBLE);
});

test('ne journalise ni nom, ni adresse, ni message', async () => {
  // Une réponse illisible qui recopie la saisie : l'erreur d'analyse la reprendrait
  await api(brut(201, ENVOI.message));
  await envoyerMessage(ENVOI, '203.0.113.7');
  await refuserLesConnexions();
  await envoyerMessage(ENVOI, '203.0.113.7');

  const ecrit = journal.mock.calls.map((ligne) => ligne.map(String).join(' ')).join('\n');
  expect(journal).toHaveBeenCalledTimes(2);
  expect(ecrit).toContain('ECONNREFUSED');
  for (const saisie of [ENVOI.nom, ENVOI.courriel, 'confidentiel', '203.0.113.7']) expect(ecrit).not.toContain(saisie);
});

test('relaie un référencement', async () => {
  const demandes = await api(json(201, { reference: REFERENCE }));

  expect(await envoyerMessage({ ...ENVOI, objet: 'referencement' }, null)).toEqual({
    etat: 'envoye',
    reference: REFERENCE,
  });
  expect(JSON.parse(demandes[0]!.corps).objet).toBe('referencement');
});
