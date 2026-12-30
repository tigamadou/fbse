const ficheJoueur = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Partager ce profil', tournois: 'Tournois en individuel' },
  equipes: 'Teams actuelles',
  jeux: 'Jeux',
  depuisBase: (mois: string) => `Dans la base depuis ${mois}`,
  roles: { joueur: 'Joueur', manager: 'Manager', entraineur: 'Entraîneur', capitaine: 'capitaine' },
  colonnes: { team: 'Team', role: 'Rôle', entree: 'Entrée', sortie: 'Sortie' },
  actuel: 'Actuel',
  legende: 'Passages en team',
  filAriane: 'Fil d’Ariane',
  accueil: 'Accueil',
  annuaire: 'Joueurs',
  titrePage: (pseudo: string) => `${pseudo} — Joueurs`,
  description: (pseudo: string, nom: string | null) =>
    `Profil de ${pseudo}${nom ? ` (${nom})` : ''} à la Fédération Béninoise des Sports Électroniques.`,
  panne: {
    titre: 'Profil',
    indisponible: 'Profil indisponible',
    explication: 'Ce profil n’a pas pu être chargé.',
  },
  /** `ecrit` est le nombre `n` déjà écrit dans la langue. */
  tournoisJoues: (ecrit: string, n: number) => `${ecrit}\u00a0${n > 1 ? 'tournois' : 'tournoi'} en individuel`,
  voirTout: 'Voir tout',
  voirToutNom: (nom: string) => `Voir tout\u00a0: les tournois en individuel de ${nom}`,
  tournois: {
    titre: (nom: string) => `Tournois en individuel de ${nom}`,
    description: (nom: string) => `Les tournois joués en individuel par ${nom}.`,
    fil: 'Tournois en individuel',
    nomTotal: (n: number) => (n > 1 ? 'tournois en individuel' : 'tournoi en individuel'),
    aucun: 'Aucun tournoi en individuel à afficher',
    aucunExplication: 'Les tournois joués en individuel apparaîtront ici.',
    panne: { indisponible: 'Tournois indisponibles', explication: 'Ces tournois n’ont pas pu être chargés.' },
  },
  demo: {
    joues: {
      titre: 'Tournois joués',
      cas: { complet: 'Liste complète', sansLiens: 'Pages pas encore ouvertes', long: 'Noms longs' },
    },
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
