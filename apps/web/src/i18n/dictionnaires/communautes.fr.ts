/** `v` est le nombre `n` déjà écrit dans la langue. */
const accorder = (v: string, n: number, un: string, plusieurs: string) => `${v}\u00a0${n > 1 ? plusieurs : un}`;

const communautes = {
  titre: 'Communautés',
  filAriane: 'Fil d’Ariane',
  accueil: 'Accueil',
  introduction: 'Trouvez un groupe près de chez vous pour jouer, progresser et suivre les tournois.',
  referencer: 'Référencer ma communauté',
  description: 'Les communautés d’esport au Bénin, et comment les rejoindre.',
  totaux: {
    communautes: (v: string, n: number) => accorder(v, n, 'communauté', 'communautés'),
    membres: (v: string, n: number) => accorder(v, n, 'membre déclaré', 'membres déclarés'),
    departements: (v: string, n: number) => accorder(v, n, 'département', 'départements'),
  },
  recherche: 'Nom ou sigle',
  filtres: {
    jeu: 'Jeu',
    tousJeux: 'Tous les jeux',
    ville: 'Ville',
    toutesVilles: 'Toutes les villes',
    departement: 'Département',
    tousDepartements: 'Tous les départements',
    type: 'Type',
    tousTypes: 'Tous les types',
  },
  types: { joueurs: 'Joueurs', feminine: 'Féminine', scolaire: 'Scolaire et universitaire' },
  communauteDe: {
    joueurs: 'Communauté de joueurs',
    feminine: 'Communauté féminine',
    scolaire: 'Communauté scolaire et universitaire',
  },
  /** Dans le sous-titre d'une carte ; vide : rien n'est écrit. */
  qualificatif: { joueurs: '', feminine: 'féminine', scolaire: 'scolaire' },
  tri: { 'membres:desc': 'Membres', 'nom:asc': 'Nom, A à Z' },
  resultats: (v: string, n: number) => accorder(v, n, 'résultat', 'résultats'),
  nomTotal: (n: number) => (n > 1 ? 'communautés' : 'communauté'),
  aucun: 'Aucune communauté trouvée',
  aucunPour: (q: string) => `Aucune communauté trouvée pour «\u00a0${q}\u00a0»`,
  vide: { titre: 'Aucune communauté pour le moment', explication: 'L’annuaire des communautés est encore vide.' },
  panne: { titre: 'Annuaire indisponible', explication: 'L’annuaire des communautés n’a pas pu être chargé.' },
  panneFiche: { titre: 'Page indisponible', explication: 'La page de cette communauté n’a pas pu être chargée.' },
  titrePage: (nom: string) => `${nom} — Communautés`,
  descriptionFiche: (nom: string) => `La communauté ${nom} à la Fédération Béninoise des Sports Électroniques.`,
  multiJeux: 'Multi-jeux',
  nationale: 'Nationale',
  membres: (v: string, n: number) => accorder(v, n, 'membre', 'membres'),
  voirFiche: 'Voir la fiche',
  rejoindre: (plateforme: string) => `Rejoindre · ${plateforme}`,
  nouvelOnglet: '(nouvel onglet)',
  qr: {
    ouvrir: (nom: string) => `Afficher le QR de ${nom}`,
    fermer: 'Fermer',
    consigne: (plateforme: string) => `Scannez pour rejoindre le groupe ${plateforme}`,
    image: (adresse: string) => `QR code vers ${adresse}`,
  },
  blocs: {
    voirTout: 'Voir tout',
    rejoindre: 'Rejoindre la communauté',
    aVenir: 'Tournois en cours et à venir',
    passes: 'Tournois passés',
    similaires: 'Communautés similaires',
  },
  liensVerifies: (date: string) => `Liens vérifiés par la FBSE · dernier contrôle le ${date}`,
  avertissement:
    'Ces groupes sont gérés par la communauté, pas par la FBSE. Votre numéro ou votre profil peut y être visible.',
  signaler: 'Signaler un lien',
  lieuHabituel: 'Lieu habituel',
  chiffres: {
    membres: 'Membres déclarés',
    tournois: 'Tournois organisés',
    plateformes: 'Plateformes actives',
    creation: 'Année de création',
  },
  annonces: 'annoncés par la communauté',
  demo: {
    annuaire: {
      titre: 'Annuaire des communautés',
      cas: 'Cinq cartes\u00a0: complète, nationale, féminine, sans lien publié, nom long',
      nomLong: 'Communauté fictive des joueuses et joueurs de jeux de combat du littoral béninois',
    },
    jonction: {
      titre: 'Liens pour rejoindre',
      titrePartage: 'Les Tisserins',
      cas: { complet: 'Trois liens', long: 'Six plateformes, précisions longues', sansLien: 'Sans lien publié' },
      precision: 'Validation par un admin',
      precisionLongue: 'Présentez-vous à l’arrivée : un admin fictif valide chaque demande sous 48 h.',
    },
    enTete: {
      titre: 'En-tête d’une communauté',
      cas: {
        complet: 'Communauté complète',
        image: 'Avec une image',
        minimal: 'Nationale, sans lien ni chiffres',
        long: 'Textes longs',
      },
      presentation:
        'Communauté fictive des joueurs de combat de Cotonou. Sessions d’entraînement chaque mercredi, tournoi mensuel et entraide pour les débutants.',
      lieu: 'Salle fictive du Littoral',
    },
  },
};

export default communautes;
