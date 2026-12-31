import type { Camp, FilResultats, PlaceFinale } from '@/api/resultats';

/** Tournois, camps et places fictifs de la démonstration. */
const jeu = (slug: string, nom: string, code: string) => ({ slug, nom, code });
const TEKKEN = jeu('tekken-8', 'Tekken 8', 'TK8');
const MLBB = jeu('mlbb', 'Mobile Legends', 'MLBB');
const EAFC = jeu('ea-fc', 'EA FC 27', 'FC27');

const camp = (nom: string, genre: 'joueur' | 'team' = 'joueur'): Camp => ({
  genre,
  slug: nom.toLowerCase(),
  nom,
  nom_civil: null,
  tag: '',
  image: null,
  tete: null,
  departement: null,
  team: null,
});
const team = (nom: string) => camp(nom, 'team');
const place = (de: number, a: number, qui: Camp): PlaceFinale => ({ de, a, camp: qui });
const podium = (...camps: Camp[]) => camps.map((qui, rang) => place(rang + 1, rang + 1, qui));
const MASQUE: Camp = { genre: 'masque' };

type Ligne = FilResultats['lignes'][number];

function ligne(
  slug: string,
  nom: string,
  fin: string,
  joue: typeof TEKKEN,
  participants: number,
  places: PlaceFinale[],
  autres: Partial<Ligne['tournoi']> = {},
): Ligne {
  // Variable non annotée : « phases » s'ajoute à LigneTournoi avec un autre lot, les deux formes compilent
  const tournoi = {
    slug,
    nom,
    langue: 'fr' as const,
    debut: fin,
    fin,
    statut: 'termine' as const,
    label: 'officiel' as const,
    categorie: 'open' as const,
    jeux: [joue],
    format: { participants: 'joueurs' as const, titulaires: null },
    en_ligne: false,
    lieu: 'Palais des Sports, Cotonou',
    departement: null,
    inscrits: participants,
    places: null,
    ouverture: null,
    phases: [] as ('poules' | 'championnat' | 'simple' | 'double')[],
    ...autres,
  };
  return { tournoi, jeu: joue, participants, podium: places };
}

const EN_LIGNE = { en_ligne: true, lieu: '', format: { participants: 'teams' as const, titulaires: 5 } };
const DEUX_JEUX = { jeux: [TEKKEN, EAFC], label: 'homologue' as const, format: null };

export const LIGNES: Ligne[] = [
  ligne(
    'open-national',
    'Open National Tekken 8 — Étape 2',
    '2099-10-04',
    TEKKEN,
    64,
    podium(camp('Kpakpato'), camp('Zangbéto'), camp('Ayaba')),
  ),
  ligne(
    'scrims',
    'MLBB Scrims du samedi #12',
    '2099-10-04',
    MLBB,
    16,
    podium(team('Atlantique Lions'), team('Cotonou Titans'), team('Borgou Eagles')),
    { ...EN_LIGNE, label: 'communautaire' },
  ),
  ligne(
    'coupe-oueme',
    'Coupe Ouémé',
    '2099-10-03',
    TEKKEN,
    32,
    [place(1, 2, camp('Sèna')), place(1, 2, camp('Maxi10')), place(3, 4, camp('Kéké')), place(3, 4, camp('Agbo'))],
    DEUX_JEUX,
  ),
  ligne(
    'coupe-oueme',
    'Coupe Ouémé',
    '2099-10-03',
    EAFC,
    12,
    [
      place(1, 1, camp('Dossou_FC')),
      place(2, 2, camp('LuluCR')),
      ...['Agossou', 'Tchokpon', 'Gbèto', 'Vignon', 'Houéfa', 'Azonhiho'].map((nom) => place(3, 8, camp(nom))),
    ],
    DEUX_JEUX,
  ),
  ligne(
    'jeunes',
    'Challenge des Jeunes',
    '2099-09-27',
    EAFC,
    24,
    [place(1, 1, MASQUE), place(2, 2, MASQUE), place(3, 4, MASQUE), place(3, 4, MASQUE)],
    { lieu: 'Institut Français, Cotonou' },
  ),
  ligne(
    'long',
    'Championnats intercontinentaux des sélections nationales de sports électroniques par équipes',
    '2099-09-27',
    MLBB,
    1280,
    podium(team('Les très patients Vaillants de Porto-Novo et d’Abomey-Calavi'), MASQUE),
    { lieu: 'Centre culturel et sportif des Vaillants de la commune d’Abomey-Calavi', format: null },
  ),
];
