/** Côté serveur : l'adresse du site est lue à chaque requête. */
import { adresseSite } from '@/config/site';

type Lien = { prefixe: string; code: string; service?: { cle: string } };

const chemin = ({ prefixe, code, service }: Lien) => `/${prefixe}/${code}${service ? `/${service.cle}` : ''}`;

/** Adresse courte complète, celle du QR, de la copie et des canaux. */
export function adresseComplete(lien: Lien): string {
  return `${adresseSite()}${chemin(lien)}`;
}

/** Forme affichée d'une adresse. */
export function sansSchema(adresse: string): string {
  return adresse.replace(/^https?:\/\//, '');
}

/** Page QR plein écran, et base des téléchargements. */
export function cheminQr(lien: Lien): string {
  return `/qr${chemin(lien)}`;
}
