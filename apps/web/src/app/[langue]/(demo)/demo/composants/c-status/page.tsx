import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { STATUTS, Status } from '@/composants/Status/Status';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './demo-status.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.statut;

  return metadonnees({ langue, chemin: '/demo/composants/c-status', titre, indexer: false });
}

export default async function DemoStatut({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.statut;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.teintes}>
        <div className="c-demo__rangee">
          {STATUTS.map((statut) => (
            <Status key={statut} statut={statut} langue={langue} />
          ))}
        </div>
      </Exemple>
      <Exemple titre={textes.surPhoto} sombre>
        <div className="c-demo__rangee">
          {STATUTS.map((statut) => (
            <Status key={statut} statut={statut} langue={langue} surPhoto />
          ))}
        </div>
      </Exemple>
      <Exemple titre={textes.etroit}>
        <div className="p-demo-status__etroit">
          <Status statut="inscriptions-ouvertes" langue={langue} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
