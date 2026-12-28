import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type FicheTournoi, lireFicheTournoi } from '@/api/fiche-tournoi';
import type { LienCourt } from '@/api/liens';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { Tabs } from '@/composants/Tabs/Tabs';
import { TournamentHeader } from '@/composants/TournamentHeader/TournamentHeader';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { type CleOnglet, ongletsDe } from './onglets';
import './tournoi.scss';

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheTournoi);

export const textesDe = (langue: Langue) => choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn });

/** La langue et le tournoi demandés ; « null » après une panne, 404 pour tout tournoi absent ou en brouillon. */
export async function demander(params: Promise<{ langue: string; slug: string }>) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis, ou un envoi, arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, tournoi: lecture.etat === 'ok' ? lecture.tournoi : null };
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
export function Panne({
  langue,
  chemin,
  parametres = {},
}: {
  langue: Langue;
  chemin: string;
  /** Critères de la page, que « Réessayer » redemande. */
  parametres?: Parametres;
}): ReactNode {
  const { panne } = textesDe(langue);

  return (
    <main className="p-tournoi p-tournoi--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-tournoi__titre-panne">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={chemin}
          parametres={parametres}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

type Proprietes = {
  tournoi: FicheTournoi;
  langue: Langue;
  lien: LienCourt | null;
  courant: CleOnglet;
  children: ReactNode;
};

/** Ce que les onglets d'un tournoi partagent : fil, en-tête et ses actions, mention de langue, onglets. */
export function Cadre({ tournoi, langue, lien, courant, children }: Proprietes): ReactNode {
  const t = textesDe(langue);
  const { slug, nom, statut, lieu_accueil: lieu, organisateur } = tournoi;
  const onglets = ongletsDe(tournoi, langue);
  const agenda = statut !== 'termine' && statut !== 'annule';

  return (
    <main className="p-tournoi">
      <div className="l-container">
        <Breadcrumb
          libelle={t.filAriane}
          etapes={[
            { libelle: t.accueil, href: localiser(langue, '/') },
            { libelle: t.competitions },
            { libelle: t.annuaire, href: adresseDisponible('tournois', langue) },
            { libelle: nom },
          ]}
        />
      </div>
      {/* Hors de tout conteneur : il porte le sien, et son bandeau va d'un bord à l'autre */}
      <TournamentHeader
        tournoi={tournoi}
        langue={langue}
        partage={lien && <SharePanel lien={lien} langue={langue} />}
        // Route de l'API, servie par le même hôte : aucun préfixe de langue
        agenda={agenda ? `/api/v1/tournois/${slug}/agenda.ics?langue=${langue}` : undefined}
        // Un « slug » vide : fiche non publiée
        adresseLieu={lieu?.slug ? adresseDisponible('lieux', langue, lieu.slug) : undefined}
        adresseOrganisateur={
          organisateur?.slug ? adresseDisponible('communautes', langue, organisateur.slug) : undefined
        }
      />
      {tournoi.langue !== langue && (
        <div className="l-container p-tournoi__mention">
          <LangNotice langue={langue} langueServie={tournoi.langue} />
        </div>
      )}
      {onglets.length > 1 && (
        <div className="l-container p-tournoi__onglets">
          <Tabs libelle={t.onglets.nom} onglets={onglets} courant={courant} />
        </div>
      )}
      {children}
    </main>
  );
}
