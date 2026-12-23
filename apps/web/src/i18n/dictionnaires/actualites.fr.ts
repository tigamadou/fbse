const actualites = {
  titre: 'Actualités',
  description: 'Les actualités de la Fédération Béninoise des Sports Électroniques.',
  accueil: 'Accueil',
  filAriane: 'Fil d’Ariane',
  filtres: 'Catégories',
  toutes: 'Toutes',
  recherche: { libelle: 'Rechercher un article', bouton: 'Rechercher' },
  lire: 'Lire l’article',
  nomTotal: 'articles',
  resultats: (n: number) => (n > 1 ? `${n} résultats` : `${n} résultat`),
  vide: {
    titre: 'Aucun article trouvé',
    explication: 'Essayez d’autres mots ou une autre catégorie.',
    action: 'Effacer le filtre et la recherche',
  },
  aucun: { titre: 'Aucune actualité pour le moment', explication: 'Les articles de la fédération apparaîtront ici.' },
  panne: { titre: 'Actualités indisponibles', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
};

export default actualites;
