import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card } from '@/composants/Card/Card';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { STATUTS } from '@/composants/Status/Status';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { ILLUSTRATION } from './illustration';
import './demo-card.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.carte;

  return metadonnees({ langue, chemin: '/demo/composants/c-card', titre, indexer: false });
}

// Un seul mot de 40 caractères : il doit se couper plutôt que de déborder
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';
// Nom inventé de 121 caractères : deux parties de 60, séparées par une espace
const NOM_LONG = `${'Aïna-'.repeat(12)} ${'Houéfa'.repeat(10)}`;
const DATE = new Date('2026-10-24T09:00:00Z');

export default async function DemoCarte({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.carte;
  const image = { src: ILLUSTRATION };

  const joueur = { type: 'joueur', langue, href: '#joueur' } as const;
  const team = { type: 'team', langue, href: '#team' } as const;
  const tournoi = { type: 'tournoi', langue, href: '#tournoi' } as const;
  const complet = { departement: 'Littoral', team: '[CTN] Cotonou Titans', jeux: [textes.combat, textes.football] };
  const effectif = { jeu: textes.football, ville: 'Cotonou', joueurs: 8, podiums: 5 };
  const rencontre = { code: 'JDF', date: DATE, lieu: textes.lieu, inscrits: 96, places: 128 };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.joueurs}>
        <div className="p-demo-card__grille">
          <Card {...joueur} {...complet} pseudo="Kpakpato" nom="Rodrigue Ahouansou" />
          <Card {...joueur} {...complet} pseudo="Ayaba" image={image} />
        </div>
      </Exemple>
      <Exemple titre={textes.teams}>
        <div className="p-demo-card__grille">
          <Card {...team} {...effectif} nom="Cotonou Titans" tag="CTN" />
          <Card {...team} {...effectif} nom="Akpakpa FC" tag="AKP" joueurs={1} podiums={1} image={image} />
        </div>
        <div className="p-demo-card__grille" data-cas="membres">
          <Card {...team} jeu={textes.combat} ville="Cotonou" membres={12} nom="Wassangari Warriors" tag="WWWWW" />
        </div>
      </Exemple>
      <Exemple titre={textes.tournois}>
        <div className="p-demo-card__grille">
          <Card {...tournoi} {...rencontre} titre={textes.coupe} label="officiel" statut="inscriptions-ouvertes" />
          <Card
            {...tournoi}
            titre={textes.openNational}
            code="JDC"
            label="communautaire"
            statut="en-direct"
            image={image}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.photo}>
        <div className="p-demo-card__grille">
          {STATUTS.map((statut) => (
            <Card key={statut} {...tournoi} titre={textes.coupe} code="JDF" statut={statut} image={image} avecPhoto />
          ))}
        </div>
      </Exemple>
      <Exemple titre={textes.sansImage}>
        <div className="p-demo-card__grille">
          <Card {...tournoi} titre={textes.openNational} code="JDC" statut="a-venir" avecPhoto />
          <Card {...tournoi} titre={textes.titreLong} code="JDC" statut="en-cours" image={image} avecPhoto />
        </div>
      </Exemple>
      <Exemple titre={textes.absents}>
        <div className="p-demo-card__grille">
          <Card {...joueur} pseudo="xX_Zed" />
          <Card {...team} nom="Porto-Novo Vaillants" tag="PNV" />
          <Card {...tournoi} titre={textes.openNational} code="JDC" statut="a-venir" />
        </div>
      </Exemple>
      <Exemple titre={textes.longs}>
        <div className="p-demo-card__grille">
          <Card {...joueur} {...complet} pseudo={textes.nomLong} />
          <Card {...joueur} pseudo={MOT_LONG} nom={NOM_LONG} team={MOT_LONG} />
          <Card {...team} {...effectif} nom={MOT_LONG} tag="LONG" />
          <Card
            {...tournoi}
            {...rencontre}
            titre={textes.titreLong}
            label="communautaire"
            statut="inscriptions-ouvertes"
          />
          <Card {...tournoi} titre={MOT_LONG} code="JDC" statut="annule" lieu={MOT_LONG} />
        </div>
      </Exemple>
      <Exemple titre={textes.sansLien}>
        <div className="p-demo-card__grille" data-cas="sans-lien">
          <Card {...joueur} {...complet} href={undefined} pseudo="Kpakpato" />
          <Card
            {...tournoi}
            href={undefined}
            titre={textes.coupe}
            code="JDF"
            statut="en-cours"
            image={image}
            avecPhoto
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
