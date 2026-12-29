/** Les pages `/joueurs/{slug}/tournois` et `/teams/{slug}/tournois` : une seule mise en page, un seul comportement. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { lireFicheJoueur } from '@/api/fiche-joueur';
import { lireFicheTeam } from '@/api/fiche-team';
import { lireTournoisJoues } from '@/api/tournois-joues';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb';
import { EmptyState } from '../EmptyState/EmptyState';
import { ErrorState } from '../ErrorState/ErrorState';
import { adresseAvec, type Parametres, premiere } from '../FilterChips/adresse';
import { Pagination } from '../Pagination/Pagination';
import { PlayedTournaments } from './PlayedTournaments';
import './page-tournois.scss';

type De = 'joueurs' | 'teams';
type Proprietes = { params: Promise<{ langue: string; slug: string }>; searchParams: Promise<Parametres> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lireJoueur = cache(lireFicheJoueur);
const lireTeam = cache(lireFicheTeam);
const lireJoues = cache(lireTournoisJoues);

const textesDe = (de: De, langue: Langue) =>
  de === 'joueurs'
    ? choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn })
    : choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn });

/** Le pseudo du joueur ou le nom de la team. */
async function lireNom(de: De, slug: string, langue: Langue) {
  if (de === 'joueurs') {
    const lecture = await lireJoueur(slug, langue);
    return lecture.etat === 'ok' ? { etat: 'ok' as const, nom: lecture.joueur.pseudo } : lecture;
  }
  const lecture = await lireTeam(slug, langue);
  return lecture.etat === 'ok' ? { etat: 'ok' as const, nom: lecture.team.nom } : lecture;
}

/** La demande et ce qui a été lu ; `lu: null` après une panne, 404 pour tout profil absent. */
async function demander(de: De, { params, searchParams }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const valeur = premiere(await searchParams, 'page') ?? '';
  const numero = /^\d+$/.test(valeur) ? Number(valeur) : 1;
  const page = Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined;
  const [profil, liste] = await Promise.all([lireNom(de, slug, langue), lireJoues(de, slug, langue, page)]);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (profil.etat === 'introuvable' || liste.etat === 'introuvable') notFound();
  const lu = profil.etat === 'ok' && liste.etat === 'ok' ? { nom: profil.nom, joues: liste.joues } : null;
  return { langue, slug, page, lu };
}

const cheminDe = (de: De, slug: string) => `/${de}/${slug}/tournois`;

export function pageTournois(de: De) {
  async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
    const { langue, slug, lu } = await demander(de, proprietes);
    const t = textesDe(de, langue);
    // En panne, un titre quand même : la balise « noindex » vient de la page
    if (!lu) return { title: t.tournois.fil };
    const { nom, joues } = lu;

    return metadonnees({
      langue,
      // La page servie par l'API, qui la ramène dans les bornes
      chemin: adresseAvec(cheminDe(de, slug), joues.page > 1 ? { page: String(joues.page) } : {}),
      titre: t.tournois.titre(nom),
      description: t.tournois.description(nom),
      indexer: joues.total > 0,
      // L'image du site, jamais la photo ni le logo
      partage: { image: null, description: nom, langueContenu: langue },
    });
  }

  async function Page(proprietes: Proprietes): Promise<ReactNode> {
    const { langue, slug, page, lu } = await demander(de, proprietes);
    const t = textesDe(de, langue);
    const chemin = cheminDe(de, slug);

    if (!lu) {
      return (
        <main className="p-tournois-joues p-tournois-joues--panne">
          {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
          <meta name="robots" content="noindex" />
          <div className="l-container">
            <h1 className="p-tournois-joues__titre p-tournois-joues__titre--panne">{t.tournois.fil}</h1>
            <ErrorState
              langue={langue}
              chemin={chemin}
              parametres={page ? { page: String(page) } : {}}
              titre={t.tournois.panne.indisponible}
              explication={t.tournois.panne.explication}
            />
          </div>
        </main>
      );
    }

    const { nom, joues } = lu;

    return (
      <main className="p-tournois-joues">
        <div className="l-container">
          <div className="p-tournois-joues__fil">
            <Breadcrumb
              libelle={t.filAriane}
              etapes={[
                { libelle: t.accueil, href: localiser(langue, '/') },
                { libelle: t.annuaire, href: adresseDisponible(de, langue) },
                { libelle: nom, href: localiser(langue, `/${de}/${slug}`) },
                { libelle: t.tournois.fil },
              ]}
            />
          </div>
          <h1 className="p-tournois-joues__titre">{t.tournois.titre(nom)}</h1>
          {joues.total === 0 ? (
            <EmptyState titre={t.tournois.aucun} explication={t.tournois.aucunExplication} />
          ) : (
            <>
              <PlayedTournaments
                tournois={joues.tournois}
                langue={langue}
                adresse={(tournoi) => adresseDisponible('tournois', langue, tournoi)}
                adresseTeam={(team) => adresseDisponible('teams', langue, team)}
              />
              <div className="p-tournois-joues__pagination">
                <Pagination
                  langue={langue}
                  chemin={chemin}
                  parametres={{}}
                  page={joues.page}
                  parPage={joues.par_page}
                  total={joues.total}
                  nomTotal={t.tournois.nomTotal(joues.total)}
                />
              </div>
            </>
          )}
        </div>
      </main>
    );
  }

  return { generateMetadata, Page };
}
