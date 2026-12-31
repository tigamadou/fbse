import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Resultat } from '@/api/selections';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Palmares, type ResultatAffiche } from '@/composants/Palmares/Palmares';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-palmares';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Résultats fictifs : les trois métaux, un rang sans liseré, une sélection sans joueur et un nom très long. */
function resultats(langue: Langue): Resultat[] {
  const { competitions } = choisir(langue, { fr, en });
  const commun = { langue, jeu: 'EA FC 27', categorie: 'open' as const };

  return [
    { ...commun, rang: 1, competition: competitions.afrique, mois: '2026-02', joueur: 'Zangbéto' },
    { ...commun, rang: 2, competition: competitions.equipes, mois: '2026-03', joueur: null },
    { ...commun, rang: 3, competition: competitions.longue, mois: '2025-11', joueur: 'PseudoSansEspaceTrèsTrèsLong' },
    { ...commun, rang: 5, competition: competitions.mondial, mois: '2025-09', joueur: 'Dossou_FC' },
  ];
}

/** Places partagées, avec liens : une des trois premières et deux au-delà, sans jeu ni catégorie. */
function partages(langue: Langue): ResultatAffiche[] {
  const { competitions } = choisir(langue, { fr, en });
  const commun = { langue, mois: '2026-02', href: '#competition' };

  return [
    { ...commun, rang: 3, a: 4, competition: competitions.afrique, joueur: 'Zangbéto' },
    { ...commun, rang: 9, a: 12, competition: competitions.mondial, joueur: 'Dossou_FC' },
    { ...commun, rang: 65, a: 128, competition: competitions.longue, joueur: null },
  ];
}

export default async function DemoPalmares({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.avec}>
        <Palmares resultats={resultats(langue)} langue={langue} avecSelection />
      </Exemple>
      <Exemple titre={textes.exemples.sans}>
        <Palmares resultats={resultats(langue)} langue={langue} />
      </Exemple>
      <Exemple titre={textes.exemples.partagees}>
        <Palmares resultats={partages(langue)} langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
