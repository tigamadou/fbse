import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ETAT_CONTACT, type EtatContact } from '@/composants/ContactForm/etat';
import { relayer } from './relayer';

let serveur: Server;
let envois: Record<string, unknown>[];
let entetes: (string | string[] | undefined)[];
let reponse: RequestListener;

const repondre = (code: number, corps?: unknown) => {
  reponse = (_, sortie) =>
    sortie.writeHead(code, { 'Content-Type': 'application/json' }).end(corps && JSON.stringify(corps));
};
const REFERENCE = 'FBSE-2612-K7M3PQ';

beforeEach(async () => {
  envois = [];
  entetes = [];
  repondre(201, { reference: REFERENCE });
  serveur = createServer((requete, sortie) => {
    let corps = '';
    requete.setEncoding('utf8').on('data', (morceau) => (corps += morceau));
    requete.on('end', () => {
      envois.push(JSON.parse(corps));
      entetes.push(requete.headers['x-forwarded-for']);
      reponse(requete, sortie);
    });
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const SAISIE = {
  objet: 'presse',
  media: 'La Nation',
  page_concernee: '',
  nom: 'Afi Zinsou',
  courriel: 'afi@example.org',
  message: 'Première ligne du message\r\nSeconde ligne',
  accord: 'on',
};
const CONSERVEES = { ...SAISIE, message: 'Première ligne du message\nSeconde ligne' };

function formulaire(champs: Record<string, string> = {}): FormData {
  const donnees = new FormData();
  for (const [nom, valeur] of Object.entries({ ...SAISIE, langue: 'fr', site_web: '', ...champs })) {
    donnees.set(nom, valeur);
  }
  return donnees;
}

const envoyer = (champs?: Record<string, string>, precedent: EtatContact = ETAT_CONTACT) =>
  relayer(precedent, formulaire(champs), null);

test('envoie tous les champs sous les noms de l’API, l’accord en booléen', async () => {
  await relayer(ETAT_CONTACT, formulaire(), '203.0.113.7');

  expect(envois).toEqual([{ ...CONSERVEES, accord: true, langue: 'fr', site_web: '' }]);
  expect(entetes).toEqual(['203.0.113.7']);
});

test('une case non cochée vaut un accord refusé, une langue inconnue le français', async () => {
  const donnees = formulaire({ langue: 'de' });
  donnees.delete('accord');

  await relayer(ETAT_CONTACT, donnees, null);

  expect(envois[0]).toMatchObject({ accord: false, langue: 'fr' });
});

test('rend la référence et l’adresse au succès', async () => {
  expect(await envoyer()).toEqual({
    statut: 'accepte',
    envoi: 1,
    erreurs: [],
    valeurs: {},
    blocage: null,
    reference: REFERENCE,
    courriel: 'afi@example.org',
  });
});

const TOUS = {
  obligatoire: ['obligatoire'],
  trop_court: ['trop_court'],
  trop_long: ['trop_long'],
  invalide: ['invalide'],
};

test.each([
  [
    'fr',
    ['Indiquez votre nom', 'Adresse e-mail invalide', '20 caractères minimum', 'Votre accord est nécessaire'],
    ['Ce champ est obligatoire', 'Saisie trop courte', 'Saisie trop longue', 'Saisie invalide'],
  ],
  [
    'en',
    ['Enter your name', 'Invalid email address', 'At least 20 characters', 'Your consent is required'],
    ['This field is required', 'Entry too short', 'Entry too long', 'Invalid entry'],
  ],
])('traduit chaque code dans la langue de l’envoi (%s)', async (langue, propres, defauts) => {
  repondre(400, {
    nom: TOUS.obligatoire,
    courriel: TOUS.invalide,
    message: TOUS.trop_court,
    accord: TOUS.obligatoire,
  });
  expect((await envoyer({ langue })).erreurs.map((e) => e.message)).toEqual(propres);

  const messages: string[] = [];
  for (const code of Object.values(TOUS)) {
    repondre(400, { page_concernee: code });
    messages.push((await envoyer({ langue })).erreurs[0]!.message);
  }
  expect(messages).toEqual(defauts);
});

test('ordonne les erreurs comme le formulaire', async () => {
  const champs = ['accord', 'message', 'courriel', 'nom', 'page_concernee', 'media', 'objet'];
  repondre(400, Object.fromEntries(champs.map((champ) => [champ, ['invalide']])));

  expect((await envoyer()).erreurs.map((e) => e.champ)).toEqual(champs.toReversed());
});

test.each([
  ['un code inconnu', ['inedit']],
  ['un code hérité de tout objet', ['constructor']],
  ['aucun code', []],
])('%s donne la saisie invalide', async (_, codes) => {
  repondre(400, { media: codes });

  expect((await envoyer()).erreurs).toEqual([{ champ: 'media', message: 'Saisie invalide' }]);
});

test('un objet inconnu donne une erreur sur objet', async () => {
  repondre(400, { objet: ['invalide'] });

  const etat = await envoyer({ objet: 'autre' });

  expect(envois[0]).toMatchObject({ objet: 'autre' });
  expect(etat.erreurs).toEqual([{ champ: 'objet', message: 'Saisie invalide' }]);
});

test.each([
  ['un refus', 400, { nom: ['obligatoire'] }, null],
  ['une panne', 500, undefined, 'panne'],
  ['une limite', 429, undefined, 'limite'],
])('conserve la saisie après %s', async (_, code, corps, blocage) => {
  repondre(code as number, corps);

  const etat = await envoyer({}, { ...ETAT_CONTACT, envoi: 3 });

  expect(etat).toMatchObject({ statut: 'refuse', envoi: 4, blocage, reference: '', courriel: '' });
  expect(etat.valeurs).toEqual(CONSERVEES);
  if (blocage) expect(etat.erreurs).toEqual([]);
});

test.each([
  ['500', () => repondre(500)],
  ['connexion refusée', () => new Promise<void>((ferme) => serveur.close(() => ferme()))],
])('n’annonce jamais de succès sans 201 (%s)', async (_, casser) => {
  await casser();

  expect(await envoyer()).toMatchObject({ statut: 'refuse', blocage: 'panne', reference: '' });
});

test.each([
  ['corps', { corps: ['invalide'] }],
  ['langue', { langue: ['invalide'] }],
  ['vide', {}],
])('traite en panne un 400 sans champ connu (%s)', async (_, corps) => {
  repondre(400, corps);

  expect(await envoyer()).toMatchObject({ statut: 'refuse', blocage: 'panne', erreurs: [] });
});

test('relaie site_web', async () => {
  await envoyer({ site_web: 'https://spam.example' });

  expect(envois[0]).toMatchObject({ site_web: 'https://spam.example' });
});

test('un fichier posté à la place d’un texte part vide', async () => {
  const donnees = formulaire();
  donnees.set('nom', new Blob(['x']), 'x.txt');

  await relayer(ETAT_CONTACT, donnees, null);

  expect(envois[0]).toMatchObject({ nom: '' });
});
