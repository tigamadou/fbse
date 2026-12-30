import type { FicheTournoi } from '@/api/fiche-tournoi';

/** Adresses absolues : la page, le site, puis celles qui n'existent pas toujours. */
type Adresses = { page: string; site: string; image?: string; organisateur?: string };

const SCHEMA = 'https://schema.org';

function lieuDe({ en_ligne, lieu, lieu_accueil: accueil, departement }: FicheTournoi, page: string) {
  if (en_ligne) return { '@type': 'VirtualLocation', url: page };

  const adresse = accueil
    ? { streetAddress: accueil.adresse, addressLocality: accueil.ville }
    : departement && { addressRegion: departement.nom };
  return {
    '@type': 'Place',
    name: accueil ? accueil.nom : lieu,
    address: { '@type': 'PostalAddress', ...adresse, addressCountry: 'BJ' },
  };
}

/** null : la FBSE ; nom vide : communauté non publiée, personne à nommer. */
function organisateurDe({ organisateur }: FicheTournoi, { site, organisateur: adresse }: Adresses) {
  if (organisateur === null) return { '@type': 'Organization', name: 'FBSE', url: site };
  if (!organisateur.nom) return undefined;
  return { '@type': 'Organization', name: organisateur.nom, ...(adresse && { url: adresse }) };
}

/**
 * L'événement structuré d'un tournoi. Construit clé par clé, jamais par étalement de la fiche : aucun participant ni
 * nombre d'inscrits ne doit y entrer.
 */
export function evenementStructure(tournoi: FicheTournoi, adresses: Adresses): Record<string, unknown> {
  const { nom, langue, debut, fin, heure, statut, en_ligne, presentation } = tournoi;
  const organisateur = organisateurDe(tournoi, adresses);

  return {
    '@context': SCHEMA,
    '@type': 'Event',
    name: nom,
    url: adresses.page,
    inLanguage: langue,
    // Heure du Bénin, sans changement d'heure
    startDate: heure ? `${debut}T${heure}:00+01:00` : debut,
    endDate: fin,
    eventStatus: `${SCHEMA}/${statut === 'annule' ? 'EventCancelled' : 'EventScheduled'}`,
    eventAttendanceMode: `${SCHEMA}/${en_ligne ? 'Online' : 'Offline'}EventAttendanceMode`,
    location: lieuDe(tournoi, adresses.page),
    ...(organisateur && { organizer: organisateur }),
    ...(presentation && { description: presentation }),
    ...(adresses.image && { image: [adresses.image] }),
  };
}

/** JSON sûr dans une balise « script » : « < », « > », « & », U+2028 et U+2029 écrits en « \uXXXX ». */
export function jsonDansPage(valeur: unknown): string {
  return JSON.stringify(valeur).replace(
    /[<>&\u2028\u2029]/g,
    (signe) => `\\u${signe.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}
