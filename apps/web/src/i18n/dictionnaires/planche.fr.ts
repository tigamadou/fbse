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
  tableau: {
    titre: '07 · Filtres, tableau, pagination',
    legende: 'Classement national des joueurs.',
    colonnes: {
      rang: 'Rang',
      joueur: 'Joueur',
      departement: 'Département',
      team: 'Team',
      tournois: 'Tournois',
      points: 'Points',
    },
    joueurs: 'joueurs',
  },
  etats: {
    titre: '08 · États : chargement, vide, erreur',
    chargement: 'Chargement · squelettes, jamais de spinner centré',
    vide: {
      titre: 'Aucun tournoi ne correspond',
      explication: 'Aucun tournoi Clash Royale dans le Zou ce mois-ci. Élargissez la période ou le département.',
      action: 'Effacer les filtres',
    },
    erreur: {
      titre: 'Le classement n’a pas pu être chargé',
      explication: 'La connexion semble lente ou interrompue. Vos filtres sont conservés.',
    },
  },
  qr: {
    titre: '09 · Règles de dessin du QR code',
    pointilles: 'Pointillés : zone de silence de 4 modules, comprise dans le cadre',
    regles: [
      {
        titre: 'Monochrome',
        texte: '#141414 sur blanc pur. Jamais coloré, inversé, ni posé sur photo, dégradé ou fond teinté.',
      },
      { titre: 'Zone de silence', texte: '4 modules tout autour, comprise dans le cadre blanc.' },
      {
        titre: 'Monogramme au centre',
        texte: 'Sur pastille blanche, ≤ 20 % de la surface, correction d’erreur niveau H.',
      },
      {
        titre: 'Toujours doublé du lien',
        texte: 'Le lien court en clair accompagne chaque QR : il le double, il ne le remplace pas.',
      },
      { titre: 'Liens courts', texte: 'fbse.bj/t/…, /j/…, /i/… : moins de modules, lecture fiable en lumière faible.' },
      { titre: 'Cadre', texte: 'Coins légèrement arrondis, aucune ombre, aucun contour coloré.' },
      { titre: 'Mode sombre', texte: 'Le QR reste noir sur blanc dans un cadre blanc.' },
      { titre: 'Jamais sur', texte: 'Annuaires filtrés, résultats de recherche, pages légales, 404.' },
    ],
    tailles: [
      { taille: '240 px', usage: 'Panneau Partager · desktop' },
      { taille: '200 px', usage: 'Feuille Partager · mobile' },
      { taille: '60 % h', usage: 'QR plein écran · projection' },
      { taille: '≥ 120 px · 2 cm', usage: 'Minimum écran · impression' },
    ],
  },
};

export default planche;
