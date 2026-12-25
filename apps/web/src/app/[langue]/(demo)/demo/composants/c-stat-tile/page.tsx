import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { StatTile } from '@/composants/StatTile/StatTile';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './demo-stat-tile.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.chiffre;

  return metadonnees({ langue, chemin: '/demo/composants/c-stat-tile', titre, indexer: false });
}

const VALEURS = [
  ['joueurs', 4812],
  ['teams', 386],
  ['tournois', 142],
  ['matchs', 3274],
  ['lieux', 57],
] as const;

export default async function DemoChiffre({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.chiffre;
  const jeu = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.valeurs} sombre>
        <div className="p-demo-stat-tile__grille" data-cas="valeurs">
          {VALEURS.map(([cle, valeur]) => (
            <StatTile key={cle} valeur={valeur} libelle={textes[cle]} langue={langue} />
          ))}
        </div>
      </Exemple>
      <Exemple titre={textes.limites} sombre>
        <div className="p-demo-stat-tile__grille">
          <StatTile valeur={0} libelle={textes.teams} langue={langue} />
          <StatTile valeur={1234567890} libelle={textes.matchs} langue={langue} />
          <StatTile valeur={4812} libelle={textes.long} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={textes.bas} sombre>
        <div className="p-demo-stat-tile__bas" data-cas="bas">
          <StatTile valeur={4812} libelle={textes.joueurs} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={jeu.demo.tuileClaire}>
        <div className="p-demo-stat-tile__grille" data-cas="clair">
          <StatTile valeur={38} libelle={jeu.chiffres.tournois(38)} langue={langue} ton="clair" />
          <StatTile valeur={9} libelle={jeu.chiffres.communautes(9)} langue={langue} ton="clair" />
        </div>
      </Exemple>
    </PageDemo>
  );
}
