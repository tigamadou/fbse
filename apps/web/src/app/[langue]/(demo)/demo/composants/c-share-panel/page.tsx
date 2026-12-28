import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { textesPartage } from '@/composants/SharePanel/textes';
import { adresseSite } from '@/config/site';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Des noms de marque : les mêmes dans les deux langues
const SERVICES = [
  { service: 'wa', nom: 'WhatsApp' },
  { service: 'dc', nom: 'Discord' },
  { service: 'tg', nom: 'Telegram' },
  { service: 'fb', nom: 'Facebook' },
  { service: 'tt', nom: 'TikTok' },
  { service: 'ig', nom: 'Instagram' },
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = textesPartage(langue).demo;

  return metadonnees({ langue, chemin: '/demo/composants/c-share-panel', titre, indexer: false });
}

export default async function DemoPartage({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, cas, inscriptionSansPage, choixSansPage, surtitre, nom, nomLong } = textesPartage(langue).demo;

  // Liens fictifs, sans appel à l'API ; « d/otk3 » et « a/sel-tk » existent dans les données de démonstration
  const exemples = [
    { repere: 'defaut', titre: cas.defaut, prefixe: 'd', code: 'otk3', nom, surtitre },
    { repere: 'inscription', titre: cas.inscription, prefixe: 'i', code: 'otk3', nom, surtitre },
    { repere: 'long', titre: cas.long, prefixe: 'd', code: 'abcdefghij-12345', nom: nomLong, surtitre },
    { repere: 'sans-surtitre', titre: cas.sansSurtitre, prefixe: 'd', code: 'otk3', nom, surtitre: '' },
    {
      repere: 'compact',
      titre: cas.compact,
      prefixe: 'a',
      code: 'sel-tk',
      nom,
      surtitre,
      declencheur: 'compact' as const,
    },
    // « d » ne publie que WhatsApp et Discord, en local
    { repere: 'choix', titre: cas.choix, prefixe: 'd', code: 'otk3', nom, surtitre, services: SERVICES.slice(0, 2) },
    {
      repere: 'choix-complet',
      titre: cas.choixComplet,
      prefixe: 'k',
      code: 'demo',
      nom,
      surtitre,
      services: SERVICES,
    },
  ];

  return (
    <PageDemo titre={titre} langue={langue}>
      {exemples.map((exemple) => (
        <Exemple key={exemple.repere} titre={exemple.titre}>
          <div data-cas={exemple.repere}>
            {exemple.repere === 'inscription' && <p>{inscriptionSansPage}</p>}
            {exemple.repere === 'choix-complet' && <p>{choixSansPage}</p>}
            <SharePanel
              langue={langue}
              declencheur={exemple.declencheur}
              services={exemple.services}
              lien={{
                prefixe: exemple.prefixe,
                code: exemple.code,
                adresse_courte: `${adresseSite()}/${exemple.prefixe}/${exemple.code}`,
                page: '/demo/composants',
                titre: exemple.nom,
                surtitre: exemple.surtitre,
                langue,
              }}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
