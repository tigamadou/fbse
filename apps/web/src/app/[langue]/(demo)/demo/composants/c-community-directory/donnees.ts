import type { LigneCommunaute } from '@/api/communautes';

// Communautés, jeux et codes entièrement fictifs
const jeu = (slug: string, nom: string) => ({ slug, nom, code: slug.toUpperCase() });
const combat = jeu('jc', 'Jeu de combat');
const course = jeu('jr', 'Jeu de course');
const strategie = jeu('js', 'Jeu de stratégie');

const whatsapp = { service: 'wa', nom: 'WhatsApp' };
const discord = { service: 'dc', nom: 'Discord' };
const facebook = { service: 'fb', nom: 'Facebook' };

const COMPLETE: LigneCommunaute = {
  slug: 'les-tisserins',
  nom: 'Les Tisserins',
  sigle: 'TKC',
  jeux: [combat],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 312,
  plateformes: [whatsapp, discord, facebook],
  lien: { prefixe: 'k', code: 'tkc' },
};

/** `nomLong` suit la langue de la démonstration ; il n'a pas de fiche. */
export function communautesDemo(nomLong: string): LigneCommunaute[] {
  return [
    COMPLETE,
    {
      ...COMPLETE,
      slug: 'les-comptoirs',
      nom: 'Les Comptoirs',
      sigle: 'CPT',
      jeux: [combat, course, strategie],
      ville: null,
      departement: null,
      membres: 1200,
      plateformes: [discord],
      lien: { prefixe: 'k', code: 'cpt' },
    },
    {
      ...COMPLETE,
      slug: 'les-amazones-du-lac',
      nom: 'Les Amazones du Lac',
      sigle: 'ADL',
      jeux: [combat, course],
      ville: 'Porto-Novo',
      departement: { cle: 'oueme', nom: 'Ouémé' },
      type: 'feminine',
      membres: 1,
      plateformes: [whatsapp, facebook],
      lien: { prefixe: 'k', code: 'adl' },
    },
    {
      ...COMPLETE,
      slug: 'les-pionniers',
      nom: 'Les Pionniers',
      sigle: 'PIO',
      ville: 'Parakou',
      departement: { cle: 'borgou', nom: 'Borgou' },
      type: 'scolaire',
      membres: 48,
      plateformes: [],
      lien: { prefixe: 'k', code: 'pio' },
    },
    {
      ...COMPLETE,
      slug: 'nom-long',
      nom: nomLong,
      // Six lettres larges : la longueur maximale d'un sigle
      sigle: 'MMMMMM',
      membres: 0,
      lien: { prefixe: 'k', code: 'cfjcl' },
    },
  ];
}
