import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { listerComposants } from '@/composants/Demo/lister';
import { choisir } from '@/i18n/dictionnaire';
import demoEn from '@/i18n/dictionnaires/demo.en';
import demoFr from '@/i18n/dictionnaires/demo.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import '@/composants/Demo/demo.scss';

const CHEMIN = '/demo/composants';
const DOSSIER = path.join(process.cwd(), 'src/app/[langue]/(demo)/demo/composants');

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titreListe } = choisir(langue, { fr: demoFr, en: demoEn });

  return metadonnees({ langue, chemin: CHEMIN, titre: titreListe, indexer: false });
}

export default async function Liste({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titreListe } = choisir(langue, { fr: demoFr, en: demoEn });
  const composants = await listerComposants(DOSSIER);

  return (
    <main className="l-section">
      <div className="l-container">
        <h1 className="c-demo__titre">{titreListe}</h1>
        <ul role="list" className="c-demo__liste">
          {composants.map((nom) => (
            <li key={nom}>
              <a href={localiser(langue, `${CHEMIN}/${nom}`)}>{nom}</a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
