import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireTeams, type CriteresTeams, lireAnnuaireTeams } from '@/api/annuaires';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Pagination } from '@/composants/Pagination/Pagination';
import { TeamDirectory } from '@/composants/TeamDirectory/TeamDirectory';
import { type Vue, ViewSwitch } from '@/composants/ViewSwitch/ViewSwitch';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, lireCriteres, lireVue, parametresDe } from './criteres';
import './teams.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/teams';
const textesDe = (langue: Langue) => choisir(langue, { fr: annuairesFr, en: annuairesEn });

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string) => lireAnnuaireTeams(JSON.parse(demande) as CriteresTeams));

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue).teams;
  let criteres = lireCriteres(await searchParams);

  // L'annuaire nu s'écrit sans rien demander ; sinon seul ce que l'API a appliqué compte
  if (Object.values(criteres).some(Boolean)) {
    const lecture = await lire(JSON.stringify(criteres));
    if (lecture.etat === 'ok') criteres = criteresAppliques(criteres, lecture.annuaire);
  }

  const { q, jeu, ville, departement, club, tri, sens, page } = criteres;
  const indexer = !(q || jeu || ville || departement || club);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { tri, sens, page } : criteres, 'cartes')),
    titre,
    description,
    indexer,
  });
}

type Contenu = { annuaire: AnnuaireTeams; criteres: CriteresTeams; vue: Vue; langue: Langue };

/** Recherche, filtres, puces, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, vue, langue }: Contenu): ReactNode {
  const textes = textesDe(langue);
  const { q, jeu, ville, departement, club, tri, sens } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres, vue) };
  // La recherche et les filtres ramènent à la première page
  const sansPage = { ...liste, parametres: parametresDe({ ...criteres, page: undefined }, vue) };

  const jeuChoisi = filtres.jeux.find(({ slug }) => slug === jeu);
  const departementChoisi = filtres.departements.find(({ cle }) => cle === departement);
  const clubs = { affilie: textes.filtres.affilie, 'non-affilie': textes.filtres.nonAffilie };
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: textes.citation(q) },
    jeuChoisi && { parametre: 'jeu', valeur: jeuChoisi.slug, libelle: jeuChoisi.nom },
    ville && { parametre: 'ville', valeur: ville, libelle: ville },
    departementChoisi && { parametre: 'departement', valeur: departementChoisi.cle, libelle: departementChoisi.nom },
    club && { parametre: 'club', valeur: club, libelle: clubs[club] },
  ].filter((puce) => !!puce);

  return (
    <>
      <div className="p-teams__barre">
        <div className="p-teams__outils">
          <DirectoryFilters
            {...sansPage}
            recherche={{ valeur: q ?? '', libelle: textes.recherche.teams }}
            filtres={[
              {
                parametre: 'jeu',
                libelle: textes.filtres.jeu,
                tous: textes.filtres.tousJeux,
                valeur: jeu ?? '',
                choix: filtres.jeux.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
              },
              {
                parametre: 'ville',
                libelle: textes.filtres.ville,
                tous: textes.filtres.toutesVilles,
                valeur: ville ?? '',
                choix: filtres.villes.map((nom) => ({ valeur: nom, libelle: nom })),
              },
              {
                parametre: 'departement',
                libelle: textes.filtres.departement,
                tous: textes.filtres.tousDepartements,
                valeur: departement ?? '',
                choix: filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
              },
              {
                parametre: 'club',
                libelle: textes.filtres.club,
                tous: textes.filtres.tousClubs,
                valeur: club ?? '',
                choix: Object.entries(clubs).map(([valeur, libelle]) => ({ valeur, libelle })),
              },
            ]}
            tris={Object.entries(textes.tri.teams).map(([valeur, libelle]) => ({ valeur, libelle }))}
          />
          {total > 0 && <ViewSwitch {...liste} vue={vue} defaut="cartes" />}
        </div>
        <FilterChips {...liste} filtres={puces} />
      </div>
      <div className="p-teams__resultats">
        {total === 0 ? (
          <EmptyState
            titre={q ? textes.teams.aucunPour(q) : textes.teams.aucun}
            explication={textes.modifier}
            action={{ libelle: textes.effacer, href: localiser(langue, CHEMIN) }}
          />
        ) : (
          <TeamDirectory
            {...liste}
            teams={annuaire.teams}
            vue={vue}
            tri={{ colonne: tri ?? 'nom', sens: sens ?? 'asc' }}
            adresse={(slug) => adresseDisponible('teams', langue, slug)}
          />
        )}
      </div>
      <div className="p-teams__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={textes.teams.nomTotal(total)}
        />
      </div>
    </>
  );
}

export default async function PageTeams({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const parametres = await searchParams;
  const criteres = lireCriteres(parametres);
  const vue = lireVue(parametres);
  const lecture = await lire(JSON.stringify(criteres));

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  const { q, jeu, ville, departement, club } = appliques;
  const filtre = Boolean(q || jeu || ville || departement || club);
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const total = annuaire && !vide ? formaterNombre(annuaire.total, langue) : null;

  return (
    <main className="p-teams">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[{ libelle: textes.accueil, href: localiser(langue, '/') }, { libelle: textes.teams.titre }]}
        />
        <div className="p-teams__tete">
          <h1 className="p-teams__titre">{textes.teams.titre}</h1>
          {annuaire && total && (
            <p className="p-teams__total">
              {filtre ? textes.resultats(total, annuaire.total) : textes.teams.total(total, annuaire.total)}
            </p>
          )}
        </div>
        {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
        <p className="u-sr-only" role="status">
          {annuaire && total && filtre ? textes.resultats(total, annuaire.total) : ''}
        </p>
        {!annuaire && (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={parametresDe(criteres, vue)}
              titre={textes.teams.panne.titre}
              explication={textes.teams.panne.explication}
            />
          </>
        )}
        {annuaire && vide && (
          <EmptyState titre={textes.teams.vide.titre} explication={textes.teams.vide.explication} />
        )}
        {annuaire && !vide && <Resultats annuaire={annuaire} criteres={appliques} vue={vue} langue={langue} />}
      </div>
    </main>
  );
}
