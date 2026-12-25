import type { Traduction } from '../dictionnaire';
import type fr from './legal.fr';

const legal: Traduction<typeof fr> = {
  titres: {
    'mentions-legales': 'Legal notice',
    cgu: 'Terms of use',
    confidentialite: 'Privacy policy',
    'protection-des-mineurs': 'Protection of minors',
  },
  filAriane: 'Breadcrumb',
  selecteur: 'Legal documents',
  misAJour: 'Last updated:',
  version: (numero: string) => `version ${numero}`,
  imprimer: 'Print or save as PDF',
  provisoire: 'Provisional document. This text has not yet been approved by a lawyer.',
  traduction: 'English translation for information only. The French version prevails.',
  sommaire: 'Contents',
  compte: (nombre: number) => `${nombre} article${nombre > 1 ? 's' : ''}`,
  article: 'Art.',
  page: {
    fil: 'Breadcrumb',
    descriptions: {
      'mentions-legales': 'Publisher, host and intellectual property of the FBSE website.',
      cgu: 'The rules for using the FBSE website.',
      confidentialite: 'The personal data the FBSE website uses and how to exercise your rights.',
      'protection-des-mineurs': 'What the FBSE website shows about underage players and how to report a problem.',
    },
    panne: { titre: 'Document unavailable', explication: 'The service is not responding. Please try again shortly.' },
  },
  contact: {
    avant: 'A question about this document? Use the ',
    lien: 'contact form',
    apres: '.',
  },
};

export default legal;
