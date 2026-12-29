import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { lireFicheJoueur } from '@/api/fiche-joueur';
import { lireLien } from '@/api/liens';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { Gamertags } from '@/composants/Gamertags/Gamertags';
import { HistoryTable } from '@/composants/HistoryTable/HistoryTable';
import { PlayedTournaments } from '@/composants/PlayedTournaments/PlayedTournaments';
import { ProfileHeader } from '@/composants/ProfileHeader/ProfileHeader';
import { ShareCard } from '@/composants/ShareCard/ShareCard';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './joueur.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheJoueur);

const textesDe = (langue: Langue) => choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn });

/** La langue et le profil demandés ; « indisponible » après une panne, 404 pour tout joueur absent. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, joueur: lecture.etat === 'ok' ? lecture.joueur : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, joueur } = await demander(proprietes);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!joueur) return { title: t.panne.titre };

  return metadonnees({
    langue,
    chemin: `/joueurs/${joueur.slug}`,
    titre: t.titrePage(joueur.pseudo),
    description: t.description(joueur.pseudo, joueur.nom),
    // L'image du site, jamais la photo d'un joueur
    partage: { image: null, description: joueur.pseudo, langueContenu: langue },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { panne } = textesDe(langue);

  return (
    <main className="p-joueur p-joueur--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-joueur__titre-panne">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/joueurs/${slug}`}
          parametres={{}}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

export default async function PageJoueur(proprietes: Proprietes) {
  const { langue, slug, joueur } = await demander(proprietes);
  if (!joueur) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const { pseudo, passages, gamertags } = joueur;
  const { derniers } = joueur.tournois;
  const principal = passages.length > 0 || derniers.length > 0;
  const lecture = await lireLien(joueur.lien.prefixe, joueur.lien.code, langue);
  const lien = lecture.etat === 'ok' ? lecture.lien : null;
  const adresseTeam = (team: string) => adresseDisponible('teams', langue, team);
  const cote = gamertags.length > 0 || lien !== null;

  return (
    <main className="p-joueur">
      <div className="l-container p-joueur__fil">
        <Breadcrumb
          libelle={t.filAriane}
          etapes={[
            { libelle: t.accueil, href: localiser(langue, '/') },
            { libelle: t.annuaire, href: adresseDisponible('joueurs', langue) },
            { libelle: pseudo },
          ]}
        />
      </div>
      <ProfileHeader joueur={joueur} langue={langue} lien={lien} adresseTeam={adresseTeam} />
      {(principal || cote) && (
        // Un bloc absent ne laisse aucun nœud : celui qui reste prend la largeur
        <div className="l-container p-joueur__blocs">
          {principal && (
            <div className="p-joueur__principal">
              {passages.length > 0 && (
                <section className="p-joueur__passages">
                  <h2 className="p-joueur__titre">{t.blocs.teams}</h2>
                  <HistoryTable de="joueur" passages={passages} langue={langue} adresse={adresseTeam} />
                </section>
              )}
              {derniers.length > 0 && (
                <section className="p-joueur__tournois">
                  <h2 className="p-joueur__titre">{t.blocs.tournois}</h2>
                  <PlayedTournaments
                    tournois={derniers}
                    langue={langue}
                    adresse={(tournoi) => adresseDisponible('tournois', langue, tournoi)}
                    adresseTeam={adresseTeam}
                  />
                  <Link
                    className="p-joueur__voir-tout"
                    href={localiser(langue, `/joueurs/${joueur.slug}/tournois`)}
                    aria-label={t.voirToutNom(pseudo)}
                    prefetch={false}
                  >
                    {t.voirTout}
                  </Link>
                </section>
              )}
            </div>
          )}
          {cote && (
            <div className="p-joueur__cote">
              {gamertags.length > 0 && (
                <section className="p-joueur__encart">
                  <h2 className="p-joueur__surtitre">{t.blocs.gamertags}</h2>
                  <Gamertags gamertags={gamertags} langue={langue} />
                </section>
              )}
              {lien && (
                <section className="p-joueur__encart">
                  <h2 className="p-joueur__intertitre">{t.blocs.partage}</h2>
                  <ShareCard lien={lien} langue={langue} />
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
