// `nombre` arrive déjà formaté par `formaterNombre` ; `n` ne sert qu'à l'accord
const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const rang = (n: number) => (n === 1 ? '1er' : `${n}e`);
/** « place » est féminin : « 1re » */
const rangDePlace = (n: number) => (n === 1 ? '1re' : `${n}e`);

const resultats = {
  masque: 'Joueur non affiché',
  rang,
  place: (n: number) => `${rangDePlace(n)} place`,
  partagee: (de: number, a: number) => `${rangDePlace(de)} à ${rangDePlace(a)} place, partagée`,
  sansVainqueur: 'Pas de vainqueur\u00a0: les finalistes partagent la première place.',
  classement: 'Classement final',
  fil: 'Résultats des tournois',
  tournois: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'tournoi', 'tournois')}`,
  joueurs: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'joueur', 'joueurs')}`,
  teams: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'team', 'teams')}`,
  participants: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'participant', 'participants')}`,
  autres: (n: number) => `+\u00a0${n}`,
  /** Entre deux noms qui partagent une place */
  entreNoms: ', ',
};

export default resultats;
