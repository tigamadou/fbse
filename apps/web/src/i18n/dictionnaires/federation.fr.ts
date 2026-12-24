const federation = {
  nom: 'La Fédération',
  filAriane: 'Fil d’Ariane',
  accueil: 'Accueil',
  titre: 'Fédération Béninoise des Sports Électroniques',
  sousTitre: { debut: 'Instance nationale de l’esport · ', suite: 'fondée en 2024 · Cotonou' },
  mission: {
    titre: 'Mission et objet',
    phrase:
      'Organiser, réglementer et développer la pratique compétitive des jeux vidéo au Bénin, dans un cadre sûr, gratuit et ouvert à tous.',
    texte:
      'La FBSE délivre le label officiel des compétitions, tient la base nationale des joueurs, teams et lieux, établit les classements nationaux et compose les sélections qui représentent le pays à l’étranger. Elle veille à la protection des joueurs mineurs et à l’intégrité des compétitions.',
    citation:
      '« L’esport béninois existait déjà dans chaque cybercafé. Notre rôle est de lui donner une mémoire, des règles et un horizon international. »',
    auteur: 'Président de la FBSE, Assemblée générale constitutive',
  },
  dates: 'Histoire et dates clés',
  chiffres: {
    titre: 'La fédération en chiffres',
    libelles: {
      joueurs: 'joueurs référencés',
      teams: 'teams',
      tournois: 'tournois organisés',
      departements: 'départements',
      lieux: 'lieux partenaires',
    },
  },
  affiliation: {
    titre: 'Affiliation internationale',
    noms: { mondiale: 'IESF', africaine: 'Confédération africaine' },
    texte:
      'Membre de l’International Esports Federation et de la confédération africaine, la FBSE inscrit les sélections béninoises aux compétitions continentales et mondiales.',
  },
  tutelle: {
    titre: 'Tutelle ministérielle',
    nom: 'Ministère des Sports et de l’Engagement citoyen',
    texte:
      'Fédération sportive nationale placée sous la tutelle du Ministère des Sports et de l’Engagement citoyen, qui agrée ses statuts et soutient ses compétitions officielles.',
  },
  implantation: {
    titre: 'Implantation',
    phrase: (couverts: number, actives: number) => {
      const debut =
        couverts === 12
          ? 'Présente dans les 12 départements'
          : `Présente dans ${couverts} département${couverts > 1 ? 's' : ''} sur 12`;
      if (actives === 0) return `${debut}.`;
      const dotes = actives === 1 ? '1 doté' : `${actives} dotés`;
      return `${debut}, dont ${dotes} d’une ligue départementale active.`;
    },
  },
  liens: {
    rubrique: 'Dans cette rubrique',
    bureau: 'Bureau et organisation',
    textes: 'Textes officiels',
    affiliation: 'Affiliation et tutelle',
    selections: 'Équipes nationales',
    partenaires: 'Partenaires',
    contact: 'Contact',
  },
  departements: { active: 'Ligue active', 'en-creation': 'En création', sans: 'Sans ligue' },
  demo: {
    departements: {
      titre: 'Départements',
      neuf: 'Neuf actives et trois en création',
      trois: 'Trois ligues seulement',
    },
    frise: {
      titre: 'Frise des dates clés',
      six: 'Six dates',
      une: 'Une seule date',
      long: 'Titre long',
      dates: {
        fondation: { titre: 'Fondation', texte: 'Assemblée constitutive à Cotonou, dépôt des statuts.' },
        agrement: { titre: 'Agrément ministériel', texte: 'Reconnaissance comme fédération sportive nationale.' },
        assemblee: { titre: 'Première AG élective', texte: 'Élection du bureau exécutif pour 2025–2029.' },
        affiliation: {
          titre: 'Affiliation internationale',
          texte: 'Admission à l’IESF et à la confédération africaine.',
        },
        championnat: {
          titre: 'Premier championnat national',
          texte: 'Finales Tekken et EA FC au Palais des Sports.',
        },
        reglement: {
          titre: 'Règlement sportif 2027',
          texte: 'Harmonisation des formats sur tous les titres officiels.',
        },
      },
      titreLong: 'Harmonisation des règlements sportifs de toutes les disciplines officielles et des ligues',
    },
  },
};

export default federation;
