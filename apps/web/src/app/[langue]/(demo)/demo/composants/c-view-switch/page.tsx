import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { ViewSwitch } from '@/composants/ViewSwitch/ViewSwitch';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-view-switch';
const textesDe = { fr: annuairesFr, en: annuairesEn };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.vue;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoBascule({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.vue;
  const parametres = await searchParams;
  const vue = premiere(parametres, 'vue') === 'cartes' ? 'cartes' : 'tableau';

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemple}>
        <p>{textes.aide}</p>
        <ViewSwitch langue={langue} chemin={CHEMIN} parametres={parametres} vue={vue} defaut="tableau" />
      </Exemple>
    </PageDemo>
  );
}
