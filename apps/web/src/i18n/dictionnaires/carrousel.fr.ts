const carrousel = {
  region: 'Temps forts de la fédération',
  roledescription: 'carrousel',
  diapositive: 'article',
  titre: 'Fédération Béninoise des Sports Électroniques',
  lire: 'Lire l’article',
  toutes: 'Toutes les actualités',
  precedent: 'Article précédent',
  suivant: 'Article suivant',
  pause: 'Mettre en pause',
  reprendre: 'Reprendre le défilement',
  // « replace » et non une fonction : la chaîne traverse la frontière serveur / client
  position: '{rang} sur {total}',
  annonce: '{position} : {titre}',
  presentation: {
    surtitre: 'Fédération sportive nationale · République du Bénin',
    texte:
      "L'instance officielle de l'esport au Bénin : compétitions, classements et archives de chaque joueur, sur les 12 départements.",
    texteCourt: "L'instance officielle de l'esport au Bénin, sur les 12 départements.",
    voirCompetitions: 'Voir les compétitions',
    explorerBase: 'Explorer la base',
  },
  demo: {
    titre: 'Carrousel de l’accueil',
    choix: 'Cas présentés',
    cas: {
      cinq: 'Cinq articles',
      un: 'Un article',
      aucun: 'Aucun article',
      'sans-photo': 'Sans photo',
      longs: 'Textes longs',
      'sans-lien': 'Sans lien',
    },
  },
};

export default carrousel;
