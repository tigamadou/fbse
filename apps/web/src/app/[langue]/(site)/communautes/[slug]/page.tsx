import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type FicheCommunaute, lireFicheCommunaute } from '@/api/communautes';
import { lireLien } from '@/api/liens';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { CommunityDirectory } from '@/composants/CommunityDirectory/CommunityDirectory';
import { CommunityHeader } from '@/composants/CommunityHeader/CommunityHeader';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec } from '@/composants/FilterChips/adresse';
import { JoinLinks } from '@/composants/JoinLinks/JoinLinks';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { TournamentList } from '@/composants/TournamentList/TournamentList';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './communaute.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheCommunaute);

const textesDe = (langue: Langue) => choisir(langue, { fr: communautesFr, en: communautesEn });

/** La langue et la communauté demandées ; « null » après une panne, 404 pour toute communauté absente. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, communaute: lecture.etat === 'ok' ? lecture.communaute : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, communaute } = await demander(proprietes);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!communaute) return { title: t.panneFiche.titre };

  const { slug, nom, presentation } = communaute;
  return metadonnees({
    langue,
    chemin: `/communautes/${slug}`,
    titre: t.titrePage(nom),
    description: presentation || t.descriptionFiche(nom),
    // L'image du site, jamais celle d'une communauté
    partage: { image: null, description: nom, langueContenu: presentation ? communaute.langue : langue },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const t = textesDe(langue);

  return (
    <main className="p-communaute p-communaute--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-communaute__titre-panne">{t.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/communautes/${slug}`}
          parametres={{}}
          titre={t.panneFiche.titre}
          explication={t.panneFiche.explication}
        />
      </div>
    </main>
  );
}

/** Tournois et communautés similaires : un bloc vide disparaît avec son titre. */
function Blocs({ communaute, langue }: { communaute: FicheCommunaute; langue: Langue }): ReactNode {
  const { blocs } = textesDe(langue);
  const { a_venir, passes } = communaute.tournois;
  const { similaires } = communaute;
  if (a_venir.length + passes.length + similaires.length === 0) return null;
  const adresses = (tournois: { slug: string }[]) =>
    tournois.map(({ slug }) => adresseDisponible('tournois', langue, slug));

  return (
    <div className="l-container p-communaute__blocs">
      {a_venir.length > 0 && (
        <section className="p-communaute__tournois">
          <h2 className="p-communaute__titre">{blocs.aVenir}</h2>
          <TournamentList type="a-venir" tournois={a_venir} langue={langue} adresses={adresses(a_venir)} />
        </section>
      )}
      {passes.length > 0 && (
        <section className="p-communaute__passes">
          <h2 className="p-communaute__titre">{blocs.passes}</h2>
          <TournamentList type="passes" tournois={passes} langue={langue} adresses={adresses(passes)} />
        </section>
      )}
      {similaires.length > 0 && (
        <section className="p-communaute__similaires">
          <h2 className="p-communaute__titre">{blocs.similaires}</h2>
          <CommunityDirectory
            langue={langue}
            communautes={similaires}
            niveau={3}
            adresse={(slug) => localiser(langue, `/communautes/${slug}`)}
          />
        </section>
      )}
    </div>
  );
}

/** Un texte saisi (présentation, précision d'un lien) ou un tournoi affiché, servi dans une autre langue que la page. */
function aUnContenuNonTraduit(communaute: FicheCommunaute, langue: Langue): boolean {
  const { presentation, liens, tournois } = communaute;
  const textes = [presentation, ...liens.map(({ precision }) => precision)];

  return (
    (communaute.langue !== langue && textes.some(Boolean)) ||
    [...tournois.a_venir, ...tournois.passes].some((tournoi) => tournoi.langue !== langue)
  );
}

export default async function PageCommunaute(proprietes: Proprietes) {
  const { langue, slug, communaute } = await demander(proprietes);
  if (!communaute) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const { nom, liens } = communaute;
  const lecture = await lireLien(communaute.lien.prefixe, communaute.lien.code, langue);
  const partage =
    lecture.etat === 'ok' ? (
      <SharePanel lien={lecture.lien} langue={langue} services={liens.map(({ service, nom }) => ({ service, nom }))} />
    ) : null;
  // « page » s'écrit sans préfixe de langue : le formulaire de contact la relit telle quelle
  const signaler =
    liens.length > 0 && adresseDisponible('contact', langue)
      ? localiser(langue, adresseAvec('/contact', { objet: 'signalement', page: `/communautes/${slug}` }))
      : undefined;

  return (
    <main className="p-communaute">
      <div className="l-container p-communaute__fil">
        <Breadcrumb
          libelle={t.filAriane}
          etapes={[
            { libelle: t.accueil, href: localiser(langue, '/') },
            { libelle: t.titre, href: localiser(langue, '/communautes') },
            { libelle: nom },
          ]}
        />
      </div>
      <CommunityHeader
        communaute={communaute}
        langue={langue}
        adresseLieu={(lieu) => adresseDisponible('lieux', langue, lieu)}
        rejoindre={
          liens.length > 0 || partage ? (
            <>
              <h2>{t.blocs.rejoindre}</h2>
              <JoinLinks communaute={communaute} langue={langue} partage={partage} signaler={signaler} />
            </>
          ) : null
        }
      />
      {aUnContenuNonTraduit(communaute, langue) && (
        <div className="l-container p-communaute__mention">
          <LangNotice langue={langue} langueServie="fr" />
        </div>
      )}
      <Blocs communaute={communaute} langue={langue} />
    </main>
  );
}
