import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SiteFooter } from '@/composants/SiteFooter/SiteFooter';
import { toutesDisponibles } from '@/composants/SiteHeader/navigation';
import { PAGES } from '@/config/navigation';
import { SITE } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.pied;

  return metadonnees({ langue, chemin: '/demo/composants/c-site-footer', titre, indexer: false });
}

/** Les quatre réseaux, à des adresses fictives. */
const RESEAUX = SITE.reseaux.map((reseau) => ({ ...reseau, adresse: `https://example.com/${reseau.cle}` }));

export default async function DemoPied({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, reel } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.pied;

  return (
    <>
      {/* Le pied complet, sur toute la largeur : c'est lui qu'on compare à la capture */}
      <SiteFooter langue={langue} pages={toutesDisponibles(PAGES)} reseaux={RESEAUX} />
      <PageDemo titre={titre} langue={langue}>
        <Exemple titre={reel}>
          <SiteFooter langue={langue} />
        </Exemple>
      </PageDemo>
    </>
  );
}
