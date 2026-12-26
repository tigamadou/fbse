import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ImageServie } from '@/api/images';
import type { JeuResume } from '@/api/jeux';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { GameCard } from '@/composants/GameCard/GameCard';
import { choisir } from '@/i18n/dictionnaire';
import jeuxEn from '@/i18n/dictionnaires/jeux.en';
import jeuxFr from '@/i18n/dictionnaires/jeux.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';
import './demo-game-card.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-game-card';

/** Quarante caractères sans espace */
const MOT = 'Supercalifragilisticexpialidociousissime';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Logo abstrait : son liseré fait voir un rognage ou une déformation. */
const logo = (largeur: number, hauteur: number): ImageServie => {
  const adresse = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}">` +
      `<rect x="4" y="4" width="${largeur - 8}" height="${hauteur - 8}" fill="none" stroke="#4a4a4a" stroke-width="8"/></svg>`,
  )}`;
  return { adresse, largeur, hauteur, partage: adresse, declinaisons: [] };
};

function exemples(langue: Langue): { cas: 'grille' | 'logos' | 'limites'; lien: boolean; jeux: JeuResume[] }[] {
  const { combat, football, strategie } = choisir(langue, { fr, en });
  const jeu = (champs: Pick<JeuResume, 'slug' | 'nom' | 'code'> & Partial<JeuResume>): JeuResume => ({
    editeur: 'Bandai Namco',
    genre: combat,
    langue,
    format: '1v1',
    plateformes: ['PS5', 'PC'],
    logo: null,
    tournois: 38,
    joueurs: 612,
    ...champs,
  });
  const mobile = { plateformes: ['Mobile'] };
  const vide = { editeur: '', genre: '', format: '', plateformes: [], tournois: 0, joueurs: 0 };

  return [
    {
      cas: 'grille',
      lien: true,
      jeux: [
        jeu({ slug: 'tekken-8', nom: 'Tekken 8', code: 'TK8' }),
        jeu({
          slug: 'street-fighter-6',
          nom: 'Street Fighter 6',
          code: 'SF6',
          editeur: 'Capcom',
          tournois: 21,
          joueurs: 287,
        }),
        jeu({
          slug: 'ea-fc-27',
          nom: 'EA FC 27',
          code: 'FC27',
          editeur: 'EA Sports',
          genre: football,
          plateformes: ['PS5'],
          tournois: 44,
          joueurs: 1104,
        }),
        jeu({
          ...mobile,
          slug: 'efootball',
          nom: 'eFootball',
          code: 'eFB',
          editeur: 'Konami',
          genre: football,
          tournois: 29,
          joueurs: 1392,
        }),
        jeu({
          ...mobile,
          slug: 'clash-royale',
          nom: 'Clash Royale',
          code: 'CR',
          editeur: 'Supercell',
          genre: strategie,
          tournois: 17,
          joueurs: 846,
        }),
        jeu({
          ...mobile,
          slug: 'mlbb',
          nom: 'Mobile Legends: Bang Bang',
          code: 'MLBB',
          editeur: 'Moonton',
          genre: 'MOBA',
          format: '5v5',
          tournois: 12,
          joueurs: 571,
        }),
      ],
    },
    {
      cas: 'logos',
      lien: true,
      jeux: [
        jeu({ slug: 'logo-haut', nom: 'Tekken 8', code: 'TK8', logo: logo(80, 320) }),
        jeu({ slug: 'logo-large', nom: 'Street Fighter 6', code: 'SF6', logo: logo(640, 120) }),
      ],
    },
    {
      cas: 'limites',
      lien: false,
      jeux: [
        jeu({ ...vide, slug: 'vide', nom: 'eFootball', code: 'eFB' }),
        // Genre resté en français : la page anglaise le marque
        jeu({
          slug: 'un-tournoi',
          nom: 'Tekken 8',
          code: 'TK8',
          genre: 'Combat',
          langue: 'fr',
          tournois: 1,
          joueurs: 1,
        }),
        jeu({
          slug: 'long',
          nom: MOT,
          code: 'LONG',
          editeur: MOT,
          plateformes: Array<string>(6).fill(MOT),
          tournois: 1234567,
          joueurs: 1234567,
        }),
      ],
    },
  ];
}

export default async function DemoGameCard({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const { liste } = choisir(langue, { fr: jeuxFr, en: jeuxEn });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {exemples(langue).map(({ cas, lien, jeux }) => (
        <Exemple key={cas} titre={textes.exemples[cas]}>
          <ul role="list" className="p-demo-game-card" data-cas={cas} aria-label={liste}>
            {jeux.map((jeu) => (
              <li key={jeu.slug}>
                {/* Les liens mènent à cette page : aucune fiche n'est ouverte */}
                <GameCard jeu={jeu} langue={langue} href={lien ? localiser(langue, CHEMIN) : undefined} />
              </li>
            ))}
          </ul>
        </Exemple>
      ))}
    </PageDemo>
  );
}
