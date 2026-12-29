import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type FicheLieu, lireFicheLieu } from '@/api/lieux';
import { lireLien } from '@/api/liens';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { ShareCard } from '@/composants/ShareCard/ShareCard';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { TournamentList } from '@/composants/TournamentList/TournamentList';
import { VenueContact } from '@/composants/VenueContact/VenueContact';
import { VenueGallery } from '@/composants/VenueGallery/VenueGallery';
import { VenueHeader } from '@/composants/VenueHeader/VenueHeader';
import { aDesCaracteristiques, VenueSpecs } from '@/composants/VenueSpecs/VenueSpecs';
import { adresseAvec } from '@/composants/FilterChips/adresse';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './lieu.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireFicheLieu);

const textesDe = (langue: Langue) => choisir(langue, { fr: lieuxFr, en: lieuxEn });

/** La langue et le lieu demandés ; « indisponible » après une panne, 404 pour tout lieu absent ou non publié. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable') notFound();
  return { langue, slug, lieu: lecture.etat === 'ok' ? lecture.lieu : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, lieu } = await demander(proprietes);
  const { fiche } = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!lieu) return { title: fiche.panne.titre };

  const { slug, nom, ville, departement, photos } = lieu;
  const photo = photos[0];

  // Ni le responsable ni l'adresse postale : un aperçu de partage survit à un accord retiré
  return metadonnees({
    langue,
    chemin: `/lieux/${slug}`,
    titre: fiche.titrePage(nom),
    description: fiche.description(nom, ville, departement.nom),
    partage: photo
      ? { image: photo.image.partage, description: photo.description || nom, langueContenu: photo.langue }
      : { image: null, description: nom, langueContenu: langue },
  });
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const { titre, fiche } = textesDe(langue);

  return (
    <main className="p-lieu p-lieu--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-lieu__titre-panne">{titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/lieux/${slug}`}
          parametres={{}}
          titre={fiche.panne.titre}
          explication={fiche.panne.explication}
        />
      </div>
    </main>
  );
}

/** Un bloc de la fiche : son titre et son contenu. La page n'en écrit aucun sans contenu. */
type Bloc = {
  nom: string;
  titre: string;
  /** « Voir tout » du bloc ; absent tant que la page visée n'est pas ouverte */
  tout?: { adresse: string | undefined; libelle: string };
  children: ReactNode;
};

function Bloc({ nom, titre, tout, children }: Bloc): ReactNode {
  return (
    <section className={`p-lieu__${nom}`}>
      <div className="p-lieu__tete">
        <h2 className="p-lieu__titre">{titre}</h2>
        {tout?.adresse && (
          // Sans préchargement : il pèserait dans le poids de la page
          <Link className="p-lieu__tout" href={tout.adresse} prefetch={false}>
            {tout.libelle}
            {/* Deux « Voir tout » sur la page : le titre du bloc les distingue */}
            <span className="u-sr-only">{`, ${titre}`}</span>
            <span aria-hidden="true"> →</span>
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** Un texte saisi ou un tournoi affiché, servi dans une autre langue que celle de la page. */
function aUnContenuNonTraduit(lieu: FicheLieu, langue: Langue): boolean {
  const { detail_postes, precision_equipements, connexion, accessibilite, horaires, photos, tournois } = lieu;
  const textes = [
    detail_postes,
    precision_equipements,
    connexion,
    accessibilite,
    horaires,
    ...photos.map((p) => p.description),
  ];

  return (
    (lieu.langue !== langue && textes.some(Boolean)) ||
    [...tournois.a_venir, ...tournois.passes].some((tournoi) => tournoi.langue !== langue)
  );
}

export default async function PageLieu(proprietes: Proprietes) {
  const { langue, slug, lieu } = await demander(proprietes);
  if (!lieu) return <Panne langue={langue} slug={slug} />;

  const t = textesDe(langue);
  const annuaires = choisir(langue, { fr: annuairesFr, en: annuairesEn });
  const { nom, photos, responsable, accueille_tournois, tournois } = lieu;
  const lecture = await lireLien(lieu.lien.prefixe, lieu.lien.code, langue);
  const lien = lecture.etat === 'ok' ? lecture.lien : null;

  const specs = aDesCaracteristiques(lieu);
  const contact = responsable && (responsable.nom || responsable.telephone || responsable.courriel);
  const principal = specs || tournois.a_venir.length > 0 || tournois.passes.length > 0;
  const cote = Boolean(contact || accueille_tournois || lien);
  const contactFederation = adresseDisponible('contact', langue);
  const adresses = (liste: { slug: string }[]) => liste.map((l) => adresseDisponible('tournois', langue, l.slug));
  const voirTout = (statut?: 'termine') => {
    const annuaire = adresseDisponible('tournois', langue);
    return { adresse: annuaire && adresseAvec(annuaire, { lieu: lieu.slug, statut }), libelle: t.fiche.voirTout };
  };

  return (
    <main className="p-lieu">
      <div className="l-container">
        <Breadcrumb
          libelle={annuaires.filAriane}
          etapes={[
            { libelle: annuaires.accueil, href: localiser(langue, '/') },
            { libelle: t.titre, href: localiser(langue, '/lieux') },
            { libelle: nom },
          ]}
        />
      </div>
      {/* Hors de tout conteneur : elle porte le sien, et va d'un bord à l'autre sous md */}
      <VenueGallery photos={photos} langue={langue} />
      <VenueHeader lieu={lieu} langue={langue} partage={lien && <SharePanel lien={lien} langue={langue} />} />
      {aUnContenuNonTraduit(lieu, langue) && (
        <div className="l-container p-lieu__mention">
          <LangNotice langue={langue} langueServie="fr" />
        </div>
      )}
      {(principal || cote) && (
        <div className={`l-container p-lieu__blocs${principal && cote ? '' : ' p-lieu__blocs--une'}`}>
          {principal && (
            <div className="p-lieu__principal">
              {specs && (
                <Bloc nom="specs" titre={t.fiche.caracteristiques}>
                  <VenueSpecs lieu={lieu} langue={langue} />
                </Bloc>
              )}
              {tournois.a_venir.length > 0 && (
                <Bloc nom="a-venir" titre={t.fiche.aVenir} tout={voirTout()}>
                  <TournamentList
                    type="a-venir"
                    tournois={tournois.a_venir}
                    langue={langue}
                    adresses={adresses(tournois.a_venir)}
                  />
                </Bloc>
              )}
              {tournois.passes.length > 0 && (
                <Bloc nom="passes" titre={t.fiche.passes} tout={voirTout('termine')}>
                  <TournamentList
                    type="passes"
                    tournois={tournois.passes}
                    langue={langue}
                    adresses={adresses(tournois.passes)}
                  />
                </Bloc>
              )}
            </div>
          )}
          {cote && (
            <div className="p-lieu__cote">
              {contact && (
                <Bloc nom="responsable" titre={t.fiche.responsable}>
                  <VenueContact responsable={responsable} langue={langue} />
                </Bloc>
              )}
              {accueille_tournois && (
                <Bloc nom="organiser" titre={t.fiche.organiser}>
                  <p className="p-lieu__texte">{t.fiche.organiserTexte}</p>
                  {contactFederation && (
                    <Button href={`${contactFederation}?objet=tournoi`} pleineLargeur>
                      {t.fiche.declarer}
                    </Button>
                  )}
                </Bloc>
              )}
              {lien && (
                <Bloc nom="partage" titre={t.fiche.partager}>
                  <ShareCard lien={lien} langue={langue} />
                </Bloc>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
