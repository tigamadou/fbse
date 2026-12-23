const formulaires = {
  champ: { obligatoire: 'obligatoire', facultatif: 'facultatif' },
  formulaire: {
    titreResume: 'Corrigez les champs suivants',
    titreSucces: 'Message envoyé',
    texteSucces: 'Merci. Ceci est une démonstration : rien n’a été enregistré ni transmis.',
    nouveau: 'Nouveau message',
    envoyer: 'Envoyer le message',
  },
  erreurs: {
    sujet: 'Choisissez un sujet',
    nom: 'Indiquez votre nom',
    nomLong: '80 caractères maximum',
    email: 'Adresse email invalide',
    telephone: 'Numéro invalide : 8 à 20 chiffres ou espaces',
    participants: 'Indiquez un nombre entier de 2 à 256',
    date: 'Indiquez une date valide',
    motDePasse: '8 caractères minimum',
    mode: 'Choisissez un mode de participation',
    messageCourt: '20 caractères minimum',
    messageLong: '2000 caractères maximum',
    pieceTaille: 'Fichier trop lourd : 500 Ko maximum',
    pieceType: 'Formats acceptés : PNG, JPEG ou PDF',
    consentement: 'Votre accord est nécessaire',
  },
  demo: {},
};

export default formulaires;
