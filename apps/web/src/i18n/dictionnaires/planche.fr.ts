// Textes copiés de la maquette « Design System », sections 05 à 09
const planche = {
  titre: 'Planche du design system',
  boutons: {
    titre: '05 · Boutons, chips, badges',
    etats: { repos: 'Repos', survol: 'Survol', focus: 'Focus', desactive: 'Désactivé' },
    variantes: {
      principal: { nom: 'Principal', libelle: 'S’inscrire' },
      secondaire: { nom: 'Secondaire', libelle: 'Partager' },
      tertiaire: { nom: 'Tertiaire', libelle: 'Calendrier' },
    },
    dense: '— variante dense, en liste',
    // Filtres fictifs : un jeu est une donnée de démonstration, pas une valeur du code
    jeu: { valeur: 'tekken-8', libelle: 'Tekken 8' },
    departement: { valeur: 'littoral', libelle: 'Littoral' },
    puces: '← puces de filtres actifs',
  },
  cartes: {
    titre: '06 · Cartes et lignes',
    joueur: 'Carte joueur',
    team: 'Carte team',
    match: 'Ligne de match',
    tournoi: 'Carte tournoi',
    podium: 'Bloc podium',
    // Données de démonstration : les jeux ne sont pas des valeurs du code
    jeuxDuJoueur: ['Tekken 8', 'Street Fighter 6'],
    jeuDeLaTeam: 'EA FC 27',
    codeDuJeu: 'FC27',
    coupe: 'Coupe du Bénin EA FC 27',
  },
};

export default planche;
