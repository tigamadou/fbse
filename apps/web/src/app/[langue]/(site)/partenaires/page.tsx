import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { lirePartenaires, type Partenaires } from '@/api/partenaires';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { PartnerGrid } from '@/composants/PartnerGrid/PartnerGrid';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import partenairesEn from '@/i18n/dictionnaires/partenaires.en';
import partenairesFr from '@/i18n/dictionnaires/partenaires.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './partenaires.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/partenaires';
const textesDe = (langue: Langue) => choisir(langue, { fr: partenairesFr, en: partenairesEn });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, chapo } = textesDe(langue);

  return metadonnees({ langue, chemin: CHEMIN, titre, description: chapo });
}

/** Les partenaires, puis l'appel à les rejoindre : sans partenaire, l'appel reste seul. */
function Contenu({ niveaux, langue }: { niveaux: Partenaires['niveaux']; langue: Langue }): ReactNode {
  const { devenir } = textesDe(langue);
  const contact = adresseDisponible('contact', langue);
  // Une seule mention par page ; seul le français sert de repli
  const nonTraduit = niveaux.some(({ partenaires }) =>
    partenaires.some((partenaire) => partenaire.description && partenaire.langue !== langue),
  );

  return (
    <div className="p-partenaires__contenu">
      {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
      <PartnerGrid niveaux={niveaux} langue={langue} />
      {contact && (
        <section className="p-partenaires__devenir">
          <div className="p-partenaires__invitation">
            <h2 className="p-partenaires__devenir-titre">{devenir.titre}</h2>
            <p className="p-partenaires__devenir-texte">{devenir.texte}</p>
          </div>
          <Button href={`${contact}?objet=partenariat`} taille={48}>
            {devenir.action}
          </Button>
        </section>
      )}
    </div>
  );
}

export default async function PagePartenaires({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const lecture = await lirePartenaires(langue);

  return (
    <main className="p-partenaires">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[
            { libelle: textes.federation, href: adresseDisponible('federation', langue) },
            { libelle: textes.titre },
          ]}
        />
        <h1 className="p-partenaires__titre">{textes.titre}</h1>
        {lecture.etat === 'ok' ? (
          <>
            <p className="p-partenaires__chapo">{textes.chapo}</p>
            <Contenu niveaux={lecture.partenaires.niveaux} langue={langue} />
          </>
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{}}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
