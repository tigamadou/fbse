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
  associations: 'Associations',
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
  nonTraduit: 'Disponible seulement en français',
  vues: { titre: 'Vue', liste: 'Liste', calendrier: 'Calendrier', mois: 'Mois' },
  navigation,
  pages,
  rubriques,
  presentation: "Instance nationale de l'esport au Bénin. Siège : Cotonou. Service entièrement gratuit.",
  tutelle: "Sous la tutelle du Ministère des Sports et de l'Engagement citoyen",
  reseaux: 'Réseaux sociaux',
  demo: {
    vues: { titre: 'Bascule liste et calendrier', liste: 'Sur la liste', calendrier: 'Sur le calendrier' },
    ariane: {
      titre: 'Fil d’Ariane',
      courant: 'Trois étapes',
      long: 'Libellé très long',
      accueil: 'Accueil',
      jeux: 'Jeux',
      fiche: 'Tekken 8',
      nomLong: 'Championnat national interclubs de sports électroniques du Bénin, phase qualificative de Parakou',
    },
    mention: {
      titre: 'Contenu non traduit',
      francais: 'Contenu saisi en français seulement',
      traduit: 'Contenu dans la langue de la page',
      contenu: 'Le tournoi aura lieu à Cotonou.',
      contenuTraduit: 'Le tournoi aura lieu à Cotonou.',
    },
    pied: { titre: 'Pied de page', reel: 'Registre réel, sans réseau' },
    entete: { titre: 'En-tête', reel: 'Registre réel', long: 'Libellés les plus longs (en anglais)' },
    langues: { titre: 'FR / EN', clair: 'Sur fond clair', sombre: 'Sur fond sombre' },
  },
};

export default habillage;
