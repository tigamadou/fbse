import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type AnnuaireJoueurs, type CriteresJoueurs, lireAnnuaireJoueurs } from '@/api/annuaires';
import { AlphabetIndex } from '@/composants/AlphabetIndex/AlphabetIndex';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Pagination } from '@/composants/Pagination/Pagination';
import { PlayerDirectory } from '@/composants/PlayerDirectory/PlayerDirectory';
import { type Vue, ViewSwitch } from '@/composants/ViewSwitch/ViewSwitch';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { criteresAppliques, lireCriteres, lireVue, parametresDe } from './criteres';
import './joueurs.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/joueurs';
const textesDe = (langue: Langue) => choisir(langue, { fr: annuairesFr, en: annuairesEn });

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite
const lire = cache((demande: string) => lireAnnuaireJoueurs(JSON.parse(demande) as CriteresJoueurs));

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue).joueurs;
  let criteres = lireCriteres(await searchParams);

  // L'annuaire nu s'écrit sans rien demander ; sinon seul ce que l'API a appliqué compte
  if (Object.values(criteres).some(Boolean)) {
    const lecture = await lire(JSON.stringify(criteres));
    if (lecture.etat === 'ok') criteres = criteresAppliques(criteres, lecture.annuaire);
  }

  const { q, jeu, departement, team, lettre, tri, sens, page } = criteres;
  const indexer = !(q || jeu || departement || team || lettre);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, parametresDe(indexer ? { tri, sens, page } : criteres, 'tableau')),
    titre,
    description,
    indexer,
  });
}

type Contenu = { annuaire: AnnuaireJoueurs; criteres: CriteresJoueurs; vue: Vue; langue: Langue };

/** Recherche, filtres, puces, index, résultats et pages : rien n'y reflète une valeur que l'API a ignorée. */
function Resultats({ annuaire, criteres, vue, langue }: Contenu): ReactNode {
  const textes = textesDe(langue);
  const { q, jeu, departement, team, lettre, tri, sens } = criteres;
  const { filtres, total } = annuaire;
  const liste = { langue, chemin: CHEMIN, parametres: parametresDe(criteres, vue) };
  // La recherche, les filtres et l'index ramènent à la première page
  const sansPage = { ...liste, parametres: parametresDe({ ...criteres, page: undefined }, vue) };

  const jeuChoisi = filtres.jeux.find(({ slug }) => slug === jeu);
  const departementChoisi = filtres.departements.find(({ cle }) => cle === departement);
  const teamChoisie = filtres.teams.find(({ slug }) => slug === team);
  const puces = [
    q && { parametre: 'q', valeur: q, libelle: textes.citation(q) },
    jeuChoisi && { parametre: 'jeu', valeur: jeuChoisi.slug, libelle: jeuChoisi.nom },
    departementChoisi && { parametre: 'departement', valeur: departementChoisi.cle, libelle: departementChoisi.nom },
    teamChoisie && { parametre: 'team', valeur: teamChoisie.slug, libelle: `[${teamChoisie.tag}] ${teamChoisie.nom}` },
    // Sous 1024 px, la rangée de l'index repart du début : sans puce, rien ne dirait quelle lettre filtre
    lettre && {
      parametre: 'lettre',
      valeur: lettre,
      libelle: lettre === '#' ? textes.index.autres : textes.index.puce(lettre),
    },
  ].filter((puce) => !!puce);

  return (
    <>
      <div className="p-joueurs__barre">
        <div className="p-joueurs__outils">
          <DirectoryFilters
            {...sansPage}
            recherche={{ valeur: q ?? '', libelle: textes.recherche.joueurs }}
            filtres={[
              {
                parametre: 'jeu',
                libelle: textes.filtres.jeu,
                tous: textes.filtres.tousJeux,
                valeur: jeu ?? '',
                choix: filtres.jeux.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
              },
              {
                parametre: 'departement',
                libelle: textes.filtres.departement,
                tous: textes.filtres.tousDepartements,
                valeur: departement ?? '',
                choix: filtres.departements.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
              },
              {
                parametre: 'team',
                libelle: textes.filtres.team,
                tous: textes.filtres.toutesTeams,
                valeur: team ?? '',
                choix: filtres.teams.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
              },
            ]}
            tris={Object.entries(textes.tri.joueurs).map(([valeur, libelle]) => ({ valeur, libelle }))}
          />
          {total > 0 && <ViewSwitch {...liste} vue={vue} defaut="tableau" />}
        </div>
        <FilterChips {...liste} filtres={puces} />
      </div>
      <div className="p-joueurs__resultats">
        <AlphabetIndex {...sansPage} lettres={annuaire.lettres} courante={lettre ?? ''} />
        <div className="p-joueurs__liste">
          {total === 0 ? (
            <EmptyState
              titre={q ? textes.joueurs.aucunPour(q) : textes.joueurs.aucun}
              explication={textes.modifier}
              action={{ libelle: textes.effacer, href: localiser(langue, CHEMIN) }}
            />
          ) : (
            <PlayerDirectory
              {...liste}
              joueurs={annuaire.joueurs}
              vue={vue}
              tri={{ colonne: tri ?? 'pseudo', sens: sens ?? 'asc' }}
              adresse={(slug) => adresseDisponible('joueurs', langue, slug)}
            />
          )}
        </div>
      </div>
      <div className="p-joueurs__pagination">
        <Pagination
          {...liste}
          page={annuaire.page}
          parPage={annuaire.par_page}
          total={total}
          nomTotal={textes.joueurs.nomTotal(total)}
        />
      </div>
    </>
  );
}

export default async function PageJoueurs({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const parametres = await searchParams;
  const criteres = lireCriteres(parametres);
  const vue = lireVue(parametres);
  const lecture = await lire(JSON.stringify(criteres));

  const annuaire = lecture.etat === 'ok' ? lecture.annuaire : null;
  const appliques = annuaire ? criteresAppliques(criteres, annuaire) : criteres;
  const { q, jeu, departement, team, lettre } = appliques;
  const filtre = Boolean(q || jeu || departement || team || lettre);
  // Base vide : le titre et l'état vide, quels que soient les paramètres
  const vide = annuaire?.base === 0;
  const total = annuaire && !vide ? formaterNombre(annuaire.total, langue) : null;

  return (
    <main className="p-joueurs">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[{ libelle: textes.accueil, href: localiser(langue, '/') }, { libelle: textes.joueurs.titre }]}
        />
        <div className="p-joueurs__tete">
          <h1 className="p-joueurs__titre">{textes.joueurs.titre}</h1>
          {annuaire && total && (
            <p className="p-joueurs__total">
              {filtre ? textes.resultats(total, annuaire.total) : textes.joueurs.total(total, annuaire.total)}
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
              titre={textes.joueurs.panne.titre}
              explication={textes.joueurs.panne.explication}
            />
          </>
        )}
        {annuaire && vide && (
          <EmptyState titre={textes.joueurs.vide.titre} explication={textes.joueurs.vide.explication} />
        )}
        {annuaire && !vide && <Resultats annuaire={annuaire} criteres={appliques} vue={vue} langue={langue} />}
      </div>
    </main>
  );
}
