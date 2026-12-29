import type { DepartementCite, JeuCite, LigneTeam } from '@/api/annuaires';

// Données fictives : teams et jeux inventés
export const JEUX: JeuCite[] = [
  { slug: 'combat', nom: 'Jeu de combat', code: 'JDC' },
  { slug: 'football', nom: 'Jeu de football', code: 'JDF' },
  { slug: 'strategie', nom: 'Jeu de stratégie', code: 'JDS' },
  { slug: 'course', nom: 'Jeu de course', code: 'JCO' },
  { slug: 'arene', nom: 'Jeu d’arène', code: 'JDA' },
];
export const DEPARTEMENTS: DepartementCite[] = [
  { cle: 'borgou', nom: 'Borgou' },
  { cle: 'collines', nom: 'Collines' },
  { cle: 'littoral', nom: 'Littoral' },
  { cle: 'oueme', nom: 'Ouémé' },
];
/** Les teams affiliées à un club */
export const AFFILIEES = ['akpakpa', 'titans'];

const [combat, football] = JEUX as [JeuCite, JeuCite];
const [borgou, collines, littoral, oueme] = DEPARTEMENTS as [
  DepartementCite,
  DepartementCite,
  DepartementCite,
  DepartementCite,
];

const team = (
  slug: string,
  nom: string,
  tag: string,
  ville: string,
  departement: DepartementCite,
  jeux: JeuCite[],
  membres: number,
  creation: string | null,
  tournois = 0,
): LigneTeam => ({ slug, nom, tag, logo: null, ville, departement, jeux, membres, creation, tournois });

export const TEAMS: LigneTeam[] = [
  team('akpakpa', 'Akpakpa FC', 'AKP', 'Cotonou', littoral, [combat], 1, '2025-06', 3),
  team('borgou', 'Borgou Eagles', 'BRG', 'Parakou', borgou, JEUX, 14, '2025-02', 1234),
  team('titans', 'Cotonou Titans', 'CTN', 'Cotonou', littoral, [combat, football], 8, '2024-01', 12),
  team('dassa', 'Dassa Zone', 'DSZ', 'Dassa-Zoumè', collines, [], 0, null),
  // Nom de 60 caractères et plus, tag de cinq lettres
  team(
    'gardiens',
    'Les Gardiens des Nuits de Porto-Novo et de la vallée de l’Ouémé',
    'GNPNV',
    'Porto-Novo',
    oueme,
    [combat],
    6,
    '2026-03',
    1,
  ),
];
