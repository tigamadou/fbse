import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type FicheJeu, lireFicheJeu } from '@/api/fiche-jeu';
import { lireLien } from '@/api/liens';
import { CommunityList } from '@/composants/CommunityList/CommunityList';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { GameHeader } from '@/composants/GameHeader/GameHeader';
import { StatTile } from '@/composants/StatTile/StatTile';
import { TeamList } from '@/composants/TeamList/TeamList';
import { TournamentList } from '@/composants/TournamentList/TournamentList';
import { adresseAvec } from '@/composants/FilterChips/adresse';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './jeu.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheJeu);

const textesDe = (langue: Langue) => choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn });

/** La langue et le jeu demandés ; « indisponible » après une panne, 404 pour tout jeu absent. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, jeu: lecture.etat === 'ok' ? lecture.jeu : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, jeu } = await demander(proprietes);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!jeu) return { title: t.panne.titre };

  return metadonnees({
    langue,
    chemin: `/jeux/${jeu.slug}`,
    titre: t.titrePage(jeu.nom),
    description: jeu.presentation || t.description(jeu.nom),
    partage: {
      image: jeu.image?.partage ?? null,
      // Sans visuel, l'image est celle du site : la description d'un visuel ne la concerne pas
      description: jeu.image ? t.image(jeu.nom) : jeu.nom,
      langueContenu: jeu.langue,
    },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { panne } = textesDe(langue);

  return (
    <main className="p-jeu p-jeu--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-jeu__titre-panne">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/jeux/${slug}`}
          parametres={{}}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

type Bloc = {
  classe: string;
  titre: string;
  /** Adresse de « Voir tout » ; absente tant que la page n'est pas ouverte */
  tout?: string;
  langue: Langue;
  children: ReactNode;
};

function Bloc({ classe, titre, tout, langue, children }: Bloc): ReactNode {
  const { voirTout } = textesDe(langue);

  return (
    <section className={`p-jeu__bloc ${classe}`}>
      <div className="p-jeu__tete">
        <h2 className="p-jeu__titre">{titre}</h2>
        {tout && (
          // Sans préchargement : il pèserait dans le poids de la page
          <Link className="p-jeu__tout" href={tout} prefetch={false}>
            {voirTout}
            {/* Plusieurs « Voir tout » sur la page : le titre du bloc les distingue */}
            <span className="u-sr-only">{`, ${titre}`}</span>
            <span aria-hidden="true"> →</span>
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** Bande des chiffres non nuls ; rien quand ils le sont tous. */
function Chiffres({ chiffres, langue }: { chiffres: FicheJeu['chiffres']; langue: Langue }): ReactNode {
  const t = textesDe(langue).chiffres;
  const tuiles = (['tournois', 'joueurs', 'teams', 'communautes'] as const).filter((cle) => chiffres[cle] > 0);
  if (tuiles.length === 0) return null;

  return (
    <section className="l-container">
      <h2 className="u-sr-only">{t.titre}</h2>
      <div className="p-jeu__chiffres">
        {tuiles.map((cle) => (
          <StatTile key={cle} valeur={chiffres[cle]} libelle={t[cle](chiffres[cle])} langue={langue} ton="clair" />
        ))}
      </div>
    </section>
  );
}

export default async function PageJeu(proprietes: Proprietes) {
  const { langue, slug, jeu } = await demander(proprietes);
  if (!jeu) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const { presentation, a_venir, teams, communautes, passes } = jeu;
  const lien = await lireLien(jeu.lien.prefixe, jeu.lien.code, langue);
  // Les annuaires filtrés n'ont pas de jeu désactivé ; les vignettes et les lignes, elles, gardent leur lien
  const tournois = (statut?: 'termine') => {
    const adresse = jeu.actif ? adresseDisponible('tournois', langue) : undefined;
    return adresse && adresseAvec(adresse, { jeu: jeu.slug, statut });
  };
  const annuaire = (cle: 'teams' | 'communautes') => {
    const adresse = jeu.actif ? adresseDisponible(cle, langue) : undefined;
    return adresse && `${adresse}?jeu=${jeu.slug}`;
  };
  const adresses = (cle: 'tournois' | 'communautes', liste: { slug: string }[]) =>
    liste.map((element) => adresseDisponible(cle, langue, element.slug));

  return (
    <main className="p-jeu">
      <GameHeader jeu={jeu} langue={langue} lien={lien.etat === 'ok' ? lien.lien : null} />
      <Chiffres chiffres={jeu.chiffres} langue={langue} />
      {(presentation || a_venir.length > 0 || teams.length > 0 || communautes.length > 0) && (
        // Un bloc absent ne laisse aucun nœud : le dernier resté seul prend la largeur
        <div className="l-container p-jeu__blocs">
          {presentation && (
            <Bloc classe="p-jeu__a-propos" titre={t.aPropos} langue={langue}>
              <p className="p-jeu__presentation" lang={jeu.langue === langue ? undefined : jeu.langue}>
                {presentation}
              </p>
            </Bloc>
          )}
          {a_venir.length > 0 && (
            <Bloc classe="p-jeu__a-venir" titre={t.aVenir} tout={tournois()} langue={langue}>
              <TournamentList
                type="a-venir"
                tournois={a_venir}
                langue={langue}
                adresses={adresses('tournois', a_venir)}
              />
            </Bloc>
          )}
          {teams.length > 0 && (
            <Bloc classe="p-jeu__teams" titre={t.teams} tout={annuaire('teams')} langue={langue}>
              <TeamList teams={teams} langue={langue} adresse={(slug) => adresseDisponible('teams', langue, slug)} />
            </Bloc>
          )}
          {communautes.length > 0 && (
            <Bloc classe="p-jeu__communautes" titre={t.communautes} tout={annuaire('communautes')} langue={langue}>
              <CommunityList
                communautes={communautes}
                langue={langue}
                adresses={adresses('communautes', communautes)}
              />
            </Bloc>
          )}
        </div>
      )}
      {passes.length > 0 && (
        <div className="l-container">
          <Bloc classe="p-jeu__passes" titre={t.passes} tout={tournois('termine')} langue={langue}>
            <TournamentList type="passes" tournois={passes} langue={langue} adresses={adresses('tournois', passes)} />
          </Bloc>
        </div>
      )}
    </main>
  );
}
