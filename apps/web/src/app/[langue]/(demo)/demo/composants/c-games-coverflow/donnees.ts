import type { Accueil } from '@/api/contenus';
import { imageDemo } from '../c-photo/images';

type Jeux = Accueil['jeux'];

const EXEMPLES = [
  ['Jeu Alpha', 'ALP'],
  ['Jeu Bravo', 'MLBB'],
  ['Jeu Charlie', 'CHR'],
  ['Jeu Delta', 'DLT'],
  ['Jeu Echo', 'ECH'],
  ['Jeu Foxtrot', 'FXT'],
] as const;

const LONGS = [
  ['Jeu Alpha des Championnats Nationaux par Équipes', 'ALP'],
  ['Jeu Interdisciplinaritecompetitive', 'BRAVO'],
  ['Jeu Charlie : la Grande Ligue des Associations', 'CHR'],
] as const;

const composer = (noms: readonly (readonly [string, string])[], avecImages: boolean): Jeux =>
  noms.map(([nom, code], i) => ({
    slug: `jeu-${i + 1}`,
    nom,
    code,
    image: avecImages ? imageDemo(((i % 5) + 1) as 1 | 2 | 3 | 4 | 5) : null,
  }));

export const six = composer(EXEMPLES, true);
export const sansImage = composer(EXEMPLES, false);
export const deux = composer(EXEMPLES.slice(0, 2), true);
export const un = composer(EXEMPLES.slice(0, 1), true);
export const longs = composer(LONGS, true);
