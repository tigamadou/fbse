const textes = {
  titre: 'Textes officiels',
  description: 'Les textes officiels de la Fédération Béninoise des Sports Électroniques.',
  federation: 'La Fédération',
  filAriane: 'Fil d’Ariane',
  // L'ordre des clés est celui de l'affichage
  familles: {
    statuts: 'Statuts',
    'reglement-interieur': 'Règlement intérieur',
    'reglement-sportif': 'Règlement sportif et annexes',
    'reglement-disciplinaire': 'Règlement disciplinaire',
    politiques: 'Politiques',
    assemblees: 'Assemblées générales',
  },
  filtres: 'Familles de textes',
  tous: 'Tous les textes',
  recherche: { libelle: 'Rechercher un texte', bouton: 'Rechercher' },
  total: (n: number) => (n <= 1 ? `${n} document` : `${n} documents`),
  adopte: 'Adopté le',
  telecharger: 'Télécharger',
  langueFichier: { fr: 'Fichier en français', en: 'Fichier en anglais' },
  vide: {
    recherche: (q: string) => `Aucun texte ne correspond à « ${q} »`,
    famille: 'Aucun texte dans cette famille',
    explication: 'Essayez « règlement », « statuts » ou « mineurs ».',
    action: 'Effacer le filtre et la recherche',
  },
  aucun: {
    titre: 'Aucun texte publié pour le moment',
    explication: 'Les textes de la fédération apparaîtront ici.',
  },
  panne: { titre: 'Textes indisponibles', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
};

export default textes;
