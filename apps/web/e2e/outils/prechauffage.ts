import { type APIRequestContext, type APIResponse, type FullConfig, request } from '@playwright/test';
import { ADRESSES_DISPONIBLES } from './adresses';

/**
 * Demande une fois chaque route avant les tests. Le site testé tourne en « next dev », qui compile une route à sa
 * première demande : dans un test, cette compilation s'ajoute à la navigation attendue (un clic puis « toHaveURL ») et
 * peut dépasser ses 5 s sur une machine chargée. Aucune redirection n'est suivie : les liens courts comptent leurs
 * visites, aucun n'est demandé ici.
 *
 * Le préchauffage ne juge aucune réponse, les tests s'en chargent : sur une machine chargée, le serveur peut dépasser les
 * 3 s qu'une page accorde à l'API et la rendre indisponible ou introuvable, sa route étant compilée. Seule une demande
 * restée sans réponse l'arrête.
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

// Routes qu'aucune liste n'annonce
const AUTRES = [
  '/',
  '/demo/composants/planche',
  '/demo/erreur',
  '/demo/fiche/otk3',
  '/demo/fiche/panne',
  '/demo/mesure',
  '/indisponible',
  '/lien-supprime',
  // La page des adresses sans route
  '/inconnu',
  '/contact/qr.svg',
  '/qr/k/tkc.svg',
  '/qr/k/tkc',
  '/qr/k/tkc/wa',
  '/qr/k/tkc/wa.svg',
];

async function demander(contexte: APIRequestContext, adresse: string): Promise<APIResponse> {
  try {
    return await contexte.get(adresse, { maxRedirects: 0, timeout: DELAI });
  } catch (cause) {
    throw new Error(`Préchauffage : ${adresse} n'a pas répondu en ${DELAI / 1000} s`, { cause });
  }
}

/** Premiers segments distincts des liens d'une page placés sous « chemin ». */
function liens(page: string, chemin: string): string[] {
  const motif = new RegExp(`href="(${chemin}/[a-z0-9-]+)"`, 'g');
  return [...new Set(Array.from(page.matchAll(motif), (trouve) => trouve[1]!))];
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
  const compiler = (adresses: string[]) => deFront(adresses, (adresse) => demander(contexte, adresse));
  const connues = [...new Set([...ADRESSES_DISPONIBLES, DEMONSTRATIONS, ...AUTRES])];
  const fiches: string[] = [];
  try {
    await compiler(connues);
    // Les listes sont relues une fois tout compilé : leurs liens donnent les fiches et les démonstrations
    await deFront([...LISTES_A_FICHES, DEMONSTRATIONS], async (liste) => {
      const trouvees = liens(await (await demander(contexte, liste)).text(), liste);
      if (trouvees.length === 0) {
        console.warn(`Préchauffage : aucun lien sous ${liste} (page indisponible, ou « make e2e-fixtures » à lancer)`);
      }
      // Une démonstration par composant, mais une seule fiche par liste : les fiches d'une liste partagent leur route
      fiches.push(...(liste === DEMONSTRATIONS ? trouvees : trouvees.slice(0, 1)));
    });
    await compiler(fiches);
  } finally {
    await contexte.dispose();
  }
  const total = new Set([...connues, ...fiches]).size;
  console.log(`Préchauffage : ${total} adresses en ${Math.round((Date.now() - debut) / 1000)} s`);
}
