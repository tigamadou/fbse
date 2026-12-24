import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Grille des partenaires',
  exemples: { niveaux: 'Les quatre niveaux, avec et sans logo, avec et sans lien', long: 'Textes très longs' },
  noms: {
    mairie: 'Mairie des Lagunes (démo)',
    agence: 'Agence du numérique (démo)',
    union: 'Union des jeux en réseau (démo)',
    operateur: 'Opérateur Alafia (démo)',
    banque: 'Banque Tokpa (démo)',
    salle: 'Salle Zongo (démo)',
    centre: 'Centre Ganvié (démo)',
  },
  descriptions: {
    lieux: 'Mise à disposition des lieux',
    affiliation: 'Affiliation internationale',
    dotations: 'Dotations des circuits',
    accueil: 'Accueil d’événements',
  },
  nomLong: 'Groupement interdépartemental des salles de jeux en réseau et des clubs universitaires (démo)',
  descriptionLongue:
    'Met à disposition ses salles, son matériel et ses bénévoles pour les compétitions organisées dans les douze départements, y compris les finales régionales.',
};

export const en: Traduction<typeof fr> = {
  titre: 'Partner grid',
  exemples: { niveaux: 'All four tiers, with and without a logo, with and without a link', long: 'Very long texts' },
  noms: {
    mairie: 'Lagoon City Hall (demo)',
    agence: 'Digital Agency (demo)',
    union: 'Networked Gaming Union (demo)',
    operateur: 'Alafia Telecom (demo)',
    banque: 'Tokpa Bank (demo)',
    salle: 'Zongo Arena (demo)',
    centre: 'Ganvie Centre (demo)',
  },
  descriptions: {
    lieux: 'Provides venues',
    affiliation: 'International affiliation',
    dotations: 'Circuit prize money',
    accueil: 'Hosts events',
  },
  nomLong: 'Interdepartmental federation of networked gaming venues and university esports clubs (demo)',
  descriptionLongue:
    'Provides its venues, equipment and volunteers for the competitions held across the twelve departments, including the regional finals.',
};
