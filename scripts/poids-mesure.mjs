// Mesure ce que chaque page transfère à son premier chargement en 375 px. Tourne dans le conteneur « e2e ».
// Usage : node poids-mesure.mjs <adresse> <dossier des pages> · Sortie standard : le JSON lu par poids-verdict.py
// Sorties : 0 mesuré, 1 ressource non chargée, 2 aucune page à mesurer.
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

// Playwright est installé dans l'image, hors du dossier de ce script
const { chromium } = createRequire('/e2e/package.json')('@playwright/test');

const DELAI = 30_000;
const [adresse, dossier] = process.argv.slice(2);
const fichiers = readdirSync(dossier)
  .filter((nom) => nom.endsWith('.json'))
  .sort();
if (fichiers.length === 0) {
  console.error(`poids : aucune page dans ${dossier}`);
  process.exit(2);
}

/** Tailles réellement transférées (compressées, en-têtes compris), lues dans le navigateur. */
async function mesurer(navigateur, nom, { chemin, type }) {
  // Un contexte neuf par page : cache vide
  const contexte = await navigateur.newContext({
    viewport: { width: 375, height: 812 },
    locale: 'fr-FR',
    serviceWorkers: 'block',
  });
  const page = await contexte.newPage();
  const session = await contexte.newCDPSession(page);
  const ouvertes = new Map();
  const ressources = [];
  const echecs = [];
  let toutRecu = () => {};

  const clore = (requestId, octets) => {
    const ressource = ouvertes.get(requestId);
    if (!ressource) return;
    ouvertes.delete(requestId);
    if (octets !== undefined) ressources.push({ ...ressource, octets });
    if (ouvertes.size === 0) toutRecu();
  };

  session.on('Network.requestWillBeSent', ({ requestId, request, type: genre, redirectResponse }) => {
    // Une redirection garde l'identifiant : sa réponse compte, puis la requête suivante prend la place
    if (redirectResponse) clore(requestId, redirectResponse.encodedDataLength);
    if (request.url.startsWith('data:')) return;
    ouvertes.set(requestId, { url: request.url, genre: genre ?? 'Other', mime: '' });
  });
  session.on('Network.responseReceived', ({ requestId, response, type: genre }) => {
    const ressource = ouvertes.get(requestId);
    if (ressource) Object.assign(ressource, { genre, mime: response.mimeType });
  });
  session.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => clore(requestId, encodedDataLength));
  session.on('Network.loadingFailed', ({ requestId, errorText, canceled }) => {
    if (!canceled && ouvertes.has(requestId)) echecs.push(`${ouvertes.get(requestId).url} (${errorText})`);
    clore(requestId);
  });
  await session.send('Network.enable');

  const reponse = await page.goto(adresse + chemin, { waitUntil: 'networkidle', timeout: DELAI });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  // Aucune requête en cours : sinon son poids manquerait à la mesure
  if (ouvertes.size > 0) {
    let minuterie;
    await new Promise((resoudre) => {
      toutRecu = resoudre;
      minuterie = setTimeout(resoudre, DELAI);
    });
    clearTimeout(minuterie);
  }
  for (const { url } of ouvertes.values()) echecs.push(`${url} (jamais terminée)`);
  await contexte.close();

  if (echecs.length > 0) throw new Error(`${chemin} : ressource non chargée : ${echecs.join(', ')}`);
  return { nom, chemin, type, statut: reponse.status(), ressources };
}

const navigateur = await chromium.launch();
try {
  const pages = [];
  for (const fichier of fichiers) {
    const description = JSON.parse(readFileSync(path.join(dossier, fichier), 'utf8'));
    pages.push(await mesurer(navigateur, path.basename(fichier, '.json'), description));
  }
  process.stdout.write(`${JSON.stringify({ pages })}\n`);
} catch (erreur) {
  console.error(`poids : ${erreur.message}`);
  process.exitCode = 1;
} finally {
  await navigateur.close();
}
