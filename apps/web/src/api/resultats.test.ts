import { expect, test } from 'vitest';
import type { Camp, FilResultats, MatchServi, ResultatsTournoi } from './resultats';

const joueur = {
  genre: 'joueur' as const,
  slug: 'kpakpato',
  nom: 'Kpakpato',
  nom_civil: null,
  tag: '',
  image: null,
  tete: 1,
  departement: { cle: 'littoral', nom: 'Littoral' },
  team: null,
};

const match = {
  numero: 3,
  tableau: 'gagnants',
  groupe: null,
  tour: 2,
  tours: 2,
  journee: null,
  position: 1,
  manches: 3,
  format: 'simple',
  horaire: null,
  poste: '',
  etat: 'termine',
  a: joueur,
  b: { genre: 'masque' },
  score: [2, 1],
  vainqueur: 'a',
  forfait: '',
  corrige: false,
  suites: { vainqueur: null, perdant: null },
} satisfies MatchServi;

const page = { base: 2, total: 2, page: 1, par_page: 50 };
const jeu = { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' };

const resultats = {
  ...page,
  jeu: 'tekken-8',
  jeux: [jeu],
  places: [
    { de: 1, a: 1, camp: joueur },
    { de: 2, a: 2, camp: { genre: 'masque' } },
  ],
  derniers: [match],
  corrige_le: null,
} satisfies ResultatsTournoi;

// Variable non annotée : « phases » s'ajoute à LigneTournoi avec un autre lot, les deux formes compilent
const tournoi = {
  slug: 'open-tekken',
  nom: 'Open Tekken',
  langue: 'fr' as const,
  debut: '2099-10-04',
  fin: '2099-10-04',
  statut: 'termine' as const,
  label: 'officiel' as const,
  categorie: 'open' as const,
  jeux: [jeu],
  format: null,
  en_ligne: false,
  lieu: 'Palais des Sports, Cotonou',
  departement: null,
  inscrits: 64,
  places: null,
  ouverture: null,
  phases: [] as ('poules' | 'championnat' | 'simple' | 'double')[],
};

const fil = {
  ...page,
  lignes: [{ tournoi, jeu, participants: 64, podium: resultats.places }],
  filtres: { jeux: [jeu], departements: [] },
} satisfies FilResultats;

test('les types des résultats acceptent des réponses complètes', () => {
  expect(resultats.places).toHaveLength(2);
  expect(fil.lignes[0]!.participants).toBe(64);
});

test('un camp non affichable ne porte que son genre', () => {
  // @ts-expect-error : aucun autre champ sur un camp masqué
  const fuite: Camp = { genre: 'masque', nom: 'x' };

  expect(fuite.genre).toBe('masque');
});
