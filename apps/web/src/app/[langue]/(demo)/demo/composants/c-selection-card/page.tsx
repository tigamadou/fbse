import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { SelectionResume } from '@/api/selections';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SelectionCard } from '@/composants/SelectionCard/SelectionCard';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import { en, fr } from './textes';
import './demo-selection-card.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-selection-card';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Sélections fictives : deux avec photo, une au texte très long, sans photo ni échéance. */
function selections(langue: Langue): SelectionResume[] {
  const textes = choisir(langue, { fr, en });
  const prochaine = {
    nom: textes.echeance,
    lieu: '',
    langue,
    debut: '2027-02-01',
    precision: 'mois' as const,
    type: 'competition' as const,
    selections: [],
  };
  const commune = { saison: '2026–2027', categorie: 'open' as const };

  return [
    {
      ...commune,
      slug: 'tekken-8-open',
      jeu: { nom: 'Tekken 8', code: 'TK8' },
      joueurs: 5,
      image: imageDemo(1),
      prochaine,
    },
    {
      ...commune,
      slug: 'ea-fc-27-jeunes',
      categorie: 'jeunes',
      jeu: { nom: 'EA FC 27', code: 'FC27' },
      joueurs: 1,
      image: imageDemo(2),
      prochaine,
    },
    {
      ...commune,
      slug: 'jeu-long-feminin',
      categorie: 'feminin',
      jeu: { nom: textes.jeuLong, code: 'LONG' },
      joueurs: 12,
      image: null,
      prochaine: null,
    },
  ];
}

export default async function DemoSelectionCard({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.variantes}>
        <ul role="list" className="p-demo-selection-card">
          {selections(langue).map((selection) => (
            <li key={selection.slug}>
              {/* Les liens mènent à cette page : aucune fiche n'est ouverte */}
              <SelectionCard
                selection={selection}
                langue={langue}
                href={selection.image ? localiser(langue, CHEMIN) : undefined}
              />
            </li>
          ))}
        </ul>
      </Exemple>
    </PageDemo>
  );
}
