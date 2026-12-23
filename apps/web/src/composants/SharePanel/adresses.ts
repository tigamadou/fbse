/** Côté serveur : l'adresse du site est lue à chaque requête. */
import { adresseSite } from '@/config/site';

type Lien = { prefixe: string; code: string };

/** Adresse courte complète, celle du QR, de la copie et des canaux. */
export function adresseComplete({ prefixe, code }: Lien): string {
  return `${adresseSite()}/${prefixe}/${code}`;
}

/** Forme affichée d'une adresse. */
export function sansSchema(adresse: string): string {
  return adresse.replace(/^https?:\/\//, '');
}

/** Page QR plein écran, et base des téléchargements. */
export function cheminQr({ prefixe, code }: Lien): string {
  return `/qr/${prefixe}/${code}`;
}
