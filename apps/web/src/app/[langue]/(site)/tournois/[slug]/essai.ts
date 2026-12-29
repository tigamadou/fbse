// Données et fausse API partagées par les tests des deux pages.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { vi } from 'vitest';
import type { FicheTournoi, ParticipantsTournoi } from '@/api/fiche-tournoi';
import { PAGES } from '@/config/navigation';

const IMAGE = {
  adresse: 'https://images.test/coupe.webp',
  largeur: 1440,
  hauteur: 480,
  declinaisons: [],
  partage: 'https://images.test/coupe.jpg',
};

export const fiche = (autres: Partial<FicheTournoi> = {}): FicheTournoi => ({
  slug: 'coupe-fictive',
  nom: 'Coupe fictive',
  langue: 'fr',
  debut: '2027-01-10',
  fin: '2027-01-10',
  statut: 'a-venir',
  label: 'officiel',
  categorie: 'open',
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 112,
  ouverture: null,
  heure: '10:00',
  jeux: [
    {
      slug: 'jeu-un',
      nom: 'Jeu Un',
      code: 'J1',
      participants: 'joueurs',
      titulaires: null,
      places: 128,
      inscrits: 112,
    },
  ],
  image: IMAGE,
  organisateur: { slug: 'communaute', nom: 'Communauté fictive' },
  lieu_accueil: {
    slug: 'salle',
    nom: 'Salle fictive',
    ville: 'Cotonou',
    adresse: 'Rue fictive 1',
    latitude: 6.36,
    longitude: 2.43,
  },
  presentation: 'Présentation fictive.',
  deroule: [{ titre: 'Poules', phrase: 'Poules de huit.', horaire: '10 h' }],
  reglement: { points: ['Point fictif'], document: null },
  accueil: 'Dès 9 h.',
  materiel: 'Manettes.',
  spectateurs: 'Entrée libre.',
  age_minimum: 13,
  participation: 0,
  cloture: null,
  annulation: '',
  lien: { prefixe: 't', code: 'cpf' },
  ...autres,
});

export const participants = (autres: Partial<ParticipantsTournoi> = {}): ParticipantsTournoi => ({
  base: 112,
  total: 109,
  page: 1,
  par_page: 48,
  jeu: 'jeu-un',
  format: { participants: 'joueurs', titulaires: null },
  non_affiches: 3,
  joueurs: [{ slug: 'joueur-un', pseudo: 'Joueur_Un', nom: null, image: null, departement: null, teams: [] }],
  teams: [],
  ...autres,
});

const LIEN = {
  prefixe: 't',
  code: 'cpf',
  adresse_courte: 'https://fbse.bj/t/cpf',
  page: '/tournois/coupe-fictive',
  titre: 'Coupe fictive',
  surtitre: 'Tournoi',
  langue: 'fr',
};

type Reponse<T> = { statut: number; corps: T };

export type FausseApi = {
  demandes: string[];
  fiche: Reponse<FicheTournoi>;
  participants: Reponse<ParticipantsTournoi>;
  lien: number;
  arreter: () => void;
};

const OUVERTES = ['tournois', 'lieux', 'communautes', 'contact'] as const;

/** La fausse API et le registre : seuls lieux, communautés et contact sont ouverts. À arrêter après chaque test. */
export async function demarrer(): Promise<FausseApi> {
  const avant = OUVERTES.map((cle) => PAGES[cle].disponible);
  PAGES.tournois.disponible = false;
  PAGES.lieux.disponible = true;
  PAGES.communautes.disponible = true;
  PAGES.contact.disponible = true;

  let serveur: Server | undefined = undefined;
  const api: FausseApi = {
    demandes: [],
    fiche: { statut: 200, corps: fiche() },
    participants: { statut: 200, corps: participants() },
    lien: 200,
    arreter: () => {
      OUVERTES.forEach((cle, rang) => (PAGES[cle].disponible = avant[rang]!));
      vi.restoreAllMocks();
      vi.unstubAllEnvs();
      serveur?.closeAllConnections();
      serveur?.close();
    },
  };
  serveur = createServer((requete, sortie) => {
    api.demandes.push(requete.url!);
    const chemin = requete.url!.split('?')[0]!;
    const { statut, corps } = chemin.startsWith('/api/v1/liens/')
      ? { statut: api.lien, corps: LIEN }
      : chemin.endsWith('/participants')
        ? api.participants
        : api.fiche;
    sortie.writeHead(statut, { 'Content-Type': 'application/json' }).end(JSON.stringify(corps));
  });
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  return api;
}

// Le panneau Partager, fermé, porte son propre titre : il n'est pas un bloc de la page
export const titres = (html: string) =>
  [...html.replace(/<dialog[\s\S]*?<\/dialog>/g, '').matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre);
export const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
