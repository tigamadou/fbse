import { type APIRequestContext, type FullConfig, request } from '@playwright/test';
import { ADRESSES_DISPONIBLES } from './adresses';

/**
 * Demande une fois chaque route avant les tests. Le site testé tourne en « next dev », qui compile une route à sa
 * première demande : dans un test, cette compilation s'ajoute à la navigation attendue (un clic puis « toHaveURL ») et
 * peut dépasser ses 5 s sur une machine chargée. Aucune redirection n'est suivie : les liens courts comptent leurs
 * visites, aucun n'est demandé ici.
 */

// Borne d'échec d'une demande, compilation comprise : au-delà, la route ne répond pas
const DELAI = 120_000;
// Demandes menées de front : la compilation se partage les cœurs
const DE_FRONT = 4;

// Listes dont chacune mène à des fiches « <liste>/<adresse> », qui ont leur propre route
const LISTES_A_FICHES = [
  '/actualites',
  '/jeux',
  '/joueurs',
  '/teams',
  '/lieux',
  '/communautes',
  '/associations',
  '/selections',
];
const DEMONSTRATIONS = '/demo/composants';

// Routes qu'aucune liste n'annonce : adresse et statut attendu
const AUTRES: [string, number][] = [
  ['/', 200],
  ['/demo/composants/planche', 200],
  // La démonstration d'erreur lève toujours
  ['/demo/erreur', 500],
  ['/demo/fiche/otk3', 200],
  ['/demo/fiche/panne', 503],
  ['/demo/mesure', 200],
  ['/indisponible', 200],
  ['/lien-supprime', 200],
  ['/inconnu', 404],
  ['/contact/qr.svg', 200],
  ['/qr/k/tkc.svg', 200],
  ['/qr/k/tkc', 200],
  ['/qr/k/tkc/wa', 200],
  ['/qr/k/tkc/wa.svg', 200],
];

async function demander(contexte: APIRequestContext, adresse: string, statut = 200): Promise<string> {
  let reponse;
  try {
    reponse = await contexte.get(adresse, { maxRedirects: 0, timeout: DELAI });
  } catch (cause) {
    throw new Error(`Préchauffage : ${adresse} n'a pas répondu en ${DELAI / 1000} s`, { cause });
  }
  if (reponse.status() !== statut) {
    throw new Error(`Préchauffage : ${adresse} répond ${reponse.status()} au lieu de ${statut}`);
  }
  return reponse.text();
}

/** Premiers segments distincts des liens d'une page placés sous « chemin ». */
function liens(page: string, chemin: string): string[] {
  const motif = new RegExp(`href="(${chemin}/[a-z0-9-]+)"`, 'g');
  return [...new Set(Array.from(page.matchAll(motif), (trouve) => trouve[1]!))];
}

function exiger(adresses: string[], liste: string): string[] {
  if (adresses.length === 0) {
    throw new Error(`Préchauffage : aucun lien sous ${liste} (données absentes ? lancer « make e2e-fixtures »)`);
  }
  return adresses;
}

async function deFront<T>(elements: T[], traiter: (element: T) => Promise<unknown>): Promise<void> {
  const restants = [...elements];
  await Promise.all(
    Array.from({ length: DE_FRONT }, async () => {
      for (let element = restants.shift(); element !== undefined; element = restants.shift()) await traiter(element);
    }),
  );
}

export default async function prechauffer(config: FullConfig): Promise<void> {
  const debut = Date.now();
  const contexte = await request.newContext({ baseURL: config.projects[0]!.use.baseURL });
  const aDemander: [string, number?][] = [...AUTRES];
  try {
    await deFront([...new Set([...ADRESSES_DISPONIBLES, DEMONSTRATIONS])], async (adresse) => {
      const page = await demander(contexte, adresse);
      if (adresse === DEMONSTRATIONS) {
        aDemander.push(...exiger(liens(page, adresse), adresse).map((demo): [string] => [demo]));
      } else if (LISTES_A_FICHES.includes(adresse)) {
        aDemander.push([exiger(liens(page, adresse), adresse)[0]!]);
      }
    });
    await deFront(aDemander, ([adresse, statut]) => demander(contexte, adresse, statut));
  } finally {
    await contexte.dispose();
  }
  const total = new Set([...ADRESSES_DISPONIBLES, DEMONSTRATIONS, ...aDemander.map(([adresse]) => adresse)]).size;
  console.log(`Préchauffage : ${total} adresses en ${Math.round((Date.now() - debut) / 1000)} s`);
}
