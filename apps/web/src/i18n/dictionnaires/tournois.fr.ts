// `nombre` arrive déjà formaté par `formaterNombre` ; `n` ne sert qu'à l'accord
const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

const tournois = {
  titre: 'Tournois',
  legende: 'Annuaire des tournois',
  description: 'Les tournois d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.',
  total: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'tournoi', 'tournois')}`,
  nomTotal: (n: number) => accorder(n, 'tournoi', 'tournois'),
  recherche: 'Rechercher un tournoi, un lieu…',
  rechercheCourte: 'Rechercher',
  filtres: {
    statut: 'Statut',
    tousStatuts: 'En cours et à venir',
    label: 'Label',
    tousLabels: 'Tous les labels',
    categorie: 'Catégorie',
    toutesCategories: 'Toutes les catégories',
    periode: 'Période',
    toutesPeriodes: 'Toutes les périodes',
  },
  labels: { officiel: 'Officiel FBSE', homologue: 'Homologué FBSE', communautaire: 'Communautaire' },
  categories: { open: 'Open', feminin: 'Féminin', jeunes: 'Jeunes', veterans: 'Vétérans' },
  periodes: { '30-jours': '30 jours', '3-mois': '3 mois', saison: 'Saison en cours' },
  tri: { date: 'Date', participants: 'Participants', nom: 'Nom' },
  enLigne: 'En ligne',
  jeux: { titre: 'Filtrer par jeu', retirer: '(sélectionné, retirer)' },
  ligne: {
    autres: (n: number) => `+\u00a0${n}`,
    au: (date: string) => `au ${date}`,
    duel: '1v1',
    teams: 'Teams',
    formats: 'Plusieurs formats',
    teamsDe: (n: number) => `Teams de ${n}`,
    inscrits: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'inscrit', 'inscrits')}`,
    surPlaces: (nombre: string, places: string) => `${nombre}\u00a0/\u00a0${places}\u00a0inscrits`,
    places: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'place', 'places')}`,
    ouverture: (date: string) => `ouverture le ${date}`,
  },
  aucun: {
    titre: 'Aucun tournoi ne correspond à ces filtres',
    explication: 'Essayez d’élargir la période, de retirer un jeu ou de changer de statut.',
  },
  aucunPour: (recherche: string) => `Aucun tournoi trouvé pour «\u00a0${recherche}\u00a0»`,
  effacerFiltres: 'Effacer les filtres',
  aVenirVide: {
    titre: 'Aucun tournoi en cours ni à venir',
    explication: 'Les tournois terminés restent consultables.',
    action: 'Voir les tournois terminés',
  },
  vide: { titre: 'Aucun tournoi pour le moment', explication: 'Aucun tournoi n’est annoncé.' },
  panne: { titre: 'Annuaire indisponible', explication: 'L’annuaire des tournois n’a pas pu être chargé.' },
  demo: {
    jeux: {
      titre: 'Filtre par jeu',
      exemple: 'Puces de jeux, filtres et tri',
      nomLong: 'Les Chroniques des royaumes anciens, édition des champions',
    },
    annuaire: { titre: 'Annuaire des tournois', exemple: 'Statuts, labels et cas limites', vide: 'Sans tournoi' },
  },
};

export default tournois;
