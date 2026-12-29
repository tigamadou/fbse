// Les nombres arrivent déjà formatés par `formaterNombre` ; la valeur brute ne sert qu'à l'accord
const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

const ficheTournoi = {
  filAriane: 'Fil d’Ariane',
  accueil: 'Accueil',
  annuaire: 'Tournois',
  competitions: 'Compétitions',
  titrePage: (nom: string) => `${nom} — Tournois`,
  description: (nom: string) => `Le tournoi ${nom} de la Fédération Béninoise des Sports Électroniques.`,
  onglets: { nom: 'Sections du tournoi', presentation: 'Présentation', participants: 'Participants' },
  blocs: {
    presentation: 'Présentation',
    deroule: 'Déroulé',
    reglement: 'Règlement',
    informations: 'Informations pratiques',
    partager: 'Partager le tournoi',
  },
  entete: {
    jeu: 'Jeu',
    jeux: 'Jeux',
    date: 'Date',
    lieu: 'Lieu',
    organisateur: 'Organisateur',
    inscrits: 'Inscrits',
  },
  homologue: 'Homologué FBSE',
  categories: { feminin: 'Féminin', jeunes: 'Jeunes', veterans: 'Vétérans' },
  solo: '1v1',
  teams: (titulaires: number | null) => (titulaires === null ? 'Teams' : `Teams de ${titulaires}`),
  // En français, l'heure du Bénin va de soi
  heureDuBenin: '',
  ouverture: (date: string) => `Ouverture le ${date}`,
  inscrits: (nombre: string, n: number) => `${nombre}\u00a0${accorder(n, 'inscrit', 'inscrits')}`,
  agenda: 'Ajouter à mon agenda',
  contacter: 'Contacter l’organisateur',
  reglement: { complet: 'Règlement complet', langueFichier: { fr: 'en français', en: 'en anglais' } },
  infos: {
    accueil: 'Accueil et pointage',
    materiel: 'Matériel',
    spectateurs: 'Spectateurs',
    age: 'Âge minimum',
    participation: 'Participation',
    cloture: 'Clôture des inscriptions',
    ans: (n: number) => `${n}\u00a0ans`,
    gratuite: 'Gratuite',
    francs: (nombre: string) => `${nombre}\u00a0F\u00a0CFA`,
  },
  itineraire: 'Itinéraire',
  nouvelOnglet: '(nouvel onglet)',
  participants: {
    filtre: 'Jeu',
    titrePage: (nom: string) => `Participants — ${nom} — Tournois`,
    description: (nom: string) => `Les participants du tournoi ${nom}.`,
    jeuVide: 'Aucun inscrit dans ce jeu pour le moment.',
    nomParticipants: (n: number) => accorder(n, 'participant', 'participants'),
    nomTeams: (n: number) => accorder(n, 'team', 'teams'),
    team: 'Team',
    teams: 'Teams',
    alignes: 'Joueurs alignés',
    /** `b` inscrits, dont `n` non affichés. La phrase est la même sur toutes les pages. */
    masques: (base: string, b: number, masques: string, n: number) => {
      const inscrits = `${base}\u00a0${accorder(b, 'inscrit', 'inscrits')}`;
      if (n >= b) return `${inscrits}, ${accorder(b, 'non affiché', 'tous non affichés')}`;
      return `${inscrits}, dont ${masques}\u00a0${accorder(n, 'non affiché', 'non affichés')}`;
    },
    teamsMasquees: (base: string, b: number, masquees: string, n: number) => {
      const inscrites = `${base}\u00a0${accorder(b, 'team inscrite', 'teams inscrites')}`;
      if (n >= b) return `${inscrites}, ${accorder(b, 'non affichée', 'toutes non affichées')}`;
      return `${inscrites}, dont ${masquees}\u00a0${accorder(n, 'non affichée', 'non affichées')}`;
    },
  },
  panne: {
    titre: 'Tournoi',
    indisponible: 'Page du tournoi indisponible',
    explication: 'La page de ce tournoi n’a pas pu être chargée.',
  },
  demo: {
    partager: 'Partager',
    entete: {
      titre: 'En-tête d’un tournoi',
      complet: 'Fiche complète',
      multi: 'Trois jeux, nom long',
      annule: 'Annulé',
      sobre: 'En ligne, sans image ni heure',
      lieuSansFiche: 'Lieu et communauté non publiés',
    },
    etapes: { titre: 'Déroulé d’un tournoi', trois: 'Trois étapes', six: 'Six étapes, textes longs' },
    reglement: {
      titre: 'Règlement d’un tournoi',
      complet: 'Points et document',
      points: 'Points seuls',
      document: 'Document seul',
    },
    infos: {
      titre: 'Informations pratiques d’un tournoi',
      complet: 'Fiche complète',
      enLigne: 'En ligne, sans textes',
      long: 'Textes longs, participation payante',
    },
    participants: {
      titre: 'Participants d’un tournoi',
      joueurs: 'Joueurs',
      teams: 'Teams',
      masques: 'Certains non affichés',
      personne: 'Aucun affichable',
    },
  },
};

export default ficheTournoi;
