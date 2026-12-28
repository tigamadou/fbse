import type { FicheCommunaute } from '@/api/communautes';
import type { LienCourt } from '@/api/liens';
import { adresseSite } from '@/config/site';
import type { Langue } from '@/i18n/langues';

// Communauté et code entièrement fictifs ; la démonstration de l'en-tête la reprend
export const FICHE: FicheCommunaute = {
  slug: 'les-tisserins',
  nom: 'Les Tisserins',
  sigle: 'TKC',
  jeux: [{ slug: 'jc', nom: 'Jeu de combat', code: 'JC' }],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 312,
  lien: { prefixe: 'k', code: 'tkc' },
  image: null,
  presentation: '',
  langue: 'fr',
  creation: 2023,
  lieu: null,
  liens: [],
  tournois: { nombre: 4, a_venir: [], passes: [] },
  similaires: [],
};

export function liensDemo(precision: string): FicheCommunaute['liens'] {
  return [
    { service: 'wa', nom: 'WhatsApp', precision, controle: '2026-11-03' },
    { service: 'dc', nom: 'Discord', precision: '', controle: '2026-10-12' },
    { service: 'fb', nom: 'Facebook', precision: '', controle: '2026-12-01' },
  ];
}

export function sixLiensDemo(precision: string): FicheCommunaute['liens'] {
  return [
    ['wa', 'WhatsApp'],
    ['dc', 'Discord'],
    ['tg', 'Telegram'],
    ['fb', 'Facebook'],
    ['tt', 'TikTok'],
    ['ig', 'Instagram'],
  ].map(([service, nom]) => ({ service: service!, nom: nom!, precision, controle: '2026-10-12' }));
}

/** Lien court fictif du panneau « Partager » : aucun appel à l'API. */
export function lienDemo(titre: string, langue: Langue): LienCourt {
  return {
    prefixe: 'k',
    code: 'tkc',
    adresse_courte: `${adresseSite()}/k/tkc`,
    page: '/demo/composants',
    titre,
    surtitre: '',
    langue,
  };
}
