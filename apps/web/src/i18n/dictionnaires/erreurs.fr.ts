const erreurs = {
  introuvable: {
    titre: 'Page introuvable',
    message: 'Vérifiez l’adresse, ou repartez de l’une de ces pages.',
    accueil: 'Retour à l’accueil',
    code: 'Erreur 404',
    grandTitre: 'Cette page n’existe pas ou a été déplacée',
    navigation: 'Pages utiles',
    raccourcis: {
      tournois: 'Compétitions',
      joueurs: 'Joueurs',
      communautes: 'Communautés',
      federation: 'La Fédération',
      actualites: 'Actualités',
      selections: 'Équipes nationales',
      contact: 'Contact',
    },
  },
  erreur: {
    titre: 'Une erreur est survenue',
    message: 'Réessayez dans un instant.',
    reessayer: 'Réessayer',
  },
  indisponible: {
    titre: 'Page momentanément indisponible',
    cause: 'Impossible de charger ce contenu',
    explication: 'Le service ne répond pas. Réessayez dans un instant.',
  },
};

export default erreurs;
