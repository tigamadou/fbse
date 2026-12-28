import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireCommunautes, type CriteresCommunautes, lireAnnuaireCommunautes } from '@/api/communautes';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { CommunityDirectory } from '@/composants/CommunityDirectory/CommunityDirectory';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Pagination } from '@/composants/Pagination/Pagination';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, lireCriteres, parametresDe } from './criteres';
import './communautes.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/communautes';
const textesDe = (langue: Langue) => choisir(langue, { fr: communautesFr, en: communautesEn });
// Les textes communs à tous les annuaires
const communsDe = (langue: Langue) => choisir(langue, { fr: annuairesFr, en: annuairesEn });

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string) => lireAnnuaireCommunautes(JSON.parse(demande) as CriteresCommunautes));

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

  const { q, jeu, ville, departement, type, tri, page } = criteres;
  const indexer = !(q || jeu || ville || departement || type);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { tri, page } : criteres)),
    titre,
    description,
    indexer,
  });
}

type Contenu = { annuaire: AnnuaireCommunautes; criteres: CriteresCommunautes; langue: Langue };

/** Recherche, filtres, puces, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, langue }: Contenu): ReactNode {
  const t = textesDe(langue);
  const communs = communsDe(langue);
  const { q, jeu, ville, departement, type, tri } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres) };
  // La recherche et les filtres ramènent à la première page. Le tri lit « colonne:sens » : le sens n'est dit qu'à lui
  const sansPage = {
    ...liste,
    parametres: { ...parametresDe({ ...criteres, page: undefined }), ...(tri && { sens: 'asc' }) },
  };
  const contact = adresseDisponible('contact', langue);

  const jeuChoisi = filtres.jeux.find(({ slug }) => slug === jeu);
  const departementChoisi = filtres.departements.find(({ cle }) => cle === departement);
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: communs.citation(q) },
    jeuChoisi && { parametre: 'jeu', valeur: jeuChoisi.slug, libelle: jeuChoisi.nom },
    ville && { parametre: 'ville', valeur: ville, libelle: ville },
    departementChoisi && { parametre: 'departement', valeur: departementChoisi.cle, libelle: departementChoisi.nom },
    type && { parametre: 'type', valeur: type, libelle: t.types[type] },
  ].filter((puce) => !!puce);

  return (
    <>
      {/* Une grille sur grand écran : « Référencer » y passe au bout de la rangée des filtres */}
      <div className="p-communautes__commandes">
        <div className="p-communautes__introduction">
          <p>{t.introduction}</p>
          {contact && (
            <Button variante="tertiaire" className="p-communautes__referencer" href={`${contact}?objet=referencement`}>
              {t.referencer}
            </Button>
          )}
        </div>
        <div className="p-communautes__barre">
          <DirectoryFilters
            {...sansPage}
            recherche={{ valeur: q ?? '', libelle: t.recherche }}
            filtres={[
              {
                parametre: 'jeu',
                libelle: t.filtres.jeu,
                tous: t.filtres.tousJeux,
                valeur: jeu ?? '',
                choix: filtres.jeux.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
              },
              {
                parametre: 'ville',
                libelle: t.filtres.ville,
                tous: t.filtres.toutesVilles,
                valeur: ville ?? '',
                choix: filtres.villes.map((nom) => ({ valeur: nom, libelle: nom })),
              },
              {
                parametre: 'departement',
                libelle: t.filtres.departement,
                tous: t.filtres.tousDepartements,
                valeur: departement ?? '',
                choix: filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
              },
              {
                parametre: 'type',
                libelle: t.filtres.type,
                tous: t.filtres.tousTypes,
                valeur: type ?? '',
                choix: Object.entries(t.types).map(([valeur, libelle]) => ({ valeur, libelle })),
              },
            ]}
            tris={Object.entries(t.tri).map(([valeur, libelle]) => ({ valeur, libelle }))}
          />
          <FilterChips {...liste} filtres={puces} />
        </div>
      </div>
      <div className="p-communautes__resultats">
        {total === 0 ? (
          <EmptyState
            titre={q ? t.aucunPour(q) : t.aucun}
            explication={communs.modifier}
            action={{ libelle: communs.effacer, href: localiser(langue, CHEMIN) }}
          />
        ) : (
          <CommunityDirectory
            langue={langue}
            communautes={annuaire.communautes}
            adresse={(slug) => localiser(langue, `${CHEMIN}/${slug}`)}
          />
        )}
      </div>
      <div className="p-communautes__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={t.nomTotal(total)}
        />
      </div>
    </>
  );
}

/** « n communautés · n membres déclarés · n départements », sans les parties nulles ; filtré : « n résultats ». */
function total(annuaire: AnnuaireCommunautes, filtre: boolean, langue: Langue): string {
  const t = textesDe(langue);
  const ecrire = (accorder: (valeur: string, n: number) => string, n: number) => accorder(formaterNombre(n, langue), n);
  if (filtre) return ecrire(t.resultats, annuaire.total);

  return [
    ecrire(t.totaux.communautes, annuaire.base),
    annuaire.membres > 0 && ecrire(t.totaux.membres, annuaire.membres),
    annuaire.departements > 0 && ecrire(t.totaux.departements, annuaire.departements),
  ]
    .filter(Boolean)
    .join(' · ');
}

export default async function PageCommunautes({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lire(JSON.stringify(criteres));

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  const { q, jeu, ville, departement, type } = appliques;
  const filtre = Boolean(q || jeu || ville || departement || type);
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const entete = annuaire && !vide ? total(annuaire, filtre, langue) : null;

  return (
    <main className="p-communautes">
      <div className="l-container">
        <Breadcrumb
          libelle={t.filAriane}
          etapes={[{ libelle: t.accueil, href: localiser(langue, '/') }, { libelle: t.titre }]}
        />
        <div className="p-communautes__tete">
          <h1 className="p-communautes__titre">{t.titre}</h1>
          {entete && <p className="p-communautes__total">{entete}</p>}
        </div>
        {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
        <p className="u-sr-only" role="status">
          {filtre ? entete : ''}
        </p>
        {!annuaire && (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={parametresDe(criteres)}
              titre={t.panne.titre}
              explication={t.panne.explication}
            />
          </>
        )}
        {annuaire && vide && <EmptyState titre={t.vide.titre} explication={t.vide.explication} />}
        {annuaire && !vide && <Resultats annuaire={annuaire} criteres={appliques} langue={langue} />}
      </div>
    </main>
  );
}
