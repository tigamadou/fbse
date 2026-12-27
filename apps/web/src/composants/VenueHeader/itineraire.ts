import type { FicheLieu } from '@/api/lieux';

/**
 * L'adresse web de Google Maps qui lance un itinéraire : l'application sur téléphone, le site ailleurs. La destination
 * est faite des coordonnées, sinon de « nom, adresse, ville, Bénin ».
 */
export function adresseItineraire({
  nom,
  adresse,
  ville,
  latitude,
  longitude,
}: Pick<FicheLieu, 'nom' | 'adresse' | 'ville' | 'latitude' | 'longitude'>): string {
  const destination =
    latitude !== null && longitude !== null
      ? `${latitude},${longitude}`
      : [nom, adresse, ville, 'Bénin'].filter(Boolean).join(', ');

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
