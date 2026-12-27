import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireAssociations, type CriteresAssociations, lireAnnuaireAssociations } from '@/api/associations';
import { AssociationDirectory } from '@/composants/AssociationDirectory/AssociationDirectory';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Pagination } from '@/composants/Pagination/Pagination';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';
import './associations.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/associations';
const textesDe = (langue: Langue) => choisir(langue, { fr: associationsFr, en: associationsEn });
/** Les textes communs à tous les annuaires. */
const communsDe = (langue: Langue) => choisir(langue, { fr: annuairesFr, en: annuairesEn });

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string) => lireAnnuaireAssociations(JSON.parse(demande) as CriteresAssociations));

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);
  let criteres = lireCriteres(await searchParams);

  // L'annuaire nu s'écrit sans rien demander ; sinon seul ce que l'API a appliqué compte
  if (Object.values(criteres).some(Boolean)) {
    const lecture = await lire(JSON.stringify(criteres));
    if (lecture.etat === 'ok') criteres = criteresAppliques(criteres, lecture.annuaire);
  }

  const { q, departement, ville, jeu, page } = criteres;
  const indexer = !(q || departement || ville || jeu);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { page } : criteres)),
    titre,
    description,
    indexer,
  });
}

type Contenu = { annuaire: AnnuaireAssociations; criteres: CriteresAssociations; langue: Langue };

/** Recherche, filtres, puces, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, langue }: Contenu): ReactNode {
  const textes = textesDe(langue);
  const communs = communsDe(langue);
  const { q, departement, ville, jeu } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres) };
  // La recherche et les filtres ramènent à la première page
  const sansPage = { ...liste, parametres: parametresDe({ ...criteres, page: undefined }) };

  const departementChoisi = filtres.departements.find(({ cle }) => cle === departement);
  const jeuChoisi = filtres.jeux.find(({ slug }) => slug === jeu);
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: communs.citation(q) },
    departementChoisi && { parametre: 'departement', valeur: departementChoisi.cle, libelle: departementChoisi.nom },
    ville && { parametre: 'ville', valeur: ville, libelle: ville },
    jeuChoisi && { parametre: 'jeu', valeur: jeuChoisi.slug, libelle: jeuChoisi.nom },
  ].filter((puce) => !!puce);

  return (
    <>
      <div className="p-associations__barre">
        <DirectoryFilters
          {...sansPage}
          recherche={{ valeur: q ?? '', libelle: textes.recherche }}
          filtres={[
            {
              parametre: 'departement',
              libelle: communs.filtres.departement,
              tous: communs.filtres.tousDepartements,
              valeur: departement ?? '',
              choix: filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
            },
            {
              parametre: 'ville',
              libelle: communs.filtres.ville,
              tous: communs.filtres.toutesVilles,
              valeur: ville ?? '',
              choix: filtres.villes.map((nom) => ({ valeur: nom, libelle: nom })),
            },
            {
              parametre: 'jeu',
              libelle: communs.filtres.jeu,
              tous: communs.filtres.tousJeux,
              valeur: jeu ?? '',
              choix: filtres.jeux.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
            },
          ]}
        />
        <FilterChips {...liste} filtres={puces} />
      </div>
      <div className="p-associations__resultats">
        {total === 0 ? (
          <EmptyState
            titre={q ? textes.aucunPour(q) : textes.aucun}
            explication={communs.modifier}
            action={{ libelle: communs.effacer, href: localiser(langue, CHEMIN) }}
          />
        ) : (
          // Le registre n'ouvre pas encore ces pages : l'annuaire construit ses propres adresses
          <AssociationDirectory
            langue={langue}
            associations={annuaire.associations}
            adresse={(slug) => localiser(langue, `${CHEMIN}/${slug}`)}
          />
        )}
      </div>
      <div className="p-associations__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={textes.nomTotal(total)}
        />
      </div>
    </>
  );
}

export default async function PageAssociations({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const communs = communsDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lire(JSON.stringify(criteres));

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  const { q, departement, ville, jeu } = appliques;
  const filtre = Boolean(q || departement || ville || jeu);
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const nombre = (n: number) => formaterNombre(n, langue);

  let total = '';
  let resultats = '';
  if (annuaire && !vide) {
    resultats = filtre ? communs.resultats(nombre(annuaire.total), annuaire.total) : '';
    total =
      resultats ||
      textes.total(nombre(annuaire.base), annuaire.base, nombre(annuaire.departements), annuaire.departements);
  }

  return (
    <main className="p-associations">
      <div className="l-container">
        <Breadcrumb
          libelle={communs.filAriane}
          etapes={[{ libelle: communs.accueil, href: localiser(langue, '/') }, { libelle: textes.titre }]}
        />
        <div className="p-associations__tete">
          <h1 className="p-associations__titre">{textes.titre}</h1>
          {total && <p className="p-associations__total">{total}</p>}
          {/* Dans tous les états, vide et panne compris */}
          <Button
            className="p-associations__affilier"
            variante="secondaire"
            taille={48}
            href={`${localiser(langue, '/contact')}?objet=affiliation`}
          >
            {textes.affilier}
          </Button>
        </div>
        {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
        <p className="u-sr-only" role="status">
          {resultats}
        </p>
        {!annuaire && (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={parametresDe(criteres)}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
        {annuaire && vide && <EmptyState titre={textes.vide.titre} explication={textes.vide.explication} />}
        {annuaire && !vide && <Resultats annuaire={annuaire} criteres={appliques} langue={langue} />}
      </div>
    </main>
  );
}
