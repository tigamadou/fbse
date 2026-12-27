import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheCommunaute } from '@/api/communautes';
import { CommunityHeader } from '@/composants/CommunityHeader/CommunityHeader';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { JoinLinks } from '@/composants/JoinLinks/JoinLinks';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { FICHE, lienDemo, liensDemo } from '../c-join-links/donnees';
import { imageDemo } from '../c-photo/images';
import './demo-community-header.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: communautesFr, en: communautesEn }).demo.enTete;

  return metadonnees({ langue, chemin: '/demo/composants/c-community-header', titre, indexer: false });
}

export default async function DemoEnTeteCommunaute({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = choisir(langue, { fr: communautesFr, en: communautesEn });
  const { annuaire, jonction, enTete } = t.demo;

  const complete: FicheCommunaute = {
    ...FICHE,
    langue,
    presentation: enTete.presentation,
    lieu: { slug: 'salle-fictive', nom: enTete.lieu },
    liens: liensDemo(jonction.precision),
  };
  const cas: { repere: string; titre: string; communaute: FicheCommunaute }[] = [
    { repere: 'complet', titre: enTete.cas.complet, communaute: complete },
    { repere: 'image', titre: enTete.cas.image, communaute: { ...complete, image: imageDemo(2) } },
    {
      repere: 'minimal',
      titre: enTete.cas.minimal,
      communaute: {
        ...FICHE,
        ville: null,
        departement: null,
        membres: 0,
        creation: null,
        tournois: { nombre: 0, a_venir: [], passes: [] },
      },
    },
    {
      repere: 'long',
      titre: enTete.cas.long,
      communaute: {
        ...complete,
        nom: annuaire.nomLong,
        // Six lettres larges : la longueur maximale d'un sigle
        sigle: 'MMMMMM',
        // 600 caractères : la limite d'une présentation
        presentation: `${enTete.presentation} `.repeat(5).slice(0, 600),
        jeux: ['de combat', 'de course', 'de stratégie'].map((genre, rang) => ({
          slug: `jeu-${rang}`,
          nom: `Jeu ${genre}`,
          code: `J${rang}`,
        })),
        lieu: { slug: 'salle-fictive', nom: annuaire.nomLong },
      },
    },
  ];

  return (
    <PageDemo titre={enTete.titre} langue={langue}>
      {cas.map(({ repere, titre, communaute }) => (
        <Exemple key={repere} titre={titre}>
          <div className="p-demo-community-header" data-cas={repere}>
            <CommunityHeader
              communaute={communaute}
              langue={langue}
              // Aucune fiche de lieu réelle
              adresseLieu={() => '#'}
              rejoindre={
                repere === 'minimal' ? null : (
                  <>
                    <h2>{t.blocs.rejoindre}</h2>
                    <JoinLinks
                      communaute={communaute}
                      langue={langue}
                      partage={<SharePanel lien={lienDemo(jonction.titrePartage, langue)} langue={langue} />}
                      signaler="#"
                    />
                  </>
                )
              }
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
