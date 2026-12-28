import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { VenueHeader } from '@/composants/VenueHeader/VenueHeader';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { fiche, NOM_LONG } from '../c-venue-directory/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: lieuxFr, en: lieuxEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.entete;

  return metadonnees({ langue, chemin: '/demo/composants/c-venue-header', titre, indexer: false });
}

export default async function DemoEnteteLieu({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.entete;
  const partage = <Button variante="secondaire">{textes.partager}</Button>;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.complet}>
        <div data-cas="complet">
          <VenueHeader lieu={fiche()} langue={langue} partage={partage} />
        </div>
      </Exemple>
      <Exemple titre={textes.sobre}>
        <div data-cas="long">
          <VenueHeader
            lieu={fiche({
              nom: NOM_LONG,
              ville: 'Porto-Novo',
              departement: { cle: 'oueme', nom: 'Ouémé' },
              adresse: '',
              latitude: null,
              longitude: null,
              homologue: false,
            })}
            langue={langue}
            partage={partage}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
