import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Accueil } from '@/api/contenus';
import { CommunityCard } from '@/composants/CommunityCard/CommunityCard';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-community-card.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.communaute;

  return metadonnees({ langue, chemin: '/demo/composants/c-community-card', titre, indexer: false });
}

// Un seul mot de 40 caractères : il doit se couper plutôt que de déborder
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';

export default async function DemoCarteCommunaute({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.communaute;
  const communaute: Accueil['communautes'][number] = {
    slug: 'demo',
    nom: textes.nom,
    sigle: 'TKC',
    jeux: [textes.jeu],
    ville: 'Cotonou',
    membres: 312,
    plateformes: ['WhatsApp', 'Discord'],
    image: imageDemo(1),
  };
  const commun = { langue, href: '#communaute' };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.liens}>
        <div className="p-demo-community-card__grille" data-cas="liens">
          <CommunityCard {...commun} communaute={communaute} />
          <CommunityCard langue={langue} communaute={{ ...communaute, image: imageDemo(2), membres: 1 }} />
        </div>
      </Exemple>
      <Exemple titre={textes.sansImage}>
        <div className="p-demo-community-card__grille">
          <CommunityCard {...commun} communaute={{ ...communaute, image: null }} />
          <CommunityCard langue={langue} communaute={{ ...communaute, image: null, plateformes: [] }} />
          <CommunityCard
            langue={langue}
            communaute={{ ...communaute, image: null, jeux: [textes.jeu, 'SF6', 'MLBB'] }}
          />
          <CommunityCard langue={langue} communaute={{ ...communaute, image: null, ville: null }} />
          {/* Zéro membre déclaré : avec des plateformes, puis sans, où la carte n'a plus de pied */}
          <CommunityCard langue={langue} communaute={{ ...communaute, image: null, membres: 0 }} />
          <CommunityCard langue={langue} communaute={{ ...communaute, image: null, membres: 0, plateformes: [] }} />
        </div>
      </Exemple>
      <Exemple titre={textes.longs}>
        <div className="p-demo-community-card__grille" data-cas="longs">
          <CommunityCard
            {...commun}
            communaute={{
              ...communaute,
              nom: textes.nomLong,
              membres: 1234567,
              plateformes: ['WhatsApp', 'Discord', 'Telegram', 'Facebook', 'Instagram'],
            }}
          />
          <CommunityCard
            langue={langue}
            // Six lettres larges : la longueur maximale d'un sigle
            communaute={{ ...communaute, nom: MOT_LONG, ville: MOT_LONG, sigle: 'MMMMMM', plateformes: [MOT_LONG] }}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.grille}>
        <div className="p-demo-community-card__grille">
          {([1, 2, 3, 4] as const).map((numero) => (
            <CommunityCard key={numero} {...commun} communaute={{ ...communaute, image: imageDemo(numero) }} />
          ))}
        </div>
      </Exemple>
    </PageDemo>
  );
}
