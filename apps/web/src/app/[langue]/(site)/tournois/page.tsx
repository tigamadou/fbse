import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireTournois, type CriteresTournois, lireAnnuaireTournois } from '@/api/tournois';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { GameFilter } from '@/composants/GameFilter/GameFilter';
import { Pagination } from '@/composants/Pagination/Pagination';
import { TournamentDirectory } from '@/composants/TournamentDirectory/TournamentDirectory';
import { TournamentViewSwitch } from '@/composants/TournamentViewSwitch/TournamentViewSwitch';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, estFiltre, lireCriteres, parametresDe } from './criteres';
import './tournois.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/tournois';
// Les seuls statuts d'un tournoi : ni « inscriptions ouvertes » ni « en direct »
const STATUTS = ['a-venir', 'en-cours', 'termine', 'annule'] as const;
const textesDe = (langue: Langue) => ({
  tournois: choisir(langue, { fr: tournoisFr, en: tournoisEn }),
  annuaires: choisir(langue, { fr: annuairesFr, en: annuairesEn }),
  statuts: choisir(langue, { fr: cartesFr, en: cartesEn }).statuts,
});

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string, langue: Langue) =>
  lireAnnuaireTournois(JSON.parse(demande) as CriteresTournois, langue),
);

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue).tournois;
  let criteres = lireCriteres(await searchParams);

  // L'annuaire nu s'écrit sans rien demander ; sinon seul ce que l'API a appliqué compte
  if (Object.values(criteres).some(Boolean)) {
    const lecture = await lire(JSON.stringify(criteres), langue);
    if (lecture.etat === 'ok') criteres = criteresAppliques(criteres, lecture.annuaire);
  }

  const { tri, page } = criteres;
  const indexer = !estFiltre(criteres);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { tri, page } : criteres)),
    titre,
    description,
    indexer,
    partage: { image: null, description: titre, langueContenu: langue },
  });
}

type Contenu = { annuaire: AnnuaireTournois; criteres: CriteresTournois; langue: Langue };

