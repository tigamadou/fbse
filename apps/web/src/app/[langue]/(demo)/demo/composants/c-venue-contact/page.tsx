import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Responsable } from '@/api/lieux';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { VenueContact } from '@/composants/VenueContact/VenueContact';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: lieuxFr, en: lieuxEn };

// Contacts fictifs : domaine réservé aux exemples, numéro sans abonné
const COMPLET: Responsable = {
  nom: 'Personne Fictive',
  telephone: '+229 01 00 00 00 00',
  courriel: 'contact@cyber-lagune.example',
};
const CAS: Record<'complet' | 'telephone' | 'long', Responsable> = {
  complet: COMPLET,
  telephone: { nom: '', telephone: COMPLET.telephone, courriel: '' },
  long: {
    nom: 'Personne Fictive au nom composé particulièrement long de la grande lagune',
    telephone: '',
    courriel: 'reservations.de-la-grande-salle-des-joueurs@cyber-lagune-de-porto-novo.example',
  },
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.contact;

  return metadonnees({ langue, chemin: '/demo/composants/c-venue-contact', titre, indexer: false });
}

export default async function DemoResponsableLieu({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.contact;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['complet', 'telephone', 'long'] as const).map((cle) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle}>
            <VenueContact responsable={CAS[cle]} langue={langue} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
