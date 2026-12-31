import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { ResultFeed } from '@/composants/ResultFeed/ResultFeed';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { LIGNES } from './donnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-result-feed';

/** Aucune page à lier : ni tournoi, ni camp. */
const sansAdresse = () => undefined;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoFilResultats({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.liens}>
        <div data-cas="liens">
          {/* Les liens de la démonstration restent sur la page */}
          <ResultFeed lignes={LIGNES} langue={langue} adresse={(slug) => `#${slug}`} adresseCamp={sansAdresse} />
        </div>
      </Exemple>
      <Exemple titre={textes.exemples.sansLiens}>
        <div data-cas="sans-liens">
          <ResultFeed
            lignes={LIGNES.slice(0, 3)}
            langue={langue}
            adresse={sansAdresse}
            adresseCamp={sansAdresse}
            bords={{ avant: true, apres: true }}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
