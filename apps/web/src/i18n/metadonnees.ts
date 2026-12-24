import type { Metadata } from 'next';
import { adresseSite } from '@/config/site';
import { type Langue, localiser } from './langues';

/** Image d'aperçu d'un contenu sans photo : le sigle, 1200 × 630. */
export const IMAGE_PARTAGE_DEFAUT = '/partage/defaut.jpg';

const LOCALES_PARTAGE: Record<Langue, string> = { fr: 'fr_FR', en: 'en_GB' };

type Partage = {
  /** JPEG 1200 × 630, adresse relative ou absolue ; `null` : l'image au sigle */
  image: string | null;
  /** Texte de remplacement de l'image */
  description: string;
  /** Langue servie, qui peut différer de celle de la page */
  langueContenu: Langue;
  /** Date de parution d'un article ; absente : la page n'en est pas un */
  publieLe?: string;
};

/** Balises lues par les messageries et les réseaux sociaux. */
function balisesPartage(o: Partage, url: string, title: string, description: string | undefined): Metadata {
  const image = new URL(o.image ?? IMAGE_PARTAGE_DEFAUT, adresseSite()).href;

  return {
    openGraph: {
      siteName: 'FBSE',
      url,
      title,
      description,
      locale: LOCALES_PARTAGE[o.langueContenu],
      ...(o.publieLe ? { type: 'article', publishedTime: o.publieLe } : { type: 'website' }),
      images: [{ url: image, width: 1200, height: 630, type: 'image/jpeg', alt: o.description }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** Titre, description, adresse canonique et `hreflang` d'une page ; `chemin` s'écrit sans préfixe de langue. */
export function metadonnees({
  langue,
  chemin,
  titre,
  description,
  indexer,
  partage,
}: {
  langue: Langue;
  chemin: string;
  titre: string;
  description?: string;
  indexer?: boolean;
  partage?: Partage;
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
    ...(partage && balisesPartage(partage, adresse(langue), titre, description)),
  };
}
