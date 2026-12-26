const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

const ficheJeu = {
  titreOfficiel: 'Titre officiel FBSE',
  horsTitres: 'Ce jeu ne fait plus partie des titres officiels.',
  pegi: (age: number) => `PEGI ${age}`,
  reglement: (format: string) => `Règlement fédéral · ${format}`,
  langueFichier: { fr: 'en français', en: 'en anglais' },
  chiffres: {
    titre: 'Chiffres',
    tournois: (n: number) => pluriel(n, 'tournoi organisé', 'tournois organisés'),
    joueurs: (n: number) => pluriel(n, 'joueur', 'joueurs'),
    teams: (n: number) => pluriel(n, 'team', 'teams'),
    communautes: (n: number) => pluriel(n, 'communauté', 'communautés'),
  },
  aPropos: 'À propos',
  aVenir: 'Tournois à venir',
  teams: 'Teams actives',
  communautes: 'Communautés',
  passes: 'Tournois passés',
  voirTout: 'Voir tout',
  membres: (nombre: string, n: number) => `${nombre} ${pluriel(n, 'membre', 'membres')}`,
  titrePage: (nom: string) => `${nom} — Jeux`,
  description: (nom: string) => `${nom} au Bénin : la page du jeu à la Fédération Béninoise des Sports Électroniques.`,
  image: (nom: string) => `Visuel du jeu ${nom}`,
  panne: {
    titre: 'Jeu',
    indisponible: 'Page du jeu indisponible',
    explication: 'La page du jeu n’a pas pu être chargée.',
  },
  demo: {
    tuileClaire: 'Sur fond clair',
    enTete: {
      titre: 'En-tête d’un jeu',
      cas: {
        complet: 'Complet',
        sansImages: 'Sans bannière ni logo',
        vide: 'Champs facultatifs vides',
        retire: 'Jeu désactivé',
        long: 'Nom long',
        nonTraduit: 'Contenu non traduit',
      },
    },
    tournois: {
      titre: 'Liste de tournois',
      cas: {
        aVenir: 'À venir, avec liens',
        passes: 'Passés, sans lien',
        long: 'Noms longs, sans lieu',
        lieuLong: 'Une date, lieu long',
      },
    },
    communautes: { titre: 'Liste de communautés', cas: { liens: 'Avec liens', sansLiens: 'Sans lien, nom long' } },
    teams: { titre: 'Liste de teams', cas: { liens: 'Avec liens', sansLiens: 'Sans lien', long: 'Noms longs, logo' } },
    donnees: {
      nom: 'Jeu de démonstration',
      nomLong: 'Championnat interplanétaire des combattants — édition anniversaire collector',
      editeur: 'Studio fictif',
      genre: 'Combat',
      tournoi: 'Open de démonstration',
      tournoiLong: 'Championnat national interclubs de sports électroniques d’Abomey-Calavi — Grande finale',
      lieu: 'Salle fictive, Cotonou',
      lieuLong: 'Grande salle polyvalente du complexe sportif fictif d’Abomey-Calavi, Godomey',
      communaute: 'Communauté de démonstration',
      communauteLongue: 'Association des joueuses et joueurs de jeux de combat de la commune d’Abomey-Calavi',
      team: 'Team de démonstration',
      teamLongue: 'Association sportive des combattants virtuels d’Abomey-Calavi et de Godomey',
      ville: 'Ville fictive',
      villeLongue: 'Commune fictive d’Abomey-Calavi, arrondissement de Godomey',
    },
  },
};

export default ficheJeu;
