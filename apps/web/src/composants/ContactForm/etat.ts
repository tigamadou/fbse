import { ETAT_INITIAL, type EtatFormulaire } from '@/composants/Form/etat';

export const OBJETS = [
  'general',
  'presse',
  'partenariat',
  'affiliation',
  'tournoi',
  'referencement',
  'signalement',
] as const;
export type Objet = (typeof OBJETS)[number];

/** Champs rendus après un refus, dans l'ordre du formulaire ; leurs noms sont ceux de l'API. */
export const CHAMPS = ['objet', 'media', 'page_concernee', 'nom', 'courriel', 'message', 'accord'] as const;

export type EtatContact = EtatFormulaire & {
  /** Refus qui ne tient à aucun champ. */
  blocage: 'panne' | 'limite' | null;
  reference: string;
  courriel: string;
};

export const ETAT_CONTACT: EtatContact = { ...ETAT_INITIAL, blocage: null, reference: '', courriel: '' };
