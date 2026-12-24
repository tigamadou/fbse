import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Document, Famille, Textes } from '@/api/textes';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { DocumentList } from '@/composants/DocumentList/DocumentList';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import textesFr from '@/i18n/dictionnaires/textes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-document-list';
// Aucun texte réel : chaque ligne télécharge une image du site
const FICHIER = '/partage/defaut.jpg';
const TITRE_LONG =
  'Règlement sportif des compétitions nationales, départementales et communautaires de la fédération, ' +
  'annexe consacrée aux procédures anticonstitutionnellement détaillées';

const FAMILLES: Textes['familles'] = [
  { cle: 'statuts', total: 2 },
  { cle: 'assemblees', total: 1 },
];

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoDocuments({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  // La pastille active suit l'adresse ; la liste, elle, ne filtre pas
  const demandee = premiere(await searchParams, 'famille') ?? '';
  const famille = Object.hasOwn(textesFr.familles, demandee) ? (demandee as Famille) : undefined;

  const document = (changements: Partial<Document>): Document => ({
    famille: 'statuts',
    titre: textes.documents.statuts,
    langue,
    version: '2.0',
    adopte_le: '2025-03-14',
    format: 'PDF',
    taille: 412_000,
    langue_fichier: 'fr',
    adresse: FICHIER,
    ...changements,
  });
  const liste = [
    document({}),
    document({ titre: textes.documents.recepisse, version: '', taille: 1_100_000 }),
    document({ famille: 'assemblees', titre: textes.documents.rapport, format: 'XLSX', taille: 74_000 }),
  ];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.complete}>
        <DocumentList langue={langue} chemin={CHEMIN} documents={liste} familles={FAMILLES} famille={famille} />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <DocumentList
          langue={langue}
          chemin={CHEMIN}
          documents={[document({ titre: TITRE_LONG, langue: 'fr' })]}
          familles={FAMILLES}
        />
      </Exemple>
      <Exemple titre={textes.exemples.vide}>
        <DocumentList langue={langue} chemin={CHEMIN} documents={[]} familles={FAMILLES} q="zzz" />
      </Exemple>
      <Exemple titre={textes.exemples.aucun}>
        <DocumentList langue={langue} chemin={CHEMIN} documents={[]} familles={[]} />
      </Exemple>
    </PageDemo>
  );
}
