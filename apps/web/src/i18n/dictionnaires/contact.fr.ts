const contact = {
  titre: 'Contact',
  description:
    'Écrire à la Fédération Béninoise des Sports Électroniques : formulaire, coordonnées et questions fréquentes.',
  fil: { libelle: 'Fil d’Ariane', federation: 'La Fédération' },
  formulaire: {
    objets: {
      general: 'Question générale',
      presse: 'Presse',
      partenariat: 'Partenariat',
      affiliation: 'Affiliation d’une association',
      tournoi: 'Organisation d’un tournoi',
      referencement: 'Référencer une communauté ou un lieu',
      signalement: 'Signalement',
    },
    libelles: {
      objet: 'Objet',
      media: 'Média',
      page_concernee: 'Page ou profil concerné',
      nom: 'Nom',
      courriel: 'E-mail',
      message: 'Message',
      piege: 'Site web (laisser vide)',
    },
    portees: { presse: '(objet Presse)', signalement: '(objet Signalement)' },
    mention: {
      avant:
        'Signalement transmis à la commission de discipline, traité de façon confidentielle. Si un mineur est en danger, appelez aussi le ',
      numero: '138',
      apres: '.',
    },
    accord: {
      avant: 'J’accepte que mes données soient utilisées pour traiter ma demande, conformément à la ',
      lien: 'politique de confidentialité',
      apres: '.',
    },
    aideMessage: '20 caractères minimum',
    envoyer: 'Envoyer le message',
    succes: {
      titre: 'Message envoyé',
      delaiAvant: 'Nous répondons sous 5 jours ouvrés à ',
      delaiApres: '.',
      reference: 'Référence de votre demande :',
      nouveau: 'Nouveau message',
    },
    blocage: {
      titre: 'Message non envoyé',
      titrePanne: 'Envoi non confirmé',
      panne:
        'L’envoi de votre message n’a pas été confirmé. Votre saisie est conservée. Si vous n’avez pas reçu d’accusé de réception, réessayez dans un instant, ou écrivez à',
      limite: 'Trop de messages envoyés. Votre saisie est conservée : réessayez dans une heure.',
    },
  },
  erreurs: {
    defaut: {
      obligatoire: 'Ce champ est obligatoire',
      trop_court: 'Saisie trop courte',
      trop_long: 'Saisie trop longue',
      invalide: 'Saisie invalide',
    },
    champs: {
      nom: { obligatoire: 'Indiquez votre nom' },
      courriel: { invalide: 'Adresse e-mail invalide' },
      media: { obligatoire: 'Indiquez le nom du média' },
      message: { trop_court: '20 caractères minimum', trop_long: '2 000 caractères maximum' },
      accord: { obligatoire: 'Votre accord est nécessaire' },
    },
  },
  coordonnees: {
    titre: 'Coordonnées',
    siege: 'Siège',
    courriel: 'E-mail',
    telephone: 'Téléphone',
    whatsapp: 'WhatsApp',
    horaires: 'Horaires',
    reseaux: 'Réseaux sociaux',
    appeler: 'Appeler',
    carte: 'Voir sur la carte',
  },
  qr: { titre: 'Contacter la fédération', telecharger: 'Télécharger le QR · SVG', nom: 'QR code vers' },
  questions: 'Questions fréquentes',
  demo: {
    accordeon: {
      titre: 'c-accordion',
      questions: 'Questions dépliables',
      long: 'Texte long',
      elements: [
        { question: 'Combien coûte l’inscription ?', reponse: 'Rien. Les services sont gratuits.' },
        { question: 'Puis-je venir avec un mineur ?', reponse: 'Oui, avec l’accord d’un responsable légal.' },
        { question: 'Où écrire ?', reponse: 'Par le formulaire de contact.' },
      ],
      elementLong: {
        question:
          'Comment faire homologuer un tournoi organisé par plusieurs associations de départements différents, avec des épreuves en ligne et sur place ?',
        reponse:
          'Écrivez-nous en précisant le jeu, les dates, les lieux et les associations. Une adresse très longue se coupe sans déborder : https://example.org/reglement-des-tournois-homologues-de-la-federation-saison-2026-2027.',
      },
    },
  },
};

export default contact;
