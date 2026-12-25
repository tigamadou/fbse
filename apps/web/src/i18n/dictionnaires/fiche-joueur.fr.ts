const ficheJoueur = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Partager ce profil' },
  equipes: 'Teams actuelles',
  jeux: 'Jeux',
  depuisBase: (mois: string) => `Dans la base depuis ${mois}`,
  roles: { joueur: 'Joueur', manager: 'Manager', entraineur: 'Entraîneur', capitaine: 'capitaine' },
  colonnes: { team: 'Team', role: 'Rôle', entree: 'Entrée', sortie: 'Sortie' },
  actuel: 'Actuel',
  legende: 'Passages en team',
};

export default ficheJoueur;
