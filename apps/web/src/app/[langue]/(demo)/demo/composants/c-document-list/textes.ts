import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Liste de documents',
  exemples: {
    complete: 'Liste complète',
    long: 'Titre très long non traduit',
    vide: 'Recherche sans résultat',
    aucun: 'Aucun texte publié',
  },
  documents: {
    statuts: 'Statuts de la fédération',
    recepisse: 'Récépissé de déclaration',
    rapport: 'Rapport financier',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Document list',
  exemples: {
    complete: 'Full list',
    long: 'Very long untranslated title',
    vide: 'Search with no result',
    aucun: 'No published document',
  },
  documents: {
    statuts: 'Federation statutes',
    recepisse: 'Registration receipt',
    rapport: 'Financial report',
  },
};
