import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, vi } from 'vitest';
import { lireSelections } from '@/api/selections';
import { lireCriteres } from './criteres';

test('garde un code de jeu et une catégorie valables', () => {
  expect(lireCriteres({ jeu: 'eFB', categorie: 'jeunes', tri: 'x' })).toEqual({ jeu: 'eFB', categorie: 'jeunes' });
  expect(lireCriteres({ categorie: 'feminin' })).toEqual({ jeu: undefined, categorie: 'feminin' });
  expect(lireCriteres({})).toEqual({ jeu: undefined, categorie: undefined });
});

test('une catégorie inconnue est ignorée', () => {
  expect(lireCriteres({ categorie: 'veterans' }).categorie).toBeUndefined();
  expect(lireCriteres({ categorie: 'toString' }).categorie).toBeUndefined();
});

test.each(['', 'ABCDEFGHI'])('un jeu « %s » est ignoré', (jeu) => {
  expect(lireCriteres({ jeu }).jeu).toBeUndefined();
});

// Le code est un texte libre : seule sa longueur est bornée, l’API le compare à la liste des jeux
test.each(['ABCD-123', 'EA FC', 'FC_27', 'Échecs', 'a&b', '🎮🎮🎮🎮🎮🎮🎮🎮'])('un jeu « %s » est gardé', (jeu) => {
  expect(lireCriteres({ jeu }).jeu).toBe(jeu);
});

test.each([
  ['EA FC', 'jeu=EA%20FC'],
  ['Échecs', 'jeu=%C3%89checs'],
  ['a&b', 'jeu=a%26b'],
])('le code « %s » est transmis à l’API, encodé', async (jeu, attendu) => {
  const chemins: string[] = [];
  const serveur = createServer((requete, reponse) => {
    chemins.push(requete.url!);
    reponse.writeHead(200, { 'Content-Type': 'application/json' }).end('{}');
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);

  await lireSelections(lireCriteres({ jeu }), 'fr');

  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
  expect(chemins).toEqual([`/api/v1/selections?${attendu}&langue=fr`]);
});

test('première valeur d’un paramètre répété', () => {
  expect(lireCriteres({ jeu: ['TK8', 'SF6'], categorie: ['open', 'jeunes'] })).toEqual({
    jeu: 'TK8',
    categorie: 'open',
  });
});
