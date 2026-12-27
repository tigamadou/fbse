import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { VenueSpecs } from '@/composants/VenueSpecs/VenueSpecs';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { fiche } from '../c-venue-directory/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: lieuxFr, en: lieuxEn };
/** 160 caractères, la borne d'un texte saisi */
const LONG = 'Texte fictif très long pour éprouver la mise en page. '.repeat(3).slice(0, 160);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.specs;

  return metadonnees({ langue, chemin: '/demo/composants/c-venue-specs', titre, indexer: false });
}

export default async function DemoCaracteristiquesLieu({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.specs;
  const cas = {
    complet: fiche(),
    court: fiche({
      postes: null,
      detail_postes: '',
      equipements: [],
      precision_equipements: '',
      connexion: '',
      accessibilite: '',
      tournois: { nombre: 0, a_venir: [], passes: [] },
    }),
    long: fiche({
      detail_postes: LONG,
      precision_equipements: LONG,
      connexion: LONG,
      accessibilite: LONG,
      horaires: 'MotSansEspace'.repeat(12),
    }),
    // Saisie en français seulement : en anglais, chaque texte saisi le dit
    langue: fiche({ equipements: ['pc', 'climatisation'], langue: 'fr' }),
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['complet', 'court', 'long', 'langue'] as const).map((cle) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle}>
            <VenueSpecs lieu={cas[cle]} langue={langue} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
