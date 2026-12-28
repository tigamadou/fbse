import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { lireFicheAssociation } from '@/api/associations';
import { AssociationHeader } from '@/composants/AssociationHeader/AssociationHeader';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ClubTeams } from '@/composants/ClubTeams/ClubTeams';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './association.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheAssociation);

const textesDe = (langue: Langue) => choisir(langue, { fr: associationsFr, en: associationsEn });

/** La langue et l'association demandées ; « indisponible » après une panne, 404 pour toute association absente. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, association: lecture.etat === 'ok' ? lecture.association : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, association } = await demander(proprietes);
  const { fiche } = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!association) return { title: fiche.panne.titre };
  const { slug, nom } = association;

  return metadonnees({
    langue,
    chemin: `/associations/${slug}`,
    titre: fiche.titrePage(nom),
    // Aucune coordonnée dans les métadonnées, et l'image du site
    description: fiche.description(nom),
    partage: { image: null, description: nom, langueContenu: langue },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { panne } = textesDe(langue).fiche;

  return (
    <main className="p-association p-association--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-association__titre-panne">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/associations/${slug}`}
          parametres={{}}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

export default async function PageAssociation(proprietes: Proprietes) {
  const { langue, slug, association } = await demander(proprietes);
  if (!association) return <Panne langue={langue} slug={slug} />;

  const textes = textesDe(langue);
  const communs = choisir(langue, { fr: annuairesFr, en: annuairesEn });
  const { nom, teams } = association;

  return (
    <main className="p-association">
      <div className="l-container p-association__fil">
        <Breadcrumb
          libelle={communs.filAriane}
          etapes={[
            { libelle: communs.accueil, href: localiser(langue, '/') },
            { libelle: textes.titre, href: localiser(langue, '/associations') },
            { libelle: nom },
          ]}
        />
      </div>
      <AssociationHeader association={association} langue={langue} />
      {association.langue !== langue && association.presentation && (
        <div className="l-container p-association__mention">
          <LangNotice langue={langue} langueServie={association.langue} />
        </div>
      )}
      {teams.length > 0 && (
        <div className="l-container p-association__blocs">
          <section>
            <h2 className="p-association__titre">{textes.fiche.teams}</h2>
            <ClubTeams teams={teams} langue={langue} adresse={(team) => adresseDisponible('teams', langue, team)} />
          </section>
        </div>
      )}
    </main>
  );
}
