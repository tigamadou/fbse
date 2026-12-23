import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SiteHeader } from '@/composants/SiteHeader/SiteHeader';
import { SkipLink } from '@/composants/SiteHeader/SkipLink';
import { toutesDisponibles } from '@/composants/SiteHeader/navigation';
import { PAGES } from '@/config/navigation';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const ADRESSE = '/demo/composants/c-site-header';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.entete;

  return metadonnees({ langue, chemin: ADRESSE, titre, indexer: false });
}

export default async function DemoEntete({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = choisir(langue, { fr: habillageFr, en: habillageEn });
  const { titre, reel, long } = t.demo.entete;

  return (
    <>
      {/* L'en-tête complet, sur toute la largeur : c'est lui qu'on compare à la capture */}
      <SkipLink libelle={t.evitement} />
      <SiteHeader langue={langue} pages={toutesDisponibles(PAGES)} />
      <div id="contenu" tabIndex={-1}>
        <PageDemo titre={titre} langue={langue}>
          <Exemple titre={reel}>
            <SiteHeader langue={langue} />
          </Exemple>
          <Exemple titre={long}>
            <a href={localiser('en', ADRESSE)} hrefLang="en">
              {localiser('en', ADRESSE)}
            </a>
          </Exemple>
        </PageDemo>
      </div>
    </>
  );
}
