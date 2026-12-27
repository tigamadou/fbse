import type { DepartementCite } from '@/api/annuaires';
import type { FicheLieu, LigneLieu, PhotoDeLieu } from '@/api/lieux';
import { imageDemo } from '../c-photo/images';

// Données fictives : lieux inventés
export const LITTORAL: DepartementCite = { cle: 'littoral', nom: 'Littoral' };
const OUEME: DepartementCite = { cle: 'oueme', nom: 'Ouémé' };
const BORGOU: DepartementCite = { cle: 'borgou', nom: 'Borgou' };

/** Nom de 80 caractères */
export const NOM_LONG = 'Espace des joueurs et des spectateurs de la grande lagune de Porto-Novo et Ouémé';
const VILLE_LONGUE = 'Sèmè-Podji-les-Deux-Rives-de-la-Grande-Lagune-du-Sud-Est';

const photo = (numero: 1 | 2 | 3): PhotoDeLieu => ({ image: imageDemo(numero), description: '', langue: 'fr' });

const lieu = (slug: string, partiel: Partial<LigneLieu> = {}): LigneLieu => ({
  slug,
  nom: 'Cyber Lagune',
  ville: 'Cotonou',
  departement: LITTORAL,
  capacite: 80,
  postes: 24,
  tournois: 3,
  photo: photo(1),
  ...partiel,
});

export const LIEUX: LigneLieu[] = [
  lieu('lagune'),
  lieu('sobre', {
    nom: 'Salle sobre',
    ville: 'Parakou',
    departement: BORGOU,
    capacite: null,
    postes: null,
    tournois: 0,
    photo: null,
  }),
  lieu('long', { nom: NOM_LONG, ville: 'Porto-Novo', departement: OUEME, photo: photo(2) }),
  lieu('ville', { nom: 'Maison des jeux', ville: VILLE_LONGUE, departement: OUEME, photo: photo(3) }),
  lieu('arene', { nom: 'Arène fictive', capacite: 2000, postes: 32, tournois: 14, photo: photo(2) }),
  lieu('ferme', { nom: 'Lieu sans page', capacite: 1, postes: 1, tournois: 1, photo: photo(3) }),
];

/** La fiche d'un lieu fictif, complète ; chaque démonstration en change ce qu'elle montre. */
export const fiche = (partiel: Partial<FicheLieu> = {}): FicheLieu => ({
  slug: 'lagune',
  nom: 'Cyber Lagune',
  ville: 'Cotonou',
  departement: LITTORAL,
  capacite: 80,
  postes: 24,
  adresse: 'Rue 0.000, quartier fictif',
  latitude: 6.3604,
  longitude: 2.4632,
  homologue: true,
  detail_postes: '16 consoles, 8 PC',
  equipements: ['ecrans-144', 'sticks-arcade', 'videoprojecteur'],
  precision_equipements: 'sticks sur demande',
  connexion: 'Fibre 200 Mb/s · secours mobile',
  accessibilite: 'Rez-de-chaussée, accès fauteuil',
  horaires: 'Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h',
  langue: 'fr',
  photos: [],
  responsable: { nom: 'Personne Fictive', telephone: '+229 01 00 00 00 00', courriel: 'contact@cyber-lagune.example' },
  accueille_tournois: true,
  tournois: { nombre: 3, a_venir: [], passes: [] },
  lien: { prefixe: 'l', code: 'lag' },
  ...partiel,
});
