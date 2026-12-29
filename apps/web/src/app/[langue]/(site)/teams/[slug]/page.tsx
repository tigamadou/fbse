import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { lireFicheTeam } from '@/api/fiche-team';
import { lireLien } from '@/api/liens';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { HistoryTable } from '@/composants/HistoryTable/HistoryTable';
import { PlayedTournaments } from '@/composants/PlayedTournaments/PlayedTournaments';
import { Roster } from '@/composants/Roster/Roster';
import { TeamHeader } from '@/composants/TeamHeader/TeamHeader';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './team.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheTeam);

const textesDe = (langue: Langue) => choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn });

/** La langue et la team demandées ; « indisponible » après une panne, 404 pour toute team absente. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, team: lecture.etat === 'ok' ? lecture.team : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, team } = await demander(proprietes);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!team) return { title: t.panne.titre };

  return metadonnees({
    langue,
    chemin: `/teams/${team.slug}`,
    titre: t.titrePage(team.nom, team.tag),
    description: t.description(team.nom),
    // L'image du site, jamais le logo d'une team
    partage: { image: null, description: team.nom, langueContenu: langue },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { panne } = textesDe(langue);

  return (
    <main className="p-team p-team--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-team__titre-panne">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/teams/${slug}`}
          parametres={{}}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

export default async function PageTeam(proprietes: Proprietes) {
  const { langue, slug, team } = await demander(proprietes);
  if (!team) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const { nom, membres, passages, absents_historique } = team;
  const lecture = await lireLien(team.lien.prefixe, team.lien.code, langue);
  const adresseJoueur = (joueur: string) => adresseDisponible('joueurs', langue, joueur);
  const effectif = membres > 0;
  const historique = passages.length > 0 || absents_historique > 0;
  const { derniers } = team.tournois;

  return (
    <main className="p-team">
      <div className="l-container p-team__fil">
        <Breadcrumb
          libelle={t.filAriane}
          etapes={[
            { libelle: t.accueil, href: localiser(langue, '/') },
            { libelle: t.annuaire, href: adresseDisponible('teams', langue) },
            { libelle: nom },
          ]}
        />
      </div>
      <TeamHeader
        team={team}
        langue={langue}
        lien={lecture.etat === 'ok' ? lecture.lien : null}
        adresseClub={(club) => adresseDisponible('associations', langue, club)}
      />
      {(effectif || historique || derniers.length > 0) && (
        <div className="l-container p-team__blocs">
          {/* Le nombre de membres et la phrase des absents sont écrits par les composants */}
          {effectif && (
            <section className="p-team__effectif">
              <h2 className="p-team__titre">{t.blocs.effectif}</h2>
              <Roster team={team} langue={langue} adresse={adresseJoueur} />
            </section>
          )}
          {historique && (
            <section className="p-team__historique">
              <h2 className="p-team__titre">{t.blocs.historique}</h2>
              <HistoryTable
                de="team"
                passages={passages}
                absents={absents_historique}
                langue={langue}
                adresse={adresseJoueur}
              />
            </section>
          )}
          {derniers.length > 0 && (
            <section className="p-team__tournois">
              <h2 className="p-team__titre">{t.blocs.tournois}</h2>
              <PlayedTournaments
                tournois={derniers}
                langue={langue}
                adresse={(tournoi) => adresseDisponible('tournois', langue, tournoi)}
              />
              <Link
                className="p-team__voir-tout"
                href={localiser(langue, `/teams/${team.slug}/tournois`)}
                aria-label={t.voirToutNom(nom)}
                prefetch={false}
              >
                {t.voirTout}
              </Link>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
