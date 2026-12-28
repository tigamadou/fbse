import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type FicheTournoi, lireParticipants, type ParticipantsTournoi } from '@/api/fiche-tournoi';
import { lireLien } from '@/api/liens';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { Pagination } from '@/composants/Pagination/Pagination';
import { ParticipantList } from '@/composants/ParticipantList/ParticipantList';
import { adresseDisponible } from '@/config/disponibilite';
import { formaterNombre } from '@/i18n/formats';
import { type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Cadre, demander, Panne, textesDe } from '../Cadre';
import { lireCriteres } from './criteres';
import './participants.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }>; searchParams: Promise<Parametres> };

// Des arguments simples : « cache » compare les objets par identité
const lire = cache((slug: string, langue: Langue, jeu?: string, page?: number) =>
  lireParticipants(slug, { jeu, page }, langue),
);

const cheminDe = (slug: string) => `/tournois/${slug}/participants`;

/** Le premier jeu s'écrit sans paramètre : une seule adresse par contenu. */
const parametreJeu = (tournoi: FicheTournoi, jeu: string) => (tournoi.jeux[0]?.slug === jeu ? null : jeu);

async function demanderParticipants({ params, searchParams }: Proprietes) {
  const { langue, slug, tournoi } = await demander(params);
  const recherche = await searchParams;
  const commun = { langue, slug, recherche };
  if (!tournoi) return { ...commun, tournoi, participants: null };
  // Le proxy a déjà répondu 404, sauf retrait tardif ou envoi
  if (tournoi.inscrits === 0) notFound();

  const { jeu, page } = lireCriteres(recherche);
  const lecture = await lire(slug, langue, jeu, page);
  if (lecture.etat === 'introuvable') notFound();
  return { ...commun, tournoi, participants: lecture.etat === 'ok' ? lecture.participants : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, slug, tournoi, participants } = await demanderParticipants(proprietes);
  const t = textesDe(langue);
  if (!tournoi) return { title: t.panne.indisponible };
  const { nom, image } = tournoi;
  if (!participants) return { title: t.participants.titrePage(nom) };

  const { jeu, page } = participants;
  return metadonnees({
    langue,
    chemin: adresseAvec(cheminDe(slug), {}, { jeu: parametreJeu(tournoi, jeu), page: page > 1 ? String(page) : null }),
    titre: t.participants.titrePage(nom),
    // Aucun pseudo : un aperçu de partage survit à un accord retiré
    description: t.participants.description(nom),
    partage: { image: image?.partage ?? null, description: nom, langueContenu: tournoi.langue },
  });
}

/** Un lien par jeu, avec ses inscrits. Un tournoi à un seul jeu n'en a pas. */
function Jeux({ tournoi, courant, langue }: { tournoi: FicheTournoi; courant: string; langue: Langue }): ReactNode {
  if (tournoi.jeux.length < 2) return null;

  return (
    <nav className="p-tournoi__jeux" aria-label={textesDe(langue).participants.filtre}>
      <ul role="list">
        {tournoi.jeux.map(({ slug, nom, inscrits }) => (
          <li key={slug}>
            <a
              className="p-tournoi__jeu"
              href={localiser(langue, adresseAvec(cheminDe(tournoi.slug), {}, { jeu: parametreJeu(tournoi, slug) }))}
              aria-current={slug === courant ? 'true' : undefined}
            >
              {nom} <span className="p-tournoi__compte">{formaterNombre(inscrits, langue)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Les participants du jeu servi : le filtre, la liste et ses pages. */
function Liste({
  tournoi,
  participants,
  langue,
}: {
  tournoi: FicheTournoi;
  participants: ParticipantsTournoi;
  langue: Langue;
}): ReactNode {
  const t = textesDe(langue).participants;
  const { jeu, base, total, page, par_page, format } = participants;
  const premier = parametreJeu(tournoi, jeu);

  return (
    <>
      <Jeux tournoi={tournoi} courant={jeu} langue={langue} />
      {base === 0 ? (
        <p className="p-tournoi__vide">{t.jeuVide}</p>
      ) : (
        <ParticipantList
          participants={participants}
          langue={langue}
          adresseJoueur={(slug) => adresseDisponible('joueurs', langue, slug)}
          adresseTeam={(slug) => adresseDisponible('teams', langue, slug)}
        />
      )}
      <Pagination
        langue={langue}
        chemin={cheminDe(tournoi.slug)}
        parametres={premier ? { jeu: premier } : {}}
        page={page}
        parPage={par_page}
        total={total}
        nomTotal={format.participants === 'teams' ? t.nomTeams(total) : t.nomParticipants(total)}
      />
    </>
  );
}

export default async function Participants(proprietes: Proprietes) {
  const { langue, slug, recherche, tournoi, participants } = await demanderParticipants(proprietes);
  if (!tournoi) return <Panne langue={langue} chemin={cheminDe(slug)} parametres={recherche} />;

  const t = textesDe(langue);
  const lecture = await lireLien(tournoi.lien.prefixe, tournoi.lien.code, langue);

  return (
    <Cadre tournoi={tournoi} langue={langue} lien={lecture.etat === 'ok' ? lecture.lien : null} courant="participants">
      <section className="l-container p-tournoi__participants">
        <h2 className="p-tournoi__titre">{t.onglets.participants}</h2>
        {participants ? (
          <Liste tournoi={tournoi} participants={participants} langue={langue} />
        ) : (
          <>
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={cheminDe(slug)}
              parametres={recherche}
              titre={t.panne.indisponible}
              explication={t.panne.explication}
              niveau={3}
            />
          </>
        )}
      </section>
    </Cadre>
  );
}
