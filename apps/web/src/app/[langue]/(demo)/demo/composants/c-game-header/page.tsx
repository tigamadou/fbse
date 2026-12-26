import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheJeu } from '@/api/fiche-jeu';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { GameHeader } from '@/composants/GameHeader/GameHeader';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-game-header.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo.enTete;

  return metadonnees({ langue, chemin: '/demo/composants/c-game-header', titre, indexer: false });
}

export default async function DemoEnTete({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { enTete, donnees } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo;

  const complet: FicheJeu = {
    slug: 'demo',
    nom: donnees.nom,
    code: 'DEMO',
    actif: true,
    editeur: donnees.editeur,
    genre: donnees.genre,
    presentation: '',
    langue,
    format: '1v1',
    plateformes: ['PS5', 'PC'],
    pegi: 12,
    logo: imageDemo(2),
    banniere: imageDemo(1),
    image: null,
    // Aucun règlement réel : le bouton télécharge une image de démonstration
    reglement: { format: 'PDF', taille: 1_200_000, langue_fichier: 'fr', adresse: '/demo/photo-1-480.svg' },
    lien: { prefixe: 'g', code: 'demo' },
    chiffres: { tournois: 0, joueurs: 0, teams: 0, communautes: 0 },
    a_venir: [],
    passes: [],
    communautes: [],
    teams: [],
  };
  const cas: { repere: string; titre: string; jeu: Partial<FicheJeu> }[] = [
    { repere: 'complet', titre: enTete.cas.complet, jeu: {} },
    { repere: 'sans-images', titre: enTete.cas.sansImages, jeu: { banniere: null, logo: null } },
    {
      repere: 'vide',
      titre: enTete.cas.vide,
      jeu: { editeur: '', genre: '', format: '', plateformes: [], pegi: null, reglement: null },
    },
    { repere: 'retire', titre: enTete.cas.retire, jeu: { actif: false } },
    { repere: 'long', titre: enTete.cas.long, jeu: { nom: donnees.nomLong } },
    // Le contenu saisi est resté en français, quelle que soit la page
    {
      repere: 'non-traduit',
      titre: enTete.cas.nonTraduit,
      jeu: { genre: ficheJeuFr.demo.donnees.genre, langue: 'fr' },
    },
  ];

  return (
    <PageDemo titre={enTete.titre} langue={langue}>
      {cas.map(({ repere, titre, jeu }) => (
        <Exemple key={repere} titre={titre}>
          <div className="p-demo-game-header" data-cas={repere}>
            <GameHeader
              jeu={{ ...complet, ...jeu }}
              langue={langue}
              // Lien fictif : aucun appel à l'API. Le cas « vide » n'en a pas.
              lien={
                repere === 'vide'
                  ? null
                  : {
                      prefixe: 'g',
                      code: 'demo',
                      adresse_courte: `${adresseSite()}/g/demo`,
                      page: '/demo/composants',
                      titre: jeu.nom ?? complet.nom,
                      surtitre: '',
                      langue,
                    }
              }
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
