import type { ReactNode } from 'react';
import type { LienCourt } from '@/api/liens';
import { Qr } from '@/composants/Qr/Qr';
import { type Langue, localiser } from '@/i18n/langues';
import { adresseComplete, cheminQr, sansSchema } from './adresses';
import { canaux } from './canaux';
import { PanneauPartage } from './PanneauPartage';
import { textesDuPrefixe, textesPartage } from './textes';

/** Le déclencheur (bouton « Partager » ou rond compact) et son panneau, pour un lien court publié. */
export function SharePanel({
  lien,
  langue,
  declencheur = 'bouton',
  services,
}: {
  lien: LienCourt;
  langue: Langue;
  declencheur?: 'bouton' | 'compact';
  /** Liens à trois parties du même contenu, proposés au choix après la fiche. */
  services?: { service: string; nom: string }[];
}): ReactNode {
  const t = textesPartage(langue);

  /** Adresses, canaux, fichiers et QR d'un lien, à deux ou trois parties. */
  function acces(cible: Parameters<typeof adresseComplete>[0]) {
    const adresse = adresseComplete(cible);
    const affichage = sansSchema(adresse);
    const chemin = cheminQr(cible);
    return {
      adresse,
      affichage,
      canaux: canaux(adresse, lien.titre),
      telechargements: { png: `${chemin}.png`, svg: `${chemin}.svg` },
      pleinEcran: localiser(langue, chemin),
      // Rendu ici, côté serveur : le générateur ne part pas dans le navigateur
      qr: <Qr adresse={adresse} taille={240} nom={t.nomQr(affichage)} />,
    };
  }

  const choix = services?.length
    ? {
        titre: t.choix.titre,
        fiche: { nom: t.choix.fiche, legende: t.choix.versFiche },
        services: services.map(({ service, nom }) => ({
          cle: service,
          nom,
          legende: t.choix.versService(nom),
          ...acces({ ...lien, service: { cle: service } }),
        })),
      }
    : undefined;

  return (
    <PanneauPartage
      {...acces(lien)}
      choix={choix}
      declencheur={declencheur}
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
        autresOptions: t.autresOptions,
      }}
    />
  );
}
