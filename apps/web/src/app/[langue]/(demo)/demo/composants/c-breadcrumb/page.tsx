import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.ariane;

  return metadonnees({ langue, chemin: '/demo/composants/c-breadcrumb', titre, indexer: false });
}

export default async function DemoAriane({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.ariane;
  const accueil = { libelle: t.accueil, href: localiser(langue, '/') };
  const liste = { libelle: t.jeux, href: localiser(langue, '/demo/composants') };

  return (
    <PageDemo titre={t.titre} langue={langue}>
      <Exemple titre={t.courant}>
        <Breadcrumb libelle={t.titre} etapes={[accueil, liste, { libelle: t.fiche }]} />
      </Exemple>
      <Exemple titre={t.long}>
        <Breadcrumb libelle={t.titre} etapes={[accueil, { ...liste, libelle: t.nomLong }, { libelle: t.nomLong }]} />
      </Exemple>
    </PageDemo>
  );
}
