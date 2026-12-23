// Tests de poids-mesure.mjs, contre un faux site et le Chromium du service « e2e » (lancés par « make poids »).
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';

const MESURE = path.join(import.meta.dirname, '..', 'poids-mesure.mjs');
const SCRIPT = 'application/javascript';

const html = (corps = '') => [200, 'text/html', `<!DOCTYPE html><link rel="icon" href="data:,">${corps}`];

/** Réponses du faux site : [statut, type, corps, en-têtes]. Sans entrée, la requête reste sans réponse. */
const SITE = {
  '/juste': html('<script src="/a.js"></script>'),
  '/a.js': [200, SCRIPT, `//${'x'.repeat(5000)}`],
  '/sans-script': html('<script src="/absent.js"></script>'),
  '/absent.js': [404, SCRIPT, ''],
  '/en-panne': html('<script src="/casse.js"></script>'),
  '/casse.js': [500, SCRIPT, ''],
  '/deplacee': [302, 'text/plain', '', { location: '/juste' }],
  '/renvoyee': html('<script>location.replace("/juste")</script>'),
  '/script-deplace': html('<script src="/ancien.js"></script>'),
  '/ancien.js': [301, 'text/plain', '', { location: '/a.js' }],
  '/sans-reponse': html('<script src="/muet.js" async></script>'),
  '/coupee': html('<script src="/coupe.js"></script>'),
};

const serveur = createServer((requete, reponse) => {
  if (requete.url === '/coupe.js') return requete.socket.destroy();
  if (!Object.hasOwn(SITE, requete.url)) return undefined;
  const [statut, type, corps, entetes] = SITE[requete.url];
  reponse.writeHead(statut, { 'content-type': type, 'cache-control': 'no-store', ...entetes });
  return reponse.end(corps);
});
let adresse;
let racine;

before(async () => {
  await new Promise((resoudre) => serveur.listen(0, '127.0.0.1', resoudre));
  adresse = `http://127.0.0.1:${serveur.address().port}`;
  racine = await mkdtemp(path.join(tmpdir(), 'poids-'));
});

after(async () => {
  serveur.closeAllConnections();
  serveur.close();
  await rm(racine, { recursive: true, force: true });
});

/** Mesure les pages données et rend le code de sortie, les erreurs et les pages lues. */
async function mesurer(...chemins) {
  const dossier = await mkdtemp(path.join(racine, 'pages-'));
  for (const [rang, chemin] of chemins.entries()) {
    await writeFile(path.join(dossier, `${rang}.json`), JSON.stringify({ chemin, type: 'standard' }));
  }
  return new Promise((resoudre) => {
    const environnement = { ...process.env, POIDS_MESURE_DELAI: '3000' };
    execFile('node', [MESURE, adresse, dossier], { env: environnement }, (erreur, sortie, erreurs) =>
      resoudre({ code: erreur ? erreur.code : 0, erreurs, pages: sortie ? JSON.parse(sortie).pages : [] }),
    );
  });
}

const ressource = (page, chemin) => page.ressources.find((r) => r.url === adresse + chemin);

describe('poids-mesure.mjs', { concurrency: true }, () => {
  test('un dossier sans page : sortie 2', async () => {
    const { code, erreurs } = await mesurer();

    assert.equal(code, 2);
    assert.match(erreurs, /aucune page/);
  });

  test('une page complète : statut, adresse finale et tailles transférées', async () => {
    const { code, pages } = await mesurer('/juste');

    assert.equal(code, 0);
    assert.equal(pages[0].statut, 200);
    assert.equal(pages[0].final, '/juste');
    assert.ok(ressource(pages[0], '/a.js').octets > 5000);
    assert.equal(ressource(pages[0], '/a.js').statut, 200);
  });

  for (const [page, fichier, statut] of [
    ['/sans-script', '/absent.js', 404],
    ['/en-panne', '/casse.js', 500],
  ]) {
    test(`une ressource en ${statut} garde son statut, que le verdict refuse`, async () => {
      const { pages } = await mesurer(page);

      assert.equal(ressource(pages[0], fichier).statut, statut);
    });
  }

  for (const page of ['/deplacee', '/renvoyee']) {
    test(`${page} : l’adresse finale est celle de la page réellement pesée`, async () => {
      const { code, erreurs, pages } = await mesurer(page);

      assert.equal(code, 0, erreurs);
      assert.equal(pages[0].chemin, page);
      assert.equal(pages[0].final, '/juste');
    });
  }

  test('une redirection est comptée, en plus de la ressource d’arrivée', async () => {
    const { pages } = await mesurer('/script-deplace');

    const redirection = ressource(pages[0], '/ancien.js');
    assert.equal(redirection.statut, 301);
    assert.ok(redirection.octets > 0);
    assert.ok(ressource(pages[0], '/a.js').octets > 5000);
  });

  for (const [titre, page, motif] of [
    ['une ressource non chargée', '/coupee', /coupe\.js \(net::/],
    ['une requête jamais terminée', '/sans-reponse', /muet\.js \(jamais terminée\)/],
  ]) {
    test(`${titre} : sortie 1, l’adresse nommée`, async () => {
      const { code, erreurs, pages } = await mesurer(page);

      assert.equal(code, 1);
      assert.match(erreurs, motif);
      assert.deepEqual(pages, []);
    });
  }
});
