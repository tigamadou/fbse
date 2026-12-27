import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireLieux, type CriteresLieux, lireAnnuaireLieux } from '@/api/lieux';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Pagination } from '@/composants/Pagination/Pagination';
import { VenueDirectory } from '@/composants/VenueDirectory/VenueDirectory';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';
import './lieux.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/lieux';
const textesDe = (langue: Langue) => ({
  lieux: choisir(langue, { fr: lieuxFr, en: lieuxEn }),
  annuaires: choisir(langue, { fr: annuairesFr, en: annuairesEn }),
});

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string, langue: Langue) =>
  lireAnnuaireLieux(JSON.parse(demande) as CriteresLieux, langue),
);

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue).lieux;
  let criteres = lireCriteres(await searchParams);

  // L'annuaire nu s'écrit sans rien demander ; sinon seul ce que l'API a appliqué compte
  if (Object.values(criteres).some(Boolean)) {
    const lecture = await lire(JSON.stringify(criteres), langue);
    if (lecture.etat === 'ok') criteres = criteresAppliques(criteres, lecture.annuaire);
  }

  const { q, departement, ville, capacite, equipement, tri, page } = criteres;
  const indexer = !(q || departement || ville || capacite || equipement);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { tri, page } : criteres)),
    titre,
    description,
    indexer,
    // L'image du site : les photos sont celles des lieux, pas de l'annuaire
    partage: { image: null, description: titre, langueContenu: langue },
  });
}

type Contenu = { annuaire: AnnuaireLieux; criteres: CriteresLieux; langue: Langue };

/** Recherche, filtres, puces, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, langue }: Contenu): ReactNode {
  const { lieux, annuaires } = textesDe(langue);
  const { q, departement, ville, capacite, equipement, tri } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres) };
  // La recherche et les filtres ramènent à la première page. Le tri lit « colonne:sens » : le sens n'est dit qu'à lui
  const sansPage = {
    ...liste,
    parametres: { ...parametresDe({ ...criteres, page: undefined }), ...(tri && { sens: 'asc' }) },
  };

  // Une clé d'équipement sans libellé n'est ni un choix ni une puce
  const libelles: Record<string, string | undefined> = lieux.equipements;
  const equipements = filtres.equipements.flatMap((cle) => {
    const libelle = libelles[cle];
    return libelle ? [{ valeur: cle, libelle }] : [];
  });
  const auMoins = (seuil: number) => lieux.filtres.auMoins(formaterNombre(seuil, langue));
  const departementChoisi = filtres.departements.find(({ cle }) => cle === departement);
  const equipementChoisi = equipements.find(({ valeur }) => valeur === equipement);
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: annuaires.citation(q) },
    departementChoisi && { parametre: 'departement', valeur: departementChoisi.cle, libelle: departementChoisi.nom },
    ville && { parametre: 'ville', valeur: ville, libelle: ville },
    capacite && { parametre: 'capacite', valeur: String(capacite), libelle: auMoins(capacite) },
    equipementChoisi && { parametre: 'equipement', ...equipementChoisi },
  ].filter((puce) => !!puce);

  return (
    <>
      <div className="p-lieux__barre">
        <DirectoryFilters
          {...sansPage}
          recherche={{ valeur: q ?? '', libelle: lieux.recherche }}
          filtres={[
            {
              parametre: 'departement',
              libelle: annuaires.filtres.departement,
              tous: annuaires.filtres.tousDepartements,
              valeur: departement ?? '',
              choix: filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
            },
            {
              parametre: 'ville',
              libelle: annuaires.filtres.ville,
              tous: annuaires.filtres.toutesVilles,
              valeur: ville ?? '',
              choix: filtres.villes.map((nom) => ({ valeur: nom, libelle: nom })),
            },
            {
              parametre: 'capacite',
              libelle: lieux.filtres.capacite,
              tous: lieux.filtres.toutesCapacites,
              valeur: capacite ? String(capacite) : '',
              choix: [50, 100, 300, 1000].map((seuil) => ({ valeur: String(seuil), libelle: auMoins(seuil) })),
            },
            {
              parametre: 'equipement',
              libelle: lieux.filtres.equipement,
              tous: lieux.filtres.tousEquipements,
              valeur: equipementChoisi?.valeur ?? '',
              choix: equipements,
            },
          ]}
          tris={Object.entries(lieux.tri).map(([valeur, libelle]) => ({ valeur, libelle }))}
        />
        <FilterChips {...liste} filtres={puces} />
      </div>
      <div className="p-lieux__resultats">
        {total === 0 ? (
          <EmptyState
            titre={q ? lieux.aucunPour(q) : lieux.aucun}
            explication={annuaires.modifier}
            action={{ libelle: annuaires.effacer, href: localiser(langue, CHEMIN) }}
          />
        ) : (
          // La page n'est pas ouverte au registre : les fiches se lient sans lui
          <VenueDirectory
            langue={langue}
            lieux={annuaire.lieux}
            adresse={(slug) => localiser(langue, `${CHEMIN}/${slug}`)}
          />
        )}
      </div>
      <div className="p-lieux__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={lieux.nomTotal(total)}
        />
      </div>
    </>
  );
}

export default async function PageLieux({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { lieux, annuaires } = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lire(JSON.stringify(criteres), langue);

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  const { q, departement, ville, capacite, equipement } = appliques;
  const filtre = Boolean(q || departement || ville || capacite || equipement);
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const compte = annuaire && !vide ? annuaire : null;
  const nombre = (n: number) => formaterNombre(n, langue);
  const resultats = compte && filtre ? annuaires.resultats(nombre(compte.total), compte.total) : '';

  return (
    <main className="p-lieux">
      <div className="l-container">
        <Breadcrumb
          libelle={annuaires.filAriane}
          etapes={[{ libelle: annuaires.accueil, href: localiser(langue, '/') }, { libelle: lieux.titre }]}
        />
        <div className="p-lieux__tete">
          <h1 className="p-lieux__titre">{lieux.titre}</h1>
          {compte && (
            <p className="p-lieux__total">
              {filtre ? (
                resultats
              ) : (
                // Le séparateur est dessiné par la feuille de style
                <>
                  <span>{lieux.total(nombre(compte.total), compte.total)}</span>
                  <span>{lieux.departements(nombre(compte.departements), compte.departements)}</span>
                </>
              )}
            </p>
          )}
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
              titre={lieux.panne.titre}
              explication={lieux.panne.explication}
            />
          </>
        )}
        {vide && <EmptyState titre={lieux.vide.titre} explication={lieux.vide.explication} />}
        {compte && <Resultats annuaire={compte} criteres={appliques} langue={langue} />}
      </div>
    </main>
  );
}
