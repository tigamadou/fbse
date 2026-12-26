import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-directory-filters';
const textesDe = { fr: annuairesFr, en: annuairesEn };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.filtres;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoFiltres({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe);
  const { filtres, tri, demo } = textes;
  const parametres = await searchParams;
  const lire = (nom: string) => premiere(parametres, nom) ?? '';

  // Données fictives
  const listes = [
    {
      parametre: 'jeu',
      libelle: filtres.jeu,
      tous: filtres.tousJeux,
      choix: [
        { valeur: 'combat', libelle: demo.filtres.combat },
        { valeur: 'football', libelle: demo.filtres.football },
      ],
    },
    {
      parametre: 'departement',
      libelle: filtres.departement,
      tous: filtres.tousDepartements,
      choix: [
        { valeur: 'littoral', libelle: 'Littoral' },
        { valeur: 'oueme', libelle: 'Ouémé' },
      ],
    },
    {
      parametre: 'team',
      libelle: filtres.team,
      tous: filtres.toutesTeams,
      choix: [{ valeur: 'gardiens', libelle: demo.filtres.teamLongue }],
    },
    {
      parametre: 'club',
      libelle: filtres.club,
      tous: filtres.tousClubs,
      choix: [
        { valeur: 'affilie', libelle: filtres.affilie },
        { valeur: 'non-affilie', libelle: filtres.nonAffilie },
      ],
    },
  ];

  return (
    <PageDemo titre={demo.filtres.titre} langue={langue}>
      <Exemple titre={demo.filtres.exemple}>
        <DirectoryFilters
          langue={langue}
          chemin={CHEMIN}
          parametres={parametres}
          recherche={{ valeur: lire('q'), libelle: textes.recherche.joueurs }}
          filtres={listes.map((liste) => ({ ...liste, valeur: lire(liste.parametre) }))}
          tris={Object.entries(tri.joueurs).map(([valeur, libelle]) => ({ valeur, libelle }))}
        />
      </Exemple>
    </PageDemo>
  );
}
