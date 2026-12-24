import type { Traduction } from '../dictionnaire';
import type fr from './textes.fr';

const textes: Traduction<typeof fr> = {
  titre: 'Official documents',
  description: 'The official documents of the Benin Esports Federation.',
  federation: 'The Federation',
  filAriane: 'Breadcrumb',
  familles: {
    statuts: 'Articles of association',
    'reglement-interieur': 'Internal rules',
    'reglement-sportif': 'Competition rules and appendices',
    'reglement-disciplinaire': 'Disciplinary rules',
    politiques: 'Policies',
    assemblees: 'General assemblies',
  },
  filtres: 'Document categories',
  tous: 'All documents',
  recherche: { libelle: 'Search documents', bouton: 'Search' },
  total: (n) => (n === 1 ? '1 document' : `${n} documents`),
  adopte: 'Adopted',
  telecharger: 'Download',
  langueFichier: { fr: 'File in French', en: 'File in English' },
  vide: {
    recherche: (q) => `No document matches “${q}”`,
    famille: 'No document in this category',
    explication: 'Try “rules”, “policy” or “protection”.',
    action: 'Clear filter and search',
  },
  aucun: { titre: 'No documents published yet', explication: 'The federation’s documents will appear here.' },
  panne: { titre: 'Documents unavailable', explication: 'The service is not responding. Please try again shortly.' },
};

export default textes;
