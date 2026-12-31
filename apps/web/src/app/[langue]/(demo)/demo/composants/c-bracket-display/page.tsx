import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CAS, type Cas, lireCas } from './cas';
import { Salle } from './Salle';
import './demo.scss';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<{ cas?: string | string[] }>;
};

const CHEMIN = '/demo/composants/c-bracket-display';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.affichage;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoAffichage({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo;
  const cas = lireCas((await searchParams).cas);
  const page = localiser(langue, CHEMIN);
  const noms = { ...textes.canevas, ...textes.affichage };

  return (
    <PageDemo titre={textes.affichage.titre} langue={langue}>
      <nav aria-label={textes.canevas.choix}>
        <ul className="c-bracket-display-demo__choix" role="list">
          {(Object.keys(CAS) as Cas[]).map((cle) => (
            <li key={cle}>
              <a href={`${page}?cas=${cle}`} aria-current={cle === cas ? 'page' : undefined}>
                {noms[cle]}
              </a>
            </li>
          ))}
          <li>
            <a href={`${page}/plein?cas=${cas}`}>{textes.affichage.plein}</a>
          </li>
        </ul>
      </nav>
      <Exemple titre={noms[cas]}>
        <Salle cas={cas} langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
