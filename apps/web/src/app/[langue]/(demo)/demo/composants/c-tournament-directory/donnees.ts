import type { LigneTournoi } from '@/api/tournois';
import type { Langue } from '@/i18n/langues';

// Données fictives, d'une année éloignée pour un rendu stable
const DUEL = { slug: 'duel-arena', nom: 'Duel Arena', code: 'DA' };
const FOOT = { slug: 'foot-virtuel', nom: 'Foot Virtuel', code: 'FV' };
const COURSE = { slug: 'course-neon', nom: 'Course Néon', code: 'CN' };

const NOMS = {
  fr: {
    termine: 'Ligue fictive, sixième journée',
    enCours: 'Open fictif, troisième étape',
    enLigne: 'Défis du samedi',
    complet: 'Coupe fictive des collines',
    ouverture: 'Coupe fictive d’ouverture',
    plusieursJours: 'Grand week-end fictif',
    long: 'Championnat fictif des quartiers, des écoles et des associations, édition longue',
    annule: 'Rencontre fictive annulée',
    enLigneLieu: 'En ligne',
  },
  en: {
    termine: 'Fictional league, day six',
    enCours: 'Fictional open, third stage',
    enLigne: 'Saturday challenges',
    complet: 'Fictional hills cup',
    ouverture: 'Fictional opening cup',
    plusieursJours: 'Fictional grand weekend',
    long: 'Fictional championship of neighbourhoods, schools and associations, long edition',
    annule: 'Fictional meeting, cancelled',
    enLigneLieu: 'Online',
  },
};

export function tournois(langue: Langue): LigneTournoi[] {
  const noms = NOMS[langue];
  const commun = {
    langue,
    categorie: 'open',
    jeux: [DUEL],
    format: { participants: 'joueurs', titulaires: null },
    en_ligne: false,
    lieu: 'Salle fictive, Cotonou',
    departement: { cle: 'littoral', nom: 'Littoral' },
    places: 64,
    ouverture: null,
  } satisfies Partial<LigneTournoi>;
  const ligne = (slug: string, partiel: Omit<LigneTournoi, keyof typeof commun | 'slug'> & Partial<LigneTournoi>) => ({
    ...commun,
    slug,
    ...partiel,
  });

  return [
    ligne('termine', {
      nom: noms.termine,
      debut: '2099-10-03',
      fin: '2099-10-03',
      statut: 'termine',
      label: 'communautaire',
      jeux: [FOOT],
      inscrits: 16,
      places: 16,
    }),
    ligne('en-cours', {
      nom: noms.enCours,
      debut: '2099-10-10',
      fin: '2099-10-10',
      statut: 'en-cours',
      label: 'officiel',
      inscrits: 112,
      places: 128,
    }),
    ligne('en-ligne', {
      nom: noms.enLigne,
      debut: '2099-10-10',
      fin: '2099-10-10',
      statut: 'en-cours',
      label: 'communautaire',
      jeux: [COURSE],
      format: { participants: 'teams', titulaires: 5 },
      en_ligne: true,
      lieu: noms.enLigneLieu,
      departement: null,
      inscrits: 12,
      places: null,
    }),
    ligne('complet', {
      nom: noms.complet,
      debut: '2099-10-17',
      fin: '2099-10-17',
      statut: 'a-venir',
      label: 'homologue',
      jeux: [FOOT],
      lieu: 'Maison fictive des jeunes, Dassa-Zoumè',
      departement: { cle: 'collines', nom: 'Collines' },
      inscrits: 32,
      places: 32,
    }),
    ligne('ouverture', {
      nom: noms.ouverture,
      debut: '2099-11-07',
      fin: '2099-11-07',
      statut: 'a-venir',
      label: 'communautaire',
      inscrits: 0,
      places: 128,
      ouverture: '2099-10-20',
    }),
    ligne('plusieurs-jours', {
      nom: noms.plusieursJours,
      debut: '2099-11-13',
      fin: '2099-11-15',
      statut: 'a-venir',
      label: 'officiel',
      jeux: [DUEL, FOOT, COURSE],
      format: null,
      inscrits: 1240,
      places: null,
    }),
    // Sans page : aucun lien
    ligne('sans-lien', {
      nom: noms.long,
      debut: '2099-11-21',
      fin: '2099-11-21',
      statut: 'a-venir',
      label: 'homologue',
      format: null,
      lieu: 'Centre culturel fictif des Associations de la vallée, Porto-Novo',
      departement: { cle: 'oueme', nom: 'Ouémé' },
      inscrits: 1,
    }),
    // Non traduit : saisi en français seulement
    ligne('annule', {
      nom: NOMS.fr.annule,
      langue: 'fr',
      debut: '2099-11-28',
      fin: '2099-11-28',
      statut: 'annule',
      label: 'communautaire',
      format: { participants: 'teams', titulaires: null },
      inscrits: 8,
    }),
  ];
}
