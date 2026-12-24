const selections = {
  titre: 'Équipes nationales',
  description: 'Les sélections nationales d’esport du Bénin : effectifs, palmarès et prochaines compétitions.',
  surtitre: 'République du Bénin',
  chapo: 'Les sélections qui portent les couleurs du Bénin dans les compétitions continentales et mondiales.',
  chapoCourt: 'Les sélections du Bénin',
  filtreJeu: 'Filtrer par jeu',
  tousLesJeux: 'Tous les jeux',
  filtreCategorie: 'Filtrer par catégorie',
  toutes: 'Toutes',
  categories: { open: 'Open', feminin: 'Féminin', jeunes: 'Jeunes' },
  liste: 'Les sélections',
  joueurs: (n: number) => (n > 1 ? `${n} joueurs` : `${n} joueur`),
  resultats: (n: number) => (n > 1 ? `${n} sélections` : `${n} sélection`),
  prochaine: 'Prochaine échéance',
  vide: {
    titre: 'Aucune sélection constituée pour cette combinaison.',
    explication: 'Les sélections sont formées à l’approche de chaque échéance internationale.',
  },
  palmares: 'Palmarès international',
  competitions: 'Prochaines compétitions',
  rang: (n: number) => (n === 1 ? '1er' : `${n}e`),
  place: (n: number) => (n === 1 ? '1re place' : `${n}e place`),
  selection: (jeu: string, categorie: string) => `Sélection ${jeu} ${categorie}`,
  panne: { titre: 'Sélections indisponibles', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
};

export default selections;
