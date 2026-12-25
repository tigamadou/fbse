import type { ReactNode } from 'react';
import type { LienCourt } from '@/api/liens';
import { type Langue, localiser } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { Qr } from '../Qr/Qr';
import { adresseComplete, cheminQr, sansSchema } from '../SharePanel/adresses';
import { textesPartage } from '../SharePanel/textes';
import './share-card.scss';

/** Le QR d'un lien court, ce lien en clair et le plein écran, sans script. */
export function ShareCard({ lien, langue }: { lien: LienCourt; langue: Langue }): ReactNode {
  const t = textesPartage(langue);
  const adresse = adresseComplete(lien);
  const affichage = sansSchema(adresse);

  return (
    <div className="c-share-card">
      <div className="c-share-card__qr">
        <Qr adresse={adresse} taille={240} nom={t.nomQr(affichage)} />
      </div>
      <p className="c-share-card__lien">{affichage}</p>
      <Button variante="tertiaire" pleineLargeur href={localiser(langue, cheminQr(lien))}>
        {t.pleinEcran}
      </Button>
    </div>
  );
}
