/** Données fictives des démonstrations de la fiche match, partagées avec leurs tests. */
import type { Camp, Confrontations, FicheMatch, Manche } from '@/api/matchs';
import type { CampNomme } from '@/api/matchs-camp';
import type { ImageServie } from '@/api/images';

const AVATAR: ImageServie = {
  adresse: '/demo/photo-1-480.svg',
  largeur: 480,
  hauteur: 480,
  partage: '/demo/photo-1-1200.svg',
  declinaisons: [{ largeur: 480, adresse: '/demo/photo-1-480.svg' }],
};

export function joueur(nom: string, autres: Partial<CampNomme> = {}): CampNomme {
  return {
    genre: 'joueur',
    slug: nom.toLowerCase(),
    nom,
    nom_civil: null,
    tag: '',
    image: null,
    tete: null,
    departement: { cle: 'oueme', nom: 'Ouémé' },
    team: null,
    ...autres,
  };
}

export const KPAKPATO = joueur('Kpakpato', {
  image: AVATAR,
  nom_civil: 'Jean Fictif',
  tete: 1,
  departement: { cle: 'littoral', nom: 'Littoral' },
  team: { slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN' },
});
export const ZANGBETO = joueur('Zangbéto');
export const MASQUE: Camp = { genre: 'masque' };

/** La grande finale de la maquette, terminée 3 – 2. */
export function fiche(partiel: Partial<FicheMatch> = {}): FicheMatch {
  return {
    numero: 28,
    tableau: 'grande-finale',
    groupe: null,
    tour: 1,
    tours: 2,
    journee: null,
    position: 1,
    manches: 5,
    format: 'double',
    horaire: '2026-10-04T17:30:00Z',
    poste: 'Poste 1',
    etat: 'termine',
    a: KPAKPATO,
    b: ZANGBETO,
    score: [3, 2],
    vainqueur: 'a',
    forfait: '',
    corrige: false,
    suites: { vainqueur: null, perdant: null },
    tournoi: { slug: 'open-national', nom: 'Open National Tekken 8', langue: 'fr', debut: '2026-10-03' },
    jeu: { slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' },
    phase: 1,
    detail: [],
    capture: null,
    corrige_le: null,
    precedent: 27,
    suivant: null,
    confrontations: null,
    ...partiel,
  };
}

export const manche = (ordre: number, score: [number, number] | null, a = '', b = ''): Manche => ({
  ordre,
  score,
  personnages: [a, b],
  vainqueur: score === null ? null : score[0] > score[1] ? 'a' : 'b',
});

/** Les cinq manches de la maquette. */
export const CINQ_MANCHES: Manche[] = [
  manche(1, [3, 1], 'Jin', 'Kazuya'),
  manche(2, [2, 3], 'Jin', 'Kazuya'),
  manche(3, [3, 2], 'Jin', 'Reina'),
  manche(4, [1, 3], 'Bryan', 'Reina'),
  manche(5, [3, 0], 'Jin', 'Kazuya'),
];

const confrontation = (
  slug: string,
  nom: string,
  numero: number,
  jour: string,
  score: [number, number],
): Confrontations['derniers'][number] => ({
  tournoi: { slug, nom, langue: 'fr' },
  numero,
  jour,
  format: 'double',
  tableau: 'grande-finale',
  tour: 1,
  tours: 2,
  groupe: null,
  journee: null,
  score,
});

export const CONFRONTATIONS: Confrontations = {
  total: 6,
  gagnes: [4, 2],
  depuis: 2025,
  derniers: [
    confrontation('etape-2', 'Étape 2', 28, '2026-10-04', [3, 2]),
    confrontation('etape-1', 'Étape 1', 26, '2026-09-13', [2, 3]),
    confrontation('monthly-8', 'Tekken Cotonou Monthly #8', 15, '2026-08-23', [2, 0]),
    confrontation('coupe-oueme', 'Coupe de l’Ouémé', 7, '2026-08-09', [1, 2]),
    confrontation('national-2025', 'Championnat national 2025', 4, '2025-12-14', [2, 1]),
  ],
};
