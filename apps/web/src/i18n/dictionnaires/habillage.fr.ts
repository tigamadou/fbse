import type { ClePage, Rubrique } from '@/config/navigation';

const pages: Record<ClePage, string> = {
  tournois: 'Tournois',
  calendrier: 'Calendrier',
  circuits: 'Circuits',
  resultats: 'Résultats',
  classements: 'Classements',
  jeux: 'Jeux',
  joueurs: 'Joueurs',
  teams: 'Teams',
  lieux: 'Lieux',
  communautes: 'Communautés',
  federation: 'Présentation',
  bureau: 'Bureau',
  textes: 'Textes officiels',
  selections: 'Sélections',
  partenaires: 'Partenaires',
  contact: 'Contact',
  actualites: 'Actualités',
  'mentions-legales': 'Mentions légales',
  cgu: 'CGU',
  confidentialite: 'Confidentialité',
  'protection-des-mineurs': 'Protection des mineurs',
  connexion: 'Connexion',
  inscription: 'Créer un compte',
  compte: 'Mon compte',
  recherche: 'Rechercher',
};

/** Libellés de l'en-tête : deux d'entre eux diffèrent de ceux du pied de page. */
const navigation: Record<ClePage, string> = { ...pages, tournois: 'Compétitions', federation: 'La Fédération' };

const rubriques: Record<Rubrique, string> = {
  federation: 'Fédération',
  competitions: 'Compétitions',
  base: 'Base',
  actualites: 'Actualités',
  legal: 'Légal',
};

const habillage = {
  evitement: 'Aller au contenu',
  accueil: 'Accueil FBSE',
  navigationPrincipale: 'Navigation principale',
  menu: 'Menu',
  langue: 'Langue',
  recherche: 'Rechercher',
  connexion: 'Connexion',
  inscription: 'Créer un compte',
  navigation,
  pages,
  rubriques,
  presentation: "Instance nationale de l'esport au Bénin. Siège : Cotonou. Service entièrement gratuit.",
  tutelle: "Sous la tutelle du Ministère des Sports et de l'Engagement citoyen",
  reseaux: 'Réseaux sociaux',
  demo: {
    pied: { titre: 'Pied de page', reel: 'Registre réel, sans réseau' },
    entete: { titre: 'En-tête', reel: 'Registre réel', long: 'Libellés les plus longs (en anglais)' },
    langues: { titre: 'FR / EN', clair: 'Sur fond clair', sombre: 'Sur fond sombre' },
  },
};

export default habillage;
