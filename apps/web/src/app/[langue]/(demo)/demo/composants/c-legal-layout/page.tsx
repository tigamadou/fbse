import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CleLegale } from '@/api/legal';
import { LegalLayout } from '@/composants/LegalLayout/LegalLayout';
import { SiteFooter } from '@/composants/SiteFooter/SiteFooter';
import { SiteHeader } from '@/composants/SiteHeader/SiteHeader';
import { SkipLink } from '@/composants/SiteHeader/SkipLink';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { ETATS, TEXTES, versionDemo } from './versions';
import './demo-legal.scss';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<{ etat?: string | string[] }>;
};

const CHEMIN = '/demo/composants/c-legal-layout';
const DOCUMENTS: CleLegale[] = ['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'];

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: CHEMIN, titre: TEXTES[langue].titre, indexer: false });
}

/**
 * Un état par affichage : le gabarit porte le seul `h1` de la page et des ancres. L'habillage du site est là pour que
 * l'impression et le sommaire qui reste à l'écran se prouvent.
 */
export default async function DemoPageLegale({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const demande = (await searchParams).etat;
  const etat = ETATS.find((connu) => connu === demande) ?? 'provisoire';
  const textes = TEXTES[langue];
  const version = versionDemo(etat, langue);

  return (
    <>
      <SkipLink libelle={choisir(langue, { fr: habillageFr, en: habillageEn }).evitement} />
      <SiteHeader langue={langue} />
      <div id="contenu" tabIndex={-1}>
        <main>
          <nav className="c-demo-legal__etats l-container" aria-label={textes.choix}>
            {ETATS.map((cle) => (
              <a
                key={cle}
                className="c-demo-legal__etat"
                aria-current={cle === etat ? 'true' : undefined}
                href={`${localiser(langue, CHEMIN)}?etat=${cle}`}
              >
                {textes.etats[cle]}
              </a>
            ))}
          </nav>
          <LegalLayout
            langue={langue}
            version={version}
            documents={DOCUMENTS.map((cle) => ({ cle, href: localiser(langue, `/${cle}`) }))}
            adresse={`https://fbse.bj${localiser(langue, `/${version.document}`)}`}
            contact={etat === 'article-unique' ? undefined : localiser(langue, '/contact')}
          />
        </main>
      </div>
      <SiteFooter langue={langue} />
    </>
  );
}
