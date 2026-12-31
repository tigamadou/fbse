const pluriel = (n: number) => (n > 1 ? 's' : '');

const match = {
  /** Mêmes mots que le bracket. */
  camp: {
    masque: 'Joueur non affiché',
    exempt: 'exempté',
    aDeterminer: 'à déterminer',
    vainqueurDe: (n: number) => `vainqueur de M${n}`,
    perdantDe: (n: number) => `perdant de M${n}`,
  },
  vainqueur: 'Vainqueur',
  forfait: 'Forfait',
  doubleForfait: 'Double forfait',
  nul: 'Match nul',
  forfaitDe: (nom: string) => `Forfait : ${nom}`,
  annule: 'Match annulé',
  victoire: 'Victoire',
  defaite: 'Défaite',
  bo: (n: number) => `BO${n}`,
  contre: 'contre',
  /** Suite du nom accessible d'une ligne qui mène à la fiche. */
  affiche: (a: string, b: string) => `, ${a} contre ${b}`,
  corrige: (date: string) => `Résultat corrigé le ${date}`,
  infos: { tournoi: 'Tournoi', phase: 'Phase', date: 'Date', heure: 'Heure', poste: 'Poste', heureDuBenin: '' },
  sansTeam: 'Sans team',
  manches: {
    legende: 'Manche par manche',
    manche: 'Manche',
    score: 'Score',
    gagnant: 'Gagnant',
    personnages: (nom: string) => `Personnage de ${nom}`,
    enCours: 'En cours',
  },
  mancheN: (n: number) => `Manche ${n}`,
  confrontations: {
    total: (n: number, annee: number) => `${n} match${pluriel(n)} depuis ${annee}`,
    nuls: (n: number) => `dont ${n} nul${pluriel(n)}`,
    liste: 'Dernières confrontations',
  },
  page: {
    capture: 'Capture du résultat',
    agrandir: 'Agrandir',
    precedent: 'Match précédent',
    suivant: 'Match suivant',
    aucun: 'Aucun',
    retour: 'Retour au bracket',
  },
  demo: {
    ligne: 'Contexte, lien et mention',
    manches: {
      titre: 'Manche par manche',
      complet: 'Cinq manches',
      sansPersonnages: 'Sans personnages',
      enCours: 'En cours',
      long: 'Noms longs et camps non affichés',
    },
    confrontations: {
      titre: 'Confrontations',
      complet: 'Six matchs',
      unSeul: 'Un seul match',
      nuls: 'Avec des nuls',
      sansLien: 'Sans lien',
    },
    liste: { titre: 'Liste de matchs', tournoi: 'D’un tournoi', profil: 'D’un profil', longs: 'Noms longs' },
    entete: {
      titre: 'En-tête d’un match',
      tour: 'Grande finale',
      termine: 'Terminé',
      direct: 'En direct',
      aVenir: 'En attente',
      forfait: 'Forfait',
      double: 'Double forfait',
      nul: 'Match nul',
      masque: 'Joueurs non affichés',
      teams: 'Teams et noms longs',
    },
  },
};

export default match;
