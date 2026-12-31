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
  demo: {},
};

export default match;
