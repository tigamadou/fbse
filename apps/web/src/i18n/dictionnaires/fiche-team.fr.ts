const ficheTeam = {
  filAriane: 'Fil d’Ariane',
  accueil: 'Accueil',
  annuaire: 'Teams',
  titrePage: (nom: string, tag: string) => `${nom} [${tag}] — Teams`,
  description: (nom: string) => `La page de la team ${nom}\u00a0: effectif et historique des passages.`,
  panne: {
    titre: 'Team',
    indisponible: 'Page de la team indisponible',
    explication: 'La page de cette team n’a pas pu être chargée.',
  },
  blocs: { effectif: 'Effectif actuel', historique: 'Historique des passages' },
  jeux: 'Jeux',
  club: (nom: string) => `Club affilié\u00a0: ${nom}`,
  creee: (mois: string) => `Créée en ${mois}`,
  depuis: (mois: string) => `Depuis ${mois}`,
  /** `total` et `caches` sont les nombres `n` et `k` déjà écrits dans la langue. */
  membres: (total: string, n: number, caches: string, k: number) => {
    const base = `${total}\u00a0${n > 1 ? 'membres' : 'membre'}`;
    if (k === 0) return base;
    if (k >= n) return n > 1 ? `${base}, tous non affichés` : `${base}, non affiché`;
    return `${base}, dont ${caches}\u00a0non ${k > 1 ? 'affichés' : 'affiché'}`;
  },
  absents: (ecrit: string, n: number) =>
    `${ecrit}\u00a0${n > 1 ? 'personnes ne figurent' : 'personne ne figure'} pas dans cet historique.`,
  joueur: 'Joueur',
  legende: 'Historique des passages',
  demo: {
    enTete: {
      titre: 'En-tête d’une team',
      cas: { complet: 'Team complète', logo: 'Avec un logo', minimal: 'Sans jeu, club ni date', long: 'Textes longs' },
      nomLong: 'Association fictive des joueuses et joueurs du littoral 2026',
      villeLongue: 'Ville fictive au nom particulièrement long de Test-sur-Lagune',
      clubLong: 'Union sportive et culturelle fictive des jeunes du littoral',
    },
    effectif: {
      titre: 'Effectif d’une team',
      cas: {
        complet: 'Effectif complet',
        sansLiens: 'Profils pas encore ouverts',
        masques: 'Avec des membres non affichés',
        tousMasques: 'Aucun membre affichable',
        long: 'Pseudo long',
      },
    },
    historique: {
      titre: 'Historique des passages',
      cas: {
        team: 'Sur la page d’une team',
        joueur: 'Sur le profil d’un joueur',
        sansLiens: 'Pages pas encore ouvertes',
        long: 'Noms longs',
        avecAbsents: 'Avec des personnes non affichées',
        tousAbsents: 'Personne à afficher',
      },
    },
  },
};

export default ficheTeam;
