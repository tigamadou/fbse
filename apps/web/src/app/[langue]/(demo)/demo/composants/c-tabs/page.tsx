import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Tabs } from '@/composants/Tabs/Tabs';
import { TabsPanneaux } from '@/composants/Tabs/TabsPanneaux';
import { choisir } from '@/i18n/dictionnaire';
import interactionsEn from '@/i18n/dictionnaires/interactions.en';
import interactionsFr from '@/i18n/dictionnaires/interactions.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };
type ProprietesPage = Proprietes & { searchParams: Promise<{ onglet?: string; long?: string }> };

const CHEMIN = '/demo/composants/c-tabs';
const textes = { fr: interactionsFr, en: interactionsEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textes).demo.onglets;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoOnglets({ params, searchParams }: ProprietesPage) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, barres, liens, longs, panneaux, rienAAfficher } = choisir(langue, textes).demo.onglets;
  const recherche = await searchParams;

  // Chaque barre lit son onglet courant dans son propre paramètre ; une valeur inconnue donne le premier
  const barre = (parametre: 'onglet' | 'long', libelles: Record<string, string>) => {
    const onglets = Object.entries(libelles).map(([cle, libelle]) => ({
      cle,
      libelle,
      adresse: localiser(langue, `${CHEMIN}?${parametre}=${cle}`),
      compteur: cle === 'participants' ? formaterNombre(112, langue) : undefined,
    }));
    const courant = onglets.find(({ cle }) => cle === recherche[parametre]) ?? onglets[0];
    return { onglets, courant: courant?.cle ?? '' };
  };

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.liens}>
        <Tabs libelle={barres.liens} {...barre('onglet', liens)} />
      </Exemple>
      <Exemple titre={exemples.longs}>
        <Tabs libelle={barres.longs} {...barre('long', longs)} />
      </Exemple>
      <Exemple titre={exemples.panneaux}>
        <TabsPanneaux
          libelle={barres.panneaux}
          niveau={3}
          onglets={Object.entries(panneaux).map(([cle, panneau]) => ({
            cle,
            libelle: panneau.libelle,
            contenu: <p>{'texte' in panneau ? panneau.texte : rienAAfficher}</p>,
          }))}
        />
      </Exemple>
    </PageDemo>
  );
}
