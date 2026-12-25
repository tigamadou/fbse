const ficheJoueur = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Partager ce profil' },
  equipes: 'Teams actuelles',
  jeux: 'Jeux',
  depuisBase: (mois: string) => `Dans la base depuis ${mois}`,
  roles: { joueur: 'Joueur', manager: 'Manager', entraineur: 'Entraîneur', capitaine: 'capitaine' },
  colonnes: { team: 'Team', role: 'Rôle', entree: 'Entrée', sortie: 'Sortie' },
  actuel: 'Actuel',
  legende: 'Passages en team',
  demo: {
    enTete: {
      titre: 'En-tête d’un profil',
      cas: {
        complet: 'Profil complet',
        minimal: 'Pseudo seul',
        sansPartage: 'Sans lien de partage',
        long: 'Textes longs',
      },
      departementLong: 'Département fictif au nom particulièrement long',
    },
    gamertags: {
      titre: 'Gamertags d’un joueur',
      cas: { complet: 'Six identifiants', long: 'Textes longs', vide: 'Aucun identifiant (rien n’est affiché)' },
    },
    partage: {
      titre: 'Carte de partage',
      cas: { joueur: 'Profil d’un joueur', codeLong: 'Code long' },
      fictif: 'Ce lien est fictif : son plein écran répond 404.',
    },
  },
};

export default ficheJoueur;
