// Mesure ce que chaque page transfère à son premier chargement en 375 px. Tourne dans le conteneur « e2e ».
// Usage : node poids-mesure.mjs <adresse> <dossier des pages> · Sortie standard : le JSON lu par poids-verdict.py
// Une page : { "chemin", "type", "images" (facultatif, budget en Ko) }.
// Variable : POIDS_MESURE_DELAI (millisecondes) · Sorties : 0 mesuré, 1 ressource non chargée, 2 aucune page à mesurer,
// fichier de page en JSON invalide (ou qui n'est pas un objet) ou clé inconnue.
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

// Playwright est installé dans l'image, hors du dossier de ce script
const { chromium } = createRequire('/e2e/package.json')('@playwright/test');

// Attente au plus, en millisecondes ; réduite par les tests
const DELAI = Number(process.env.POIDS_MESURE_DELAI ?? 30_000);
const [adresse, dossier] = process.argv.slice(2);
const fichiers = readdirSync(dossier)
  .filter((nom) => nom.endsWith('.json'))
  .sort();
if (fichiers.length === 0) {
  console.error(`poids : aucune page dans ${dossier}`);
  process.exit(2);
}

// Toutes les pages sont lues avant d'ouvrir le navigateur : une faute de frappe ferait ignorer un budget en silence
const CLES = new Set(['chemin', 'type', 'images']);
/** Contenu d'un fichier de page ; « undefined » s'il n'est pas du JSON. */
function lire(fichier) {
  const texte = readFileSync(path.join(dossier, fichier), 'utf8');
  try {
    return JSON.parse(texte);
  } catch {
    return undefined;
  }
}
const descriptions = fichiers.map((fichier) => {
  const description = lire(fichier);
  if (typeof description !== 'object' || description === null || Array.isArray(description)) {
    console.error(`poids : ${fichier} : JSON invalide`);
    process.exit(2);
  }
  const inconnue = Object.keys(description).find((cle) => !CLES.has(cle));
  if (inconnue !== undefined) {
    console.error(`poids : ${fichier} : clé inconnue : ${inconnue}`);
    process.exit(2);
  }
  return { nom: path.basename(fichier, '.json'), ...description };
});

/** Tailles réellement transférées (compressées, en-têtes compris), lues dans le navigateur. */
async function mesurer(navigateur, { nom, chemin, type, images }) {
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
    if (redirectResponse) {
      Object.assign(ouvertes.get(requestId) ?? {}, { statut: redirectResponse.status });
      clore(requestId, redirectResponse.encodedDataLength);
    }
    if (request.url.startsWith('data:')) return;
    ouvertes.set(requestId, { url: request.url, genre: genre ?? 'Other', mime: '', statut: 0 });
  });
  session.on('Network.responseReceived', ({ requestId, response, type: genre }) => {
    const ressource = ouvertes.get(requestId);
    if (ressource) Object.assign(ressource, { genre, mime: response.mimeType, statut: response.status });
  });
  session.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => clore(requestId, encodedDataLength));
  session.on('Network.loadingFailed', ({ requestId, errorText, canceled }) => {
    const ressource = ouvertes.get(requestId);
    if (!canceled && ressource) echecs.push(`${ressource.url} (${errorText})`);
    // Chromium « annule » un script ou une police en 4xx ou 5xx : gardé, pour que le verdict le refuse
    clore(requestId, ressource?.statut >= 400 ? 0 : undefined);
  });
  await session.send('Network.enable');

  const nonChargees = () => {
    for (const { url } of ouvertes.values()) echecs.push(`${url} (jamais terminée)`);
    return new Error(`${chemin} : ressource non chargée : ${echecs.join(', ')}`);
  };

  let reponse;
  try {
    reponse = await page.goto(adresse + chemin, { waitUntil: 'networkidle', timeout: DELAI });
  } catch (erreur) {
    // Une requête sans fin empêche le repos du réseau : c'est elle qu'il faut nommer
    throw ouvertes.size > 0 ? nonChargees() : erreur;
  }
  // Une redirection, du serveur ou de la page, fait peser une autre page : le verdict la refuse
  const demandee = new URL(adresse + chemin);
  const arrivee = new URL(page.url());
  const final = arrivee.href === demandee.href ? chemin : arrivee.href.replace(demandee.origin, '');
  // Jugée avant d'attendre : le document abandonné par une redirection de la page ne se termine jamais
  if (final === chemin) {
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
    if (ouvertes.size > 0 || echecs.length > 0) throw nonChargees();
  }
  await contexte.close();

  // Un budget absent reste absent : « JSON.stringify » omet les valeurs indéfinies
  return { nom, chemin, final, type, images, statut: reponse.status(), ressources };
}

const navigateur = await chromium.launch();
try {
  const pages = [];
  for (const description of descriptions) {
    pages.push(await mesurer(navigateur, description));
  }
  process.stdout.write(`${JSON.stringify({ pages })}\n`);
} catch (erreur) {
  console.error(`poids : ${erreur.message}`);
  process.exitCode = 1;
} finally {
  await navigateur.close();
}
