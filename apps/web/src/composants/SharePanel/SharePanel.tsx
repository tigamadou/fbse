import type { ReactNode } from 'react';
import type { LienCourt } from '@/api/liens';
import { Qr } from '@/composants/Qr/Qr';
import { type Langue, localiser } from '@/i18n/langues';
import { adresseComplete, cheminQr, sansSchema } from './adresses';
import { canaux } from './canaux';
import { PanneauPartage } from './PanneauPartage';
import { textesDuPrefixe, textesPartage } from './textes';

/** Le bouton « Partager » et son panneau, pour un lien court publié. */
export function SharePanel({ lien, langue }: { lien: LienCourt; langue: Langue }): ReactNode {
  const t = textesPartage(langue);
  const adresse = adresseComplete(lien);
  const affichage = sansSchema(adresse);
  const chemin = cheminQr(lien);

  return (
    <PanneauPartage
      adresse={adresse}
      affichage={affichage}
      titre={textesDuPrefixe(t, lien.prefixe).titre}
      sousTitre={lien.langue === langue ? lien.titre : <span lang={lien.langue}>{lien.titre}</span>}
      // Des chaînes seulement : une fonction ne passe pas au navigateur
      libelles={{
        bouton: t.bouton,
        fermer: t.fermer,
        copier: t.copier,
        copie: t.copie,
        annonceCopie: t.annonceCopie,
        annonceSelection: t.annonceSelection,
        lien: t.lien,
        canaux: t.canaux,
        telecharger: t.telecharger,
        pleinEcran: t.pleinEcran,
      }}
      canaux={canaux(adresse, lien.titre)}
      telechargements={{ png: `${chemin}.png`, svg: `${chemin}.svg` }}
      pleinEcran={localiser(langue, chemin)}
      // Rendu ici, côté serveur : le générateur ne part pas dans le navigateur
      qr={<Qr adresse={adresse} taille={240} nom={t.nomQr(affichage)} />}
    />
  );
}
