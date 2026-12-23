import type { Traduction } from '../dictionnaire';
import type fr from './formulaires.fr';

const formulaires: Traduction<typeof fr> = {
  champ: { obligatoire: 'required', facultatif: 'optional' },
  formulaire: {
    titreResume: 'Please fix the following fields',
    titreSucces: 'Message sent',
    texteSucces: 'Thank you. This is a demo: nothing was saved or sent.',
    nouveau: 'New message',
    envoyer: 'Send message',
  },
  erreurs: {
    sujet: 'Choose a subject',
    nom: 'Enter your name',
    nomLong: '80 characters maximum',
    email: 'Invalid email address',
    telephone: 'Invalid number: 8 to 20 digits or spaces',
    participants: 'Enter a whole number from 2 to 256',
    date: 'Enter a valid date',
    motDePasse: 'At least 8 characters',
    mode: 'Choose how you will take part',
    messageCourt: 'At least 20 characters',
    messageLong: '2000 characters maximum',
    pieceTaille: 'File too large: 500 KB maximum',
    pieceType: 'Accepted formats: PNG, JPEG or PDF',
    consentement: 'Your consent is required',
  },
  demo: {},
};

export default formulaires;
