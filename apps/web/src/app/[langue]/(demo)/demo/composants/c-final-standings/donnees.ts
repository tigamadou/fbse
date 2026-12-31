import type { Camp, PlaceFinale } from '@/api/resultats';

/** Camps et places fictifs de la démonstration. */
const joueur = (slug: string, nom: string, departement: string, team?: string): Camp => ({
  genre: 'joueur',
  slug,
  nom,
  nom_civil: null,
  tag: '',
  image: null,
  tete: null,
  departement: { cle: departement.toLowerCase(), nom: departement },
  team: team ? { slug: 'team', nom: team, tag: '' } : null,
});
const team = (slug: string, nom: string, departement: string): Camp => ({
  genre: 'team',
  slug,
  nom,
  nom_civil: null,
  tag: '',
  image: null,
  tete: null,
  departement: { cle: departement.toLowerCase(), nom: departement },
  team: null,
});
const place = (de: number, a: number, camp: Camp): PlaceFinale => ({ de, a, camp });
const MASQUE: Camp = { genre: 'masque' };

const KPAKPATO = joueur('kpakpato', 'Kpakpato', 'Littoral', 'Cotonou Titans');
const SENA = joueur('sena', 'Sèna', 'Ouémé');
const AYABA = joueur('ayaba', 'Ayaba', 'Atlantique');
const MAXI = joueur('maxi10', 'Maxi10', 'Zou');

export const EXEMPLES = {
  vainqueur: [
    place(1, 1, KPAKPATO),
    place(2, 2, SENA),
    place(3, 4, AYABA),
    place(3, 4, MAXI),
    place(5, 8, joueur('agbo', 'Agbo', 'Mono')),
    place(5, 8, joueur('keke', 'Kéké', 'Borgou')),
  ],
  sansVainqueur: [place(1, 2, KPAKPATO), place(1, 2, SENA), place(3, 3, AYABA)],
  masque: [
    place(1, 1, MASQUE),
    place(2, 2, SENA),
    place(3, 4, MASQUE),
    place(3, 4, MASQUE),
    place(129, 192, MASQUE),
  ],
  teams: [
    place(1, 1, team('lions', 'Atlantique Lions', 'Atlantique')),
    place(2, 2, team('titans', 'Cotonou Titans', 'Littoral')),
    place(3, 3, team('eagles', 'Borgou Eagles', 'Borgou')),
  ],
  suite: [place(51, 51, AYABA), place(65, 128, MAXI), place(129, 192, SENA)],
  long: [
    place(
      1,
      1,
      joueur(
        'long',
        'PseudoSansEspaceVraimentTrèsTrèsTrèsLongDeChampion',
        'Atlantique',
        'Les très patients Vaillants de Porto-Novo et d’Abomey-Calavi',
      ),
    ),
  ],
  vide: [],
} satisfies Record<string, PlaceFinale[]>;
