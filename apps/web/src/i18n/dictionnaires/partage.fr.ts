const partage = {
  general: { titre: 'Partager', invitation: 'Scannez pour ouvrir la page' },
  // Une entrée par préfixe de lien court ; sans elle, le texte général
  prefixes: {
    i: { titre: "Partager le lien d'inscription", invitation: 'Scannez pour vous inscrire' },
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
  nomQr: (adresse: string) => `QR code vers ${adresse}`,
  indisponible: 'Le lien est momentanément indisponible.',
  reessayer: 'Réessayer',
};

export default partage;
