import type { CleLegale } from '@/api/legal';

const titres: Record<CleLegale, string> = {
  'mentions-legales': 'Mentions légales',
  cgu: "Conditions générales d'utilisation",
  confidentialite: 'Politique de confidentialité',
  'protection-des-mineurs': 'Protection des mineurs',
};

const legal = {
  titres,
  filAriane: 'Fil d’Ariane',
  selecteur: 'Documents légaux',
  misAJour: 'Dernière mise à jour :',
  version: (numero: string) => `version ${numero}`,
  imprimer: 'Imprimer ou enregistrer en PDF',
  provisoire: "Document provisoire. Ce texte n'a pas encore été validé par un juriste.",
  traduction: "Traduction anglaise fournie à titre d'information. La version française fait foi.",
  sommaire: 'Sommaire',
  compte: (nombre: number) => `${nombre} article${nombre > 1 ? 's' : ''}`,
  article: 'Art.',
  page: {
    fil: 'Fil d’Ariane',
    descriptions: {
      'mentions-legales': 'Éditeur, hébergeur et propriété intellectuelle du site de la FBSE.',
      cgu: 'Les règles d’utilisation du site de la FBSE.',
      confidentialite: 'Les données personnelles que le site de la FBSE utilise et comment exercer vos droits.',
      'protection-des-mineurs': 'Ce que le site de la FBSE montre des joueurs mineurs et comment signaler un problème.',
    } satisfies Record<CleLegale, string>,
    panne: { titre: 'Document indisponible', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
  },
  contact: {
    avant: 'Une question sur ce document ? Utilisez le ',
    lien: 'formulaire de contact',
    apres: '.',
  },
};

export default legal;
