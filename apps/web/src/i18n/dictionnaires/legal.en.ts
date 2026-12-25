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
  contact: {
    avant: 'A question about this document? Use the ',
    lien: 'contact form',
    apres: '.',
  },
};

export default legal;
