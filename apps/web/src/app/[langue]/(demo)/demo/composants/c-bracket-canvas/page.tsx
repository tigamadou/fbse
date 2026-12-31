import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BracketCanvas } from '@/composants/BracketCanvas/BracketCanvas';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CAS, type Cas, lireCas } from './cas';
import './demo.scss';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<{ cas?: string | string[] }>;
};

const CHEMIN = '/demo/composants/c-bracket-canvas';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.canevas;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoCanevas({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.canevas;
  const cas = lireCas((await searchParams).cas);
  const page = localiser(langue, CHEMIN);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <nav aria-label={textes.choix}>
        <ul className="c-bracket-canvas-demo__choix" role="list">
          {(Object.keys(CAS) as Cas[]).map((cle) => (
            <li key={cle}>
              <a href={`${page}?cas=${cle}`} aria-current={cle === cas ? 'page' : undefined}>
                {textes[cle]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Exemple titre={textes[cas]}>
        <BracketCanvas
          key={cas}
          initial={CAS[cas]()}
          langue={langue}
          source={`${page}/source?cas=${cas}`}
          base={`${page}/cible`}
        />
      </Exemple>
    </PageDemo>
  );
}
