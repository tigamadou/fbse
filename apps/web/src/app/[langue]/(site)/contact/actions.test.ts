import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ETAT_CONTACT } from '@/composants/ContactForm/etat';
import { envoyerContact } from './actions';

let entrants = new Headers();
vi.mock('next/headers', () => ({ headers: async () => entrants }));

let serveur: Server;
let recus: (string | string[] | undefined)[];

beforeEach(async () => {
  recus = [];
  serveur = createServer((requete, sortie) => {
    recus.push(requete.headers['x-forwarded-for']);
    requete.resume().on('end', () => {
      sortie.writeHead(201, { 'Content-Type': 'application/json' }).end('{"reference":"FBSE-2612-K7M3PQ"}');
    });
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
});

afterEach(() => {
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

test('transmet à l’API le X-Forwarded-For de la requête', async () => {
  entrants = new Headers({ 'x-forwarded-for': '198.51.100.1, 203.0.113.7' });

  expect((await envoyerContact(ETAT_CONTACT, new FormData())).statut).toBe('accepte');
  expect(recus).toEqual(['198.51.100.1, 203.0.113.7']);
});

test('sans en-tête, n’en invente pas', async () => {
  entrants = new Headers();

  await envoyerContact(ETAT_CONTACT, new FormData());

  expect(recus).toEqual([undefined]);
});
