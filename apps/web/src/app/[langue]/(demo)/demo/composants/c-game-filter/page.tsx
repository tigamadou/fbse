import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { GameFilter } from '@/composants/GameFilter/GameFilter';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-game-filter';
const textesDe = { fr: tournoisFr, en: tournoisEn };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.jeux;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoJeux({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe);
  const annuaires = choisir(langue, { fr: annuairesFr, en: annuairesEn });
  const { statuts } = choisir(langue, { fr: cartesFr, en: cartesEn });
  const parametres = await searchParams;

  // Données fictives
  const jeux = [
    { slug: 'duel-arena', nom: 'Duel Arena', code: 'DA' },
    { slug: 'foot-virtuel', nom: 'Foot Virtuel', code: 'FV' },
    { slug: 'course-neon', nom: 'Course Néon', code: 'CN' },
    { slug: 'bataille-royale', nom: 'Bataille Royale', code: 'BR' },
    { slug: 'arene-mobile', nom: 'Arène Mobile', code: 'AM' },
    { slug: 'puzzle-club', nom: 'Puzzle Club', code: 'PC' },
    { slug: 'chroniques', nom: textes.demo.jeux.nomLong, code: 'CRA' },
  ];
  const enChoix = (valeurs: string[], libelles: Record<string, string>) =>
    valeurs.map((valeur) => ({ valeur, libelle: libelles[valeur]! }));
  const listes = [
    {
      parametre: 'statut',
      libelle: textes.filtres.statut,
      tous: textes.filtres.tousStatuts,
      choix: enChoix(['en-cours', 'a-venir', 'termine', 'annule'], statuts),
    },
    {
      parametre: 'label',
      libelle: textes.filtres.label,
      tous: textes.filtres.tousLabels,
      choix: enChoix(['officiel', 'communautaire'], textes.labels),
    },
    {
      parametre: 'categorie',
      libelle: textes.filtres.categorie,
      tous: textes.filtres.toutesCategories,
      choix: enChoix(Object.keys(textes.categories), textes.categories),
    },
    {
      parametre: 'departement',
      libelle: annuaires.filtres.departement,
      tous: annuaires.filtres.tousDepartements,
      choix: [
        { valeur: 'en-ligne', libelle: textes.enLigne },
        { valeur: 'littoral', libelle: 'Littoral' },
        { valeur: 'oueme', libelle: 'Ouémé' },
      ],
    },
    {
      parametre: 'periode',
      libelle: textes.filtres.periode,
      tous: textes.filtres.toutesPeriodes,
      choix: enChoix(Object.keys(textes.periodes), textes.periodes),
    },
  ].map((liste) => ({ ...liste, valeur: premiere(parametres, liste.parametre) ?? '' }));

  const demandes = [parametres.jeu ?? []].flat();
  const choisis = jeux.filter(({ slug }) => demandes.includes(slug));
  const actifs = [
    ...choisis.map(({ slug, nom }) => ({ parametre: 'jeu', valeur: slug, libelle: nom })),
    ...listes.flatMap(({ parametre, valeur, choix }) =>
      choix.filter((c) => c.valeur === valeur).map((c) => ({ parametre, ...c })),
    ),
  ];

  return (
    <PageDemo titre={textes.demo.jeux.titre} langue={langue}>
      <Exemple titre={textes.demo.jeux.exemple}>
        <DirectoryFilters
          langue={langue}
          chemin={CHEMIN}
          parametres={parametres}
          recherche={{ valeur: premiere(parametres, 'q') ?? '', libelle: textes.recherche }}
          filtres={listes}
          tris={[
            { valeur: 'date:asc', libelle: textes.tri.date },
            { valeur: 'participants:desc', libelle: textes.tri.participants },
            { valeur: 'nom:asc', libelle: textes.tri.nom },
          ]}
          puces={
            <GameFilter
              langue={langue}
              chemin={CHEMIN}
              parametres={parametres}
              jeux={jeux}
              choisis={choisis.map(({ slug }) => slug)}
            />
          }
        />
        <FilterChips langue={langue} chemin={CHEMIN} parametres={parametres} filtres={actifs} />
      </Exemple>
    </PageDemo>
  );
}
