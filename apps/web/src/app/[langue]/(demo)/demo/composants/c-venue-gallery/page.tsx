import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { PhotoDeLieu } from '@/api/lieux';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { VenueGallery } from '@/composants/VenueGallery/VenueGallery';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-venue-gallery.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: lieuxFr, en: lieuxEn };
/** La sixième photo n'est pas traduite : sa description reste en français, et le dit. */
const NON_TRADUITE = 6;

/** Une image par rang : l'adresse les distingue, pour suivre ce que le navigateur demande. */
function photo(rang: number, langue: Langue, decrire: (rang: number) => string): PhotoDeLieu {
  const image = imageDemo((((rang - 1) % 3) + 1) as 1 | 2 | 3);
  const suffixer = (adresse: string) => `${adresse}?n=${rang}`;
  const nonTraduite = rang === NON_TRADUITE;

  return {
    image: {
      ...image,
      adresse: suffixer(image.adresse),
      partage: suffixer(image.partage),
      declinaisons: image.declinaisons.map(({ largeur, adresse }) => ({ largeur, adresse: suffixer(adresse) })),
    },
    description: nonTraduite ? 'Salle principale' : decrire(rang),
    langue: nonTraduite ? 'fr' : langue,
  };
}

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.galerie;

  return metadonnees({ langue, chemin: '/demo/composants/c-venue-gallery', titre, indexer: false });
}

export default async function DemoGalerieLieu({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.galerie;
  const cas = [
    ['une', 1],
    ['deux', 2],
    ['trois', 3],
    ['quatre', 4],
    ['douze', 12],
  ] as const;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {cas.map(([cle, nombre]) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div className="p-demo-venue-gallery" data-cas={cle}>
            <VenueGallery
              photos={Array.from({ length: nombre }, (_, i) => photo(i + 1, langue, textes.photo))}
              langue={langue}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
