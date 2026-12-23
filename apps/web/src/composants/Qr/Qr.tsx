import type { CSSProperties, ReactNode } from 'react';
import { qrSvg } from '@/qr/generer';
import './qr.scss';

/** En dessous, un téléphone peine à lire le code. */
const MINIMUM = 120;

/**
 * QR code, côté serveur. `taille` est un maximum en pixels : un conteneur plus étroit le réduit. Le lien court en clair
 * est à la charge de l'appelant.
 */
export function Qr({ adresse, taille, nom }: { adresse: string; taille: number; nom: string }): ReactNode {
  return (
    <div
      className="c-qr"
      role="img"
      aria-label={nom}
      style={{ '--c-qr-taille': `${Math.max(MINIMUM, taille)}px` } as CSSProperties}
      // Balisage issu du seul générateur : l'adresse n'y est jamais recopiée
      dangerouslySetInnerHTML={{ __html: qrSvg(adresse) }}
    />
  );
}