/** Recherche, filtres, jeux, puces, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, langue }: Contenu): ReactNode {
  const { tournois, annuaires, statuts } = textesDe(langue);
  const { q, jeu = [], statut, label, categorie, departement, periode, lieu, communaute, sens } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres) };
  // La recherche, les listes et les jeux ramènent à la première page
  const sansPage = { ...liste, parametres: parametresDe({ ...criteres, page: undefined }) };

  const departements = filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom }));
  if (!departements.some(({ valeur }) => valeur === 'en-ligne')) {
    departements.unshift({ valeur: 'en-ligne', libelle: tournois.enLigne });
  }
  const choix = (libelles: Record<string, string>) =>
    Object.entries(libelles).map(([valeur, libelle]) => ({ valeur, libelle }));
  // Le filtre « communautaire » comprend les homologués : l'homologation n'est pas un choix
  const { officiel, communautaire } = tournois.labels;

  const departementChoisi = departements.find(({ valeur }) => valeur === departement);
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: annuaires.citation(q) },
    ...filtres.jeux
      .filter(({ slug }) => jeu.includes(slug))
      .map(({ slug, nom }) => ({ parametre: 'jeu', valeur: slug, libelle: nom })),
    statut && { parametre: 'statut', valeur: statut, libelle: statuts[statut] },
    label && { parametre: 'label', valeur: label, libelle: tournois.labels[label] },
    categorie && { parametre: 'categorie', valeur: categorie, libelle: tournois.categories[categorie] },
    departementChoisi && { parametre: 'departement', ...departementChoisi },
    periode && { parametre: 'periode', valeur: periode, libelle: tournois.periodes[periode] },
    lieu && filtres.lieu && { parametre: 'lieu', valeur: lieu, libelle: filtres.lieu.nom },
    communaute &&
      filtres.communaute && { parametre: 'communaute', valeur: communaute, libelle: filtres.communaute.nom },
  ].filter((puce) => !!puce);

  const vide = estFiltre(criteres)
    ? {
        titre: q ? tournois.aucunPour(q) : tournois.aucun.titre,
        explication: tournois.aucun.explication,
        action: { libelle: tournois.effacerFiltres, href: localiser(langue, CHEMIN) },
      }
    : {
        titre: tournois.aVenirVide.titre,
        explication: tournois.aVenirVide.explication,
        action: { libelle: tournois.aVenirVide.action, href: localiser(langue, `${CHEMIN}?statut=termine`) },
      };

  return (
    <>
      <div className="p-tournois__barre">
        <DirectoryFilters
          {...sansPage}
          // Le tri lit « colonne:sens » : le sens n'est dit qu'à lui
          parametres={{ ...sansPage.parametres, ...(sens && { sens }) }}
          recherche={{ valeur: q ?? '', libelle: tournois.recherche }}
          filtres={[
            {
              parametre: 'statut',
              libelle: tournois.filtres.statut,
              tous: tournois.filtres.tousStatuts,
              valeur: statut ?? '',
              choix: STATUTS.map((valeur) => ({ valeur, libelle: statuts[valeur] })),
            },
            {
              parametre: 'label',
              libelle: tournois.filtres.label,
              tous: tournois.filtres.tousLabels,
              valeur: label ?? '',
              choix: choix({ officiel, communautaire }),
            },
            {
              parametre: 'categorie',
              libelle: tournois.filtres.categorie,
              tous: tournois.filtres.toutesCategories,
              valeur: categorie ?? '',
              choix: choix(tournois.categories),
            },
            {
              parametre: 'departement',
              libelle: annuaires.filtres.departement,
              tous: annuaires.filtres.tousDepartements,
              valeur: departement ?? '',
              choix: departements,
            },
            {
              parametre: 'periode',
              libelle: tournois.filtres.periode,
              tous: tournois.filtres.toutesPeriodes,
              valeur: periode ?? '',
              choix: choix(tournois.periodes),
            },
          ]}
          tris={[
            { valeur: 'date:asc', libelle: tournois.tri.date },
            { valeur: 'participants:desc', libelle: tournois.tri.participants },
            { valeur: 'nom:asc', libelle: tournois.tri.nom },
          ]}
          puces={
            filtres.jeux.length > 0 && <GameFilter {...sansPage} jeux={filtres.jeux} choisis={criteres.jeu ?? []} />
          }
          vues={<TournamentViewSwitch langue={langue} vue="liste" parametres={sansPage.parametres} />}
        />
        <FilterChips {...liste} filtres={puces} />
      </div>
      <div className="p-tournois__resultats">
        {total === 0 ? (
          <EmptyState {...vide} />
        ) : (
          <TournamentDirectory
            langue={langue}
            tournois={annuaire.tournois}
            adresse={(slug) => adresseDisponible('tournois', langue, slug)}
          />
        )}
      </div>
      <div className="p-tournois__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={tournois.nomTotal(total)}
        />
      </div>
    </>
  );
}

export default async function PageTournois({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { tournois, annuaires } = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lire(JSON.stringify(criteres), langue);

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const compte = annuaire && !vide ? annuaire : null;
  const nombre = compte && formaterNombre(compte.total, langue);
  const resultats = compte && estFiltre(appliques) ? annuaires.resultats(nombre!, compte.total) : '';

  return (
    <main className="p-tournois">
      <div className="l-container">
        <Breadcrumb
          libelle={annuaires.filAriane}
          etapes={[{ libelle: annuaires.accueil, href: localiser(langue, '/') }, { libelle: tournois.titre }]}
        />
        <div className="p-tournois__tete">
          <h1 className="p-tournois__titre">{tournois.titre}</h1>
          {compte && <p className="p-tournois__total">{resultats || tournois.total(nombre!, compte.total)}</p>}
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
              titre={tournois.panne.titre}
              explication={tournois.panne.explication}
            />
          </>
        )}
        {vide && <EmptyState titre={tournois.vide.titre} explication={tournois.vide.explication} />}
        {compte && <Resultats annuaire={compte} criteres={appliques} langue={langue} />}
      </div>
    </main>
  );
}
