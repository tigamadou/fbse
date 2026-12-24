import type { Traduction } from '../dictionnaire';
import type fr from './contact.fr';

const contact: Traduction<typeof fr> = {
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
