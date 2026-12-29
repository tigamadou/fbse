// `nombre` arrive déjà formaté par `formaterNombre` ; `n` ne sert qu'à l'accord
const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const compter = (un: string, plusieurs: string) => (nombre: string, n: number) =>
  `${nombre}\u00a0${accorder(n, un, plusieurs)}`;

const lieux = {
  titre: 'Lieux',
  legende: 'Annuaire des lieux',
  description:
    'Les salles et cybers où jouer au Bénin, référencés par la Fédération Béninoise des Sports Électroniques.',
  total: compter('lieu', 'lieux'),
  departements: compter('département', 'départements'),
  nomTotal: (n: number) => accorder(n, 'lieu', 'lieux'),
  recherche: 'Nom du lieu',
  filtres: {
    capacite: 'Capacité',
    toutesCapacites: 'Toutes les capacités',
    auMoins: (nombre: string) => `Au moins ${nombre}\u00a0places`,
    equipement: 'Équipement',
    tousEquipements: 'Tous les équipements',
  },
  tri: { 'tournois:desc': 'Tournois accueillis', 'nom:asc': 'Nom, A à Z' },
  places: compter('place', 'places'),
  postes: compter('poste', 'postes'),
  tournois: compter('tournoi', 'tournois'),
  homologue: 'Lieu homologué FBSE',
  itineraire: 'Itinéraire',
  nouvelOnglet: '(nouvel onglet)',
  galerie: {
    titre: 'Photos du lieu',
    plus: (n: number) => `+\u00a0${n}\u00a0${accorder(n, 'photo', 'photos')}`,
    moins: 'Masquer ces photos',
  },
  specs: {
    capacite: 'Capacité',
    postes: 'Postes',
    equipements: 'Équipement',
    connexion: 'Connexion',
    accessibilite: 'Accessibilité',
    horaires: 'Horaires',
    tournois: 'Tournois accueillis',
    personnes: compter('personne', 'personnes'),
  },
  // Les clés et leur ordre sont ceux de « Lieu.Equipement »
  equipements: {
    pc: 'PC',
    consoles: 'Consoles',
    'ecrans-144': 'Écrans 144 Hz',
    'sticks-arcade': 'Sticks arcade',
    videoprojecteur: 'Vidéoprojecteur',
    scene: 'Scène',
    diffusion: 'Diffusion en direct',
    climatisation: 'Climatisation',
    'secours-electrique': 'Secours électrique',
  },
  fiche: {
    voirTout: 'Voir tout',
    titrePage: (nom: string) => `${nom} — Lieux`,
    description: (nom: string, ville: string, departement: string) =>
      `${nom}, lieu de jeu à ${ville} (${departement}).`,
    caracteristiques: 'Caractéristiques',
    aVenir: 'Tournois en cours et à venir',
    passes: 'Tournois passés',
    responsable: 'Responsable',
    organiser: 'Organiser ici',
    partager: 'Partager ce lieu',
    organiserTexte: 'Ce lieu accueille des tournois. Déclarez le vôtre à la fédération.',
    declarer: 'Déclarer un tournoi',
    panne: { titre: 'Fiche indisponible', explication: 'La fiche de ce lieu n’a pas pu être chargée.' },
  },
  aucun: 'Aucun lieu trouvé',
  aucunPour: (recherche: string) => `Aucun lieu trouvé pour «\u00a0${recherche}\u00a0»`,
  vide: { titre: 'Aucun lieu pour le moment', explication: 'L’annuaire des lieux est encore vide.' },
  panne: { titre: 'Annuaire indisponible', explication: 'L’annuaire des lieux n’a pas pu être chargé.' },
  demo: {
    annuaire: { liste: 'Six lieux', vide: 'Liste vide' },
    entete: {
      titre: 'En-tête d’un lieu',
      complet: 'Homologué, avec coordonnées',
      sobre: 'Nom long, sans coordonnées',
      partager: 'Partager',
    },
    galerie: {
      titre: 'Galerie d’un lieu',
      une: 'Une photo',
      deux: 'Deux photos',
      trois: 'Trois photos',
      quatre: 'Quatre photos',
      douze: 'Douze photos',
      photo: (rang: number) => `Photo fictive ${rang}`,
    },
    specs: {
      titre: 'Caractéristiques d’un lieu',
      complet: 'Tout rempli',
      court: 'Deux lignes seulement',
      long: 'Textes de 160 caractères',
      langue: 'Saisie non traduite',
    },
    contact: {
      titre: 'Responsable d’un lieu',
      complet: 'Complet',
      telephone: 'Téléphone seul',
      long: 'Courriel très long',
    },
  },
};

export default lieux;
