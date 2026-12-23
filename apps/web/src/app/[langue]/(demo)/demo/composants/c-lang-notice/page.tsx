import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.mention;

  return metadonnees({ langue, chemin: '/demo/composants/c-lang-notice', titre, indexer: false });
}

export default async function DemoMention({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.mention;

  return (
    <PageDemo titre={t.titre} langue={langue}>
      <Exemple titre={t.francais}>
        <LangNotice langue={langue} langueServie="fr">
          <p>{t.contenu}</p>
        </LangNotice>
      </Exemple>
      <Exemple titre={t.traduit}>
        <LangNotice langue={langue} langueServie={langue}>
          <p>{t.contenuTraduit}</p>
        </LangNotice>
      </Exemple>
    </PageDemo>
  );
}
