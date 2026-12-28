import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheJoueur } from '@/api/fiche-joueur';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { ProfileHeader } from '@/composants/ProfileHeader/ProfileHeader';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-profile-header.scss';

type Proprietes = { params: Promise<{ langue: string }> };

// Personne, teams et jeux entièrement fictifs
const JOUEUR: FicheJoueur = {
  slug: 'demo',
  pseudo: 'Nova_Test',
  nom: 'Afi Houessou',
  image: imageDemo(3),
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [
    { slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' },
    { slug: 'jeu-b', nom: 'Jeu de course', code: 'JR' },
  ],
  depuis: '2025-03',
  teams: [
    { slug: 'demo', nom: 'Les Lucioles', tag: 'LUC' },
    { slug: 'demo-2', nom: 'Comètes du Lac', tag: 'CDL' },
  ],
  gamertags: [],
  passages: [],
  lien: { prefixe: 'j', code: 'demo' },
  tournois: { nombre: 3, derniers: [] },
};

// Nom inventé de 121 caractères : deux parties de 60, séparées par une espace
const NOM_LONG = `${'Aïna-'.repeat(12)} ${'Houéfa'.repeat(10)}`;

const LONG: Partial<FicheJoueur> = {
  pseudo: 'Pseudonyme_Fictif_Sans_Aucune_Espace_40c',
  nom: NOM_LONG,
  teams: [
    { slug: 'demo', nom: 'Association fictive des joueuses et joueurs du littoral', tag: 'AFJJL' },
    { slug: 'demo-2', nom: 'CollectifFictifSansAucuneEspaceDesComètesDeGrandPopo', tag: 'CFCGP' },
  ],
  jeux: ['de combat', 'de course', 'de stratégie', 'de football virtuel', 'de tir en équipe'].map((genre, rang) => ({
    slug: `jeu-${rang}`,
    nom: `Jeu ${genre}`,
    code: `J${rang}`,
  })),
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.enTete;

  return metadonnees({ langue, chemin: '/demo/composants/c-profile-header', titre, indexer: false });
}

export default async function DemoEnTeteProfil({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { enTete } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo;
  const adresseTeam = () => localiser(langue, '/demo/composants');

  const cas: { repere: string; titre: string; joueur: Partial<FicheJoueur> }[] = [
    { repere: 'complet', titre: enTete.cas.complet, joueur: {} },
    {
      repere: 'minimal',
      titre: enTete.cas.minimal,
      joueur: { nom: null, image: null, departement: null, teams: [], jeux: [], tournois: { nombre: 0, derniers: [] } },
    },
    { repere: 'sans-partage', titre: enTete.cas.sansPartage, joueur: { nom: null } },
    {
      repere: 'long',
      titre: enTete.cas.long,
      joueur: { ...LONG, departement: { cle: 'littoral', nom: enTete.departementLong } },
    },
  ];

  return (
    <PageDemo titre={enTete.titre} langue={langue}>
      {cas.map(({ repere, titre, joueur }) => (
        <Exemple key={repere} titre={titre}>
          <div className="p-demo-profile-header" data-cas={repere}>
            <ProfileHeader
              joueur={{ ...JOUEUR, ...joueur }}
              langue={langue}
              // Lien fictif : aucun appel à l'API
              lien={
                repere === 'sans-partage'
                  ? null
                  : {
                      prefixe: 'j',
                      code: 'demo',
                      adresse_courte: `${adresseSite()}/j/demo`,
                      page: '/demo/composants',
                      titre: joueur.pseudo ?? JOUEUR.pseudo,
                      surtitre: '',
                      langue,
                    }
              }
              adresseTeam={adresseTeam}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
