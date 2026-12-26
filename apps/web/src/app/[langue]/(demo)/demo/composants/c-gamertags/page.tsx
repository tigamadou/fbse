import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Gamertags } from '@/composants/Gamertags/Gamertags';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Identifiants entièrement fictifs
const COMPLET = [
  { plateforme: 'PlayStation', identifiant: 'Nova_Test_00' },
  { plateforme: 'Xbox', identifiant: 'NovaTest' },
  { plateforme: 'Steam', identifiant: 'nova-test' },
  { plateforme: 'Tekken ID', identifiant: '0000-TEST' },
  { plateforme: 'Riot ID', identifiant: 'Nova#TEST' },
  { plateforme: 'Discord', identifiant: 'nova.test' },
];
const LONG = [
  { plateforme: 'Plateforme fictive au nom long', identifiant: 'Identifiant_Fictif_Sans_Espace_De_40_Car' },
  { plateforme: 'PlateformeFictiveSansAucuneEspa', identifiant: 'court' },
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.gamertags;

  return metadonnees({ langue, chemin: '/demo/composants/c-gamertags', titre, indexer: false });
}

export default async function DemoGamertags({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, cas } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.gamertags;

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={cas.complet}>
        <div data-cas="complet">
          <Gamertags gamertags={COMPLET} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={cas.long}>
        <div data-cas="long">
          <Gamertags gamertags={LONG} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={cas.vide}>
        <div data-cas="vide">
          <Gamertags gamertags={[]} langue={langue} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
