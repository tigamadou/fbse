import type { Traduction } from '../dictionnaire';
import type fr from './contact.fr';

const contact: Traduction<typeof fr> = {
  titre: 'Contact',
  description: 'Write to the Benin Esports Federation: contact form, contact details and frequently asked questions.',
  fil: { libelle: 'Breadcrumb', federation: 'The Federation' },
  formulaire: {
    objets: {
      general: 'General question',
      presse: 'Press',
      partenariat: 'Partnership',
      affiliation: 'Association affiliation',
      tournoi: 'Tournament organisation',
      referencement: 'List a community or venue',
      signalement: 'Report',
    },
    libelles: {
      objet: 'Subject',
      media: 'Media outlet',
      page_concernee: 'Page or profile concerned',
      nom: 'Name',
      courriel: 'Email',
      message: 'Message',
      piege: 'Website (leave empty)',
    },
    portees: { presse: '(Press subject)', signalement: '(Report subject)' },
    mention: {
      avant:
        'Reports go to the disciplinary committee and are handled confidentially. If a minor is in danger, also call ',
      numero: '138',
      apres: '.',
    },
    accord: {
      avant: 'I agree that my data may be used to handle my request, in line with the ',
      lien: 'privacy policy',
      apres: '.',
    },
    aideMessage: 'At least 20 characters',
    envoyer: 'Send message',
    succes: {
      titre: 'Message sent',
      delaiAvant: 'We reply within 5 working days to ',
      delaiApres: '.',
      reference: 'Your request reference:',
      nouveau: 'New message',
    },
    blocage: {
      titre: 'Message not sent',
      titrePanne: 'Sending not confirmed',
      panne:
        'We could not confirm that your message was sent. What you typed is kept. If you have not received an acknowledgement, try again in a moment, or write to',
      limite: 'Too many messages sent. What you typed is kept: try again in an hour.',
    },
  },
  erreurs: {
    defaut: {
      obligatoire: 'This field is required',
      trop_court: 'Entry too short',
      trop_long: 'Entry too long',
      invalide: 'Invalid entry',
    },
    champs: {
      nom: { obligatoire: 'Enter your name' },
      courriel: { invalide: 'Invalid email address' },
      media: { obligatoire: 'Enter the name of the media outlet' },
      message: { trop_court: 'At least 20 characters', trop_long: 'No more than 2,000 characters' },
      accord: { obligatoire: 'Your consent is required' },
    },
  },
  coordonnees: {
    titre: 'Contact details',
    siege: 'Headquarters',
    courriel: 'Email',
    telephone: 'Phone',
    whatsapp: 'WhatsApp',
    horaires: 'Opening hours',
    reseaux: 'Social media',
    appeler: 'Call',
    carte: 'View on the map',
  },
  qr: { titre: 'Contact the federation', telecharger: 'Download the QR · SVG', nom: 'QR code to' },
  questions: 'Frequently asked questions',
  demo: {
    accordeon: {
      titre: 'c-accordion',
      questions: 'Collapsible questions',
      long: 'Long text',
      elements: [
        { question: 'How much does it cost to enter?', reponse: 'Nothing. Services are free.' },
        { question: 'Can I bring a minor?', reponse: 'Yes, with the consent of a legal guardian.' },
        { question: 'Where do I write?', reponse: 'Use the contact form.' },
      ],
      elementLong: {
        question:
          'How can I get a tournament sanctioned when it is run by several associations from different departments, with both online and on-site stages?',
        reponse:
          'Write to us with the game, dates, venues and associations. A very long address wraps without overflowing: https://example.org/rules-for-sanctioned-tournaments-of-the-federation-season-2026-2027.',
      },
    },
  },
};

export default contact;
