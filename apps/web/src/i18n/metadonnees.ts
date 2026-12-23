import type { Metadata } from 'next';
import { adresseSite } from '@/config/site';
import { type Langue, localiser } from './langues';

/** Titre, description, adresse canonique et `hreflang` d'une page ; `chemin` s'écrit sans préfixe de langue. */
export function metadonnees({
  langue,
  chemin,
  titre,
  description,
  indexer,
}: {
  langue: Langue;
  chemin: string;
  titre: string;
  description?: string;
  indexer?: boolean;
}): Metadata {
  const adresse = (cible: Langue) => adresseSite() + localiser(cible, chemin);

  return {
    title: titre,
    description,
    alternates: {
      canonical: adresse(langue),
      languages: { fr: adresse('fr'), en: adresse('en'), 'x-default': adresse('fr') },
    },
    // Sans cette clé, la page hérite de la règle de sa mise en page
    ...(indexer === false && { robots: { index: false, follow: false } }),
  };
}
