import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { LienCourt } from '@/api/liens';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { ShareCard } from '@/composants/ShareCard/ShareCard';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Lien fictif : aucun appel à l'API
const lien = (code: string, langue: Langue): LienCourt => ({
  prefixe: 'j',
  code,
  adresse_courte: `${adresseSite()}/j/${code}`,
  page: '/demo/composants',
  titre: 'Nova_Test',
  surtitre: '',
  langue,
});

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.partage;

  return metadonnees({ langue, chemin: '/demo/composants/c-share-card', titre, indexer: false });
}

export default async function DemoCartePartage({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, cas, fictif } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.partage;

  return (
    <PageDemo titre={titre} langue={langue}>
      <p>{fictif}</p>
      <Exemple titre={cas.joueur}>
        <div data-cas="joueur">
          <ShareCard lien={lien('demo', langue)} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={cas.codeLong}>
        <div data-cas="code-long">
          <ShareCard lien={lien('code-fictif-16ch', langue)} langue={langue} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
