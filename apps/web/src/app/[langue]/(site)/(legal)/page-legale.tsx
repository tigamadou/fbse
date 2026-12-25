import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { type CleLegale, lireLegal } from '@/api/legal';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LegalLayout } from '@/composants/LegalLayout/LegalLayout';
import { adresseDisponible } from '@/config/disponibilite';
import { PAGES, PIED } from '@/config/navigation';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import legalEn from '@/i18n/dictionnaires/legal.en';
import legalFr from '@/i18n/dictionnaires/legal.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './legal.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = (langue: Langue) => choisir(langue, { fr: legalFr, en: legalEn });
/** L'ordre de la colonne « Légal » du pied de page. */
const DOCUMENTS = PIED.find((colonne) => colonne.rubrique === 'legal')!.pages as CleLegale[];

/** La page d'un document légal et ses métadonnées : chaque route ne fait que nommer son document. */
export function pageLegale(document: CleLegale) {
  const { chemin } = PAGES[document];

  async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
    const { langue } = await params;
    if (!estLangue(langue)) notFound();
    const { titres, page } = textesDe(langue);

    return metadonnees({ langue, chemin, titre: titres[document], description: page.descriptions[document] });
  }

  async function Page({ params }: Proprietes) {
    const { langue } = await params;
    if (!estLangue(langue)) notFound();
    const lecture = await lireLegal(document, langue);
    if (lecture.etat === 'introuvable') notFound();

    if (lecture.etat === 'ok') {
      return (
        <main>
          <LegalLayout
            langue={langue}
            version={lecture.version}
            documents={DOCUMENTS.map((cle) => ({ cle, href: localiser(langue, PAGES[cle].chemin) }))}
            adresse={adresseSite() + localiser(langue, chemin)}
            contact={adresseDisponible('contact', langue)}
          />
        </main>
      );
    }

    const { titres, page } = textesDe(langue);
    const { rubriques } = choisir(langue, { fr: habillageFr, en: habillageEn });

    return (
      <main className="p-legal">
        <div className="l-container">
          {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
          <meta name="robots" content="noindex" />
          <Breadcrumb libelle={page.fil} etapes={[{ libelle: rubriques.legal }, { libelle: titres[document] }]} />
          <h1 className="p-legal__titre">{titres[document]}</h1>
          <ErrorState
            langue={langue}
            chemin={chemin}
            parametres={{}}
            titre={page.panne.titre}
            explication={page.panne.explication}
          />
        </div>
      </main>
    );
  }

  return { Page, generateMetadata };
}
