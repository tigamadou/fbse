import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { OrgChart } from '@/composants/OrgChart/OrgChart';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: '/demo/composants/c-org-chart', titre, indexer: false });
}

export default async function DemoOrganigramme({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const commission = ({ nom, role }: { nom: string; role: string }) => ({
    nom,
    role,
    langue,
    description: '',
    presidence: '',
    membres: 0,
  });
  const cinq = textes.commissions.map(commission);
  const commun = { membres: 6, mandat: { debut: 2025, fin: 2029 }, departements: 12, langue };
  const exemples = [
    { titre: textes.exemples.complet, commissions: cinq.slice(0, 3) },
    { titre: textes.exemples.sans, commissions: [] },
    { titre: textes.exemples.cinq, commissions: cinq },
    { titre: textes.exemples.long, commissions: [commission(textes.longue), ...cinq.slice(0, 2)] },
  ];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {exemples.map(({ titre, commissions }) => (
        <Exemple key={titre} titre={titre}>
          <OrgChart {...commun} commissions={commissions} />
        </Exemple>
      ))}
    </PageDemo>
  );
}
