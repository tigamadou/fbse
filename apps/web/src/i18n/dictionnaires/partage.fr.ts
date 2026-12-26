const partage = {
  general: { titre: 'Partager', invitation: 'Scannez pour ouvrir la page' },
  // Une entrée par préfixe de lien court ; sans elle, le texte général
  prefixes: {
    i: { titre: "Partager le lien d'inscription", invitation: 'Scannez pour vous inscrire' },
    a: { titre: "Partager l'article", invitation: "Scannez pour lire l'article" },
    s: { titre: 'Partager la sélection', invitation: 'Scannez pour voir la sélection' },
    g: { titre: 'Partager le jeu', invitation: 'Scannez pour voir le jeu' },
    j: { titre: 'Partager ce profil', invitation: 'Scannez pour voir ce profil' },
    e: { titre: 'Partager la team', invitation: 'Scannez pour voir la team' },
  },
  bouton: 'Partager',
  fermer: 'Fermer',
  copier: 'Copier',
  copie: 'Copié',
  annonceCopie: 'Lien copié',
  annonceSelection: 'Copie impossible : le lien est sélectionné',
  lien: 'Lien à partager',
  canaux: 'Envoyer par',
  telecharger: 'Télécharger le QR',
  pleinEcran: 'Afficher en plein écran',
  autresOptions: 'Autres options de partage et QR code',
  nomQr: (adresse: string) => `QR code vers ${adresse}`,
  indisponible: 'Le lien est momentanément indisponible.',
  reessayer: 'Réessayer',
  demo: {
    titre: 'Panneau Partager',
    cas: {
      defaut: 'Lien d’un tournoi',
      inscription: 'Lien d’inscription',
      long: 'Nom et code longs',
      sansSurtitre: 'Sans sur-titre',
      compact: 'Déclencheur compact d’un article',
    },
    inscriptionSansPage: 'Ce lien est fictif : son plein écran et ses téléchargements répondent 404.',
    surtitre: 'Tournoi · Tekken 8',
    nom: 'Open National Tekken 8 — Étape 3',
    nomLong: 'Championnat national interclubs de Tekken 8 et de football virtuel d’Abomey-Calavi — Grande finale',
  },
};

export default partage;
