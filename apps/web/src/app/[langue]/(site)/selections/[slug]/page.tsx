import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type LienCourt, lireLien } from '@/api/liens';
import { lireSelection, type Selection } from '@/api/selections';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { formaterEcheance } from '@/composants/Echeances/dates';
import { Echeances } from '@/composants/Echeances/Echeances';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { MethodBlock } from '@/composants/MethodBlock/MethodBlock';
import { Palmares } from '@/composants/Palmares/Palmares';
import { Photo } from '@/composants/Photo/Photo';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import ficheSelectionEn from '@/i18n/dictionnaires/fiche-selection.en';
import ficheSelectionFr from '@/i18n/dictionnaires/fiche-selection.fr';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { composition, Effectif } from './Effectif';
import { Staff } from './Staff';
import './selection.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireSelection);

const textesDe = (langue: Langue) => choisir(langue, { fr: ficheSelectionFr, en: ficheSelectionEn });
const categorieDe = (selection: Selection, langue: Langue) =>
  choisir(langue, { fr: selectionsFr, en: selectionsEn }).categories[selection.categorie];
const titreDe = (selection: Selection, langue: Langue) => `${selection.jeu.nom} — ${categorieDe(selection, langue)}`;

/** La langue et la sélection demandées ; « indisponible » après une panne, 404 pour toute sélection absente. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 et les 410 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable' || lecture.etat === 'supprime') notFound();
  return { langue, slug, selection: lecture.etat === 'ok' ? lecture.selection : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, selection } = await demander(proprietes);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!selection) return { title: t.panne.titre };

  const titre = titreDe(selection, langue);
  return metadonnees({
    langue,
    chemin: `/selections/${selection.slug}`,
    titre: t.titrePage(titre),
    description: t.description(titre, selection.saison),
    partage: {
      image: selection.image?.partage ?? null,
      // Sans photo, l'image est le sigle : la description d'une photo ne la concerne pas
      description: selection.image ? t.photo(titre) : titre,
      langueContenu: langue,
    },
  });
}

/** Sur-titre, titre, mention de langue, résumé et partage. */
function EnTete({ selection, langue, lien }: { selection: Selection; langue: Langue; lien: LienCourt | null }) {
  const t = textesDe(langue);
  const { prochaine, staff, echeances, palmares, methode, saison, effectif } = selection;
  const nonTraduit = [prochaine, ...staff, ...echeances, ...palmares, methode].some(
    (contenu) => contenu !== null && contenu.langue !== langue,
  );
  const resume = composition(effectif, langue);

  return (
    <header className="p-selection__tete">
      <div className="p-selection__tete-contenu">
        <div className="p-selection__presentation">
          <p className="p-selection__surtitre">
            {t.surtitre} <span className="p-selection__pays">{t.surtitrePays}</span>
          </p>
          <h1 className="p-selection__titre">{titreDe(selection, langue)}</h1>
          {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
          <p className="p-selection__infos">
            <span className="p-selection__info">{t.saison(saison)}</span>
            {resume && <span className="p-selection__info">{resume}</span>}
            {prochaine && (
              <span className="p-selection__info">
                <span className="p-selection__prefixe">{`${t.prochaine} `}</span>
                <span lang={prochaine.langue === langue ? undefined : prochaine.langue}>{prochaine.nom}</span>
                {`, ${formaterEcheance(prochaine, langue)}`}
              </span>
            )}
          </p>
        </div>
        {lien && (
          <div className="p-selection__partager">
            <SharePanel lien={lien} langue={langue} />
          </div>
        )}
      </div>
    </header>
  );
}

/** Staff, calendrier et palmarès côte à côte ; une liste vide n'a ni titre ni colonne. */
function Colonnes({ selection, langue }: { selection: Selection; langue: Langue }): ReactNode {
  const t = textesDe(langue);
  const { staff, echeances, palmares } = selection;
  if (staff.length + echeances.length + palmares.length === 0) return null;

  return (
    <div className="p-selection__colonnes">
      <Staff staff={staff} langue={langue} />
      {echeances.length > 0 && (
        <section>
          <h2 className="p-selection__intertitre">{t.calendrier}</h2>
          <Echeances echeances={echeances} langue={langue} />
        </section>
      )}
      {palmares.length > 0 && (
        <section>
          <h2 className="p-selection__intertitre">{t.palmares}</h2>
          <Palmares resultats={palmares} langue={langue} />
        </section>
      )}
    </div>
  );
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { panne } = textesDe(langue);

  return (
    <main className="p-selection p-selection--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-selection__titre">{panne.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/selections/${slug}`}
          parametres={{}}
          titre={panne.indisponible}
          explication={panne.explication}
        />
      </div>
    </main>
  );
}

export default async function PageSelection(proprietes: Proprietes) {
  const { langue, slug, selection } = await demander(proprietes);
  if (!selection) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const { image, effectif, methode } = selection;
  const categorie = categorieDe(selection, langue);
  const lien = await lireLien(selection.lien.prefixe, selection.lien.code, langue);

  return (
    <main className="p-selection">
      {image && (
        <div className="p-selection__photo">
          <Photo
            image={image}
            description={t.photo(titreDe(selection, langue))}
            prioritaire
            sizes="(min-width: 1440px) 1440px, 100vw"
          />
        </div>
      )}
      <Breadcrumb
        libelle={t.filAriane}
        etapes={[
          { libelle: t.federation, href: adresseDisponible('federation', langue) },
          { libelle: t.selections, href: adresseDisponible('selections', langue) },
          { libelle: `${selection.jeu.nom} · ${categorie}` },
        ]}
      />
      <EnTete selection={selection} langue={langue} lien={lien.etat === 'ok' ? lien.lien : null} />
      <Effectif
        effectif={effectif}
        langue={langue}
        adresse={(slug) => adresseDisponible('joueurs', langue, slug)}
      />
      <Colonnes selection={selection} langue={langue} />
      {methode && (
        <div className="p-selection__methode">
          <MethodBlock methode={methode} langue={langue} />
        </div>
      )}
    </main>
  );
}
