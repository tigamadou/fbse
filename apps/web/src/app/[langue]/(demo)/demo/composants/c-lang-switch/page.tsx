import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { LangSwitch } from '@/composants/LangSwitch/LangSwitch';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Les paramètres de l'adresse doivent être dans les liens dès le rendu du serveur
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: habillageFr, en: habillageEn }).demo.langues;

  return metadonnees({ langue, chemin: '/demo/composants/c-lang-switch', titre, indexer: false });
}

export default async function DemoLangues({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = choisir(langue, { fr: habillageFr, en: habillageEn });
  const { titre, clair, sombre } = t.demo.langues;

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={clair}>
        <LangSwitch libelle={t.langue} />
      </Exemple>
      <Exemple titre={sombre} sombre>
        <LangSwitch libelle={t.langue} sombre />
      </Exemple>
    </PageDemo>
  );
}
